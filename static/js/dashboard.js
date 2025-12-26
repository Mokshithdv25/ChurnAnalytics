// API Base URL
const API_BASE = '/api';

// Chart configurations
const chartConfig = {
    responsive: true,
    maintainAspectRatio: true,
    plugins: {
        legend: {
            labels: {
                color: '#cbd5e1',
                font: {
                    family: 'Inter',
                    size: 12
                }
            }
        },
        tooltip: {
            backgroundColor: 'rgba(30, 41, 59, 0.95)',
            titleColor: '#f1f5f9',
            bodyColor: '#cbd5e1',
            borderColor: '#334155',
            borderWidth: 1,
            padding: 12,
            cornerRadius: 8
        }
    },
    scales: {
        x: {
            ticks: { color: '#cbd5e1' },
            grid: { color: '#334155' }
        },
        y: {
            ticks: { color: '#cbd5e1' },
            grid: { color: '#334155' }
        }
    }
};

let charts = {};

// Initialize dashboard
async function initDashboard() {
    try {
        await Promise.all([
            loadOverview(),
            loadRevenueImpact(),
            loadChurnByCategory(),
            loadTenureAnalysis(),
            loadChargesAnalysis(),
            loadServicesAnalysis()
        ]);
        generateInsights();
    } catch (error) {
        console.error('Error initializing dashboard:', error);
    }
}

// Load overview statistics
async function loadOverview() {
    const response = await fetch(`${API_BASE}/overview`);
    const data = await response.json();
    
    document.getElementById('total-customers').textContent = data.total_customers.toLocaleString();
    document.getElementById('churn-rate').textContent = `${data.churn_rate}%`;
    document.getElementById('avg-monthly').textContent = `$${data.avg_monthly_charges}`;
    document.getElementById('avg-tenure').textContent = `${data.avg_tenure} months`;
}

// Load revenue impact
async function loadRevenueImpact() {
    const response = await fetch(`${API_BASE}/revenue-impact`);
    const data = await response.json();
    
    document.getElementById('lost-revenue').textContent = `$${data.lost_revenue.toLocaleString()}`;
    document.getElementById('retained-revenue').textContent = `$${data.retained_revenue.toLocaleString()}`;
    document.getElementById('projected-loss').textContent = `$${data.projected_annual_loss.toLocaleString()}`;
    document.getElementById('revenue-loss-pct').textContent = `${data.revenue_loss_percentage}%`;
}

// Load churn by category
async function loadChurnByCategory() {
    const response = await fetch(`${API_BASE}/churn-by-category`);
    const data = await response.json();
    
    // Contract Chart
    createBarChart('contract-chart', 'Contract Type', data.contract, 'Churn Rate (%)');
    
    // Internet Service Chart
    createBarChart('internet-chart', 'Internet Service', data.internet_service, 'Churn Rate (%)');
    
    // Payment Method Chart
    createBarChart('payment-chart', 'Payment Method', data.payment_method, 'Churn Rate (%)');
    
    // Gender Chart
    createDoughnutChart('gender-chart', 'Gender', data.gender);
    
    // Senior Citizen Chart
    createDoughnutChart('senior-chart', 'Senior Citizen', data.senior_citizen, ['No', 'Yes']);
    
    // Partner Chart
    createDoughnutChart('partner-chart', 'Partner', data.partner);
    
    // Dependents Chart
    createDoughnutChart('dependents-chart', 'Dependents', data.dependents);
}

// Load tenure analysis
async function loadTenureAnalysis() {
    const response = await fetch(`${API_BASE}/tenure-analysis`);
    const data = await response.json();
    
    const labels = data.map(d => d.tenure_group);
    const churnRates = data.map(d => d.churn_rate);
    
    const ctx = document.getElementById('tenure-chart').getContext('2d');
    
    if (charts['tenure']) {
        charts['tenure'].destroy();
    }
    
    charts['tenure'] = new Chart(ctx, {
        type: 'line',
        data: {
            labels: labels,
            datasets: [{
                label: 'Churn Rate (%)',
                data: churnRates,
                borderColor: '#6366f1',
                backgroundColor: 'rgba(99, 102, 241, 0.1)',
                borderWidth: 3,
                fill: true,
                tension: 0.4,
                pointRadius: 6,
                pointHoverRadius: 8,
                pointBackgroundColor: '#6366f1',
                pointBorderColor: '#fff',
                pointBorderWidth: 2
            }]
        },
        options: chartConfig
    });
}

// Load charges analysis
async function loadChargesAnalysis() {
    const response = await fetch(`${API_BASE}/charges-analysis`);
    const data = await response.json();
    
    const ctx = document.getElementById('charges-chart').getContext('2d');
    
    if (charts['charges']) {
        charts['charges'].destroy();
    }
    
    charts['charges'] = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: ['Monthly Charges (Mean)', 'Monthly Charges (Median)', 'Total Charges (Mean)', 'Total Charges (Median)'],
            datasets: [
                {
                    label: 'Churned',
                    data: [
                        data.monthly_charges.churned.mean,
                        data.monthly_charges.churned.median,
                        data.total_charges.churned.mean,
                        data.total_charges.churned.median
                    ],
                    backgroundColor: 'rgba(239, 68, 68, 0.7)',
                    borderColor: '#ef4444',
                    borderWidth: 2
                },
                {
                    label: 'Retained',
                    data: [
                        data.monthly_charges.retained.mean,
                        data.monthly_charges.retained.median,
                        data.total_charges.retained.mean,
                        data.total_charges.retained.median
                    ],
                    backgroundColor: 'rgba(16, 185, 129, 0.7)',
                    borderColor: '#10b981',
                    borderWidth: 2
                }
            ]
        },
        options: {
            ...chartConfig,
            scales: {
                ...chartConfig.scales,
                y: {
                    ...chartConfig.scales.y,
                    beginAtZero: true
                }
            }
        }
    });
}

// Load services analysis
async function loadServicesAnalysis() {
    const response = await fetch(`${API_BASE}/services-analysis`);
    const data = await response.json();
    
    const services = Object.keys(data);
    const churnRates = services.map(service => {
        const serviceData = data[service];
        const yesData = serviceData['Yes'] || { churn_rate: 0 };
        const noData = serviceData['No'] || { churn_rate: 0 };
        return {
            service: service.replace(/([A-Z])/g, ' $1').trim(),
            yes: yesData.churn_rate,
            no: noData.churn_rate
        };
    });
    
    const ctx = document.getElementById('services-chart').getContext('2d');
    
    if (charts['services']) {
        charts['services'].destroy();
    }
    
    charts['services'] = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: churnRates.map(s => s.service),
            datasets: [
                {
                    label: 'Has Service - Churn Rate',
                    data: churnRates.map(s => s.yes),
                    backgroundColor: 'rgba(99, 102, 241, 0.7)',
                    borderColor: '#6366f1',
                    borderWidth: 2
                },
                {
                    label: 'No Service - Churn Rate',
                    data: churnRates.map(s => s.no),
                    backgroundColor: 'rgba(139, 92, 246, 0.7)',
                    borderColor: '#8b5cf6',
                    borderWidth: 2
                }
            ]
        },
        options: {
            ...chartConfig,
            scales: {
                ...chartConfig.scales,
                y: {
                    ...chartConfig.scales.y,
                    beginAtZero: true
                }
            }
        }
    });
}

// Create bar chart
function createBarChart(canvasId, title, data, yLabel) {
    const ctx = document.getElementById(canvasId).getContext('2d');
    const labels = Object.keys(data);
    const churnRates = labels.map(key => data[key].churn_rate);
    
    if (charts[canvasId]) {
        charts[canvasId].destroy();
    }
    
    charts[canvasId] = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: labels,
            datasets: [{
                label: yLabel,
                data: churnRates,
                backgroundColor: [
                    'rgba(99, 102, 241, 0.7)',
                    'rgba(139, 92, 246, 0.7)',
                    'rgba(236, 72, 153, 0.7)',
                    'rgba(251, 146, 60, 0.7)',
                    'rgba(34, 197, 94, 0.7)'
                ],
                borderColor: [
                    '#6366f1',
                    '#8b5cf6',
                    '#ec4899',
                    '#fb923c',
                    '#22c55e'
                ],
                borderWidth: 2
            }]
        },
        options: {
            ...chartConfig,
            scales: {
                ...chartConfig.scales,
                y: {
                    ...chartConfig.scales.y,
                    beginAtZero: true
                }
            }
        }
    });
}

// Create doughnut chart
function createDoughnutChart(canvasId, title, data, labelMap = null) {
    const ctx = document.getElementById(canvasId).getContext('2d');
    const labels = Object.keys(data).map(key => labelMap ? labelMap[parseInt(key)] || key : key);
    const churnRates = Object.keys(data).map(key => data[key].churn_rate);
    
    if (charts[canvasId]) {
        charts[canvasId].destroy();
    }
    
    charts[canvasId] = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: labels,
            datasets: [{
                data: churnRates,
                backgroundColor: [
                    'rgba(99, 102, 241, 0.7)',
                    'rgba(139, 92, 246, 0.7)',
                    'rgba(236, 72, 153, 0.7)',
                    'rgba(251, 146, 60, 0.7)'
                ],
                borderColor: [
                    '#6366f1',
                    '#8b5cf6',
                    '#ec4899',
                    '#fb923c'
                ],
                borderWidth: 2
            }]
        },
        options: {
            ...chartConfig,
            plugins: {
                ...chartConfig.plugins,
                legend: {
                    ...chartConfig.plugins.legend,
                    position: 'bottom'
                }
            }
        }
    });
}

// Generate insights
async function generateInsights() {
    const [overview, revenue, churnData] = await Promise.all([
        fetch(`${API_BASE}/overview`).then(r => r.json()),
        fetch(`${API_BASE}/revenue-impact`).then(r => r.json()),
        fetch(`${API_BASE}/churn-by-category`).then(r => r.json())
    ]);
    
    const insights = [];
    
    // Insight 1: Overall churn rate
    if (overview.churn_rate > 25) {
        insights.push({
            title: 'High Churn Rate Alert',
            text: `The churn rate of ${overview.churn_rate}% is above industry average. Immediate action required to improve customer retention.`
        });
    }
    
    // Insight 2: Contract type
    const contractData = churnData.contract;
    const monthToMonth = contractData['Month-to-month']?.churn_rate || 0;
    const twoYear = contractData['Two year']?.churn_rate || 0;
    
    if (monthToMonth > twoYear * 2) {
        insights.push({
            title: 'Contract Type Impact',
            text: `Month-to-month customers have ${monthToMonth.toFixed(1)}% churn rate vs ${twoYear.toFixed(1)}% for two-year contracts. Consider incentives for longer contracts.`
        });
    }
    
    // Insight 3: Revenue impact
    if (revenue.revenue_loss_percentage > 10) {
        insights.push({
            title: 'Significant Revenue Loss',
            text: `Churned customers represent ${revenue.revenue_loss_percentage}% of total revenue. Projected annual loss: $${revenue.projected_annual_loss.toLocaleString()}.`
        });
    }
    
    // Insight 4: Internet service
    const internetData = churnData.internet_service;
    const fiberOptic = internetData['Fiber optic']?.churn_rate || 0;
    const dsl = internetData['DSL']?.churn_rate || 0;
    
    if (fiberOptic > dsl) {
        insights.push({
            title: 'Fiber Optic Service Concern',
            text: `Fiber optic customers show ${fiberOptic.toFixed(1)}% churn rate. Review service quality and pricing strategy.`
        });
    }
    
    // Insight 5: Payment method
    const paymentData = churnData.payment_method;
    const electronicCheck = paymentData['Electronic check']?.churn_rate || 0;
    
    if (electronicCheck > 30) {
        insights.push({
            title: 'Payment Method Analysis',
            text: `Electronic check users have ${electronicCheck.toFixed(1)}% churn rate. Consider offering automatic payment discounts.`
        });
    }
    
    // Display insights
    const container = document.getElementById('insights-container');
    container.innerHTML = insights.map(insight => `
        <div class="insight-card">
            <h4>${insight.title}</h4>
            <p>${insight.text}</p>
        </div>
    `).join('');
    
    if (insights.length === 0) {
        container.innerHTML = '<div class="insight-card"><p>No critical insights at this time.</p></div>';
    }
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', initDashboard);

