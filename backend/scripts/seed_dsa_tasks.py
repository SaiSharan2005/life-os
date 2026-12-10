"""
Seed Script — DSA Task List (Weekly Goals & Due Dates)
Inserts all 105 DSA study tasks into the database, linked to Weekly Goals and a Master Project.
Run from the backend/ directory:
    python scripts/seed_dsa_tasks.py
"""
import sqlite3
from datetime import datetime, timedelta, timezone

DB_PATH = "./pos.db"

# ── Structured DSA Plan ──────────────────────────────────────────────────────
DSA_PLAN = [
    {
        "week": 1,
        "goal_title": "DSA Week 1: Arrays & Strings",
        "tasks": [
            ("Arrays Basics", "Indexing, traversal, insertion, deletion", "Arrays & Strings", "medium", "todo", "Traversal, Max/Min, Second Largest, Reverse, Rotate by K, Move Zeros, Remove Duplicates, Time & Space Complexity, Edge Cases, Two Pointer Introduction"),
            ("Prefix Sum", "1D prefix sum, range sum queries, 2D prefix sum", "Arrays & Strings", "medium", "todo", "Very frequent in interviews"),
            ("Two Pointers", "Opposite ends, same direction, fast/slow pointer", "Arrays & Strings", "medium", "todo", "Pattern: sorted array problems"),
            ("Sliding Window", "Fixed window, variable window, max/min in window", "Arrays & Strings", "high", "todo", "Key for substring problems"),
            ("Kadane's Algorithm", "Maximum subarray sum", "Arrays & Strings", "high", "todo", "Classic DP-ish trick"),
            ("String Manipulation", "Reverse, palindrome check, anagram, character frequency", "Arrays & Strings", "medium", "todo", "Very common warm-up questions"),
            ("Sorting Algorithms", "Bubble, selection, insertion, merge sort, quick sort", "Arrays & Strings", "high", "todo", "Know merge + quick well"),
            ("Binary Search", "Classic, on answer, rotated array, first/last occurrence", "Arrays & Strings", "high", "todo", "Learn to apply on non-trivial inputs"),
        ]
    },
    {
        "week": 2,
        "goal_title": "DSA Week 2: HashMap & HashSet",
        "tasks": [
            ("HashMap Basics", "Put, get, remove, iteration", "HashMap & HashSet", "medium", "todo", "Python dict / Java HashMap"),
            ("HashSet Basics", "Add, contains, remove, set operations", "HashMap & HashSet", "medium", "todo", "For O(1) lookup"),
            ("Frequency Counting", "Count chars, count elements, majority element", "HashMap & HashSet", "medium", "todo", "HashMap + loop pattern"),
            ("Two Sum Pattern", "Two sum, three sum, four sum", "HashMap & HashSet", "high", "todo", "Classic HashMap application"),
            ("Anagram Problems", "Valid anagram, group anagrams, find all anagrams", "HashMap & HashSet", "high", "todo", "Sorting vs HashMap approach"),
            ("Longest Consecutive Sequence", "O(n) solution using HashSet", "HashMap & HashSet", "high", "todo", "Key: skip duplicates trick"),
            ("Subarray with Target Sum", "Prefix sum + HashMap for O(n)", "HashMap & HashSet", "high", "todo", "Very common pattern"),
            ("First Unique Character", "Linear scan with HashMap", "HashMap & HashSet", "medium", "todo", ""),
        ]
    },
    {
        "week": 3,
        "goal_title": "DSA Week 3: Linked List + Stack + Queue",
        "tasks": [
            ("Singly Linked List", "Node structure, traversal, insert, delete", "Linked List", "medium", "todo", "Write from scratch once"),
            ("Doubly Linked List", "Bidirectional pointers, insert/delete", "Linked List", "medium", "todo", ""),
            ("Reverse Linked List", "Iterative and recursive", "Linked List", "medium", "todo", "Must know both approaches"),
            ("Detect Cycle", "Floyd's tortoise and hare algorithm", "Linked List", "high", "todo", "Classic two-pointer on LL"),
            ("Middle of Linked List", "Slow + fast pointer", "Linked List", "medium", "todo", ""),
            ("Merge Two Sorted Lists", "Pointer manipulation", "Linked List", "medium", "todo", ""),
            ("Stack — Basics", "Push, pop, peek, isEmpty", "Stack & Queue", "medium", "todo", ""),
            ("Valid Parentheses", "Stack for bracket matching", "Stack & Queue", "medium", "todo", "Most classic stack problem"),
            ("Next Greater Element", "Monotonic stack pattern", "Stack & Queue", "high", "todo", "Very useful pattern"),
            ("Min Stack", "Stack that supports getMin in O(1)", "Stack & Queue", "high", "todo", ""),
            ("Queue Basics", "FIFO, enqueue, dequeue", "Stack & Queue", "medium", "todo", ""),
            ("Queue using Two Stacks", "Implement queue with stacks", "Stack & Queue", "high", "todo", ""),
            ("Deque / Sliding Window Max", "Max in sliding window using deque", "Stack & Queue", "urgent", "todo", "Master this — frequent"),
            ("Circular Queue", "Fixed-size ring buffer implementation", "Stack & Queue", "high", "todo", ""),
        ]
    },
    {
        "week": 4,
        "goal_title": "DSA Week 4: Recursion + Binary Trees",
        "tasks": [
            ("Recursion Fundamentals", "Base case, recursive case, call stack visualization", "Trees & Recursion", "medium", "todo", "Spend time here — foundation of trees"),
            ("Recursion — Subsets", "Generate all subsets of an array", "Trees & Recursion", "high", "todo", ""),
            ("Recursion — Permutations", "Generate all permutations", "Trees & Recursion", "high", "todo", ""),
            ("Binary Tree — Traversals", "Preorder, Inorder, Postorder (recursive + iterative)", "Trees & Recursion", "medium", "todo", "Must know all 6 variants"),
            ("Level Order Traversal", "BFS on tree using queue", "Trees & Recursion", "medium", "todo", ""),
            ("Max Depth of Tree", "Recursive DFS", "Trees & Recursion", "medium", "todo", ""),
            ("Diameter of Binary Tree", "Max path through root vs not through root", "Trees & Recursion", "high", "todo", "Tricky recursion"),
            ("Path Sum", "Root-to-leaf path with target sum", "Trees & Recursion", "high", "todo", ""),
            ("Symmetric Tree", "Mirror check recursively", "Trees & Recursion", "medium", "todo", ""),
            ("Lowest Common Ancestor", "LCA in binary tree", "Trees & Recursion", "high", "todo", "Very common interview Q"),
            ("Flatten Tree to Linked List", "In-place Morris-style flattening", "Trees & Recursion", "high", "todo", ""),
            ("Height Balanced Tree", "AVL balance condition check", "Trees & Recursion", "high", "todo", ""),
        ]
    },
    {
        "week": 5,
        "goal_title": "DSA Week 5: BST + Heap + Priority Queue",
        "tasks": [
            ("BST Property", "Left < root < right, all subtrees", "BST & Heap", "medium", "todo", ""),
            ("BST Search", "Recursive and iterative", "BST & Heap", "medium", "todo", ""),
            ("BST Insert", "Maintain BST property on insert", "BST & Heap", "medium", "todo", ""),
            ("BST Delete", "3 cases: leaf, one child, two children", "BST & Heap", "high", "todo", "Tricky — practice carefully"),
            ("Validate BST", "Inorder traversal check or range check", "BST & Heap", "high", "todo", ""),
            ("Kth Smallest in BST", "Inorder traversal (augmented BST)", "BST & Heap", "high", "todo", ""),
            ("Heap — Min Heap / Max Heap", "Heapify, insert, extract-min/max", "BST & Heap", "high", "todo", "Understand heap array indexing"),
            ("Priority Queue", "API usage in Python (heapq) / Java (PriorityQueue)", "BST & Heap", "high", "todo", ""),
            ("Kth Largest Element", "Min-heap of size K", "BST & Heap", "high", "todo", "Classic heap problem"),
            ("Top K Frequent Elements", "Heap + HashMap", "BST & Heap", "high", "todo", ""),
            ("Merge K Sorted Lists", "Min-heap with (val, list_index)", "BST & Heap", "urgent", "todo", "Important for interviews"),
            ("Running Median", "Two heaps: max-heap + min-heap", "BST & Heap", "urgent", "todo", "Advanced — but frequently asked"),
        ]
    },
    {
        "week": 6,
        "goal_title": "DSA Week 6: Graph Basics",
        "tasks": [
            ("Graph Representations", "Adjacency list, adjacency matrix, edge list", "Graphs", "medium", "todo", "Know adj list well"),
            ("BFS on Graph", "Queue-based traversal, visited array", "Graphs", "medium", "todo", "Level-by-level exploration"),
            ("DFS on Graph", "Stack/recursion-based traversal", "Graphs", "medium", "todo", ""),
            ("Connected Components", "Count components using DFS/BFS", "Graphs", "medium", "todo", ""),
            ("Number of Islands", "2D grid DFS/BFS", "Graphs", "high", "todo", "Very common"),
            ("Flood Fill", "Paint cells DFS/BFS", "Graphs", "medium", "todo", ""),
            ("Cycle Detection — Undirected", "DFS with parent tracking", "Graphs", "high", "todo", ""),
            ("Cycle Detection — Directed", "DFS with recursion stack (color method)", "Graphs", "high", "todo", ""),
            ("Bipartite Graph Check", "2-colorability using BFS", "Graphs", "high", "todo", ""),
        ]
    },
    {
        "week": 7,
        "goal_title": "DSA Week 7: Graph Advanced",
        "tasks": [
            ("Topological Sort — DFS", "Post-order DFS → reverse", "Graphs Advanced", "high", "todo", ""),
            ("Topological Sort — Kahn's", "BFS with in-degree array", "Graphs Advanced", "high", "todo", "Learn both methods"),
            ("Course Schedule", "Detect cycle in DAG using topo sort", "Graphs Advanced", "high", "todo", "Classic application"),
            ("Shortest Path — BFS", "Unweighted graph, 0-1 BFS", "Graphs Advanced", "high", "todo", ""),
            ("Dijkstra's Algorithm", "Weighted shortest path using min-heap", "Graphs Advanced", "urgent", "todo", "Must know for interviews"),
            ("Bellman-Ford Algorithm", "Negative weights, negative cycle detection", "Graphs Advanced", "urgent", "todo", "Know concept + when to use"),
            ("Union Find / DSU", "Path compression + union by rank", "Graphs Advanced", "high", "todo", "Elegant — learn it"),
            ("MST — Kruskal's", "Sort edges + Union Find", "Graphs Advanced", "urgent", "todo", ""),
            ("MST — Prim's", "Min-heap greedy approach", "Graphs Advanced", "urgent", "todo", ""),
            ("Alien Dictionary", "Topological sort on characters", "Graphs Advanced", "urgent", "todo", "Classic hard problem"),
        ]
    },
    {
        "week": 8,
        "goal_title": "DSA Week 8: DP Basics",
        "tasks": [
            ("Memoization (Top-Down)", "Recursion + cache (dict/array)", "Dynamic Programming", "high", "todo", "Learn this first"),
            ("Tabulation (Bottom-Up)", "Fill DP table iteratively", "Dynamic Programming", "high", "todo", ""),
            ("Fibonacci — DP", "Space-optimized Fibonacci", "Dynamic Programming", "medium", "todo", "Canonical DP example"),
            ("Climbing Stairs", "1D DP / Fibonacci variant", "Dynamic Programming", "medium", "todo", ""),
            ("House Robber", "1D DP with skip constraint", "Dynamic Programming", "medium", "todo", ""),
            ("House Robber II", "Circular array variant", "Dynamic Programming", "high", "todo", ""),
            ("Coin Change", "Min coins for target (unbounded knapsack)", "Dynamic Programming", "high", "todo", "Very important"),
            ("Coin Change II", "Count ways to make change", "Dynamic Programming", "high", "todo", ""),
            ("Longest Increasing Subsequence", "LIS — O(n²) DP and O(n log n) patience sort", "Dynamic Programming", "high", "todo", "Know both"),
            ("Word Break", "String segmentation DP", "Dynamic Programming", "high", "todo", ""),
        ]
    },
    {
        "week": 9,
        "goal_title": "DSA Week 9: DP Advanced",
        "tasks": [
            ("0/1 Knapsack", "2D DP: include/exclude items", "DP Advanced", "high", "todo", "Template for many problems"),
            ("Subset Sum", "Can we form target sum from subset?", "DP Advanced", "high", "todo", ""),
            ("Partition Equal Subset Sum", "Knapsack variant", "DP Advanced", "high", "todo", ""),
            ("Longest Common Subsequence", "2D DP on two strings", "DP Advanced", "high", "todo", "Classic"),
            ("Edit Distance", "Min insertions/deletions/replacements", "DP Advanced", "urgent", "todo", ""),
            ("Longest Common Substring", "2D DP — differs from LCS", "DP Advanced", "high", "todo", ""),
            ("Matrix Chain Multiplication", "Interval DP", "DP Advanced", "urgent", "todo", "Optional — good to know"),
            ("DP on Grids", "Min path sum, unique paths, obstacle grid", "DP Advanced", "high", "todo", "Very common"),
            ("Stock Buy Sell Problems", "1 transaction, multiple, cooldown, fee variants", "DP Advanced", "high", "todo", "Learn all variants"),
            ("Palindrome Partitioning", "Minimum cuts for palindrome partition", "DP Advanced", "urgent", "todo", ""),
        ]
    },
    {
        "week": 10,
        "goal_title": "DSA Week 10: Revision & Misc",
        "tasks": [
            ("Trie (Prefix Tree)", "Insert, search, startsWith", "Revision & Misc", "high", "todo", "Useful for string problems"),
            ("Trie — Word Search", "DFS + trie for word search in grid", "Revision & Misc", "urgent", "todo", ""),
            ("Segment Tree", "Range queries and point updates", "Revision & Misc", "urgent", "todo", "Optional but good"),
            ("Fenwick Tree / BIT", "Prefix sum with updates in O(log n)", "Revision & Misc", "urgent", "todo", "Optional"),
            ("Bit Manipulation", "AND/OR/XOR, bit tricks, power of 2, counting bits", "Revision & Misc", "high", "todo", "Check a few common tricks"),
        ]
    },
    {
        "week": 11,
        "goal_title": "DSA Week 11: Greedy & Backtracking",
        "tasks": [
            ("Greedy — Interval Problems", "Merge intervals, meeting rooms, activity selection", "Revision & Misc", "high", "todo", "Common pattern"),
            ("Greedy — Jump Game", "Can reach end / minimum jumps", "Revision & Misc", "high", "todo", ""),
            ("Backtracking — N Queens", "Classic constraint satisfaction", "Revision & Misc", "urgent", "todo", ""),
            ("Backtracking — Sudoku", "Constraint propagation + backtracking", "Revision & Misc", "urgent", "todo", ""),
            ("Two Sum Variants — Revision", "Revision of hashing patterns", "Revision & Misc", "medium", "todo", ""),
        ]
    },
    {
        "week": 12,
        "goal_title": "DSA Week 12: Interview Practice",
        "tasks": [
            ("Mock Interview Practice", "Timed 45-min sessions, explain aloud", "Revision & Misc", "urgent", "todo", "Do 2 per week minimum"),
            ("Pattern Revision Sheet", "Rewrite all patterns from memory", "Revision & Misc", "urgent", "todo", "End-of-week ritual"),
        ]
    },
]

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
    cur.execute("SELECT id FROM projects WHERE LOWER(name) LIKE '%dsa master%' AND user_id=? AND is_deleted=0 LIMIT 1", (user_id,))
    row = cur.fetchone()
    if row:
        project_id = row[0]
        print(f"✅  Found existing project id={project_id}")
    else:
        cur.execute("""
            INSERT INTO projects (name, description, icon, color, status, priority, progress, user_id, is_pinned, is_deleted, created_at, updated_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        """, ("DSA Master Plan 📚", "Data Structures & Algorithms 12-Week Study Plan", "📚", "#6366f1", "active", "high", 0, user_id, 0, 0, now_str, now_str))
        project_id = cur.lastrowid
        print(f"✅  Created new project 'DSA Master Plan 📚' id={project_id}")

    # Check for existing tasks to skip duplicates
    cur.execute("SELECT title FROM tasks WHERE project_id=? AND user_id=? AND is_deleted=0", (project_id, user_id))
    existing_titles = {r[0] for r in cur.fetchall()}

    inserted_tasks = 0
    skipped_tasks = 0

    # 3. Iterate over weeks to create Goals and Tasks
    for week_data in DSA_PLAN:
        week_num = week_data["week"]
        goal_title = week_data["goal_title"]
        tasks = week_data["tasks"]

        # Calculate Dates for this week
        # Week 1 starts today. Week 2 starts in 7 days, etc.
        week_start_date = now + timedelta(days=(week_num - 1) * 7)
        week_end_date = week_start_date + timedelta(days=6)
        
        # Check if Goal exists
        cur.execute("SELECT id FROM goals WHERE title=? AND user_id=? AND is_deleted=0 LIMIT 1", (goal_title, user_id))
        row = cur.fetchone()
        if row:
            goal_id = row[0]
        else:
            # Create Goal
            cur.execute("""
                INSERT INTO goals (title, description, type, status, priority, progress, deadline, user_id, is_deleted, created_at, updated_at)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """, (goal_title, f"Complete all tasks for {goal_title}", "weekly", "active", "high", 0, week_end_date.isoformat(), user_id, 0, now_str, now_str))
            goal_id = cur.lastrowid
            
            # Link Goal to Project
            cur.execute("INSERT INTO goal_projects (goal_id, project_id) VALUES (?, ?)", (goal_id, project_id))

        # Insert Tasks for this week
        tasks_in_week = len(tasks)
        for i, (title, description, category, priority, status, notes) in enumerate(tasks):
            if title in existing_titles:
                skipped_tasks += 1
                continue

            # Spread tasks evenly across the 7 days of the week
            day_offset = i % 7
            task_due_date = week_start_date + timedelta(days=day_offset)
            due_date_str = task_due_date.isoformat()

            cur.execute("""
                INSERT INTO tasks 
                    (title, description, project_id, user_id, status, priority, category, due_date, notes, is_recurring, is_pinned, is_deleted, created_at, updated_at)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 0, 0, 0, ?, ?)
            """, (title, description, project_id, user_id, "todo", priority, category, due_date_str, notes if notes else None, now_str, now_str))
            task_id = cur.lastrowid
            
            # Link Task to Goal
            cur.execute("INSERT INTO goal_tasks (goal_id, task_id) VALUES (?, ?)", (goal_id, task_id))
            
            inserted_tasks += 1

    conn.commit()
    conn.close()

    print(f"\n🎉  Done! Inserted {inserted_tasks} tasks (linked to weekly goals), skipped {skipped_tasks} duplicates.")
    print(f"   Project, Goals, and Tasks with exact Due Dates are now populated!")

if __name__ == "__main__":
    main()
