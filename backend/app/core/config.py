from dotenv import load_dotenv
import os

# Load environment variables from .env file
load_dotenv()

class Settings:
    # Database
    DB_HOST: str = os.getenv("DB_HOST", "localhost")
    DB_PORT: str = os.getenv("DB_PORT", "3306")
    DB_USER: str = os.getenv("DB_USER", "root")
    DB_PASSWORD: str = os.getenv("DB_PASSWORD", "")
    DB_NAME: str = os.getenv("DB_NAME", "vydhya_db")

    # JWT
    SECRET_KEY: str = os.getenv("SECRET_KEY", "fallback_secret_key")
    ALGORITHM: str = os.getenv("ALGORITHM", "HS256")
    ACCESS_TOKEN_EXPIRE_MINUTES: int = int(
        os.getenv("ACCESS_TOKEN_EXPIRE_MINUTES", "1440")
    )

    @property
    def DATABASE_URL(self) -> str:
        # If DATABASE_URL is set (e.g. sqlite:///./vydhya.db) it wins over the MySQL settings
        override = os.getenv("DATABASE_URL")
        if override:
            # Supabase gives "postgresql://..." - SQLAlchemy needs the driver name too
            if override.startswith("postgres://"):
                override = override.replace("postgres://", "postgresql+psycopg://", 1)
            elif override.startswith("postgresql://"):
                override = override.replace("postgresql://", "postgresql+psycopg://", 1)
            return override
        return (
            f"mysql+pymysql://{self.DB_USER}:{self.DB_PASSWORD}"
            f"@{self.DB_HOST}:{self.DB_PORT}/{self.DB_NAME}"
        )

# Single settings instance used across the entire app
settings = Settings()