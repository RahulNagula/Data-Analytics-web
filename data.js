// Data Analyst Portfolio - Analytical Datasets & Compute Library

// ----------------------------------------------------
// 1. RETAIL & E-COMMERCE OPERATIONS DATASET (RFM)
// ----------------------------------------------------
const generateRetailData = () => {
    const categories = ['Electronics', 'Apparel', 'Home & Kitchen', 'Books', 'Beauty'];
    const regions = ['North America', 'Europe', 'Asia-Pacific', 'Latin America'];
    const data = [];
    
    // Deterministic random generator for reproducibility
    let seed = 12345;
    const random = () => {
        let x = Math.sin(seed++) * 10000;
        return x - Math.floor(x);
    };

    for (let i = 1; i <= 100; i++) {
        const id = `CUST-${String(i).padStart(4, '0')}`;
        
        let recencyDays, transactions, totalSpend;
        const profileRoll = random();

        if (profileRoll < 0.2) { // 20% "Champions / Loyal"
            recencyDays = Math.floor(random() * 15) + 1; // 1-15 days ago
            transactions = Math.floor(random() * 8) + 8; // 8-15 orders
            totalSpend = Math.floor(random() * 800) + 1200; // $1200 - $2000
        } else if (profileRoll < 0.45) { // 25% "Promising / Recent"
            recencyDays = Math.floor(random() * 30) + 5; // 5-35 days ago
            transactions = Math.floor(random() * 4) + 1; // 1-5 orders
            totalSpend = Math.floor(random() * 300) + 80; // $80 - $380
        } else if (profileRoll < 0.7) { // 25% "At Risk / Slipping"
            recencyDays = Math.floor(random() * 90) + 60; // 60-150 days ago
            transactions = Math.floor(random() * 6) + 4; // 4-9 orders
            totalSpend = Math.floor(random() * 600) + 400; // $400 - $1000
        } else { // 30% "Hibernating / Lost"
            recencyDays = Math.floor(random() * 250) + 120; // 120-370 days ago
            transactions = Math.floor(random() * 2) + 1; // 1-2 orders
            totalSpend = Math.floor(random() * 120) + 20; // $20 - $140
        }

        data.push({
            customerId: id,
            recency: recencyDays,
            frequency: transactions,
            monetary: parseFloat(totalSpend.toFixed(2)),
            preferredCategory: categories[Math.floor(random() * categories.length)],
            region: regions[Math.floor(random() * regions.length)],
            lastPurchaseDate: new Date(Date.now() - recencyDays * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
        });
    }
    return data;
};

// RFM Computation Engine
const computeRFMSegments = (retailData) => {
    const recencies = [...retailData].map(d => d.recency).sort((a,b) => a - b);
    const frequencies = [...retailData].map(d => d.frequency).sort((a,b) => a - b);
    const monetaries = [...retailData].map(d => d.monetary).sort((a,b) => a - b);
    
    const getQuintileScore = (value, arr, reverse = false) => {
        const idx = arr.indexOf(value);
        const ratio = idx / arr.length;
        let score = Math.floor(ratio * 5) + 1;
        if (reverse) {
            score = 6 - score;
        }
        return Math.min(Math.max(score, 1), 5);
    };

    return retailData.map(cust => {
        const rScore = getQuintileScore(cust.recency, recencies, true);
        const fScore = getQuintileScore(cust.frequency, frequencies);
        const mScore = getQuintileScore(cust.monetary, monetaries);
        const rfmString = `${rScore}${fScore}${mScore}`;
        
        let segment = '';
        if (rScore >= 4 && fScore >= 4 && mScore >= 4) {
            segment = 'Champions';
        } else if (rScore >= 3 && fScore >= 3 && mScore >= 3) {
            segment = 'Loyal Customers';
        } else if (rScore >= 4 && fScore < 3) {
            segment = 'Recent / Promising';
        } else if (rScore <= 2 && fScore >= 3 && mScore >= 3) {
            segment = 'At Risk';
        } else if (rScore <= 2 && fScore <= 2) {
            segment = 'Lost / Hibernating';
        } else {
            segment = 'Need Attention';
        }

        return {
            ...cust,
            scores: { R: rScore, F: fScore, M: mScore },
            rfmString,
            segment
        };
    });
};

// ----------------------------------------------------
// 2. PRODUCT & SAAS COHORT RETENTION DATASET
// ----------------------------------------------------
const getCohortRetentionData = () => {
    return [
        { cohort: 'November 2025', size: 180, m0: 100.0, m1: 85.5, m2: 74.0, m3: 65.5, m4: 58.0, m5: 53.5 },
        { cohort: 'December 2025', size: 210, m0: 100.0, m1: 82.2, m2: 70.5, m3: 61.0, m4: 55.4, m5: null },
        { cohort: 'January 2026', size: 250, m0: 100.0, m1: 88.0, m2: 78.4, m3: 69.2, m4: null, m5: null },
        { cohort: 'February 2026', size: 290, m0: 100.0, m1: 86.8, m2: 75.0, m3: null, m4: null, m5: null },
        { cohort: 'March 2026', size: 340, m0: 100.0, m1: 89.2, m2: null, m3: null, m4: null, m5: null },
        { cohort: 'April 2026', size: 400, m0: 100.0, m1: null, m2: null, m3: null, m4: null, m5: null }
    ];
};

const calculateSaaSEconomics = (arpu, grossMargin, monthlyChurn, cac) => {
    const churnRateDec = monthlyChurn / 100;
    const gmDec = grossMargin / 100;
    
    const customerLifetimeMonths = churnRateDec > 0 ? (1 / churnRateDec) : 0;
    const ltv = churnRateDec > 0 ? ((arpu * gmDec) / churnRateDec) : 0;
    const ltvCacRatio = cac > 0 ? (ltv / cac) : 0;
    const paybackPeriod = (arpu * gmDec) > 0 ? (cac / (arpu * gmDec)) : 0;

    return {
        customerLifetimeMonths: parseFloat(customerLifetimeMonths.toFixed(1)),
        ltv: parseFloat(ltv.toFixed(2)),
        ltvCacRatio: parseFloat(ltvCacRatio.toFixed(2)),
        paybackPeriod: parseFloat(paybackPeriod.toFixed(1))
    };
};

// ----------------------------------------------------
// 3. FINANCIAL RISK & PORTFOLIO SIMULATION DATASET
// ----------------------------------------------------
const generateFinancialPrices = () => {
    const assets = ['TECH_GIANT', 'ENERGY_CORP', 'CRYPTO_INDEX'];
    const basePrices = { TECH_GIANT: 150.0, ENERGY_CORP: 65.0, CRYPTO_INDEX: 1200.0 };
    const volatilities = { TECH_GIANT: 0.015, ENERGY_CORP: 0.009, CRYPTO_INDEX: 0.038 };
    const trends = { TECH_GIANT: 0.0008, ENERGY_CORP: 0.0003, CRYPTO_INDEX: 0.0015 };
    
    const records = {};
    assets.forEach(a => records[a] = []);

    let seed = 998877;
    const random = () => {
        let x = Math.sin(seed++) * 10000;
        return x - Math.floor(x);
    };
    const randomNormal = () => {
        let u1 = 0, u2 = 0;
        while (u1 === 0) u1 = random();
        while (u2 === 0) u2 = random();
        const norm = Math.sqrt(-2.0 * Math.log(u1)) * Math.cos(2.0 * Math.PI * u2);
        return norm;
    };

    const daysCount = 90;
    assets.forEach(asset => {
        let currentPrice = basePrices[asset];
        const prices = [currentPrice];
        
        for (let d = 1; d <= daysCount; d++) {
            const dailyReturn = trends[asset] + volatilities[asset] * randomNormal();
            currentPrice = currentPrice * (1 + dailyReturn);
            prices.push(parseFloat(currentPrice.toFixed(2)));
        }
        
        records[asset] = prices;
    });

    return records;
};

const computeAssetMetrics = (pricesArray) => {
    const returns = [];
    for (let i = 1; i < pricesArray.length; i++) {
        const ret = (pricesArray[i] - pricesArray[i - 1]) / pricesArray[i - 1];
        returns.push(ret);
    }

    const avgReturn = returns.reduce((sum, r) => sum + r, 0) / returns.length;
    const variance = returns.reduce((sum, r) => sum + Math.pow(r - avgReturn, 2), 0) / (returns.length - 1);
    const dailyVolatility = Math.sqrt(variance);
    const annualizedVolatility = dailyVolatility * Math.sqrt(252);

    const totalReturn = (pricesArray[pricesArray.length - 1] - pricesArray[0]) / pricesArray[0];
    const annualizedReturn = Math.pow(1 + totalReturn, 252 / pricesArray.length) - 1;

    let maxPrice = pricesArray[0];
    let maxDrawdown = 0;
    pricesArray.forEach(p => {
        if (p > maxPrice) maxPrice = p;
        const drawdown = (maxPrice - p) / maxPrice;
        if (drawdown > maxDrawdown) maxDrawdown = drawdown;
    });

    const getSMA = (windowSize) => {
        const smas = [];
        for (let i = 0; i < pricesArray.length; i++) {
            if (i < windowSize - 1) {
                smas.push(null);
            } else {
                const sum = pricesArray.slice(i - windowSize + 1, i + 1).reduce((s, p) => s + p, 0);
                smas.push(parseFloat((sum / windowSize).toFixed(2)));
            }
        }
        return smas;
    };

    return {
        annualizedReturn: parseFloat((annualizedReturn * 100).toFixed(2)),
        annualizedVolatility: parseFloat((annualizedVolatility * 100).toFixed(2)),
        maxDrawdown: parseFloat((maxDrawdown * 100).toFixed(2)),
        sma20: getSMA(20),
        sma50: getSMA(50),
        dailyReturns: returns
    };
};

const simulatePortfolioAllocation = (allocTech, allocEnergy, allocCrypto) => {
    const rawPrices = generateFinancialPrices();
    const metrics = {
        TECH_GIANT: computeAssetMetrics(rawPrices.TECH_GIANT),
        ENERGY_CORP: computeAssetMetrics(rawPrices.ENERGY_CORP),
        CRYPTO_INDEX: computeAssetMetrics(rawPrices.CRYPTO_INDEX)
    };

    const wT = allocTech / 100;
    const wE = allocEnergy / 100;
    const wC = allocCrypto / 100;

    const portReturn = (wT * metrics.TECH_GIANT.annualizedReturn) + 
                         (wE * metrics.ENERGY_CORP.annualizedReturn) + 
                         (wC * metrics.CRYPTO_INDEX.annualizedReturn);

    const daysLength = metrics.TECH_GIANT.dailyReturns.length;
    const portDailyReturns = [];
    for (let i = 0; i < daysLength; i++) {
        const retT = metrics.TECH_GIANT.dailyReturns[i];
        const retE = metrics.ENERGY_CORP.dailyReturns[i];
        const retC = metrics.CRYPTO_INDEX.dailyReturns[i];
        
        const portRet = (wT * retT) + (wE * retE) + (wC * retC);
        portDailyReturns.push(portRet);
    }

    const avgPortDailyReturn = portDailyReturns.reduce((s, r) => s + r, 0) / portDailyReturns.length;
    const portVar = portDailyReturns.reduce((s, r) => s + Math.pow(r - avgPortDailyReturn, 2), 0) / (portDailyReturns.length - 1);
    const portDailyVol = Math.sqrt(portVar);
    const portVol = portDailyVol * Math.sqrt(252) * 100;

    const riskFreeRate = 4.0;
    const sharpe = portVol > 0 ? ((portReturn - riskFreeRate) / portVol) : 0;

    return {
        annualizedReturn: parseFloat(portReturn.toFixed(2)),
        annualizedVolatility: parseFloat(portVol.toFixed(2)),
        sharpeRatio: parseFloat(sharpe.toFixed(2))
    };
};

// ----------------------------------------------------
// 4. STATISTICAL COMPUTE UTILITIES (FOR CSV SANDBOX)
// ----------------------------------------------------
const calculateDescriptiveStats = (data, numericColumns, textColumns) => {
    const stats = {};
    
    numericColumns.forEach(col => {
        const vals = data.map(d => parseFloat(d[col])).filter(v => !isNaN(v)).sort((a,b) => a - b);
        if (vals.length === 0) return;

        const min = vals[0];
        const max = vals[vals.length - 1];
        
        const sum = vals.reduce((s, v) => s + v, 0);
        const mean = sum / vals.length;
        
        let median;
        const mid = Math.floor(vals.length / 2);
        if (vals.length % 2 === 0) {
            median = (vals[mid - 1] + vals[mid]) / 2;
        } else {
            median = vals[mid];
        }

        const variance = vals.reduce((s, v) => s + Math.pow(v - mean, 2), 0) / (vals.length - 1);
        const stdDev = Math.sqrt(variance);

        stats[col] = {
            min: parseFloat(min.toFixed(2)),
            max: parseFloat(max.toFixed(2)),
            mean: parseFloat(mean.toFixed(2)),
            median: parseFloat(median.toFixed(2)),
            stdDev: parseFloat(stdDev.toFixed(2)),
            count: vals.length
        };
    });

    textColumns.forEach(col => {
        const frequencyMap = {};
        let missing = 0;
        data.forEach(d => {
            const val = d[col] !== undefined && d[col] !== null ? String(d[col]).trim() : '';
            if (val === '') {
                missing++;
            } else {
                frequencyMap[val] = (frequencyMap[val] || 0) + 1;
            }
        });

        const sortedFreq = Object.entries(frequencyMap).sort((a,b) => b[1] - a[1]);
        const uniqueCount = Object.keys(frequencyMap).length;

        stats[col] = {
            unique: uniqueCount,
            missing: missing,
            top: sortedFreq[0] ? sortedFreq[0][0] : 'N/A',
            topFreq: sortedFreq[0] ? sortedFreq[0][1] : 0,
            freqMap: frequencyMap
        };
    });

    return stats;
};

const computeCorrelation = (data, colX, colY) => {
    const pairs = data.map(d => {
        return { x: parseFloat(d[colX]), y: parseFloat(d[colY]) };
    }).filter(p => !isNaN(p.x) && !isNaN(p.y));

    if (pairs.length < 2) return 0;

    const n = pairs.length;
    const sumX = pairs.reduce((s, p) => s + p.x, 0);
    const sumY = pairs.reduce((s, p) => s + p.y, 0);
    const sumXY = pairs.reduce((s, p) => s + p.x * p.y, 0);
    const sumX2 = pairs.reduce((s, p) => s + Math.pow(p.x, 2), 0);
    const sumY2 = pairs.reduce((s, p) => s + Math.pow(p.y, 2), 0);

    const numerator = (n * sumXY) - (sumX * sumY);
    const denominator = Math.sqrt(((n * sumX2) - Math.pow(sumX, 2)) * ((n * sumY2) - Math.pow(sumY, 2)));

    if (denominator === 0) return 0;
    return parseFloat((numerator / denominator).toFixed(4));
};

// ----------------------------------------------------
// 5. PRELOADED SAMPLE DATASETS & REAL BUSINESS ANALYSIS
// ----------------------------------------------------
const getPlaygroundSampleData = (datasetName) => {
    if (datasetName === 'hr_attrition') {
        return [
            { id: 1, Department: 'Sales', Education: 'Bachelors', Experience: 5, MonthlyIncome: 5200, Performance: 3, Attrition: 'No' },
            { id: 2, Department: 'Engineering', Education: 'Masters', Experience: 8, MonthlyIncome: 8400, Performance: 4, Attrition: 'No' },
            { id: 3, Department: 'HR', Education: 'Bachelors', Experience: 2, MonthlyIncome: 3800, Performance: 2, Attrition: 'Yes' },
            { id: 4, Department: 'Engineering', Education: 'PhD', Experience: 12, MonthlyIncome: 11500, Performance: 5, Attrition: 'No' },
            { id: 5, Department: 'Sales', Education: 'Bachelors', Experience: 1, MonthlyIncome: 3100, Performance: 1, Attrition: 'Yes' },
            { id: 6, Department: 'Engineering', Education: 'Bachelors', Experience: 4, MonthlyIncome: 6000, Performance: 3, Attrition: 'No' },
            { id: 7, Department: 'Marketing', Education: 'Masters', Experience: 6, MonthlyIncome: 6700, Performance: 3, Attrition: 'No' },
            { id: 8, Department: 'Sales', Education: 'Masters', Experience: 7, MonthlyIncome: 7800, Performance: 4, Attrition: 'No' },
            { id: 9, Department: 'Engineering', Education: 'Bachelors', Experience: 3, MonthlyIncome: 5400, Performance: 3, Attrition: 'Yes' },
            { id: 10, Department: 'Marketing', Education: 'Bachelors', Experience: 10, MonthlyIncome: 9200, Performance: 4, Attrition: 'No' },
            { id: 11, Department: 'HR', Education: 'Masters', Experience: 5, MonthlyIncome: 5600, Performance: 3, Attrition: 'No' },
            { id: 12, Department: 'Sales', Education: 'PhD', Experience: 9, MonthlyIncome: 9800, Performance: 4, Attrition: 'No' }
        ];
    } else if (datasetName === 'real_estate') {
        return [
            { id: 1, SquareFootage: 1200, Bedrooms: 2, Bathrooms: 1, YearBuilt: 2012, Price: 280000, DistanceToCenter: 8.5 },
            { id: 2, SquareFootage: 2100, Bedrooms: 3, Bathrooms: 2, YearBuilt: 2018, Price: 490000, DistanceToCenter: 4.2 },
            { id: 3, SquareFootage: 850, Bedrooms: 1, Bathrooms: 1, YearBuilt: 2005, Price: 195000, DistanceToCenter: 12.1 },
            { id: 4, SquareFootage: 3200, Bedrooms: 5, Bathrooms: 3.5, YearBuilt: 2022, Price: 850000, DistanceToCenter: 1.5 },
            { id: 5, SquareFootage: 1800, Bedrooms: 3, Bathrooms: 2, YearBuilt: 2015, Price: 395000, DistanceToCenter: 5.6 },
            { id: 6, SquareFootage: 1500, Bedrooms: 2, Bathrooms: 1.5, YearBuilt: 2010, Price: 310000, DistanceToCenter: 7.0 },
            { id: 7, SquareFootage: 2600, Bedrooms: 4, Bathrooms: 2.5, YearBuilt: 2020, Price: 610000, DistanceToCenter: 3.0 },
            { id: 8, SquareFootage: 1000, Bedrooms: 2, Bathrooms: 1, YearBuilt: 1998, Price: 215000, DistanceToCenter: 10.4 }
        ];
    } else if (datasetName === 'business_ops') {
        // High-fidelity Corporate Business Operations & Profit Margin Dataset (15 records)
        // Specific leak designed: Furniture in the South region has low margin due to extreme discounting!
        return [
            { OrderID: 'CA-2026-1001', Segment: 'Corporate', Region: 'East', Category: 'Technology', Sales: 1200.00, Quantity: 4, Discount: 0.0, Profit: 360.00, ShippingCost: 42.50 },
            { OrderID: 'CA-2026-1002', Segment: 'Consumer', Region: 'South', Category: 'Furniture', Sales: 850.00, Quantity: 3, Discount: 0.35, Profit: -42.00, ShippingCost: 95.00 },
            { OrderID: 'CA-2026-1003', Segment: 'Home Office', Region: 'West', Category: 'Office Supplies', Sales: 180.00, Quantity: 8, Discount: 0.1, Profit: 54.00, ShippingCost: 12.80 },
            { OrderID: 'CA-2026-1004', Segment: 'Corporate', Region: 'West', Category: 'Technology', Sales: 2400.00, Quantity: 5, Discount: 0.0, Profit: 720.00, ShippingCost: 65.00 },
            { OrderID: 'CA-2026-1005', Segment: 'Consumer', Region: 'South', Category: 'Furniture', Sales: 1450.00, Quantity: 5, Discount: 0.40, Profit: -110.00, ShippingCost: 155.00 },
            { OrderID: 'CA-2026-1006', Segment: 'Consumer', Region: 'East', Category: 'Office Supplies', Sales: 95.00, Quantity: 2, Discount: 0.0, Profit: 38.00, ShippingCost: 8.50 },
            { OrderID: 'CA-2026-1007', Segment: 'Home Office', Region: 'Central', Category: 'Furniture', Sales: 620.00, Quantity: 2, Discount: 0.15, Profit: 45.00, ShippingCost: 48.00 },
            { OrderID: 'CA-2026-1008', Segment: 'Corporate', Region: 'East', Category: 'Technology', Sales: 950.00, Quantity: 3, Discount: 0.0, Profit: 285.00, ShippingCost: 31.00 },
            { OrderID: 'CA-2026-1009', Segment: 'Consumer', Region: 'South', Category: 'Office Supplies', Sales: 320.00, Quantity: 6, Discount: 0.2, Profit: 64.00, ShippingCost: 24.00 },
            { OrderID: 'CA-2026-1010', Segment: 'Corporate', Region: 'West', Category: 'Furniture', Sales: 1100.00, Quantity: 4, Discount: 0.1, Profit: 165.00, ShippingCost: 88.00 },
            { OrderID: 'CA-2026-1011', Segment: 'Consumer', Region: 'Central', Category: 'Technology', Sales: 1500.00, Quantity: 3, Discount: 0.1, Profit: 375.00, ShippingCost: 48.00 },
            { OrderID: 'CA-2026-1012', Segment: 'Home Office', Region: 'South', Category: 'Furniture', Sales: 980.00, Quantity: 3, Discount: 0.40, Profit: -85.00, ShippingCost: 105.00 },
            { OrderID: 'CA-2026-1013', Segment: 'Corporate', Region: 'East', Category: 'Office Supplies', Sales: 150.00, Quantity: 5, Discount: 0.0, Profit: 60.00, ShippingCost: 11.20 },
            { OrderID: 'CA-2026-1014', Segment: 'Consumer', Region: 'West', Category: 'Office Supplies', Sales: 85.00, Quantity: 3, Discount: 0.0, Profit: 34.00, ShippingCost: 6.50 },
            { OrderID: 'CA-2026-1015', Segment: 'Corporate', Region: 'South', Category: 'Technology', Sales: 3100.00, Quantity: 6, Discount: 0.0, Profit: 930.00, ShippingCost: 75.00 }
        ];
    }
    return [];
};
