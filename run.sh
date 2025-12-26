#!/bin/bash

# Telco Churn Dashboard Startup Script

echo "🚀 Starting Telco Customer Churn Analytics Dashboard..."

# Check if virtual environment exists
if [ ! -d "venv" ]; then
    echo "📦 Creating virtual environment..."
    python3 -m venv venv
fi

# Activate virtual environment
echo "🔧 Activating virtual environment..."
source venv/bin/activate

# Install dependencies
echo "📥 Installing dependencies..."
pip install -r requirements.txt

# Check if data file exists
if [ ! -f "WA_Fn-UseC_-Telco-Customer-Churn.csv" ]; then
    echo "❌ Error: Data file not found!"
    exit 1
fi

# Run the application
echo "✅ Starting server..."
echo "🌐 Dashboard will be available at: http://localhost:8000"
python app.py

