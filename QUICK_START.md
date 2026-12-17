# CropNexa – Quick Start Guide (Windows)

Follow these exact steps to run CropNexa on any Windows computer after cloning from GitHub.

### STEP 1: Install Python and Node.js
- Install **Python 3.10+** (verified on Python 3.14.10) with `pip` and `Add python.exe to PATH` enabled.
- Install **Node.js 18+** (includes `npm`).

### STEP 2: Clone the GitHub Repository
```powershell
git clone https://github.com/Sudhakar6299/mini-project-2.git
```

### STEP 3: Open the Project Directory
```powershell
cd mini-project-2
```

### STEP 4: Set Up the Python Virtual Environment
```powershell
cd backend
python -m venv .venv
.venv\Scripts\Activate.ps1
```

### STEP 5: Install Backend Dependencies
```powershell
pip install -r requirements.txt
```

### STEP 6: Obtain the Required Database (`agri_india.db`)
`backend/data/processed/agri_india.db` (`151.81 MiB`) exceeds GitHub's 100 MiB file limit and is excluded from Git:
- **Recommended (GitHub Release Asset):** Download `agri_india.db` from the repository's GitHub Release and place it at `backend/data/processed/agri_india.db`.
- **Alternative (Rebuild from Raw Data):** Run `python scripts/acquire_data.py` followed by `python scripts/build_integrated_db.py` from `backend/`.

### STEP 7: Verify ML Model Availability
Confirm these 5 files exist in `backend/data/models/`:
- `rf_model.joblib`, `xgb_model.joblib`, `label_encoder.joblib`, `model_metadata.json`, `shap_global.json`.

### STEP 8: Install Frontend Dependencies
Open a second terminal in the project root:
```powershell
cd frontend
npm install
```

### STEP 9: Start the FastAPI Backend
In the `backend/` terminal (with `.venv` activated):
```powershell
uvicorn app.main:app --host 0.0.0.0 --port 8000
```
Verify: `http://127.0.0.1:8000/api/health` returns `{"status":"ok","service":"CropNexa Backend"}`.

### STEP 10: Start the React Frontend
In the `frontend/` terminal:
```powershell
npm run dev
```

### STEP 11: Open the Application in the Browser
Open `http://localhost:5173`. Vite automatically proxies `/api` and `/static` requests to `http://127.0.0.1:8000`.

### Common Errors & Solutions
- **`sqlite3.OperationalError: no such table`:** `agri_india.db` is missing. Complete Step 6.
- **`Port 8000 already in use`:** Stop the existing process or run `uvicorn` on another port and update `frontend/vite.config.ts`.
- **`npm run build` / TypeScript errors:** Run `npm install` inside `frontend/` to ensure `node_modules/` matches `package-lock.json`.
