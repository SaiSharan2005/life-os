"""
Seed Script — Networks Task List (Wednesday Schedule)
Inserts all 37 Networks study tasks into the database, linked to Phase Goals and a Master Project.
Each task is scheduled for consecutive Wednesdays.
Run from the backend/ directory:
    python scripts/seed_networks_tasks.py
"""
import sqlite3
from datetime import datetime, timedelta, timezone

DB_PATH = "./pos.db"

# ── Structured Networks Plan ──────────────────────────────────────────────────
NETWORKS_PLAN = [
    {
        "phase": 1,
        "goal_title": "Phase 1: Networking Fundamentals",
        "description": "OSI & TCP/IP Models",
        "tasks": [
            ("OSI Model — 7 Layers", "Physical, Data Link, Network, Transport, Session, Presentation, Application", "Networking Fundamentals", "high", "Mnemonic: Please Do Not Throw Sausage Pizza Away"),
            ("TCP/IP Model — 4 Layers", "Network Access, Internet, Transport, Application", "Networking Fundamentals", "high", "Know how it maps to OSI"),
            ("IP Addressing", "IPv4, IPv6, public/private, subnetting basics", "Networking Fundamentals", "high", ""),
            ("Subnet Mask & CIDR", "CIDR notation /24, /16, calculate hosts", "Networking Fundamentals", "high", ""),
            ("MAC Address", "Layer 2 addressing, ARP protocol", "Networking Fundamentals", "high", ""),
        ]
    },
    {
        "phase": 2,
        "goal_title": "Phase 2: Core Protocols",
        "description": "Essential network protocols",
        "tasks": [
            ("HTTP vs HTTPS", "Port 80/443, SSL/TLS handshake, certificate", "Core Protocols", "high", "DEEPLY IMPORTANT — you build APIs"),
            ("HTTP/1.1 vs HTTP/2 vs HTTP/3", "Multiplexing, QUIC, header compression", "Core Protocols", "high", ""),
            ("HTTP Methods", "GET, POST, PUT, PATCH, DELETE, HEAD, OPTIONS", "Core Protocols", "high", "Know when to use each"),
            ("HTTP Status Codes", "1xx, 2xx, 3xx, 4xx, 5xx — key ones per group", "Core Protocols", "high", "200, 201, 301, 400, 401, 403, 404, 409, 500, 503"),
            ("TCP vs UDP", "Connection, reliability, ordering, use cases", "Core Protocols", "high", "MOST ASKED CN question"),
            ("TCP 3-Way Handshake", "SYN → SYN-ACK → ACK", "Core Protocols", "high", "Draw it"),
            ("TCP 4-Way Termination", "FIN → FIN-ACK → FIN → FIN-ACK", "Core Protocols", "high", ""),
            ("DNS", "Resolution chain: browser → OS → resolver → root → TLD → auth", "Core Protocols", "high", "What happens when you type google.com"),
            ("DNS Record Types", "A, AAAA, CNAME, MX, TXT, NS", "Core Protocols", "high", ""),
            ("DHCP", "Dynamic IP assignment, DORA process", "Core Protocols", "high", ""),
        ]
    },
    {
        "phase": 3,
        "goal_title": "Phase 3: Web & Application Layer",
        "description": "Web Protocols & Security",
        "tasks": [
            ("REST API Principles", "Stateless, resources, HTTP methods, JSON", "Web Layer", "high", "You already build these!"),
            ("REST vs GraphQL vs gRPC", "When to use each, trade-offs", "Web Layer", "high", ""),
            ("Cookies", "Set-Cookie header, path, domain, expires, HttpOnly", "Web Layer", "high", ""),
            ("Sessions", "Server-side session store, session ID in cookie", "Web Layer", "high", ""),
            ("JWT", "Header.Payload.Signature, stateless auth, refresh", "Web Layer", "high", "YOU ALREADY USE THIS — go deep"),
            ("OAuth 2.0", "Authorization code flow, access token, refresh token", "Web Layer", "high", "Know the flow diagram"),
            ("CORS", "Cross-Origin Resource Sharing, preflight, headers", "Web Layer", "high", "You hit this in frontend dev"),
            ("SSL / TLS Handshake", "Certificate, asymmetric → symmetric key exchange", "Web Layer", "high", ""),
            ("WebSockets", "Persistent bidirectional connection, upgrade header", "Web Layer", "high", "Real-time use cases"),
            ("Long Polling vs SSE vs WS", "Differences, trade-offs, use cases", "Web Layer", "high", ""),
        ]
    },
    {
        "phase": 4,
        "goal_title": "Phase 4: Reliability & Performance",
        "description": "Network Performance",
        "tasks": [
            ("CDN", "Content delivery, edge caching, latency reduction", "Reliability", "high", ""),
            ("Load Balancer", "Round robin, least connections, IP hash", "Reliability", "high", ""),
            ("Reverse Proxy", "Nginx, request routing, SSL termination", "Reliability", "high", ""),
            ("Rate Limiting", "Token bucket, leaky bucket, sliding window", "Reliability", "high", ""),
            ("TCP Flow Control", "Sliding window protocol", "Reliability", "high", ""),
            ("TCP Congestion Control", "Slow start, congestion avoidance, AIMD", "Reliability", "high", ""),
            ("Network Security", "Firewalls, DDoS, XSS, CSRF, SQL Injection basics", "Reliability", "high", ""),
        ]
    },
    {
        "phase": 5,
        "goal_title": "Phase 5: System Design Adjacent",
        "description": "Important Concepts",
        "tasks": [
            ("Latency vs Throughput", "Definitions, trade-offs", "System Design", "high", ""),
            ("CAP Theorem", "Consistency vs Availability in network partitions", "System Design", "high", ""),
            ("Consistent Hashing", "Used in distributed caches and load balancing", "System Design", "high", ""),
            ("Caching Strategies", "Cache-aside, write-through, write-back, eviction", "System Design", "high", "LRU, LFU"),
            ("Message Queues", "Kafka, RabbitMQ, pub-sub, async decoupling", "System Design", "high", "Relevant to your backend work"),
        ]
    }
]

def get_next_wednesday(date):
    """Finds the next Wednesday (or today if today is Wednesday)."""
    days_ahead = 2 - date.weekday()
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
    cur.execute("SELECT id FROM projects WHERE LOWER(name) LIKE '%networks mastery%' AND user_id=? AND is_deleted=0 LIMIT 1", (user_id,))
    row = cur.fetchone()
    if row:
        project_id = row[0]
        print(f"✅  Found existing project id={project_id}")
    else:
        cur.execute("""
            INSERT INTO projects (name, description, icon, color, status, priority, progress, user_id, is_pinned, is_deleted, created_at, updated_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        """, ("Networks Mastery 🌐", "Complete Networking curriculum — 37 weeks", "🌐", "#0ea5e9", "active", "high", 0, user_id, 0, 0, now_str, now_str))
        project_id = cur.lastrowid
        print(f"✅  Created new project 'Networks Mastery 🌐' id={project_id}")

    # Check for existing tasks to skip duplicates
    cur.execute("SELECT title FROM tasks WHERE project_id=? AND user_id=? AND is_deleted=0", (project_id, user_id))
    existing_titles = {r[0] for r in cur.fetchall()}

    inserted_tasks = 0
    skipped_tasks = 0
    
    # Calculate the very first Wednesday
    next_wednesday = get_next_wednesday(now)
    current_task_index = 0

    # 3. Iterate over phases to create Goals and Tasks
    for phase_data in NETWORKS_PLAN:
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

            # Calculate exact Wednesday date for this specific task
            task_due_date = next_wednesday + timedelta(weeks=current_task_index)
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
    print(f"   Project, Goals, and exactly ONE Task per Wednesday are now populated!")

if __name__ == "__main__":
    main()
