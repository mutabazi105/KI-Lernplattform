from sqlalchemy import text
from app.database.connection import engine, Base
import app.models


try:
    with engine.connect() as connection:
        result = connection.execute(text("SELECT DATABASE()"))
        print("Connected to database:", result.scalar())

    print("Registered tables:", list(Base.metadata.tables.keys()))

except Exception as e:
    print("Database connection failed:", e)