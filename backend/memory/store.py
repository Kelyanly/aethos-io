from __future__ import annotations

import sqlite3
from pathlib import Path


class MemoryStore:
    def __init__(self, db_path: str | Path) -> None:
        self.db_path = Path(db_path)
        self.db_path.parent.mkdir(parents=True, exist_ok=True)
        self.conn = sqlite3.connect(self.db_path, check_same_thread=False)
        self.conn.row_factory = sqlite3.Row
        self._init_schema()

    def _init_schema(self) -> None:
        cursor = self.conn.cursor()
        cursor.executescript(
            """
            CREATE TABLE IF NOT EXISTS memories (
              id INTEGER PRIMARY KEY AUTOINCREMENT,
              agent_id TEXT NOT NULL,
              summary TEXT NOT NULL,
              created_at TEXT NOT NULL
            );

            CREATE TABLE IF NOT EXISTS events (
              id TEXT PRIMARY KEY,
              event_type TEXT NOT NULL,
              title TEXT NOT NULL,
              description TEXT NOT NULL,
              created_at TEXT NOT NULL
            );

            CREATE TABLE IF NOT EXISTS conversations (
              id TEXT PRIMARY KEY,
              topic TEXT NOT NULL,
              participants TEXT NOT NULL,
              payload_json TEXT NOT NULL,
              created_at TEXT NOT NULL
            );
            """
        )
        self.conn.commit()

    def add_memory(self, agent_id: str, summary: str, created_at: str) -> None:
        self.conn.execute(
            "INSERT INTO memories(agent_id, summary, created_at) VALUES (?, ?, ?)",
            (agent_id, summary, created_at),
        )
        self.conn.commit()

    def list_recent_memories(self, agent_id: str, limit: int = 8) -> list[str]:
        rows = self.conn.execute(
            """
            SELECT summary
            FROM memories
            WHERE agent_id = ?
            ORDER BY id DESC
            LIMIT ?
            """,
            (agent_id, limit),
        ).fetchall()
        return [str(row["summary"]) for row in rows]

    def add_event(
        self,
        event_id: str,
        event_type: str,
        title: str,
        description: str,
        created_at: str,
    ) -> None:
        self.conn.execute(
            """
            INSERT OR REPLACE INTO events(id, event_type, title, description, created_at)
            VALUES (?, ?, ?, ?, ?)
            """,
            (event_id, event_type, title, description, created_at),
        )
        self.conn.commit()

    def add_conversation(
        self,
        conversation_id: str,
        topic: str,
        participants: str,
        payload_json: str,
        created_at: str,
    ) -> None:
        self.conn.execute(
            """
            INSERT OR REPLACE INTO conversations(id, topic, participants, payload_json, created_at)
            VALUES (?, ?, ?, ?, ?)
            """,
            (conversation_id, topic, participants, payload_json, created_at),
        )
        self.conn.commit()

