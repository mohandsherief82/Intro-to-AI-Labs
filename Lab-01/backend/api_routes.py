import json
import time

from fastapi import APIRouter, HTTPException
from fastapi.responses import StreamingResponse

from puzzle_solver import PuzzleSolver
from schemas import SolveRequest, SolveResponse, AlgorithmType, Stats


# Lab 1 router
router = APIRouter(prefix="/", tags=["puzzle"])
_solver = PuzzleSolver()


def _run_algorithm(req: SolveRequest):
    """
    Dispatches the right algorithm method and normalized the result.
    :param req: the request body with the board and type of algorithm.
    :return: returns the 2D array tuple of the moves, number of nodes
    expanded and the elapsed time.
    """
    start = time.perf_counter()

    if req.algorithm == AlgorithmType.BFS:
        path, stats = _solver.bfs(req.board)
    elif req.algorithm == AlgorithmType.DFS:
        path, stats = _solver.dfs(req.board)
    elif req.algorithm == AlgorithmType.IDS:
        path, stats = _solver.ids(req.board)
    elif req.algorithm == AlgorithmType.ASTAR:
        if req.heuristic is None:
            raise HTTPException(
                status_code=400,
                detail="heuristic is required when algorithm is 'astar'",
            )
        path, stats = _solver.a_star(req.board, req.heuristic.value)
    else:
        raise HTTPException(status_code=400, detail=f"Unknown algorithm: {req.algorithm}")

    elapsed_ms = (time.perf_counter() - start) * 1000
    nodes_expanded = stats.get("nodes_expanded", 0) if isinstance(stats, dict) else 0

    return path, nodes_expanded, elapsed_ms


@router.post("/solve", response_model=SolveResponse)
def solve(req: SolveRequest) -> SolveResponse:
      if not _solver.solvable(req.board):
          raise HTTPException(status_code=400, detail="This board configuration is not solvable.")

      path, nodes_expanded, elapsed_ms = _run_algorithm(req)

      return SolveResponse(
          path=path,
          stats=Stats(
              nodes_expanded=nodes_expanded,
              time_ms=elapsed_ms,
              path_length=max(len(path) - 1, 0)
          )
      )


@router.post("/solve/stream")
def solve_stream(req: SolveRequest):
    if not _solver.solvable(req.board):
        raise HTTPException(status_code=400, detail="This board configuration is not solvable.")

    path, nodes_expanded, elapsed_ms = _run_algorithm(req)

    def event_source():
        for board in path:
            yield f"data: {json.dumps({'board': board})}\n\n"

            final_stats = Stats(
                nodes_expanded=nodes_expanded,
                time_ms=round(elapsed_ms, 2),
                path_length=max(len(path) - 1, 0)
            )

            yield  f"data: {json.dumps({'done': True, 'stats': final_stats.model_dump()})}\n\n"

    return StreamingResponse(event_source(), media_type="text/event-stream")
