// Data Analyst Portfolio - Retail RFM Analysis Page Specific Logic

let currentRetailData = [];
const activeCharts = {
    retailSegment: null,
    retailScatter: null
};

document.addEventListener('DOMContentLoaded', () => {
    // 1. Generate transactional retail datasets and score RFM quintiles
    currentRetailData = computeRFMSegments(generateRetailData());

    // 2. Initialize filter controls
    initRetailDashboard();

    // 3. Sync charts with cross-page theme switch alerts
    window.addEventListener('themeChanged', () => {
        renderRetailCharts();
    });
});

const initRetailDashboard = () => {
    const regionFilter = document.getElementById('retail-region-filter');
    const categoryFilter = document.getElementById('retail-category-filter');

    const handleFilterChange = () => {
        const region = regionFilter.value;
        const category = categoryFilter.value;

        // Apply filters to dataset
        let filtered = currentRetailData;
        if (region !== 'ALL') {
            filtered = filtered.filter(c => c.region === region);
        }
        if (category !== 'ALL') {
            filtered = filtered.filter(c => c.preferredCategory === category);
        }

        updateRetailKPIs(filtered);
        populateRetailTable(filtered);
        renderRetailCharts(filtered);

        document.getElementById('retail-filter-count-label').textContent = 
            `Showing ${filtered.length} Customer Accounts`;
    };

    if (regionFilter) regionFilter.addEventListener('change', handleFilterChange);
    if (categoryFilter) categoryFilter.addEventListener('change', handleFilterChange);

    // Initial triggers
    updateRetailKPIs(currentRetailData);
    populateRetailTable(currentRetailData);
    renderRetailCharts(currentRetailData);
};

const updateRetailKPIs = (data) => {
    const totalRev = data.reduce((sum, d) => sum + d.monetary, 0);
    const uniqueCust = data.length;
    const aov = uniqueCust > 0 ? (totalRev / data.reduce((sum, d) => sum + d.frequency, 0)) : 0;
    const avgFreq = uniqueCust > 0 ? (data.reduce((sum, d) => sum + d.frequency, 0) / uniqueCust) : 0;

    const revKPI = document.getElementById('kpi-retail-rev');
    const custKPI = document.getElementById('kpi-retail-cust');
    const aovKPI = document.getElementById('kpi-retail-aov');
    const freqKPI = document.getElementById('kpi-retail-freq');

    if (revKPI) revKPI.textContent = `$${totalRev.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    if (custKPI) custKPI.textContent = uniqueCust.toLocaleString();
    if (aovKPI) aovKPI.textContent = `$${aov.toFixed(2)}`;
    if (freqKPI) freqKPI.textContent = avgFreq.toFixed(1);
};

const populateRetailTable = (data) => {
    const tbody = document.querySelector('#retail-table-id tbody');
    if (!tbody) return;
    
    tbody.innerHTML = '';

    // Show top 15 records in dashboard layout to preserve performance
    const renderLimit = data.slice(0, 15);
    renderLimit.forEach(c => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td style="font-weight: 700; color: var(--accent-primary);">${c.customerId}</td>
            <td>${c.region}</td>
            <td style="font-weight: 600;">$${c.monetary.toFixed(2)}</td>
            <td>${c.frequency}</td>
            <td>${c.lastPurchaseDate}</td>
            <td>
                <span style="font-family: monospace; font-weight: 700; background: var(--bg-tertiary); padding: 2px 6px; border-radius: 4px;">
                    ${c.rfmString}
                </span>
            </td>
            <td>
                <span style="font-weight:700; font-size:0.75rem; border-radius: var(--radius-full); padding: 4px 10px; background-color:${getSegmentColor(c.segment)}; color: white;">
                    ${c.segment}
                </span>
            </td>
        `;
        tbody.appendChild(tr);
    });
};

const getSegmentColor = (segment) => {
    switch (segment) {
        case 'Champions': return 'var(--accent-teal)';
        case 'Loyal Customers': return 'var(--accent-primary)';
        case 'Recent / Promising': return 'hsl(210, 80%, 55%)';
        case 'At Risk': return 'var(--accent-coral)';
        case 'Lost / Hibernating': return 'var(--text-muted)';
        default: return 'var(--accent-secondary)';
    }
};

const renderRetailCharts = (data = null) => {
    const dataset = data || currentRetailData;
    const textColor = getChartTextColorsCommon();
    const gridColor = getChartGridColorsCommon();

    // 1. Chart 1: Donut Chart for Segment Distribution
    const segmentCounts = {};
    dataset.forEach(c => {
        segmentCounts[c.segment] = (segmentCounts[c.segment] || 0) + 1;
    });

    const segmentsOrder = ['Champions', 'Loyal Customers', 'Recent / Promising', 'At Risk', 'Lost / Hibernating', 'Need Attention'];
    const segmentLabels = [];
    const segmentValues = [];
    const segmentColors = [];

    segmentsOrder.forEach(seg => {
        if (segmentCounts[seg] !== undefined) {
            segmentLabels.push(seg);
            segmentValues.push(segmentCounts[seg]);
            segmentColors.push(getSegmentColor(seg));
        }
    });

    const canvas1 = document.getElementById('retail-segmentation-chart');
    if (canvas1) {
        if (activeCharts.retailSegment) activeCharts.retailSegment.destroy();
        
        const ctx1 = canvas1.getContext('2d');
        activeCharts.retailSegment = new Chart(ctx1, {
            type: 'doughnut',
            data: {
                labels: segmentLabels,
                datasets: [{
                    data: segmentValues,
                    backgroundColor: segmentColors,
                    borderWidth: localStorage.getItem('analyst-portfolio-theme') === 'light' ? 1 : 2,
                    borderColor: localStorage.getItem('analyst-portfolio-theme') === 'light' ? '#fff' : 'hsl(223, 47%, 12%)'
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'right',
                        labels: {
                            color: textColor,
                            font: { family: 'Plus Jakarta Sans', size: 10, weight: '600' },
                            boxWidth: 12
                        }
                    },
                    tooltip: {
                        backgroundColor: 'rgba(15, 23, 42, 0.95)',
                        titleFont: { family: 'Plus Jakarta Sans', weight: '700' },
                        bodyFont: { family: 'Plus Jakarta Sans' },
                        borderColor: 'rgba(255, 255, 255, 0.1)',
                        borderWidth: 1
                    }
                },
                cutout: '65%'
            }
        });
    }

    // 2. Chart 2: Scatter plot (Frequency vs Monetary Value)
    const scatterPoints = dataset.map(c => ({
        x: c.frequency,
        y: c.monetary,
        segment: c.segment
    }));

    const canvas2 = document.getElementById('retail-frequency-monetary-chart');
    if (canvas2) {
        if (activeCharts.retailScatter) activeCharts.retailScatter.destroy();

        const ctx2 = canvas2.getContext('2d');
        
        // Group scatter elements by segment
        const datasetsMap = {};
        segmentsOrder.forEach(seg => {
            datasetsMap[seg] = {
                label: seg,
                data: [],
                backgroundColor: getSegmentColor(seg),
                pointRadius: 6,
                pointHoverRadius: 8
            };
        });

        scatterPoints.forEach(p => {
            if (datasetsMap[p.segment]) {
                datasetsMap[p.segment].data.push({ x: p.x, y: p.y });
            }
        });

        activeCharts.retailScatter = new Chart(ctx2, {
            type: 'scatter',
            data: {
                datasets: Object.values(datasetsMap).filter(d => d.data.length > 0)
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    x: {
                        grid: { color: gridColor },
                        ticks: { color: textColor, font: { family: 'Plus Jakarta Sans' } },
                        title: {
                            display: true,
                            text: 'Order Frequency (Count)',
                            color: textColor,
                            font: { family: 'Plus Jakarta Sans', weight: '700' }
                        }
                    },
                    y: {
                        grid: { color: gridColor },
                        ticks: { color: textColor, font: { family: 'Plus Jakarta Sans' } },
                        title: {
                            display: true,
                            text: 'Monetary Spend ($)',
                            color: textColor,
                            font: { family: 'Plus Jakarta Sans', weight: '700' }
                        }
                    }
                },
                plugins: {
                    legend: {
                        position: 'top',
                        labels: {
                            color: textColor,
                            font: { family: 'Plus Jakarta Sans', size: 10, weight: '600' },
                            boxWidth: 8
                        }
                    },
                    tooltip: {
                        callbacks: {
                            label: (context) => {
                                return `${context.dataset.label}: Spend $${context.raw.y.toFixed(2)}, Orders: ${context.raw.x}`;
                            }
                        },
                        backgroundColor: 'rgba(15, 23, 42, 0.95)',
                        titleFont: { family: 'Plus Jakarta Sans', weight: '700' },
                        bodyFont: { family: 'Plus Jakarta Sans' },
                        borderColor: 'rgba(255, 255, 255, 0.1)',
                        borderWidth: 1
                    }
                }
            }
        });
    }
};
