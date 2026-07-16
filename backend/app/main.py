from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.routers import auth, users, task, chat



import app.models  # noqa: F401
from app.db import engine, Base
from app.routers import auth

Base.metadata.create_all(engine)

app = FastAPI(title="Task Management API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(users.router)
app.include_router(task.router)
app.include_router(chat.router)



@app.get("/")
def root():
    return {"message": "Task Management API"}