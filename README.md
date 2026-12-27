# Gen AI Based Cyber Crime Investigation Assistant

An AI-powered cybercrime investigation system developed using React, Flask, PostgreSQL and Google Gemini.

## Project Overview

The **Gen AI Based Cyber Crime Investigation Assistant** is a web-based application designed to assist cybercrime investigators in managing complaints, examining digital evidence and generating AI-assisted investigation reports.

The system combines digital evidence preprocessing, cybercrime classification and Generative AI to support the investigation workflow.

## Key Features

- **Role-Based Authentication:** Secure login for administrators and investigators.
- **Complaint Management:** Register, view and manage cybercrime complaints.
- **Digital Evidence Management:** Upload and manage digital evidence files.
- **Evidence Preprocessing:** Extract and clean text, URLs, email addresses and suspicious keywords.
- **Cybercrime Classification:** Identify potential cybercrime categories and risk levels.
- **AI Investigation:** Generate investigation assistance and findings using Google Gemini.
- **Investigation History:** View previously generated investigation records.
- **PDF Reports:** Generate downloadable investigation reports.
- **Admin Monitoring:** Monitor application activities through the administrator dashboard.

## Technology Stack

| Component | Technology |
|---|---|
| Frontend | React.js |
| Frontend Development Server | Vite |
| Backend | Python, Flask |
| Database | PostgreSQL |
| Generative AI | Google Gemini API |
| PDF Generation | ReportLab |
| PDF Processing | PyMuPDF, pypdf |
| OCR | Tesseract OCR, pytesseract |
| Image Processing | Pillow |
| Authentication | Flask-based authentication and role-based access |
| Version Control | Git and GitHub |

## Application Screenshots

### 1. Login Page

![Login Page](screenshots/login.png)

### 2. Dashboard

![Dashboard](screenshots/dashboard.png)

### 3. Complaint Management

![Complaint Management](screenshots/complaints.png)

### 4. Evidence Analysis

![Evidence Analysis](screenshots/evidence-analysis.png)

### 5. AI Investigation

![AI Investigation](screenshots/ai-investigation.png)

### 6. Investigation History

![Investigation History](screenshots/investigation-history.png)

### 7. Reports

![Reports](screenshots/reports.png)

### 8. Admin Monitoring

![Admin Monitoring](screenshots/admin-monitoring.png)

## System Modules

1. Authentication and User Management
2. Complaint Management
3. Digital Evidence Management
4. Evidence Preprocessing and Extraction
5. Cybercrime Classification
6. AI-Based Investigation
7. Investigation History
8. PDF Report Generation
9. Administrator Monitoring

## Project Structure

```text
Gen-AI-Cyber-Crime-Investigation-Assistant/
│
├── backend/
│   ├── app.py
│   ├── db.py
│   ├── requirements.txt
│   │
│   ├── routes/
│   │   ├── admin_routes.py
│   │   ├── ai_routes.py
│   │   ├── auth_routes.py
│   │   ├── complaint_routes.py
│   │   └── evidence_routes.py
│   │
│   └── services/
│       ├── auth_middleware.py
│       ├── cybercrime_classifier.py
│       ├── evidence_preprocessing.py
│       ├── file_extraction_service.py
│       ├── gemini_service.py
│       └── pdf_report_service.py
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── translations/
│   │   ├── App.jsx
│   │   ├── App.css
│   │   └── index.css
│   ├── package.json
│   └── vite.config.js
│
├── screenshots/
│   ├── login.png
│   ├── dashboard.png
│   ├── complaints.png
│   ├── evidence-analysis.png
│   ├── ai-investigation.png
│   ├── investigation-history.png
│   ├── reports.png
│   └── admin-monitoring.png
│
├── create_admin.py
├── .gitignore
└── README.md
```

## Prerequisites

Install the following software before running the application:

- Python 3.12
- Node.js and npm
- PostgreSQL
- Git
- Tesseract OCR

A Google Gemini API key is required for AI investigation functionality.

## Installation and Setup

### 1. Clone the Repository

```bash
git clone https://github.com/Sakthii2929/Gen-AI-Cyber-Crime-Investigation-Assistant.git
```

Navigate into the project directory:

```bash
cd Gen-AI-Cyber-Crime-Investigation-Assistant
```

### 2. Backend Setup

Create a Python virtual environment:

```bash
python -m venv venv
```

Activate the virtual environment on Windows:

```powershell
.\venv\Scripts\Activate.ps1
```

Install backend dependencies:

```bash
pip install -r backend/requirements.txt
```

### 3. Database Configuration

Create a PostgreSQL database named:

```sql
CREATE DATABASE cybercrime_db;
```

Create a `.env` file in the project root directory and configure the following variables:

```env
DB_PORT=5432
DB_NAME=cybercrime_db
DB_USER=postgres
DB_PASSWORD=your_postgresql_password
GEMINI_API_KEY=your_gemini_api_key
```

Replace the placeholder values with your own credentials.

**Important:** Never upload your `.env` file, API keys or database passwords to GitHub.

Ensure that the application's required database tables are configured before starting the application.

### 4. Create Administrator Account

From the project root, run:

```bash
python create_admin.py
```

Follow the prompts to create the administrator account.

Investigator accounts are managed by the administrator.

### 5. Start the Flask Backend

From the project root, run:

```bash
python backend/app.py
```

Backend URL:

```text
http://127.0.0.1:5000
```

Health-check endpoint:

```text
http://127.0.0.1:5000/api/health
```

### 6. Start the React Frontend

Open another terminal and navigate to the frontend directory:

```bash
cd frontend
```

Install frontend dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

Open the application in your browser:

```text
http://localhost:5173
```

## Evidence Processing

The application supports digital evidence processing for supported file formats, including:

- TXT
- PDF
- CSV
- EML
- LOG

The system performs text extraction and preprocessing to identify potentially suspicious information.

PDF image-based text extraction uses OCR functionality and requires Tesseract OCR to be installed and configured.

## Security Considerations

- Role-based access control for administrator and investigator accounts.
- Password hashing for account security.
- Environment variables for sensitive configuration.
- Restricted upload file types and upload size.
- Authentication-protected application endpoints.
- Uploaded evidence and environment files are excluded from Git tracking.

## Future Enhancements

- Advanced cybercrime detection using machine learning.
- Improved digital forensic analysis.
- Enhanced evidence visualization.
- Additional investigation analytics.
- Cloud deployment and scalability.
- Expanded security monitoring capabilities.

## Disclaimer

This project is developed for academic and educational purposes. AI-generated investigation findings are intended to assist investigators and should be independently verified before being used in any official investigation or legal process.

## Author

**Sakthi T**

Master of Computer Applications (MCA)

GitHub: https://github.com/Sakthii2929

## Repository

https://github.com/Sakthii2929/Gen-AI-Cyber-Crime-Investigation-Assistant
