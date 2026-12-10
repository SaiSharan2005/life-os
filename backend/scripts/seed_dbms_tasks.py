"""
Seed Script — DBMS Task List (Monday Schedule)
Inserts all 59 DBMS study tasks into the database, linked to Phase Goals and a Master Project.
Each task is scheduled for consecutive Mondays.
Run from the backend/ directory:
    python scripts/seed_dbms_tasks.py
"""
import sqlite3
from datetime import datetime, timedelta, timezone

DB_PATH = "./pos.db"

# ── Structured DBMS Plan ──────────────────────────────────────────────────────
DBMS_PLAN = [
    {
        "phase": 1,
        "goal_title": "Phase 1: DBMS Fundamentals",
        "description": "Keys & Basics",
        "tasks": [
            ("DBMS Introduction", "What is DBMS, RDBMS vs DBMS, advantages", "DBMS Fundamentals", "high", ""),
            ("Primary Key", "Unique + Not Null, purpose in tables", "DBMS Fundamentals", "high", ""),
            ("Foreign Key", "Referential integrity, CASCADE, SET NULL", "DBMS Fundamentals", "high", ""),
            ("Candidate Key", "Minimal superkey, multiple candidates possible", "DBMS Fundamentals", "high", ""),
            ("Composite Key", "Multiple columns together as key", "DBMS Fundamentals", "high", ""),
            ("Super Key", "Any set of attributes that uniquely identifies row", "DBMS Fundamentals", "high", ""),
            ("Unique Key", "Like PK but allows NULLs", "DBMS Fundamentals", "high", ""),
            ("ER Diagrams", "Entity, Attribute, Relationship, Cardinality", "DBMS Fundamentals", "high", "Draw one from scratch"),
        ]
    },
    {
        "phase": 2,
        "goal_title": "Phase 2: SQL Queries",
        "description": "Joins & Queries",
        "tasks": [
            ("SELECT, WHERE, ORDER BY", "Basic query structure, filtering, sorting", "SQL Queries", "high", ""),
            ("GROUP BY + HAVING", "Aggregate + filter on groups", "SQL Queries", "high", "HAVING vs WHERE distinction"),
            ("INNER JOIN", "Only matching rows from both tables", "SQL Queries", "high", ""),
            ("LEFT JOIN", "All rows from left + matched from right", "SQL Queries", "high", ""),
            ("RIGHT JOIN", "All rows from right + matched from left", "SQL Queries", "high", ""),
            ("FULL OUTER JOIN", "All rows from both tables", "SQL Queries", "high", ""),
            ("SELF JOIN", "Join table with itself", "SQL Queries", "high", "e.g. employee-manager"),
            ("CROSS JOIN", "Cartesian product", "SQL Queries", "high", "Know when it appears"),
            ("Subqueries", "Correlated vs non-correlated subqueries", "SQL Queries", "high", ""),
            ("Aggregate Functions", "COUNT, SUM, AVG, MAX, MIN", "SQL Queries", "high", ""),
            ("Window Functions", "ROW_NUMBER, RANK, DENSE_RANK, LEAD, LAG", "SQL Queries", "high", "Frequently asked in companies"),
            ("UNION vs UNION ALL", "Difference in duplicates handling", "SQL Queries", "high", ""),
            ("WITH (CTE)", "Common Table Expressions for readability", "SQL Queries", "high", "Modern SQL must-know"),
        ]
    },
    {
        "phase": 3,
        "goal_title": "Phase 3: Indexing & Performance",
        "description": "Indexing",
        "tasks": [
            ("What is an Index?", "B-Tree structure, how it speeds queries", "Indexing & Performance", "high", ""),
            ("Clustered Index", "Data physically sorted by this index", "Indexing & Performance", "high", ""),
            ("Non-Clustered Index", "Separate structure pointing to data", "Indexing & Performance", "high", ""),
            ("B-Tree Index", "Balanced tree, O(log n) lookup", "Indexing & Performance", "high", ""),
            ("Hash Index", "O(1) exact lookups, no range queries", "Indexing & Performance", "high", ""),
            ("Composite Index", "Multi-column index, column order matters", "Indexing & Performance", "high", "Left-prefix rule"),
            ("Too Many Indexes = Bad", "Write overhead, storage cost, maintenance", "Indexing & Performance", "high", "Trade-offs question"),
            ("Covering Index", "Query fully satisfied from index", "Indexing & Performance", "high", ""),
            ("EXPLAIN / Query Plan", "Read execution plans, identify seq scans", "Indexing & Performance", "high", "EXPLAIN ANALYZE in PostgreSQL"),
        ]
    },
    {
        "phase": 4,
        "goal_title": "Phase 4: Normalization",
        "description": "Normal Forms",
        "tasks": [
            ("Why Normalize?", "Reduce redundancy, avoid anomalies", "Normalization", "high", ""),
            ("1NF", "Atomic values, no repeating groups", "Normalization", "high", ""),
            ("2NF", "1NF + no partial dependency on composite PK", "Normalization", "high", ""),
            ("3NF", "2NF + no transitive dependency", "Normalization", "high", ""),
            ("BCNF", "Stronger 3NF — every determinant is candidate key", "Normalization", "high", ""),
            ("Denormalization", "When to deliberately add redundancy for perf", "Normalization", "high", "Real-world skill"),
            ("Update / Delete Anomalies", "What goes wrong without normalization", "Normalization", "high", ""),
        ]
    },
    {
        "phase": 5,
        "goal_title": "Phase 5: Transactions & ACID",
        "description": "Transactions",
        "tasks": [
            ("What is a Transaction?", "Atomic unit of work, BEGIN/COMMIT/ROLLBACK", "Transactions & ACID", "high", ""),
            ("Atomicity", "All or nothing — no partial commit", "Transactions & ACID", "high", ""),
            ("Consistency", "DB moves from one valid state to another", "Transactions & ACID", "high", ""),
            ("Isolation", "Concurrent transactions don't see each other's dirty data", "Transactions & ACID", "high", ""),
            ("Durability", "Committed data survives crashes (WAL, redo log)", "Transactions & ACID", "high", ""),
            ("Dirty Read", "Reading uncommitted changes of another txn", "Transactions & ACID", "high", ""),
            ("Non-Repeatable Read", "Same row returns different value in same txn", "Transactions & ACID", "high", ""),
            ("Phantom Read", "New rows appear in repeated range query", "Transactions & ACID", "high", ""),
            ("Isolation Levels", "Read Uncommitted → Read Committed → RR → Serializable", "Transactions & ACID", "high", "Map each to anomalies"),
            ("Deadlock", "Circular wait, detection, prevention strategies", "Transactions & ACID", "high", ""),
            ("Two-Phase Locking (2PL)", "Growing phase + shrinking phase", "Transactions & ACID", "high", ""),
            ("MVCC", "Multi-version concurrency control (PostgreSQL uses this)", "Transactions & ACID", "high", "You use PostgreSQL!"),
        ]
    },
    {
        "phase": 6,
        "goal_title": "Phase 6: Advanced DBMS",
        "description": "Extras",
        "tasks": [
            ("SQL vs NoSQL", "When to use each, trade-offs", "Advanced DBMS", "high", "Very common interview Q"),
            ("CAP Theorem", "Consistency, Availability, Partition Tolerance", "Advanced DBMS", "high", ""),
            ("Sharding", "Horizontal partitioning, shard keys", "Advanced DBMS", "high", ""),
            ("Replication", "Master-slave, multi-master, read replicas", "Advanced DBMS", "high", ""),
            ("Connection Pooling", "Why important, pgBouncer, Spring datasource config", "Advanced DBMS", "high", "You use Spring Boot!"),
            ("Stored Procedures", "Precompiled SQL, advantages and disadvantages", "Advanced DBMS", "high", ""),
            ("Triggers", "BEFORE/AFTER INSERT/UPDATE/DELETE", "Advanced DBMS", "high", ""),
            ("Views", "Virtual table, updatable views", "Advanced DBMS", "high", ""),
            ("Partitioning", "Range, list, hash partitioning", "Advanced DBMS", "high", ""),
            ("Full-Text Search", "tsvector, tsquery in PostgreSQL", "Advanced DBMS", "high", "Useful for your projects"),
        ]
    }
]

def get_next_monday(date):
    """Finds the next Monday (or today if today is Monday)."""
    # 0 = Monday, 1 = Tuesday, ..., 6 = Sunday
    days_ahead = 0 - date.weekday()
    if days_ahead < 0: # Target day already happened this week
        days_ahead += 7
    return date + timedelta(days=days_ahead)

def main():
    conn = sqlite3.connect(DB_PATH)
    cur = conn.cursor()

    # 1. Find user
    cur.execute("SELECT id FROM users LIMIT 1")
    row = cur.fetchone()
    if not row:
        print("❌  No users found. Please log in first.")
        conn.close()
        return
    user_id = row[0]
    print(f"✅  Found user id={user_id}")

    now = datetime.now(timezone.utc) if hasattr(datetime, "now") else datetime.utcnow()
    now_str = now.isoformat()

    # 2. Find or Create the Main Project
    cur.execute("SELECT id FROM projects WHERE LOWER(name) LIKE '%dbms mastery%' AND user_id=? AND is_deleted=0 LIMIT 1", (user_id,))
    row = cur.fetchone()
    if row:
        project_id = row[0]
        print(f"✅  Found existing project id={project_id}")
    else:
        cur.execute("""
            INSERT INTO projects (name, description, icon, color, status, priority, progress, user_id, is_pinned, is_deleted, created_at, updated_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        """, ("DBMS Mastery 🗄️", "Complete DBMS curriculum — 59 weeks", "🗄️", "#f97316", "active", "high", 0, user_id, 0, 0, now_str, now_str))
        project_id = cur.lastrowid
        print(f"✅  Created new project 'DBMS Mastery 🗄️' id={project_id}")

    # Check for existing tasks to skip duplicates
    cur.execute("SELECT title FROM tasks WHERE project_id=? AND user_id=? AND is_deleted=0", (project_id, user_id))
    existing_titles = {r[0] for r in cur.fetchall()}

    inserted_tasks = 0
    skipped_tasks = 0
    
    # Calculate the very first Monday
    next_monday = get_next_monday(now)
    current_task_index = 0

    # 3. Iterate over phases to create Goals and Tasks
    for phase_data in DBMS_PLAN:
        goal_title = phase_data["goal_title"]
        description = phase_data["description"]
        tasks = phase_data["tasks"]

        # Check if Goal exists
        cur.execute("SELECT id FROM goals WHERE title=? AND user_id=? AND is_deleted=0 LIMIT 1", (goal_title, user_id))
        row = cur.fetchone()
        if row:
            goal_id = row[0]
        else:
            # Create Goal (setting type to longterm since it spans many weeks)
            cur.execute("""
                INSERT INTO goals (title, description, type, status, priority, progress, user_id, is_deleted, created_at, updated_at)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """, (goal_title, description, "longterm", "active", "high", 0, user_id, 0, now_str, now_str))
            goal_id = cur.lastrowid
            
            # Link Goal to Project
            cur.execute("INSERT INTO goal_projects (goal_id, project_id) VALUES (?, ?)", (goal_id, project_id))

        # Insert Tasks for this phase
        for title, task_desc, category, priority, notes in tasks:
            if title in existing_titles:
                skipped_tasks += 1
                current_task_index += 1
                continue

            # Calculate exact Monday date for this specific task
            task_due_date = next_monday + timedelta(weeks=current_task_index)
            # Standardize time to 5:00 PM for the due date
            task_due_date = task_due_date.replace(hour=17, minute=0, second=0, microsecond=0)
            due_date_str = task_due_date.isoformat()

            cur.execute("""
                INSERT INTO tasks 
                    (title, description, project_id, user_id, status, priority, category, due_date, notes, is_recurring, is_pinned, is_deleted, created_at, updated_at)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 0, 0, 0, ?, ?)
            """, (title, task_desc, project_id, user_id, "todo", priority, category, due_date_str, notes if notes else None, now_str, now_str))
            task_id = cur.lastrowid
            
            # Link Task to Goal
            cur.execute("INSERT INTO goal_tasks (goal_id, task_id) VALUES (?, ?)", (goal_id, task_id))
            
            inserted_tasks += 1
            current_task_index += 1

    conn.commit()
    conn.close()

    print(f"\n🎉  Done! Inserted {inserted_tasks} tasks (linked to phase goals), skipped {skipped_tasks} duplicates.")
    print(f"   Project, Goals, and exactly ONE Task per Monday are now populated!")

if __name__ == "__main__":
    main()
