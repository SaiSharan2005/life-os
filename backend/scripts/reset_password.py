import asyncio
import sys
import os

# Add the backend root directory to Python's sys.path so we can import 'app'
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from app.database import AsyncSessionLocal
from app.repositories.user_repo import UserRepository
from app.core.security import hash_password

async def reset_password(email: str, new_password: str):
    async with AsyncSessionLocal() as db:
        user_repo = UserRepository(db)
        user = await user_repo.get_by_email(email)
        
        if not user:
            print(f"Error: User with email '{email}' not found.")
            return

        # Hash the new password and save it
        user.hashed_password = hash_password(new_password)
        await db.commit()
        print(f"Success: Password for '{email}' has been updated successfully.")

if __name__ == "__main__":
    if len(sys.argv) != 3:
        print("Usage: python scripts/reset_password.py <email> <new_password>")
        sys.exit(1)

    user_email = sys.argv[1]
    user_new_password = sys.argv[2]
    
    asyncio.run(reset_password(user_email, user_new_password))
