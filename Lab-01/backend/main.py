from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from api_routes import router

app = FastAPI(title="Intro. to AI lab 1: 8-puzzle solver")

app.include_router(router)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:4200"],
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/health")
def health():
    return {"status": "Ok"}
