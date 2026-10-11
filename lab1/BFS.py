from collections import deque   


class Solve_Puzzle():
     def __init__(self, parent:list[list]):
          self.parent = parent
          self._DIRECTIONS = [(0,-1), (0,1), (-1,0), (1,0)]
          self._GOAL = [[0,1,2],[3,4,5],[6,7,8]]


     def zero_position(self, arr:list[list]):

          for i in range(len(arr)):
               for j in range(len(arr[0])):
                    if arr[i][j] == 0:
                         return i, j
          return -1, -1
     

     def find_neighbours(self, node:list[list])->list[list]:
          neighbours = []

          i, j = self.zero_position(node)

          for (dx, dy) in self._DIRECTIONS:
               child = [row[:] for row in node]
               x,y = i+dx, j+dy

               if 0<=x<len(node) and 0<=y<len(node[0]):
                    child[i][j] = child[x][y]
                    child[x][y] = 0
                    neighbours.append(child)

          return neighbours

     def convert_to_tuple(self, node:list[list]):
          return tuple(tuple(row) for row in node)


     def print_as_matrix(self, node:list[list]):
          for row in node:
               print(list(row))
               
          


     def bfs_algorithem(self):
          parent = self.parent

          q = deque([parent])
          path = {self.convert_to_tuple(parent): None}

          while(q):

               node = q.popleft()
               if node == self._GOAL:
                    track = []
                    cur = self.convert_to_tuple(node)
                    while cur is not None:
                         track.append(cur)
                         cur = path[cur]
                    track.reverse()

                    for i in range(len(track)):
                         if i == len(track) -1:
                              self.print_as_matrix(track[i])
                         else:  
                              self.print_as_matrix(track[i])
                              print('    ↓')
                    break

               for neighbour in self.find_neighbours(node):
                    key = self.convert_to_tuple(neighbour)
                    if key not in path:
                         path[key] = self.convert_to_tuple(node)
                         q.append(neighbour)

          else:
               print("No solution")   


if __name__ == "__main__":

     print("Enter the intial state")

     nums = []
     while len(nums) < 9:
          nums += map(int, input().split())

     parent = [nums[0:3], nums[3:6], nums[6:9]]
     print()

     Solve_Puzzle(parent).bfs_algorithem()