from fastapi import FastAPI, HTTPException
from fastapi.staticfiles import StaticFiles
from fastapi.responses import HTMLResponse, JSONResponse
from contextlib import asynccontextmanager
import pandas as pd
import numpy as np
from pathlib import Path
import json

# Global variable for data
df = pd.DataFrame()
DATA_FILE = Path("WA_Fn-UseC_-Telco-Customer-Churn.csv")

@asynccontextmanager
async def lifespan(app: FastAPI):
    """Load and preprocess data on startup"""
    global df
    try:
        df = pd.read_csv(DATA_FILE)
        # Clean TotalCharges - convert to numeric, handle empty strings
        df['TotalCharges'] = pd.to_numeric(df['TotalCharges'], errors='coerce')
        df['TotalCharges'] = df['TotalCharges'].fillna(0)
        # Convert Churn to binary
        df['ChurnBinary'] = (df['Churn'] == 'Yes').astype(int)
        print(f"Data loaded successfully: {len(df)} records")
    except Exception as e:
        print(f"Error loading data: {e}")
        df = pd.DataFrame()
    yield
    # Cleanup (if needed)

app = FastAPI(
    title="Telco Customer Churn Analytics Dashboard",
    lifespan=lifespan
)

# Mount static files
app.mount("/static", StaticFiles(directory="static"), name="static")

@app.get("/", response_class=HTMLResponse)
async def read_root():
    """Serve the main dashboard page"""
    with open("templates/index.html", "r") as f:
        return HTMLResponse(content=f.read())

@app.get("/api/overview")
async def get_overview():
    """Get overall statistics"""
    if df.empty:
        raise HTTPException(status_code=500, detail="Data not loaded")
    
    total_customers = len(df)
    churned_customers = df['ChurnBinary'].sum()
    churn_rate = (churned_customers / total_customers * 100) if total_customers > 0 else 0
    
    avg_monthly_charges = df['MonthlyCharges'].mean()
    avg_total_charges = df['TotalCharges'].mean()
    avg_tenure = df['tenure'].mean()
    
    return {
        "total_customers": total_customers,
        "churned_customers": churned_customers,
        "retained_customers": total_customers - churned_customers,
        "churn_rate": round(churn_rate, 2),
        "avg_monthly_charges": round(avg_monthly_charges, 2),
        "avg_total_charges": round(avg_total_charges, 2),
        "avg_tenure": round(avg_tenure, 2)
    }

@app.get("/api/churn-by-category")
async def get_churn_by_category():
    """Get churn rates by different categories"""
    if df.empty:
        raise HTTPException(status_code=500, detail="Data not loaded")
    
    categories = {
        "gender": df.groupby('gender')['ChurnBinary'].agg(['count', 'sum']).to_dict('index'),
        "senior_citizen": df.groupby('SeniorCitizen')['ChurnBinary'].agg(['count', 'sum']).to_dict('index'),
        "partner": df.groupby('Partner')['ChurnBinary'].agg(['count', 'sum']).to_dict('index'),
        "dependents": df.groupby('Dependents')['ChurnBinary'].agg(['count', 'sum']).to_dict('index'),
        "contract": df.groupby('Contract')['ChurnBinary'].agg(['count', 'sum']).to_dict('index'),
        "internet_service": df.groupby('InternetService')['ChurnBinary'].agg(['count', 'sum']).to_dict('index'),
        "payment_method": df.groupby('PaymentMethod')['ChurnBinary'].agg(['count', 'sum']).to_dict('index')
    }
    
    # Calculate churn rates
    result = {}
    for cat_name, cat_data in categories.items():
        result[cat_name] = {}
        for key, value in cat_data.items():
            total = value['count']
            churned = value['sum']
            churn_rate = (churned / total * 100) if total > 0 else 0
            result[cat_name][str(key)] = {
                "total": int(total),
                "churned": int(churned),
                "churn_rate": round(churn_rate, 2)
            }
    
    return result

@app.get("/api/tenure-analysis")
async def get_tenure_analysis():
    """Analyze churn by tenure"""
    if df.empty:
        raise HTTPException(status_code=500, detail="Data not loaded")
    
    # Create tenure groups
    df['TenureGroup'] = pd.cut(df['tenure'], 
                               bins=[0, 12, 24, 36, 48, 60, 72, 100],
                               labels=['0-12', '13-24', '25-36', '37-48', '49-60', '61-72', '73+'])
    
    tenure_analysis = df.groupby('TenureGroup').agg({
        'ChurnBinary': ['count', 'sum', 'mean']
    }).reset_index()
    
    tenure_analysis.columns = ['tenure_group', 'total', 'churned', 'churn_rate']
    tenure_analysis['churn_rate'] = tenure_analysis['churn_rate'] * 100
    
    return tenure_analysis.to_dict('records')

@app.get("/api/charges-analysis")
async def get_charges_analysis():
    """Analyze churn by charges"""
    if df.empty:
        raise HTTPException(status_code=500, detail="Data not loaded")
    
    churned = df[df['ChurnBinary'] == 1]
    retained = df[df['ChurnBinary'] == 0]
    
    return {
        "monthly_charges": {
            "churned": {
                "mean": round(churned['MonthlyCharges'].mean(), 2),
                "median": round(churned['MonthlyCharges'].median(), 2)
            },
            "retained": {
                "mean": round(retained['MonthlyCharges'].mean(), 2),
                "median": round(retained['MonthlyCharges'].median(), 2)
            }
        },
        "total_charges": {
            "churned": {
                "mean": round(churned['TotalCharges'].mean(), 2),
                "median": round(churned['TotalCharges'].median(), 2)
            },
            "retained": {
                "mean": round(retained['TotalCharges'].mean(), 2),
                "median": round(retained['TotalCharges'].median(), 2)
            }
        }
    }

@app.get("/api/services-analysis")
async def get_services_analysis():
    """Analyze churn by service types"""
    if df.empty:
        raise HTTPException(status_code=500, detail="Data not loaded")
    
    services = ['PhoneService', 'MultipleLines', 'OnlineSecurity', 
                'OnlineBackup', 'DeviceProtection', 'TechSupport', 
                'StreamingTV', 'StreamingMovies']
    
    result = {}
    for service in services:
        service_data = df.groupby([service, 'Churn']).size().unstack(fill_value=0)
        if 'Yes' in service_data.columns and 'No' in service_data.columns:
            result[service] = {}
            for index in service_data.index:
                total = service_data.loc[index, 'Yes'] + service_data.loc[index, 'No']
                churned = service_data.loc[index, 'Yes']
                churn_rate = (churned / total * 100) if total > 0 else 0
                result[service][str(index)] = {
                    "total": int(total),
                    "churned": int(churned),
                    "churn_rate": round(churn_rate, 2)
                }
    
    return result

@app.get("/api/revenue-impact")
async def get_revenue_impact():
    """Calculate revenue impact of churn"""
    if df.empty:
        raise HTTPException(status_code=500, detail="Data not loaded")
    
    churned = df[df['ChurnBinary'] == 1]
    retained = df[df['ChurnBinary'] == 0]
    
    lost_revenue = churned['TotalCharges'].sum()
    retained_revenue = retained['TotalCharges'].sum()
    total_revenue = df['TotalCharges'].sum()
    
    # Projected annual revenue loss
    avg_monthly_churned = churned['MonthlyCharges'].mean()
    projected_annual_loss = avg_monthly_churned * len(churned) * 12
    
    return {
        "lost_revenue": round(lost_revenue, 2),
        "retained_revenue": round(retained_revenue, 2),
        "total_revenue": round(total_revenue, 2),
        "revenue_loss_percentage": round((lost_revenue / total_revenue * 100) if total_revenue > 0 else 0, 2),
        "projected_annual_loss": round(projected_annual_loss, 2),
        "avg_monthly_charge_churned": round(avg_monthly_churned, 2)
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)

