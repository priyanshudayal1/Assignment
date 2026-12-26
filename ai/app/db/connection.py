import psycopg
from pgvector.psycopg import register_vector

from app.core.config import get_settings


def connect() -> psycopg.Connection:
    connection = psycopg.connect(get_settings().database_url)
    register_vector(connection)
    return connection
