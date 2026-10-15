from enum import Enum
from pydantic import BaseModel, Field

from typing import Optional
from puzzle_solver import HeuristicType


class AlgorithmType(str, Enum):
    """
    Represents the allowed search algorithms supported by our puzzle solver.
    """
    BFS = "bfs"
    DFS = "dfs"
    IDS = "ids"
    ASTAR = "astar"


class PuzzleRequest(BaseModel):
    """
    Defines the incoming request payload structure required by the solver endpoint.

    :attr board_string (str): a string representation of the initial set up of the board.
    :attr algorithm (AlgorithmType): the chosen search algorithm by the user on the frontend.
    """
    board_string: str = Field(..., description="Board as string e.g., '1,2,3|4,5,6|7,8,0'")
    algorithm: AlgorithmType = Field(..., description="Algorithm to run: bfs, dfs, ids, astar")
    heuristic: Optional[HeuristicType]


class Stats(BaseModel):
    nodes_expanded: int
    time_ms: float
    path_length: int


class PuzzleResponse(BaseModel):
    """
    Defines the structured response of the puzzle solver to the backend.

    :attr moves (list[str]): an ordered list of directional movement strings.
    """
    moves: list[str] = Field(
        ...,
        description="Sequence of directional move tokens (UP, DOWN, LEFT, RIGHT) required to solve the puzzle"
    )
    stats: Stats

class SolveError(BaseModel):
    detail: str
