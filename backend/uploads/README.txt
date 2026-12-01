====================================================================
               AuditIQ - Temporary Uploads Folder
====================================================================

By default, uploaded Excel (.xlsx) and CSV (.csv) files are processed 
in memory / temporary storage and immediately DELETED after analysis 
completes. 

All parsed metrics, anomaly flags, risk scores, and generated memos 
are permanently saved in SQLite (backend/audit_iq.db).

--------------------------------------------------------------------
HOW TO KEEP UPLOADED FILES FOR DEBUGGING:
--------------------------------------------------------------------
If you want to keep raw uploaded files stored in this directory:

1. Open `backend/main.py`
2. Locate the cleanup block near line 100 inside `analyze_file()`:

   # Clean up uploaded file
   if os.path.exists(file_path):
       os.remove(file_path)

3. Comment out those lines:

   # if os.path.exists(file_path):
   #     os.remove(file_path)

Note: Keep this folder listed in .gitignore so sensitive financial 
ledgers are never accidentally committed to public code repositories.