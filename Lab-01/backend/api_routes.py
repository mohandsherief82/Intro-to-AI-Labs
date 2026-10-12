from fastapi import APIRouter, HTTPException

from puzzle_solver import PuzzleSolver
from schemas import PuzzleRequest, PuzzleResponse, AlgorithmType


# Lab 1 router
eight_puzzle_router = APIRouter("lab1")
solver = PuzzleSolver()

@eight_puzzle_router.get("/")
def puzzle_visualizer(payload: PuzzleRequest):
    try:
        board_matrix = solver.parse_board_string(payload.board_string)
    except ValueError as e:
        raise HTTPException(status_code=400, details=f"Parsing Error: {str(e)}")

    if not solver.solvable(board_matrix):
        raise HTTPException(
            status_code=400,
            detail="This puzzle configuration is mathematically unsolvable (odd inversions)."
        )

    if payload.algorithm == AlgorithmType.IDS:
        path_dict = solver.ids(board_matrix)

        if not path_dict:
            raise HTTPException(status_code=404, detail="No solution found within search limits.")

        goal_tuple = solver.convert_to_tuple(solver._GOAL)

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
