# 10. Project Report Generation Prompt for Claude

Use the 11 verified documentation files in `project_documentation_for_claude/` (`MASTER_PROJECT_CONTEXT.md`, `COMPLETE_PROJECT_ARCHITECTURE.md`, `DATASET_DOCUMENTATION.md`, `MACHINE_LEARNING_DOCUMENTATION.md`, `FRONTEND_DOCUMENTATION.md`, `BACKEND_API_DOCUMENTATION.md`, `WATER_INTELLIGENCE_DOCUMENTATION.md`, `TESTING_AND_RESULTS.md`, `REFERENCES_AND_DATA_SOURCES.md`, `PROJECT_FILE_INDEX.md`, `VERIFICATION_AND_GAPS.md`) as your **sole source of technical truth** to write a formal, comprehensive **B.Tech Mini-Project Academic Report** for **KrishiDrishti AI – AI-Based Crop Recommendation System**.

## Required Report Sections (All 39)
1. Title Page (mark student/college/guide fields as `[TO BE FILLED BY STUDENT]`)
2. Certificate (`[TO BE FILLED BY STUDENT]`)
3. Declaration (`[TO BE FILLED BY STUDENT]`)
4. Acknowledgement (`[TO BE FILLED BY STUDENT]`)
5. Abstract
6. Table of Contents
7. List of Figures (include Mermaid architecture, DFD Level 0, DFD Level 1, ML & Water workflows)
8. List of Tables
9. Introduction
10. Problem Statement
11. Motivation
12. Objectives
13. Existing System
14. Proposed System
15. Literature Review (cite only verified sources/libraries from `REFERENCES_AND_DATA_SOURCES.md`; do not invent papers)
16. System Requirements (Hardware & Software)
17. Technology Stack
18. System Architecture
19. Methodology
20. Dataset Description
21. Data Preprocessing
22. Exploratory Data Analysis (based strictly on verified dataset counts & coverage)
23. Machine Learning Algorithms
24. Model Training and Evaluation (report exact OOF Macro-F1, Balanced Accuracy, Top-3 Hit Rate)
25. Crop Recommendation Implementation
26. Water Intelligence Implementation
27. Explainable AI (SHAP)
28. Frontend Implementation
29. Backend Implementation
30. Database Design
31. API Implementation
32. Results and Discussion
33. Testing (report `pytest` 4/4 passed and `vite build` 0 errors; note Chrome screenshots as pending manual capture)
34. Advantages
35. Limitations
36. Future Scope
37. Conclusion
38. References
39. Appendices

## Strict Accuracy Rules for Claude
- **Never fabricate** accuracy, F1, dataset sizes, API endpoints, screenshots, or research papers.
- **Preserve distinctions**: AI Prediction Confidence vs. Crop Suitability; Measured vs. Farmer-Entered vs. Modelled Water; Groundwater depth (`m bgl`) vs. borewell discharge; SHAP statistical association vs. causality.
- **Mark unverified items** clearly for student confirmation (e.g., `[SCREENSHOT TO BE INSERTED BY STUDENT]`).
