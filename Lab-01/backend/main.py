from fastapi import FastAPI
from api_routes import router

app = FastAPI()

app.mount("/", router)
