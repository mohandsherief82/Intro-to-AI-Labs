from enum import Enum
from pydantic import BaseModel, Field

from typing import Optional, List
from puzzle_solver import HeuristicType


class AlgorithmType(str, Enum):
    """
    Represents the allowed search algorithms supported by our puzzle solver.
    """
    BFS = "BFS"
    DFS = "DFS"
    IDS = "IDS"
    ASTAR = "ASTAR"


class SolveRequest(BaseModel):
    """
    Defines the incoming request payload structure required by the solver endpoint.

    :attr board_string (str): a string representation of the initial set up of the board.
    :attr algorithm (AlgorithmType): the chosen search algorithm by the user on the frontend.
    """
    board: List[List[int]] = Field(..., description="Board a 2d array")
    algorithm: AlgorithmType = Field(..., description="Algorithm to run: BFS, DFS, IDS, ASTAR")
    heuristic: Optional[HeuristicType]


class Stats(BaseModel):
    nodes_expanded: int
    time_ms: float
    peak_memory_mb: float
    final_memory: float
    path_length: int


class SolveResponse(BaseModel):
    """
    Defines the structured response of the puzzle solver to the backend.

    :attr moves (list[str]): an ordered list of directional movement strings.
    """
    moves: List[List[List[int]]] = Field(
        ...,
        description="Sequence of directional move tokens (UP, DOWN, LEFT, RIGHT) required to solve the puzzle"
    )
    stats: Stats

class SolveError(BaseModel):
    detail: str
