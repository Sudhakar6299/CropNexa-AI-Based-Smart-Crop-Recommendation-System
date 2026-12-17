# CropNexa – Database Backup and Restore Strategy

## Verified Database Details
- **Path:** `backend/data/processed/agri_india.db`
- **Size:** `159,186,944` bytes (`151.81 MiB`)
- **SHA-256:** `2b23cd281b98871f33d6e499d6da406c2058d985fbc5b8f1aad7f3a564f31080`
- **Release Asset URL (after v1.0.0 release):** `https://github.com/Sudhakar6299/CropNexa-AI-Based-Smart-Crop-Recommendation-System/releases/download/v1.0.0/agri_india.db`
- **Status:** Exceeds GitHub's 100 MiB standard file limit; currently excluded in `.gitignore`.

## Storage Options Comparison

| Criterion | Option A: GitHub Release Asset (**Recommended**) | Option B: External Object Storage (S3 / R2) | Option C: Git LFS |
|---|---|---|---|
| **Cost** | Free | Free tier / paid egress | Free 1 GB storage + 1 GB/month bandwidth |
| **Reliability** | High (GitHub CDN) | High | High, but throttles if quota exceeded |
| **Download Availability** | Direct HTTPS URL, no account needed | Public URL or signed URL | Requires `git-lfs` installed on every machine |
| **Storage Limits** | Up to 2 GB per release asset | Bucket-dependent | 1 GB free; 151.81 MiB × 7 clones = quota hit |
| **Ease of Setup** | Simple one-file download | Requires bucket/IAM setup | Requires `git lfs install` + `git lfs track` |
| **Cross-Computer** | Works on any OS with browser/PowerShell | Works anywhere | Fails if `git-lfs` is missing |

## Recommendation
Use **Option A (GitHub Release Asset)** once you approve pushing to GitHub: attach `agri_india.db` to a versioned GitHub Release (e.g., `v1.0.0-data`), keeping Git history fast while giving any computer a direct one-step download.

## Restore / Rebuild Commands
1. **Restore from Release:** Place downloaded `agri_india.db` at `backend/data/processed/agri_india.db`.
2. **Rebuild from Scratch (if raw data is available):**
   ```powershell
   cd backend
   python scripts/acquire_data.py
   python scripts/build_integrated_db.py
   ```
