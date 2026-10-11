from collections import deque

GOAL = [[0,1,2],[3,4,5],[6,7,8]]

DIRECTIONS = [(0,-1), (0,1), (-1,0), (1,0)]

parent = [[1,2,5], [3,4,0], [6,7,8]]


def findZero(arr:list[list]):
     for i in range(len(arr)):
          for j in range(len(arr[0])):
               if arr[i][j] == 0:
                    return i, j
     return -1, -1

def tupleConv(node):
     return tuple(tuple(row) for row in node)

path = {tupleConv(parent): None}




def findNeighbours(state:list[list]):
     neighbours = []

     i, j = findZero(state)

     for (dx, dy) in DIRECTIONS:
          child = [row[:] for row in state]
          x,y = i+dx, j+dy

          if 0<=x<3 and 0<=y<3:
               child[i][j] = child[x][y]
               child[x][y] = 0
               neighbours.append(child)

     return neighbours

def printMatr(arr):
     for row in arr:
          print(row)
     print()

seen = []

seen.append(parent)

q = deque()

q.append(parent)


while(q):

     node = q.popleft()
     if node == GOAL:
          track = []
          cur = tupleConv(node)
          while cur is not None:
               track.append(cur)
               cur = path[cur]
          track.reverse()

          for state in track:
               printMatr(state)
          break

     for neighbour in findNeighbours(node):
          key = tupleConv(neighbour)
          if key not in path:
               path[key] = tupleConv(node)
               q.append(neighbour)

else:
     print("No solution")   