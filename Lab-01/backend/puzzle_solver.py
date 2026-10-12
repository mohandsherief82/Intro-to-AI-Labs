from collections import deque
from sys import path
from unittest import result
       

class PuzzleSolver:
    def __init__(self):
        self._DIRECTIONS = [(-1, 0), (1, 0), (0, -1), (0, 1)]
        self._GOAL = [[0, 1, 2], [3, 4, 5], [6, 7, 8]]


    @staticmethod
    def zero_position(arr: list[list]):
        """
        to get the index of zero element
        """
        n, m = len(arr[0]), len(arr)

        for i in range(m):
            for j in range(n):
                if arr[i][j] == 0:
                    return i, j

        return -1, -1


    @staticmethod
    def convert_to_tuple(node: list[list]):
        return tuple(tuple(row) for row in node)


    @staticmethod
    def print_as_matrix(node: list[list]):
        for row in node:
            print(list(row))


    def find_neighbours(self, node: list[list], i, j) -> list[list]:
        """
        to get the neighbours of a node in order
        up down left right
        """
        neighbours = []

        for (dx, dy) in self._DIRECTIONS:
            child = [row[:] for row in node]  # deep copy of node
            x, y = i + dx, j + dy

            if 0 <= x < len(node) and 0 <= y < len(node[0]):
                child[i][j] = child[x][y]
                child[x][y] = 0
                neighbours.append((child, x, y))

        return neighbours


    @staticmethod
    def solvable(board):
        """
        the puzzle can only be solved if number of inversion needed is even
        (number of inversion is th number of bigger elements precedes smaller ones)
        """
        inversion_needed = 0

        flatten_parent = [ele for row in board for ele in row if ele != 0]
        size = len(flatten_parent)

        for i in range(size):
            for j in range(i + 1, size):
                if flatten_parent[i] > flatten_parent[j]:
                    inversion_needed += 1

        return inversion_needed % 2 == 0


    def bfs(self, board):
        """
        it runs by exploring level by level,
        using queue and push  each node neighbour to
        traverse level by level if reached goal it breaks.

        it save each node as key in dictionary and it's parent is
        the value to keep track of the path
        """
        parent = board

        if not self.solvable(parent):
            print("Not solvable")
            return

        i, j = self.zero_position(parent)

        q = deque([(parent, i, j)])
        path = {self.convert_to_tuple(parent): None}

        while (q):

            node, i, j = q.popleft()

            if node == self._GOAL:
                track = []
                cur = self.convert_to_tuple(node)

                while cur is not None:
                    track.append(cur)
                    cur = path[cur]

                track.reverse()

                for k in range(len(track)):
                    self.print_as_matrix(track[k])

                    if k != len(track) - 1:
                        print('    ↓')

                print(f"total cost = {len(track) - 1}")

                break

            parent_value = self.convert_to_tuple(node)

            for neighbour, x, y in self.find_neighbours(node, i, j):
                key = self.convert_to_tuple(neighbour)

                if key not in path:
                    path[key] = parent_value
                    q.append((neighbour, x, y))


    def dfs(self, board):
        """
        it runs by exploring max depth, using stack to visit the last 
        neighbour of the node to traverse by depth 
        """
        
        parent = board

        if not self.solvable(parent):
            print("Not solvable")
            return

        i, j = self.zero_position(parent)


        s = deque([(parent,None,  i, j)])
        path = {}

        while (s):

            node, parent_key,  i, j = s.pop()

            key = self.convert_to_tuple(node)
            if key in path:
                continue

            path[key] = parent_key 

            if node == self._GOAL:
                track = []
                cur = self.convert_to_tuple(node)

                while cur is not None:
                    track.append(cur)
                    cur = path[cur]

                track.reverse()

                for k in range(len(track)):
                    self.print_as_matrix(track[k])

                    if k != len(track) - 1:
                        print('    ↓')

                print(f"total cost = {len(track) - 1}")

                break


            for neighbour, x, y in reversed(self.find_neighbours(node, i, j)):
                    child_key = self.convert_to_tuple(neighbour)
                    if child_key not in path:
                        s.append((neighbour, key, x, y))


    def __dls(self, board, depth, limit, path_dict, visited) -> bool:
        """
        Performs a depth limited search recursively on a given node
        :param board:
        :param depth: the current depth we are at.
        :param limit: the depth limit we aim to stop at.
        :param path_dict: a hash table that keeps track of the path via tuples(immutable).
        :param visited: a dictionary that contains the tuple representation of all tables.
        :return: boolean flag that indicates whether a solution is available in the path_dict table or not.
        """
        if board == self._GOAL:
            return True
        elif depth == limit:
            return False

        board_tuple = self.convert_to_tuple(board)

        i, j = self.zero_position(board)

        for neighbour, x, y in self.find_neighbours(board, i, j):
            neighbour_tuple = self.convert_to_tuple(neighbour)

            if neighbour_tuple not in visited:
                visited.add(neighbour_tuple)
                path_dict[neighbour_tuple] = board_tuple

                found_solution = self.__dls(neighbour, depth + 1, limit, path_dict, visited)

                if found_solution:
                    return True

                visited.remove(neighbour_tuple)

        return False


    def ids(self, initial_board) -> dict:
        """
        Performs the iterative deepening search algorithm using the DLS algorithm and increasing the search limit each iteration.
        :param initial_board: the initial state of the board
        :return: the dictionary of the shortest path found.
        """
        if not self.solvable(initial_board):
            print("Not solvable")
            return None

        limit = 0

        while True:
            path_dict = {self.convert_to_tuple(initial_board): None}
            visited = {self.convert_to_tuple(initial_board)}

            found_solution = self.__dls(initial_board, 0, limit, path_dict, visited)

            if found_solution:
                print("Solved")

                return path_dict

            limit += 1


    def a_star(self, board):
        # TODO: Implement the A* algorithm.
        pass
