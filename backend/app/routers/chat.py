from datetime import datetime

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from google import genai

from app.db import get_db
from app.models.task import Task
from app.models.user import User
from app.schemas.chat import ChatRequest, ChatResponse
from app.core.config import settings
from app.routers.auth import get_current_user

router = APIRouter(prefix="/chat", tags=["chat"])


def build_context(db: Session) -> str:
    tasks = db.query(Task).order_by(Task.id).all()
    today = datetime.now().strftime("%Y-%m-%d")
    lines = [f"Tanggal hari ini: {today}", "", "Daftar task:"]
    if not tasks:
        lines.append("(belum ada task)")
    for t in tasks:
        assignee = t.assignee.name if t.assignee else "belum ada"
        deadline = t.deadline.strftime("%Y-%m-%d %H:%M") if t.deadline else "tidak ada"
        lines.append(
            f"- ID {t.id} | Judul: {t.title} | Status: {t.status} "
            f"| Deadline: {deadline} | Assignee: {assignee} "
            f"| Deskripsi: {t.description or '-'}"
        )
    return "\n".join(lines)


@router.post("", response_model=ChatResponse)
def chat(payload: ChatRequest, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    if not settings.gemini_api_key:
        return ChatResponse(answer="Fitur chatbot belum dikonfigurasi. Set GEMINI_API_KEY di file .env untuk mengaktifkannya.")

    context = build_context(db)
    prompt = (
        "Kamu adalah asisten untuk aplikasi manajemen task. "
        "Jawab pertanyaan user HANYA berdasarkan data task di bawah ini. "
        "Jika informasinya tidak ada, katakan dengan jujur. "
        "Jawab singkat dan jelas dalam Bahasa Indonesia.\n\n"
        f"{context}\n\n"
        f"Pertanyaan user: {payload.question}"
    )

    try:
        client = genai.Client(api_key=settings.gemini_api_key)
        response = client.models.generate_content(
            model="gemini-flash-lite-latest",
            contents=prompt,
        )
        return ChatResponse(answer=response.text)
    except Exception as e:
        raise HTTPException(status.HTTP_502_BAD_GATEWAY, f"Gagal menghubungi layanan AI: {e}")