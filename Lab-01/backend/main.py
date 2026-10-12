from fastapi import FastAPI
from api_routes import eight_puzzle_router

app = FastAPI()

app.mount("/", eight_puzzle_router)
