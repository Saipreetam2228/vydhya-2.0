from dotenv import load_dotenv
from urllib.parse import unquote, parse_qsl
import os
import re

from sqlalchemy.engine import URL

# Load environment variables from .env file
load_dotenv()

_HOST_RE = re.compile(r"^[A-Za-z0-9]([A-Za-z0-9-]{0,61}[A-Za-z0-9])?(\.[A-Za-z0-9]([A-Za-z0-9-]{0,61}[A-Za-z0-9])?)*$")


def _clean_database_url(raw: str) -> str:
    """
    Turns whatever was pasted into DATABASE_URL into a safe SQLAlchemy URL.
    - tolerates spaces, quotes, a pasted "DATABASE_URL=" prefix and [brackets]
    - splits at the LAST "@", so a password may contain @ # / : ? safely
    - adds the postgres driver name for Supabase-style addresses
    - fails with a clear message (never printing the password) if the host is bad
    """
    raw = raw.strip().strip('"').strip("'").strip()
    if raw.upper().startswith("DATABASE_URL="):
        raw = raw.split("=", 1)[1].strip().strip('"').strip("'")

    if raw.startswith("sqlite"):
        return raw
    if "://" not in raw:
        raise RuntimeError("DATABASE_URL must start with postgresql:// or sqlite:///")

    scheme, rest = raw.split("://", 1)
    if scheme in ("postgres", "postgresql"):
        scheme = "postgresql+psycopg"
    if "@" not in rest:
        return f"{scheme}://{rest}"

    userinfo, hostpart = rest.rsplit("@", 1)
    username, _, password = userinfo.partition(":")
    hostport, _, db_and_query = hostpart.partition("/")
    database, _, query = db_and_query.partition("?")
    host, _, port = hostport.partition(":")

    password = unquote(password)
    if password.startswith("[") and password.endswith("]"):
        password = password[1:-1]
    host = host.strip()

    if host and not _HOST_RE.match(host):
        raise RuntimeError(
            f"DATABASE_URL has an invalid server name: {host!r}. "
            "Copy the Session pooler address from Supabase again and make "
            "sure the password has no spaces, [ ] brackets or extra @."
        )
    if port and not port.isdigit():
        raise RuntimeError(f"DATABASE_URL has an invalid port: {port!r}")

    return URL.create(
        drivername=scheme,
        username=unquote(username) or None,
        password=password or None,
        host=host or None,
        port=int(port) if port else None,
        database=database or None,
        query=dict(parse_qsl(query)),
    ).render_as_string(hide_password=False)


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
        # If DATABASE_URL is set (sqlite or postgres) it wins over the MySQL settings
        override = os.getenv("DATABASE_URL")
        if override:
            return _clean_database_url(override)
        return (
            f"mysql+pymysql://{self.DB_USER}:{self.DB_PASSWORD}"
            f"@{self.DB_HOST}:{self.DB_PORT}/{self.DB_NAME}"
        )

    @property
    def DATABASE_DESCRIPTION(self) -> str:
        """Safe text for logs: no username, no password."""
        from sqlalchemy.engine import make_url
        try:
            u = make_url(self.DATABASE_URL)
            return f"{u.drivername} host={u.host} port={u.port} db={u.database}"
        except Exception:
            return "unreadable"


# Single settings instance used across the entire app
settings = Settings()
