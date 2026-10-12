import json
import time

from fastapi import APIRouter, HTTPException
from fastapi.responses import StreamingResponse

from puzzle_solver import PuzzleSolver
from schemas import SolveRequest, SolveResponse, AlgorithmType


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

    if req.algorithm == AlgorithmType.bfs:
        path, stats = _solver.bfs(req.board)
    elif req.algorithm == AlgorithmType.dfs:
        path, stats = _solver.dfs(req.board)
    elif req.algorithm == AlgorithmType.ids:
        path, stats = _solver.ids(req.board)
    elif req.algorithm == AlgorithmType.astar:
        if req.heuristic is None:
            raise HTTPException(
                status_code=400,
                detail="heuristic is required when algorithm is 'astar'",
            )
        path, stats = _solver.astar(req.board, req.heuristic.value)
    else:
        raise HTTPException(status_code=400, detail=f"Unknown algorithm: {req.algorithm}")

    elapsed_ms = (time.perf_counter() - start) * 1000
    nodes_expanded = stats.get("nodes_expanded", 0) if isinstance(stats, dict) else 0

    return path, nodes_expanded, elapsed_ms


@router.get("/")
def puzzle_visualizer(payload: SolveRequest):
    try:
        board_matrix = _solver.parse_board_string(payload.board_string)
    except ValueError as e:
        raise HTTPException(status_code=400, details=f"Parsing Error: {str(e)}")

    if not _solver.solvable(board_matrix):
        raise HTTPException(
            status_code=400,
            detail="This puzzle configuration is mathematically unsolvable (odd inversions)."
        )

    if payload.algorithm == AlgorithmType.IDS:
        path_dict = _solver.ids(board_matrix)

        if not path_dict:
            raise HTTPException(status_code=404, detail="No solution found within search limits.")

        goal_tuple = _solver.convert_to_tuple(_solver._GOAL)

        # TODO: Create a path parser to turn a simple path into a moves list
        # moves = reconstruct_moves_from_path(goal_tuple, path_dict, solver)

        # return PuzzleResponse(
        #     moves=moves,
        #     total_steps=len(moves),
        #     explored_nodes=len(path_dict)
        # )

    elif payload.algorithm == AlgorithmType.BFS:
        # TODO: Adapt BFS method to return a path_dict similar to IDS
        raise HTTPException(
            status_code=501,
            detail="BFS endpoint wiring is pending path_dict return format update."
        )
    elif payload.algorithm == AlgorithmType.DFS:
        # TODO: Implement the DFS algorithm and add the call here.
        pass
    elif payload.algorithm == AlgorithmType.DFS:
        # TODO: Implement the DFS algorithm and add the call here.
        pass

    raise HTTPException(status_code=400, detail="Unsupported algorithm specified.")
