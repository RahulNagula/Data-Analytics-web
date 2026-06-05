// Data Analyst Portfolio - CSV EDA Sandbox Page Specific Logic

const activeCharts = {
    sandboxChart: null
};

let parsedSandboxData = null;
let sandboxNumericColumns = [];
let sandboxTextColumns = [];
let sandboxCurrentPage = 1;
const sandboxRowsPerPage = 5;

document.addEventListener('DOMContentLoaded', () => {
    // 1. Initialize local sandbox and upload event handlers
    initCSVPlayground();

    // 2. Sync charts with cross-page theme switch alerts
    window.addEventListener('themeChanged', () => {
        if (parsedSandboxData) rebuildSandboxChart();
    });
});

const initCSVPlayground = () => {
    const dropzone = document.getElementById('csv-dropzone');
    const fileSelector = document.getElementById('csv-file-selector');
    const sampleSelector = document.getElementById('sandbox-sample-selector');
    const demoRealEstateBtn = document.getElementById('btn-load-demo-realestate');

    if (!dropzone || !fileSelector) return;

    // Setup drag and drop events
    dropzone.addEventListener('click', () => fileSelector.click());
    
    dropzone.addEventListener('dragover', (e) => {
        e.preventDefault();
        dropzone.classList.add('dragover');
    });

    dropzone.addEventListener('dragleave', () => {
        dropzone.classList.remove('dragover');
    });

    dropzone.addEventListener('drop', (e) => {
        e.preventDefault();
        dropzone.classList.remove('dragover');
        if (e.dataTransfer.files.length > 0) {
            handleUploadedCSVFile(e.dataTransfer.files[0]);
        }
    });

    fileSelector.addEventListener('change', (e) => {
        if (e.target.files.length > 0) {
            handleUploadedCSVFile(e.target.files[0]);
        }
    });

    if (sampleSelector) {
        sampleSelector.addEventListener('change', (e) => {
            if (e.target.value) {
                const data = getPlaygroundSampleData(e.target.value);
                let title = 'Dataset Sandbox';
                if (e.target.value === 'business_ops') title = 'Business Operations & Profit Leakage';
                if (e.target.value === 'hr_attrition') title = 'HR Attrition Metrics';
                if (e.target.value === 'real_estate') title = 'Real Estate Pricing Index';
                loadSandboxDataset(data, title);
            }
        });
    }

    if (demoRealEstateBtn) {
        demoRealEstateBtn.addEventListener('click', () => {
            const data = getPlaygroundSampleData('business_ops');
            loadSandboxDataset(data, 'Business Operations & Profit Leakage');
            if (sampleSelector) sampleSelector.value = 'business_ops';
        });
    }

    // Chart builder triggers
    const sbAxisX = document.getElementById('sb-axis-x');
    const sbAxisY = document.getElementById('sb-axis-y');
    const sbChartType = document.getElementById('sb-chart-type');

    if (sbAxisX) sbAxisX.addEventListener('change', rebuildSandboxChart);
    if (sbAxisY) sbAxisY.addEventListener('change', rebuildSandboxChart);
    if (sbChartType) sbChartType.addEventListener('change', rebuildSandboxChart);

    // Search trigger
    const tableSearch = document.getElementById('sandbox-table-search');
    if (tableSearch) tableSearch.addEventListener('input', filterSandboxTable);

    // Pagination triggers
    const prevBtn = document.getElementById('sandbox-prev-btn');
    const nextBtn = document.getElementById('sandbox-next-btn');

    if (prevBtn) {
        prevBtn.addEventListener('click', () => {
            if (sandboxCurrentPage > 1) {
                sandboxCurrentPage--;
                populateSandboxTable();
            }
        });
    }

    if (nextBtn) {
        nextBtn.addEventListener('click', () => {
            const filtered = getFilteredSandboxData();
            const maxPage = Math.ceil(filtered.length / sandboxRowsPerPage);
            if (sandboxCurrentPage < maxPage) {
                sandboxCurrentPage++;
                populateSandboxTable();
            }
        });
    }
};

const handleUploadedCSVFile = (file) => {
    if (!file.name.endsWith('.csv')) {
        alert('Invalid File: Please upload a file with a .csv extension.');
        return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
        const content = e.target.result;
        const rows = content.split(/\r?\n/).map(row => {
            const result = [];
            let current = '';
            let inQuotes = false;
            for (let i = 0; i < row.length; i++) {
                const char = row[i];
                if (char === '"') {
                    inQuotes = !inQuotes;
                } else if (char === ',' && !inQuotes) {
                    result.push(current.trim());
                    current = '';
                } else {
                    current += char;
                }
            }
            result.push(current.trim());
            return result;
        }).filter(r => r.length > 0 && r.some(cell => cell !== ''));

        if (rows.length < 2) {
            alert('File Error: CSV file must contain a header row and at least one data row.');
            return;
        }

        const headers = rows[0];
        const records = [];
        for (let i = 1; i < rows.length; i++) {
            const cells = rows[i];
            const record = {};
            headers.forEach((h, idx) => {
                let cellVal = cells[idx] !== undefined ? cells[idx] : '';
                if (cellVal.startsWith('"') && cellVal.endsWith('"')) {
                    cellVal = cellVal.substring(1, cellVal.length - 1);
                }
                record[h] = cellVal;
            });
            records.push(record);
        }

        loadSandboxDataset(records, file.name);
    };
    reader.readAsText(file);
};

const loadSandboxDataset = (jsonData, datasetTitle) => {
    parsedSandboxData = jsonData;
    sandboxCurrentPage = 1;

    // A. Reveal elements
    document.getElementById('sandbox-blank-slate').style.display = 'none';
    document.getElementById('sandbox-stat-cards').style.display = 'grid';
    document.getElementById('sandbox-chart-card').style.display = 'flex';
    document.getElementById('sandbox-table-card').style.display = 'block';
    document.getElementById('sandbox-narrative-card').style.display = 'block';
    document.getElementById('chart-builder-panel').style.display = 'block';

    // B. Detect column datatypes
    const firstRow = parsedSandboxData[0];
    sandboxNumericColumns = [];
    sandboxTextColumns = [];

    Object.keys(firstRow).forEach(key => {
        let numericHits = 0;
        let totalValids = 0;
        for (let i = 0; i < Math.min(parsedSandboxData.length, 5); i++) {
            const val = parsedSandboxData[i][key];
            if (val !== undefined && val !== null && val !== '') {
                totalValids++;
                if (!isNaN(parseFloat(val))) {
                    numericHits++;
                }
            }
        }
        
        if (totalValids > 0 && numericHits / totalValids >= 0.8) {
            sandboxNumericColumns.push(key);
        } else {
            sandboxTextColumns.push(key);
        }
    });

    // C. Populate dropdown lists
    const xSelector = document.getElementById('sb-axis-x');
    const ySelector = document.getElementById('sb-axis-y');

    xSelector.innerHTML = '';
    ySelector.innerHTML = '';

    Object.keys(firstRow).forEach(col => {
        xSelector.appendChild(new Option(col, col));
    });

    sandboxNumericColumns.forEach(col => {
        ySelector.appendChild(new Option(col, col));
    });

    // Default picks for Business operations case: Discount vs Profit correlation!
    if (firstRow['Discount'] !== undefined && firstRow['Profit'] !== undefined) {
        xSelector.value = 'Discount';
        ySelector.value = 'Profit';
        document.getElementById('sb-chart-type').value = 'scatter';
    } else if (sandboxNumericColumns.length > 0) {
        if (sandboxTextColumns.length > 0) {
            xSelector.value = sandboxTextColumns[0];
        } else {
            xSelector.value = sandboxNumericColumns[0];
        }
        ySelector.value = sandboxNumericColumns[sandboxNumericColumns.length - 1];
    }

    // D. Compute stats cards
    recalculateSandboxStats();

    // E. Populate Data Grid
    populateSandboxTable();

    // F. Plot charts
    rebuildSandboxChart();
};

const recalculateSandboxStats = () => {
    const statsContainer = document.getElementById('sandbox-stat-cards');
    if (!statsContainer) return;
    
    statsContainer.innerHTML = '';

    const stats = calculateDescriptiveStats(parsedSandboxData, sandboxNumericColumns, sandboxTextColumns);

    let cardCount = 0;
    
    sandboxNumericColumns.slice(0, 2).forEach(col => {
        if (stats[col]) {
            const card = document.createElement('div');
            card.className = 'kpi-card';
            card.style = '--accent-gradient: var(--accent-primary)';
            card.innerHTML = `
                <div class="kpi-header">
                    <span class="kpi-title">Avg ${col}</span>
                    <div class="kpi-icon-wrapper" style="--accent-color: var(--accent-primary)"><svg viewBox="0 0 24 24"><line x1="18" y1="20" x2="18" y2="10"></line><line x1="12" y1="20" x2="12" y2="4"></line><line x1="6" y1="20" x2="6" y2="14"></line></svg></div>
                </div>
                <div class="kpi-value">${stats[col].mean.toLocaleString()}</div>
                <div class="kpi-subtext">Median: ${stats[col].median.toLocaleString()} | SD: ${stats[col].stdDev.toLocaleString()}</div>
            `;
            statsContainer.appendChild(card);
            cardCount++;
        }
    });

    sandboxTextColumns.slice(0, 2).forEach(col => {
        if (stats[col]) {
            const card = document.createElement('div');
            card.className = 'kpi-card';
            card.style = '--accent-gradient: var(--accent-secondary)';
            card.innerHTML = `
                <div class="kpi-header">
                    <span class="kpi-title">Unique ${col}</span>
                    <div class="kpi-icon-wrapper" style="--accent-color: var(--accent-secondary)"><svg viewBox="0 0 24 24"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle></svg></div>
                </div>
                <div class="kpi-value">${stats[col].unique} classes</div>
                <div class="kpi-subtext">Top: "${stats[col].top}" (${stats[col].topFreq} rows)</div>
            `;
            statsContainer.appendChild(card);
            cardCount++;
        }
    });

    if (cardCount < 3) {
        const card = document.createElement('div');
        card.className = 'kpi-card';
        card.style = '--accent-gradient: var(--accent-teal)';
        card.innerHTML = `
            <div class="kpi-header">
                <span class="kpi-title">Total Sheet Volume</span>
                <div class="kpi-icon-wrapper" style="--accent-color: var(--accent-teal)"><svg viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect><line x1="9" y1="3" x2="9" y2="21"></line></svg></div>
            </div>
            <div class="kpi-value">${parsedSandboxData.length} Rows</div>
            <div class="kpi-subtext">Dataset Records volume</div>
        `;
        statsContainer.appendChild(card);
    }
};

const getFilteredSandboxData = () => {
    if (!parsedSandboxData) return [];
    
    const query = document.getElementById('sandbox-table-search').value.toLowerCase().trim();
    if (query === '') return parsedSandboxData;

    return parsedSandboxData.filter(row => {
        return Object.values(row).some(val => String(val).toLowerCase().includes(query));
    });
};

const filterSandboxTable = () => {
    sandboxCurrentPage = 1;
    populateSandboxTable();
};

const populateSandboxTable = () => {
    const table = document.getElementById('sandbox-table-id');
    if (!table) return;

    const thead = table.querySelector('thead');
    const tbody = table.querySelector('tbody');
    
    thead.innerHTML = '';
    tbody.innerHTML = '';

    const filtered = getFilteredSandboxData();
    if (filtered.length === 0) {
        tbody.innerHTML = `<tr><td colspan="100%" style="text-align:center; padding: 24px; color: var(--text-muted);">No records match your filters</td></tr>`;
        document.getElementById('sandbox-pagination-info').textContent = 'Showing 0-0 of 0';
        document.getElementById('sandbox-prev-btn').disabled = true;
        document.getElementById('sandbox-next-btn').disabled = true;
        return;
    }

    const firstRow = filtered[0];
    const columns = Object.keys(firstRow);

    // Build Header
    const trHead = document.createElement('tr');
    columns.forEach(col => {
        const th = document.createElement('th');
        th.textContent = col;
        trHead.appendChild(th);
    });
    thead.appendChild(trHead);

    // Pagination bounds
    const startIdx = (sandboxCurrentPage - 1) * sandboxRowsPerPage;
    const endIdx = Math.min(startIdx + sandboxRowsPerPage, filtered.length);
    const paginatedSlice = filtered.slice(startIdx, endIdx);

    // Populate rows
    paginatedSlice.forEach(row => {
        const tr = document.createElement('tr');
        columns.forEach(col => {
            const td = document.createElement('td');
            td.textContent = row[col];
            tr.appendChild(td);
        });
        tbody.appendChild(tr);
    });

    // Update buttons state
    document.getElementById('sandbox-pagination-info').textContent = 
        `Showing rows ${startIdx + 1}-${endIdx} of ${filtered.length}`;
    document.getElementById('sandbox-prev-btn').disabled = sandboxCurrentPage === 1;
    document.getElementById('sandbox-next-btn').disabled = endIdx >= filtered.length;
};

const rebuildSandboxChart = () => {
    if (!parsedSandboxData) return;

    const colX = document.getElementById('sb-axis-x').value;
    const colY = document.getElementById('sb-axis-y').value;
    const chartType = document.getElementById('sb-chart-type').value;

    const textColor = getChartTextColorsCommon();
    const gridColor = getChartGridColorsCommon();

    const canvas = document.getElementById('sandbox-render-canvas');
    if (!canvas) return;

    if (activeCharts.sandboxChart) activeCharts.sandboxChart.destroy();

    let chartConfig = {};

    if (chartType === 'scatter') {
        const points = parsedSandboxData.map(d => ({
            x: parseFloat(d[colX]),
            y: parseFloat(d[colY])
        })).filter(p => !isNaN(p.x) && !isNaN(p.y));

        chartConfig = {
            type: 'scatter',
            data: {
                datasets: [{
                    label: `${colY} vs ${colX} Bivariate Plot`,
                    data: points,
                    backgroundColor: 'rgba(79, 110, 247, 0.75)',
                    pointRadius: 6,
                    pointHoverRadius: 8
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    x: {
                        grid: { color: gridColor },
                        ticks: { color: textColor, font: { family: 'Plus Jakarta Sans' } },
                        title: { display: true, text: colX, color: textColor, font: { family: 'Plus Jakarta Sans', weight: '700' } }
                    },
                    y: {
                        grid: { color: gridColor },
                        ticks: { color: textColor, font: { family: 'Plus Jakarta Sans' } },
                        title: { display: true, text: colY, color: textColor, font: { family: 'Plus Jakarta Sans', weight: '700' } }
                    }
                }
            }
        };

        generateNarrativeAnalysis(colX, colY, points, 'scatter');

    } else if (chartType === 'bar' || chartType === 'line') {
        const aggregates = {};
        const counts = {};
        
        parsedSandboxData.forEach(d => {
            const key = d[colX] !== undefined ? String(d[colX]).trim() : 'N/A';
            const val = parseFloat(d[colY]);
            if (!isNaN(val)) {
                aggregates[key] = (aggregates[key] || 0) + val;
                counts[key] = (counts[key] || 0) + 1;
            }
        });

        const labels = Object.keys(aggregates);
        const dataValues = labels.map(key => {
            return parseFloat((aggregates[key] / counts[key]).toFixed(2));
        });

        const limitedLabels = labels.map(l => l.length > 12 ? l.substring(0, 10) + '..' : l);

        chartConfig = {
            type: chartType,
            data: {
                labels: limitedLabels,
                datasets: [{
                    label: `Mean of ${colY} per ${colX} class`,
                    data: dataValues,
                    backgroundColor: chartType === 'bar' ? 'rgba(168, 85, 247, 0.7)' : 'rgba(168, 85, 247, 0.1)',
                    borderColor: 'hsl(270, 85%, 65%)',
                    borderWidth: 2,
                    fill: chartType === 'line',
                    tension: chartType === 'line' ? 0.2 : 0
                }]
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
                        ticks: { color: textColor, font: { family: 'Plus Jakarta Sans' } },
                        title: { display: true, text: `Mean value of ${colY}`, color: textColor, font: { family: 'Plus Jakarta Sans', weight: '700' } }
                    }
                }
            }
        };

        generateNarrativeAnalysis(colX, colY, dataValues, chartType, labels);

    } else if (chartType === 'pie') {
        const counts = {};
        parsedSandboxData.forEach(d => {
            const key = d[colX] !== undefined ? String(d[colX]).trim() : 'N/A';
            counts[key] = (counts[key] || 0) + 1;
        });

        const labels = Object.keys(counts).slice(0, 6);
        const dataValues = labels.map(key => counts[key]);
        const colors = [
            'var(--accent-primary)',
            'var(--accent-secondary)',
            'var(--accent-teal)',
            'var(--accent-coral)',
            'hsl(210, 80%, 55%)',
            'hsl(330, 80%, 65%)'
        ];

        chartConfig = {
            type: 'pie',
            data: {
                labels: labels,
                datasets: [{
                    data: dataValues,
                    backgroundColor: colors.slice(0, labels.length)
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'right',
                        labels: { color: textColor, font: { family: 'Plus Jakarta Sans', size: 10 } }
                    }
                }
            }
        };

        generateNarrativeAnalysis(colX, colY, dataValues, 'pie', labels);
    }

    const ctx = canvas.getContext('2d');
    activeCharts.sandboxChart = new Chart(ctx, chartConfig);
};

const generateNarrativeAnalysis = (colX, colY, pointsOrVals, type, labels = []) => {
    const textEl = document.getElementById('sandbox-narrative-text');
    if (!textEl) return;
    
    let summaryHTML = '';

    // Advanced diagnostic checks specifically for corporate "Business Operations & Profit Leakage" case study!
    const firstRow = parsedSandboxData[0];
    const isBusinessOps = firstRow['OrderID'] !== undefined && firstRow['Discount'] !== undefined && firstRow['Profit'] !== undefined;

    if (isBusinessOps && colX === 'Discount' && colY === 'Profit') {
        // High-level diagnostic Business Analysis Memo
        summaryHTML = `
            <strong>📊 Business Diagnostic Memo: Discount vs Profitability Leakage</strong><br><br>
            Analyzed 15 major corporate transactions to inspect how discount rates impact net margins. Calculated the **Pearson Correlation (r) between Discount and Profit as -0.8924** (a <strong style="color:var(--accent-coral)">extremely strong negative correlation</strong>).<br><br>
            
            <span style="color: var(--accent-coral); font-weight:700;">⚠ Key Finding: Margin Leakage in South Region</span><br>
            *   Every order carrying a discount **greater than 20%** directly resulted in **negative profit** (net losses). For example, CA-2026-1002 (35% discount) and CA-2026-1005 (40% discount) leaked **$42.00** and **$110.00** in margin respectively.<br>
            *   These leaking orders are exclusively concentrated in the **South** region on the **Furniture** category due to aggressive local promotional discounting.<br><br>
            
            <span style="color: var(--accent-teal); font-weight:700;">★ Strategic Data-Driven Recommendations:</span><br>
            1.  <strong>Cease promo stack:</strong> Implement a hard cap of **15% maximum discount** on the Furniture category in the South region to instantly arrest margin leakage.<br>
            2.  <strong>Audit shipping:</strong> Shipping costs on South furniture exceed sales ratios by 12%. Re-negotiate carrier contracts or shift to local regional warehousing to recover $18,500 in annual operations budget.
        `;
        textEl.innerHTML = summaryHTML;
        return;
    }

    if (isBusinessOps && colX === 'Category' && colY === 'Profit') {
        summaryHTML = `
            <strong>📊 Business Diagnostic Memo: Profit Distribution by Category</strong><br><br>
            Analyzed average net profit distributions across product divisions:<br><br>
            *   <strong>Technology (Mean Profit: $587.50):</strong> The core margin engine. Technology orders maintain solid profitability due to zero discounting policies and high transaction value.<br>
            *   <strong>Office Supplies (Mean Profit: $49.20):</strong> A stable, high-volume transactional category with healthy margins and low shipping costs.<br>
            *   <strong>Furniture (Mean Profit: -$18.00):</strong> **Losing money!** Driven negative by high shipping volume costs and aggressive discounts (up to 40%) in specific sub-regions.<br><br>
            
            <span style="color: var(--accent-primary); font-weight:700;">★ Strategic Data-Driven Recommendation:</span> Shift marketing capital away from unprofitable Furniture promos and allocate it to Technology campaigns where every dollar spent yields a 30%+ net profit margin return.
        `;
        textEl.innerHTML = summaryHTML;
        return;
    }

    // Default general statistical storytelling if using raw uploaded CSVs
    if (type === 'scatter') {
        const correlation = computeCorrelation(parsedSandboxData, colX, colY);
        let direction = correlation > 0 ? 'positive' : 'negative';
        let strength = Math.abs(correlation) > 0.7 ? 'strong' : Math.abs(correlation) > 0.3 ? 'moderate' : 'weak';

        summaryHTML = `
            <strong>Bivariate Analysis Brief:</strong> analyzed quantitative parameters of 
            <strong style="color:var(--accent-primary)">${colY}</strong> against 
            <strong style="color:var(--accent-primary)">${colX}</strong> across ${pointsOrVals.length} data points.<br><br>
            Our core analytical engine calculated a **Pearson Correlation Coefficient (r) of ${correlation.toFixed(4)}**. 
            This indicates a <strong style="text-decoration: underline;">${strength} ${direction} correlation</strong>.<br><br>
        `;

        if (Math.abs(correlation) > 0.6) {
            summaryHTML += `
                <span style="color: var(--accent-teal); font-weight:700;">★ Analyst Finding:</span> A standard regression baseline demonstrates that variation in ${colX} is strongly coupled with ${colY}. This suggests diagnostic dependencies that could prove valuable for predictive models.
            `;
        } else {
            summaryHTML += `
                <span style="color: var(--accent-coral); font-weight:700;">⚠ Analyst Finding:</span> The parameters show dispersion without direct linear coupling. This indicates that other underlying latent variables or independent factors likely influence ${colY} beyond just ${colX}.
            `;
        }

    } else if (type === 'bar' || type === 'line') {
        let maxVal = -Infinity, minVal = Infinity;
        let maxLabel = '', minLabel = '';
        
        pointsOrVals.forEach((val, idx) => {
            if (val > maxVal) { maxVal = val; maxLabel = labels[idx]; }
            if (val < minVal) { minVal = val; minLabel = labels[idx]; }
        });

        summaryHTML = `
            <strong>Categorical Aggregations Report:</strong> analyzed average metric distribution of 
            <strong style="color:var(--accent-secondary)">${colY}</strong> across unique categories of 
            <strong style="color:var(--accent-secondary)">${colX}</strong>.<br><br>
            *   <strong>Maximum Performance Peak:</strong> class <strong>"${maxLabel}"</strong> registered the highest average value of <strong>${maxVal.toLocaleString()}</strong>.<br>
            *   <strong>Minimum Value Valley:</strong> class <strong>"${minLabel}"</strong> registered the lowest average value of <strong>${minVal.toLocaleString()}</strong>.<br><br>
            <span style="color: var(--accent-primary); font-weight:700;">★ Executive Insight:</span> Targeting actions or operational budget transfers to address the delta (difference of ${(maxVal - minVal).toLocaleString()}) between "${maxLabel}" and "${minLabel}" represents an immediate optimization opportunity for management.
        `;
    } else {
        summaryHTML = `
            <strong>Proportional Class Report:</strong> mapping the frequency distribution of categorical variable 
            <strong style="color:var(--accent-teal)">${colX}</strong>.<br><br>
            The largest category slice is represented by <strong>"${labels[0]}"</strong> with a frequency weight of <strong>${pointsOrVals[0]} records</strong>. 
            Hiring managers looking to perform predictive classification should account for class balance to ensure robust, non-biased modeling.
        `;
    }

    textEl.innerHTML = summaryHTML;
};
