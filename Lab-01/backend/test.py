from puzzle_solver import PuzzleSolver

if __name__ == "__main__":

     print("Enter the intial state")

     nums = []
     while len(nums) < 9:
          nums += map(int, input().split())

     parent = [nums[0:3], nums[3:6], nums[6:9]]

     choice = int(input("Enter algorithem needed: bfs(1), dfs(2), ids(3): ").strip())
     print()

     if(choice == 1):
          PuzzleSolver().bfs(parent)
     elif(choice == 2):
          PuzzleSolver().dfs(parent)
     elif(choice == 3):
          PuzzleSolver().ids(parent)