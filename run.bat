@echo off
REM Telco Churn Dashboard Startup Script for Windows

echo 🚀 Starting Telco Customer Churn Analytics Dashboard...

REM Check if virtual environment exists
if not exist "venv" (
    echo 📦 Creating virtual environment...
    python -m venv venv
)

REM Activate virtual environment
echo 🔧 Activating virtual environment...
call venv\Scripts\activate.bat

REM Install dependencies
echo 📥 Installing dependencies...
pip install -r requirements.txt

REM Check if data file exists
if not exist "WA_Fn-UseC_-Telco-Customer-Churn.csv" (
    echo ❌ Error: Data file not found!
    exit /b 1
)

REM Run the application
echo ✅ Starting server...
echo 🌐 Dashboard will be available at: http://localhost:8000
python app.py

