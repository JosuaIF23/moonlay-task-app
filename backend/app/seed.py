import app.models 

from app.db import SessionLocal, engine,  Base
from app.models.user import User
from app.core.security import hash_password

SEED_USERS = [
    {"name": "Refly Ananda", "username": "refly", "password": "password123"},
    {"name": "Josua Silalahi", "username": "josua", "password": "password456"},
    {"name": "Joy Lestari", "username": "joy", "password": "123password456"},
]


def seed():
    Base.metadata.create_all(engine) 
    db = SessionLocal()
    try:
        created = 0
        for u in SEED_USERS:
            already = db.query(User).filter(User.username == u["username"]).first()
            if already:
                print(f"lewati: '{u['username']}' sudah ada")
                continue
            db.add(User(
                name=u["name"],
                username=u["username"],
                password_hash=hash_password(u["password"]),
            ))
            created += 1
        db.commit()
        print(f"Selesai. {created} user baru dibuat.")
    finally:
        db.close()


if __name__ == "__main__":
    seed()
    
    
    
