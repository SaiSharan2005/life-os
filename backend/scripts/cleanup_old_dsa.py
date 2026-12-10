import sqlite3

DB_PATH = "./pos.db"

def main():
    conn = sqlite3.connect(DB_PATH)
    cur = conn.cursor()

    # Find all DSA projects (including the master plan) to start fresh
    cur.execute("SELECT id, name FROM projects WHERE name LIKE '%DSA%' AND is_deleted=0")
    rows = cur.fetchall()
    
    if not rows:
        print("No old DSA projects found.")
        conn.close()
        return

    for project_id, name in rows:
        print(f"Deleting project: {name} (ID: {project_id})")
        
        # Soft delete the old project
        cur.execute("UPDATE projects SET is_deleted=1 WHERE id=?", (project_id,))
        
        # Soft delete all tasks associated with the old project
        cur.execute("UPDATE tasks SET is_deleted=1 WHERE project_id=?", (project_id,))
    
    conn.commit()
    conn.close()
    print(f"✅ Successfully deleted {len(rows)} old project(s) and their tasks!")

if __name__ == "__main__":
    main()
