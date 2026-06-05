// Data Analyst Portfolio - Product Operations Page Specific Logic

const activeCharts = {
    saasPayback: null
};

document.addEventListener('DOMContentLoaded', () => {
    // 1. Initialize SaaS经济 sliders and formulas
    initSaaSDashboard();

    // 2. Sync charts with cross-page theme switch alerts
    window.addEventListener('themeChanged', () => {
        const churnSlider = document.getElementById('product-churn-slider');
        const cacSlider = document.getElementById('product-cac-slider');
        const arpuSlider = document.getElementById('product-arpu-slider');
        if (churnSlider && cacSlider && arpuSlider) {
            const cac = parseFloat(cacSlider.value);
            const arpu = parseFloat(arpuSlider.value);
            renderSaaSCharts(arpu, 80.0, cac);
        }
    });
});

const initSaaSDashboard = () => {
    const churnSlider = document.getElementById('product-churn-slider');
    const cacSlider = document.getElementById('product-cac-slider');
    const arpuSlider = document.getElementById('product-arpu-slider');

    if (!churnSlider || !cacSlider || !arpuSlider) return;

    const updateSaaSEconomicsAction = () => {
        const churn = parseFloat(churnSlider.value);
        const cac = parseFloat(cacSlider.value);
        const arpu = parseFloat(arpuSlider.value);

        document.getElementById('product-churn-val').textContent = `${churn.toFixed(1)}%`;
        document.getElementById('product-cac-val').textContent = `$${cac}`;
        document.getElementById('product-arpu-val').textContent = `$${arpu}`;

        // Compute using backend formulas
        const grossMargin = 80.0; // Fixed industry average margin
        const metrics = calculateSaaSEconomics(arpu, grossMargin, churn, cac);

        // Update indicators
        document.getElementById('kpi-saas-lifetime').textContent = `${metrics.customerLifetimeMonths} Mos`;
        document.getElementById('kpi-saas-ltv').textContent = `$${metrics.ltv.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
        document.getElementById('kpi-saas-ratio').textContent = `${metrics.ltvCacRatio}x`;
        document.getElementById('kpi-saas-payback').textContent = `${metrics.paybackPeriod} Mos`;

        // Update rating status
        const statusEl = document.getElementById('kpi-saas-ratio-status');
        if (statusEl) {
            if (metrics.ltvCacRatio >= 4.0) {
                statusEl.innerHTML = `<span class="trend-indicator up" style="color:var(--accent-teal)">▲ EXCELLENT</span> (Target &gt; 3.0x)`;
            } else if (metrics.ltvCacRatio >= 3.0) {
                statusEl.innerHTML = `<span class="trend-indicator up" style="color:var(--accent-primary)">▲ HEALTHY</span> (Target &gt; 3.0x)`;
            } else if (metrics.ltvCacRatio >= 1.5) {
                statusEl.innerHTML = `<span class="trend-indicator down" style="color:var(--accent-coral)">▼ MARGINAL</span> (Target &gt; 3.0x)`;
            } else {
                statusEl.innerHTML = `<span class="trend-indicator down" style="color:var(--accent-coral); font-weight:800;">▼ UNSUSTAINABLE</span>`;
            }
        }

        renderSaaSCharts(arpu, grossMargin, cac);
    };

    churnSlider.addEventListener('input', updateSaaSEconomicsAction);
    cacSlider.addEventListener('input', updateSaaSEconomicsAction);
    arpuSlider.addEventListener('input', updateSaaSEconomicsAction);

    // Dynamic cohort matrix building
    populateCohortHeatmap();

    // Trigger initial calculation
    updateSaaSEconomicsAction();
};

const populateCohortHeatmap = () => {
    const tableBody = document.querySelector('#cohort-table-id tbody');
    if (!tableBody) return;
    
    tableBody.innerHTML = '';

    const cohortData = getCohortRetentionData();
    cohortData.forEach(row => {
        const tr = document.createElement('tr');
        
        let cellsHTML = `
            <td style="font-weight: 700; color: var(--text-primary);">${row.cohort}</td>
            <td style="font-weight: 600;">${row.size} users</td>
        `;

        for (let i = 0; i <= 5; i++) {
            const val = row[`m${i}`];
            if (val === null || val === undefined) {
                cellsHTML += `<td style="background-color: transparent; color: var(--text-muted);">--</td>`;
            } else {
                const heatScale = val / 100;
                let bgStyle = `background-color: rgba(var(--accent-primary-rgb), ${heatScale * 0.95});`;
                let textStyle = `color: ${heatScale > 0.45 ? 'white' : 'var(--text-primary)'};`;
                cellsHTML += `<td style="${bgStyle} ${textStyle}">${val.toFixed(1)}%</td>`;
            }
        }

        tr.innerHTML = cellsHTML;
        tableBody.appendChild(tr);
    });
};

const renderSaaSCharts = (arpu = 45, grossMargin = 80, cac = 100) => {
    const textColor = getChartTextColorsCommon();
    const gridColor = getChartGridColorsCommon();

    const gmDec = grossMargin / 100;
    const monthlyMargin = arpu * gmDec;

    // Generate payback trend timeline (Months 0 to 12)
    const months = Array.from({ length: 13 }, (_, i) => i);
    const cumulativeMargin = months.map(m => m * monthlyMargin);
    const cacLine = months.map(() => cac);

    const canvas = document.getElementById('product-payback-chart');
    if (canvas) {
        if (activeCharts.saasPayback) activeCharts.saasPayback.destroy();

        const ctx = canvas.getContext('2d');
        activeCharts.saasPayback = new Chart(ctx, {
            type: 'line',
            data: {
                labels: months.map(m => `Month ${m}`),
                datasets: [
                    {
                        label: 'Cumulative Contribution Margin ($)',
                        data: cumulativeMargin,
                        borderColor: 'hsl(172, 85%, 43%)',
                        backgroundColor: 'rgba(13, 206, 177, 0.1)',
                        fill: true,
                        tension: 0.2,
                        borderWidth: 3
                    },
                    {
                        label: 'Customer Acquisition Cost (CAC Threshold)',
                        data: cacLine,
                        borderColor: 'hsl(15, 90%, 62%)',
                        borderDash: [6, 4],
                        fill: false,
                        tension: 0,
                        borderWidth: 2,
                        pointRadius: 0
                    }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    x: {
                        grid: { color: gridColor },
                        ticks: { color: textColor, font: { family: 'Plus Jakarta Sans' } }
                    },
                    y: {
                        grid: { color: gridColor },
                        ticks: { color: textColor, font: { family: 'Plus Jakarta Sans' } },
                        title: {
                            display: true,
                            text: 'Value in USD ($)',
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
                            font: { family: 'Plus Jakarta Sans', size: 10, weight: '600' }
                        }
                    },
                    tooltip: {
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
