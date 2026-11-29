import sqlite3
import os

DB_DIR = os.getenv("DB_DIR", os.path.dirname(__file__))
os.makedirs(DB_DIR, exist_ok=True)
DB_FILE = os.path.join(DB_DIR, "tasks.db")

def get_db_connection():
    conn = sqlite3.connect(DB_FILE)
    conn.row_factory = sqlite3.Row
    return conn

def init_db():
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS tasks (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            title TEXT NOT NULL,
            description TEXT DEFAULT '',
            category TEXT DEFAULT 'General',
            priority TEXT DEFAULT 'Medium',
            completed BOOLEAN DEFAULT 0,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    """)
    conn.commit()

    # Seed sample tasks if table is empty
    cursor.execute("SELECT COUNT(*) FROM tasks")
    count = cursor.fetchone()[0]
    if count == 0:
        sample_tasks = [
            ("Set up FastAPI Backend", "Build REST API with endpoints and SQLite persistence.", "Work", "High", 1),
            ("Build React Vite Frontend", "Create modern UI with category filters and status toggles.", "Work", "High", 1),
            ("Buy Groceries", "Almond milk, coffee beans, fresh fruit, and oat bread.", "Personal", "Medium", 0),
            ("Explore AI Agent Workflows", "Read the documentation on building intelligent agents.", "Learning", "Low", 0),
        ]
        cursor.executemany("""
            INSERT INTO tasks (title, description, category, priority, completed)
            VALUES (?, ?, ?, ?, ?)
        """, sample_tasks)
        conn.commit()
    conn.close()

