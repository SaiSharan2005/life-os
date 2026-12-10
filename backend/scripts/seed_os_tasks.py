"""
Seed Script — OS Task List (Friday Schedule)
Inserts all 37 OS study tasks into the database, linked to Phase Goals and a Master Project.
Each task is scheduled for consecutive Fridays.
Run from the backend/ directory:
    python scripts/seed_os_tasks.py
"""
import sqlite3
from datetime import datetime, timedelta, timezone

DB_PATH = "./pos.db"

# ── Structured OS Plan ────────────────────────────────────────────────────────
OS_PLAN = [
    {
        "phase": 1,
        "goal_title": "Phase 1: OS Basics",
        "description": "Foundation Concepts",
        "tasks": [
            ("What is an OS?", "Kernel, user space, system calls", "OS Basics", "high", ""),
            ("Process vs Thread", "PCB, TCB, shared vs private memory", "OS Basics", "high", "MOST ASKED OS question"),
            ("Process States", "New → Ready → Running → Waiting → Terminated", "OS Basics", "high", "Draw the state diagram"),
            ("Context Switching", "Save/restore CPU state, overhead", "OS Basics", "high", ""),
            ("System Calls", "Fork, exec, wait, exit — Unix process model", "OS Basics", "high", ""),
            ("Multiprocessing vs Multithreading", "Trade-offs, when to use each", "OS Basics", "high", ""),
        ]
    },
    {
        "phase": 2,
        "goal_title": "Phase 2: CPU Scheduling",
        "description": "Scheduling Algorithms",
        "tasks": [
            ("FCFS", "First Come First Serve, convoy effect", "CPU Scheduling", "high", ""),
            ("SJF / SRTF", "Shortest Job First, preemptive variant", "CPU Scheduling", "high", ""),
            ("Round Robin", "Time quantum, preemption, fairness", "CPU Scheduling", "high", ""),
            ("Priority Scheduling", "Preemptive + non-preemptive, starvation issue", "CPU Scheduling", "high", ""),
            ("Multilevel Queue", "Different queues for different process types", "CPU Scheduling", "high", ""),
            ("Throughput, Turnaround, Waiting Time", "Key metrics to compare schedulers", "CPU Scheduling", "high", "Calculate for given examples"),
        ]
    },
    {
        "phase": 3,
        "goal_title": "Phase 3: Memory Management",
        "description": "Memory Concepts",
        "tasks": [
            ("Stack vs Heap Memory", "Stack: function calls, auto free. Heap: dynamic alloc", "Memory Management", "high", "ASKED EVERYWHERE"),
            ("Memory Layout of Process", "Text, Data, BSS, Heap, Stack segments", "Memory Management", "high", ""),
            ("Virtual Memory", "Why it exists, benefits, address translation", "Memory Management", "high", ""),
            ("Paging", "Page table, page size, TLB", "Memory Management", "high", ""),
            ("Segmentation", "Logical segments vs physical frames", "Memory Management", "high", ""),
            ("Page Replacement Algorithms", "FIFO, LRU, Optimal, Clock algorithm", "Memory Management", "high", "Know LRU well"),
            ("Thrashing", "Too many page faults, OS spending all time in I/O", "Memory Management", "high", ""),
            ("Memory Fragmentation", "Internal vs External fragmentation", "Memory Management", "high", ""),
        ]
    },
    {
        "phase": 4,
        "goal_title": "Phase 4: Deadlocks",
        "description": "Deadlock Theory",
        "tasks": [
            ("4 Conditions for Deadlock", "Mutual excl, Hold & wait, No preemption, Circular wait", "Deadlocks", "high", "All 4 must be present"),
            ("Deadlock Prevention", "Negate one of the 4 conditions", "Deadlocks", "high", ""),
            ("Deadlock Avoidance", "Banker's algorithm", "Deadlocks", "high", ""),
            ("Deadlock Detection", "Wait-for graph, resource allocation graph", "Deadlocks", "high", ""),
            ("Deadlock Recovery", "Kill process or preempt resources", "Deadlocks", "high", ""),
        ]
    },
    {
        "phase": 5,
        "goal_title": "Phase 5: Synchronization",
        "description": "Concurrency Primitives",
        "tasks": [
            ("Race Condition", "Shared resource + no synchronization = problem", "Synchronization", "high", "Give code example"),
            ("Critical Section", "Code region accessing shared resource", "Synchronization", "high", ""),
            ("Mutex", "Binary lock, only owner can unlock", "Synchronization", "high", "ASKED OFTEN"),
            ("Semaphore", "Counting semaphore, binary semaphore", "Synchronization", "high", "ASKED OFTEN"),
            ("Mutex vs Semaphore", "Ownership, use cases, differences", "Synchronization", "high", "Distinguish clearly"),
            ("Monitor", "High-level sync construct with condition variables", "Synchronization", "high", "Java synchronized"),
            ("Producer-Consumer Problem", "Classic sync problem with semaphores", "Synchronization", "high", ""),
            ("Readers-Writers Problem", "Read lock vs write lock", "Synchronization", "high", ""),
            ("Dining Philosophers", "Classic deadlock illustration", "Synchronization", "high", ""),
        ]
    },
    {
        "phase": 6,
        "goal_title": "Phase 6: File Systems & I/O",
        "description": "File Systems",
        "tasks": [
            ("File System Basics", "Inodes, directories, file descriptors", "File Systems & I/O", "high", ""),
            ("Disk Scheduling", "FCFS, SSTF, SCAN, C-SCAN", "File Systems & I/O", "high", ""),
            ("I/O Buffering", "Why buffering improves I/O performance", "File Systems & I/O", "high", ""),
        ]
    }
]

def get_next_friday(date):
    """Finds the next Friday (or today if today is Friday)."""
    # 0 = Monday, 1 = Tuesday, 2 = Wednesday, 3 = Thursday, 4 = Friday
    days_ahead = 4 - date.weekday()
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
    cur.execute("SELECT id FROM projects WHERE LOWER(name) LIKE '%os mastery%' AND user_id=? AND is_deleted=0 LIMIT 1", (user_id,))
    row = cur.fetchone()
    if row:
        project_id = row[0]
        print(f"✅  Found existing project id={project_id}")
    else:
        cur.execute("""
            INSERT INTO projects (name, description, icon, color, status, priority, progress, user_id, is_pinned, is_deleted, created_at, updated_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        """, ("OS Mastery ⚙️", "Complete Operating Systems curriculum — 37 weeks", "⚙️", "#eab308", "active", "high", 0, user_id, 0, 0, now_str, now_str))
        project_id = cur.lastrowid
        print(f"✅  Created new project 'OS Mastery ⚙️' id={project_id}")

    # Check for existing tasks to skip duplicates
    cur.execute("SELECT title FROM tasks WHERE project_id=? AND user_id=? AND is_deleted=0", (project_id, user_id))
    existing_titles = {r[0] for r in cur.fetchall()}

    inserted_tasks = 0
    skipped_tasks = 0
    
    # Calculate the very first Friday
    next_friday = get_next_friday(now)
    current_task_index = 0

    # 3. Iterate over phases to create Goals and Tasks
    for phase_data in OS_PLAN:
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

            # Calculate exact Friday date for this specific task
            task_due_date = next_friday + timedelta(weeks=current_task_index)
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
    print(f"   Project, Goals, and exactly ONE Task per Friday are now populated!")

if __name__ == "__main__":
    main()
