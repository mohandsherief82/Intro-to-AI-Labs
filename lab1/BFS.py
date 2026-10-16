from collections import deque   

class Solve_Puzzle():
     def __init__(self, parent:list[list]):
          self.parent = parent
          self._DIRECTIONS = [(-1, 0), (1,0), (0,-1), (0,1)]
          self._GOAL = [[0,1,2],[3,4,5],[6,7,8]]


     def zero_position(self, arr:list[list]):
          """
          to get the index of zero element 
          """
          for i in range(len(arr)):
               for j in range(len(arr[0])):
                    if arr[i][j] == 0:
                         return i, j
          return -1, -1
     

     def find_neighbours(self, node:list[list], i, j)->list[list]:
          """
          to get the neighbours of a node in order 
          up down left right
          """
          neighbours = []


          for (dx, dy) in self._DIRECTIONS:
               child = [row[:] for row in node] #deep copy of node 
               x,y = i+dx, j+dy

               if 0<=x<len(node) and 0<=y<len(node[0]):
                    child[i][j] = child[x][y]
                    child[x][y] = 0
                    neighbours.append((child, x, y))

          return neighbours

     def solvable(self, parent):
          """
          the puzzle can only be solved if number of inversion needed is even 
          (number of inversion is th number of bigger elements precedes smaller ones)
          """
          inversion_needed = 0

          flatten_parent = [ele for row in parent for ele in row if ele != 0]
          size = len(flatten_parent)

          for i in range(size):
               for j in range(i+1, size):
                    if flatten_parent[i] > flatten_parent[j]:
                         inversion_needed += 1

          return inversion_needed % 2 ==0


     def convert_to_tuple(self, node:list[list]):
          return tuple(tuple(row) for row in node)


     def print_as_matrix(self, node:list[list]):
          for row in node:
               print(list(row))
               
          


     def bfs_algorithem(self):
          """
          it runs by exploring level by level, 
          using queue and push  each node neighbour to 
          traverse level by level if reached goal it breaks.

          it save each node as key in dictionary and it's parent is
          the value to keep track of the path
          """
          parent = self.parent

          if not self.solvable(parent):
               print("Not solvable")
               return

          i, j = self.zero_position(parent)

          q = deque([(parent, i, j)])
          path = {self.convert_to_tuple(parent): None}

          while(q):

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
                         if k != len(track) -1:
                              print('    ↓')
                    print(f"total cost = {len(track)-1}")
                    break

               parent_value = self.convert_to_tuple(node)
               for neighbour, x, y in self.find_neighbours(node, i, j):
                    key = self.convert_to_tuple(neighbour)
                    if key not in path:
                         path[key] = parent_value
                         q.append((neighbour, x, y))
  


if __name__ == "__main__":

     print("Enter the intial state")

     nums = []
     while len(nums) < 9:
          nums += map(int, input().split())

     parent = [nums[0:3], nums[3:6], nums[6:9]]
     print()

     Solve_Puzzle(parent).bfs_algorithem()