# 📊 Telco Customer Churn Analytics Dashboard

A beautiful, modern web application for analyzing Telco customer churn data. Built for product management and analytics teams to gain actionable insights from customer data.

![Dashboard Preview](https://img.shields.io/badge/Dashboard-Interactive-blue)
![Python](https://img.shields.io/badge/Python-3.11+-green)
![FastAPI](https://img.shields.io/badge/FastAPI-Latest-teal)
![License](https://img.shields.io/badge/License-MIT-yellow)

## 🎯 Features

- **Interactive Analytics Dashboard**: Real-time visualizations of customer churn patterns
- **Revenue Impact Analysis**: Calculate lost revenue and projected annual losses
- **Demographic Insights**: Analyze churn by gender, age, partner status, and dependents
- **Service Analysis**: Understand how different services affect customer retention
- **Contract & Payment Analysis**: Identify patterns in contract types and payment methods
- **Tenure Analysis**: Track churn rates across customer tenure periods
- **Key Insights Generation**: Automated insights highlighting critical findings

## 🚀 Quick Start

### Prerequisites

- Python 3.11 or higher
- Docker (optional, for containerized deployment)

### Local Development

1. **Clone the repository**
   ```bash
   git clone <your-repo-url>
   cd telco-churn-analytics
   ```

2. **Create a virtual environment**
   ```bash
   python -m venv venv
   source venv/bin/activate  # On Windows: venv\Scripts\activate
   ```

3. **Install dependencies**
   ```bash
   pip install -r requirements.txt
   ```

4. **Run the application**
   ```bash
   python app.py
   ```

5. **Access the dashboard**
   Open your browser and navigate to: `http://localhost:8000`

## 🐳 Docker Deployment

### Using Docker Compose (Recommended)

```bash
docker-compose up -d
```

The dashboard will be available at `http://localhost:8000`

### Using Docker directly

```bash
# Build the image
docker build -t churn-dashboard .

# Run the container
docker run -d -p 8000:8000 \
  -v $(pwd)/WA_Fn-UseC_-Telco-Customer-Churn.csv:/app/WA_Fn-UseC_-Telco-Customer-Churn.csv:ro \
  -v $(pwd)/static:/app/static:ro \
  -v $(pwd)/templates:/app/templates:ro \
  --name churn-dashboard \
  churn-dashboard
```

## 📁 Project Structure

```
.
├── app.py                          # FastAPI backend application
├── templates/
│   └── index.html                  # Main dashboard HTML
├── static/
│   ├── css/
│   │   └── style.css              # Dashboard styling
│   └── js/
│       └── dashboard.js            # Frontend JavaScript logic
├── WA_Fn-UseC_-Telco-Customer-Churn.csv  # Dataset
├── requirements.txt                # Python dependencies
├── Dockerfile                      # Docker configuration
├── docker-compose.yml              # Docker Compose configuration
├── .dockerignore                   # Docker ignore file
├── .gitignore                      # Git ignore file
└── README.md                       # This file
```

## 🔌 API Endpoints

The application provides the following REST API endpoints:

- `GET /` - Main dashboard page
- `GET /api/overview` - Overall statistics (total customers, churn rate, etc.)
- `GET /api/churn-by-category` - Churn rates by demographic and service categories
- `GET /api/tenure-analysis` - Churn analysis by customer tenure
- `GET /api/charges-analysis` - Comparison of charges between churned and retained customers
- `GET /api/services-analysis` - Churn rates by service types
- `GET /api/revenue-impact` - Revenue loss calculations and projections

## 📊 Dashboard Features

### Overview Cards
- Total Customers
- Churn Rate Percentage
- Average Monthly Charges
- Average Tenure

### Revenue Impact Section
- Lost Revenue from churned customers
- Retained Revenue
- Projected Annual Loss
- Revenue Loss Percentage

### Interactive Charts
- Churn by Contract Type (Bar Chart)
- Churn by Internet Service (Bar Chart)
- Churn by Payment Method (Bar Chart)
- Churn by Tenure (Line Chart)
- Demographic Analysis (Doughnut Charts)
- Service Usage Analysis (Bar Chart)
- Charges Comparison (Bar Chart)

### Key Insights
Automatically generated insights highlighting:
- High churn rate alerts
- Contract type impact
- Revenue loss significance
- Service-specific concerns
- Payment method patterns

## 🛠️ Technology Stack

- **Backend**: FastAPI (Python web framework)
- **Frontend**: HTML5, CSS3, JavaScript (Vanilla)
- **Visualization**: Chart.js
- **Data Processing**: Pandas, NumPy
- **Deployment**: Docker, Docker Compose

## 📈 Use Cases

This dashboard is perfect for:

- **Product Managers**: Understand customer behavior and identify retention opportunities
- **Data Analysts**: Deep dive into churn patterns and correlations
- **Business Stakeholders**: Get high-level insights on revenue impact
- **Customer Success Teams**: Identify at-risk customer segments

## 🔧 Configuration

The application reads data from `WA_Fn-UseC_-Telco-Customer-Churn.csv`. Ensure this file is in the project root directory.

To modify the port, edit the `uvicorn.run()` call in `app.py`:

```python
uvicorn.run(app, host="0.0.0.0", port=8000)  # Change port as needed
```

## 🚢 Production Deployment

### Deploy to Cloud Platforms

#### Heroku
1. Create a `Procfile`:
   ```
   web: uvicorn app:app --host 0.0.0.0 --port $PORT
   ```
2. Deploy using Heroku CLI

#### AWS/GCP/Azure
Use Docker containers with your preferred container orchestration service (ECS, Cloud Run, Container Instances)

#### Railway/Render
Connect your GitHub repository and deploy directly

## 📝 License

This project is open source and available under the MIT License.

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📧 Support

For issues, questions, or contributions, please open an issue on GitHub.

---

**Built with ❤️ for Product Management & Analytics Teams**

