"""Database inspection script"""
import sqlite3

def check_database():
    conn = sqlite3.connect('replyai.db')
    cursor = conn.cursor()
    
    # Get all tables
    cursor.execute("SELECT name FROM sqlite_master WHERE type='table'")
    tables = cursor.fetchall()
    
    print("=" * 50)
    print("DATABASE TABLES")
    print("=" * 50)
    
    for table in tables:
        table_name = table[0]
        print(f"\n[Table] {table_name}")
        
        # Get column info
        cursor.execute(f"PRAGMA table_info({table_name})")
        columns = cursor.fetchall()
        print(f"   Columns: {[col[1] for col in columns]}")
        
        # Get row count
        cursor.execute(f"SELECT COUNT(*) FROM {table_name}")
        count = cursor.fetchone()[0]
        print(f"   Rows: {count}")
        
        # Show sample data if exists
        if count > 0:
            cursor.execute(f"SELECT * FROM {table_name} LIMIT 3")
            rows = cursor.fetchall()
            print(f"   Sample data:")
            for row in rows:
                print(f"      {row}")
    
    conn.close()
    print("\n" + "=" * 50)

if __name__ == "__main__":
    check_database()
