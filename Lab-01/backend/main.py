from fastapi import FastAPI
from api_routes import router

app = FastAPI(title="Intro. to AI lab 1: 8-puzzle solver")

app.include_router("/", router)


@app.get("/health")
def health():
    return {"status": "Ok"}
