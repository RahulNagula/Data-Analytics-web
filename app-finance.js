// Data Analyst Portfolio - Financial Analysis Page Specific Logic

let techAlloc = 40, energyAlloc = 40, cryptoAlloc = 20;
const activeCharts = {
    financePrice: null,
    financeFrontier: null
};

document.addEventListener('DOMContentLoaded', () => {
    // 1. Initialize Asset Allocation sliders and crossovers logic
    initFinanceDashboard();

    // 2. Sync charts with cross-page theme switch alerts
    window.addEventListener('themeChanged', () => {
        renderFinancePriceChart();
        renderFinanceFrontierChart();
    });
});

const initFinanceDashboard = () => {
    const techSlider = document.getElementById('finance-tech-slider');
    const energySlider = document.getElementById('finance-energy-slider');
    const cryptoSlider = document.getElementById('finance-crypto-slider');
    const assetSelector = document.getElementById('finance-asset-selector');
    const warningEl = document.getElementById('finance-allocation-warning');

    if (!techSlider || !energySlider || !cryptoSlider) return;

    const balancePortfolioSliders = (changedAsset, newValue) => {
        let t = parseInt(techSlider.value);
        let e = parseInt(energySlider.value);
        let c = parseInt(cryptoSlider.value);

        if (changedAsset === 'tech') {
            t = newValue;
            let diff = 100 - t;
            if (e + c === 0) {
                e = Math.round(diff / 2);
                c = diff - e;
            } else {
                let ratio = e / (e + c);
                e = Math.round(diff * ratio);
                c = 100 - t - e;
            }
        } else if (changedAsset === 'energy') {
            e = newValue;
            let diff = 100 - e;
            if (t + c === 0) {
                t = Math.round(diff / 2);
                c = diff - t;
            } else {
                let ratio = t / (t + c);
                t = Math.round(diff * ratio);
                c = 100 - e - t;
            }
        } else if (changedAsset === 'crypto') {
            c = newValue;
            let diff = 100 - c;
            if (t + e === 0) {
                t = Math.round(diff / 2);
                e = diff - t;
            } else {
                let ratio = t / (t + e);
                t = Math.round(diff * ratio);
                e = 100 - c - t;
            }
        }

        // Apply balanced attributes safely
        techAlloc = t;
        energyAlloc = e;
        cryptoAlloc = c;

        techSlider.value = techAlloc;
        energySlider.value = energyAlloc;
        cryptoSlider.value = cryptoAlloc;

        document.getElementById('finance-tech-val').textContent = `${techAlloc}%`;
        document.getElementById('finance-energy-val').textContent = `${energyAlloc}%`;
        document.getElementById('finance-crypto-val').textContent = `${cryptoAlloc}%`;

        // Check if balanced correctly
        const sum = techAlloc + energyAlloc + cryptoAlloc;
        if (sum !== 100) {
            if (warningEl) warningEl.style.display = 'flex';
            const sumLabel = document.getElementById('finance-allocation-sum-label');
            if (sumLabel) sumLabel.textContent = `${sum}%`;
        } else {
            if (warningEl) warningEl.style.display = 'none';
        }

        recalculateFinanceKPIs();
    };

    techSlider.addEventListener('input', (e) => balancePortfolioSliders('tech', parseInt(e.target.value)));
    energySlider.addEventListener('input', (e) => balancePortfolioSliders('energy', parseInt(e.target.value)));
    cryptoSlider.addEventListener('input', (e) => balancePortfolioSliders('crypto', parseInt(e.target.value)));

    if (assetSelector) {
        assetSelector.addEventListener('change', () => {
            renderFinancePriceChart();
        });
    }

    // Populate initial state
    balancePortfolioSliders('tech', 40);
};

const recalculateFinanceKPIs = () => {
    const metrics = simulatePortfolioAllocation(techAlloc, energyAlloc, cryptoAlloc);

    const retKPI = document.getElementById('kpi-fin-return');
    const volKPI = document.getElementById('kpi-fin-vol');
    const sharpeKPI = document.getElementById('kpi-fin-sharpe');
    const riskKPI = document.getElementById('kpi-fin-risk');

    if (retKPI) retKPI.textContent = `${metrics.annualizedReturn.toFixed(2)}%`;
    if (volKPI) volKPI.textContent = `${metrics.annualizedVolatility.toFixed(2)}%`;
    if (sharpeKPI) sharpeKPI.textContent = metrics.sharpeRatio.toFixed(2);

    // Compute Risk Level Rating
    if (riskKPI) {
        const volatility = metrics.annualizedVolatility;
        if (volatility >= 30.0) {
            riskKPI.textContent = 'Aggressive / High';
            riskKPI.style.color = 'var(--accent-coral)';
        } else if (volatility >= 18.0) {
            riskKPI.textContent = 'Moderate / High';
            riskKPI.style.color = 'hsl(35, 90%, 60%)';
        } else if (volatility >= 10.0) {
            riskKPI.textContent = 'Balanced / Moderate';
            riskKPI.style.color = 'var(--accent-primary)';
        } else {
            riskKPI.textContent = 'Conservative / Low';
            riskKPI.style.color = 'var(--accent-teal)';
        }
    }

    renderFinancePriceChart();
    renderFinanceFrontierChart();
};

const renderFinancePriceChart = () => {
    const selector = document.getElementById('finance-asset-selector');
    if (!selector) return;

    const asset = selector.value;
    const rawPrices = generateFinancialPrices();
    const assetPrices = rawPrices[asset];
    const metrics = computeAssetMetrics(assetPrices);

    const labels = Array.from({ length: assetPrices.length }, (_, i) => `Day ${i}`);
    const textColor = getChartTextColorsCommon();
    const gridColor = getChartGridColorsCommon();

    const canvas = document.getElementById('finance-stock-chart');
    if (canvas) {
        if (activeCharts.financePrice) activeCharts.financePrice.destroy();

        const ctx = canvas.getContext('2d');
        activeCharts.financePrice = new Chart(ctx, {
            type: 'line',
            data: {
                labels: labels,
                datasets: [
                    {
                        label: `${asset} Closing Price ($)`,
                        data: assetPrices,
                        borderColor: 'hsl(224, 100%, 65%)',
                        borderWidth: 2.5,
                        pointRadius: 0,
                        fill: false
                    },
                    {
                        label: `20-Day SMA Overlay ($)`,
                        data: metrics.sma20,
                        borderColor: 'rgba(168, 85, 247, 0.7)',
                        borderWidth: 1.5,
                        borderDash: [4, 2],
                        pointRadius: 0,
                        fill: false
                    },
                    {
                        label: `50-Day SMA Overlay ($)`,
                        data: metrics.sma50,
                        borderColor: 'rgba(13, 206, 177, 0.7)',
                        borderWidth: 1.5,
                        pointRadius: 0,
                        fill: false
                    }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    x: {
                        grid: { color: gridColor },
                        ticks: { color: textColor, font: { family: 'Plus Jakarta Sans', size: 9 } }
                    },
                    y: {
                        grid: { color: gridColor },
                        ticks: { color: textColor, font: { family: 'Plus Jakarta Sans' } }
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

const renderFinanceFrontierChart = () => {
    const textColor = getChartTextColorsCommon();
    const gridColor = getChartGridColorsCommon();

    // Generate ~40 simulated scatter points for the risk frontier
    const frontierPoints = [];
    
    // Add current allocation
    const currentMetrics = simulatePortfolioAllocation(techAlloc, energyAlloc, cryptoAlloc);
    const activePoint = { x: currentMetrics.annualizedVolatility, y: currentMetrics.annualizedReturn, label: 'Your Portfolio' };

    // Deterministic random generation for points
    let s = 7766;
    for (let i = 0; i < 40; i++) {
        // Generate random weights that sum to 100
        const rand = () => {
            let x = Math.sin(s++) * 10000;
            return x - Math.floor(x);
        };
        
        let wT = rand();
        let wE = rand();
        let wC = rand();
        const sum = wT + wE + wC;
        wT = Math.round((wT / sum) * 100);
        wE = Math.round((wE / sum) * 100);
        wC = 100 - wT - wE;

        const met = simulatePortfolioAllocation(wT, wE, wC);
        frontierPoints.push({ x: met.annualizedVolatility, y: met.annualizedReturn });
    }

    const canvas = document.getElementById('finance-frontier-chart');
    if (canvas) {
        if (activeCharts.financeFrontier) activeCharts.financeFrontier.destroy();

        const ctx = canvas.getContext('2d');
        activeCharts.financeFrontier = new Chart(ctx, {
            type: 'scatter',
            data: {
                datasets: [
                    {
                        label: 'Balanced Risk Frontier Simulations',
                        data: frontierPoints,
                        backgroundColor: 'rgba(168, 85, 247, 0.4)',
                        pointRadius: 4,
                        pointHoverRadius: 6
                    },
                    {
                        label: 'Your Portfolio Configuration',
                        data: [{ x: activePoint.x, y: activePoint.y }],
                        backgroundColor: 'hsl(172, 85%, 43%)',
                        pointRadius: 10,
                        pointHoverRadius: 12,
                        borderColor: '#fff',
                        borderWidth: 2,
                        showLine: false
                    }
                ]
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
                            text: 'Expected Portfolio Risk / Volatility (%)',
                            color: textColor,
                            font: { family: 'Plus Jakarta Sans', weight: '700' }
                        }
                    },
                    y: {
                        grid: { color: gridColor },
                        ticks: { color: textColor, font: { family: 'Plus Jakarta Sans' } },
                        title: {
                            display: true,
                            text: 'Expected Compounded Portfolio Return (%)',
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
                        callbacks: {
                            label: (context) => {
                                if (context.datasetIndex === 1) {
                                    return `Your Config: Vol: ${context.raw.x.toFixed(2)}%, Return: ${context.raw.y.toFixed(2)}%`;
                                }
                                return `Simulated Config: Vol: ${context.raw.x.toFixed(2)}%, Return: ${context.raw.y.toFixed(2)}%`;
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
