// API Base URL
const API_BASE = window.location.origin;

// DOM Elements
const symbolSearch = document.getElementById('symbolSearch');
const fetchDataBtn = document.getElementById('fetchDataBtn');
const quickCalcBtn = document.getElementById('quickCalcBtn');
const stockInfo = document.getElementById('stockInfo');
const dcfForm = document.getElementById('dcfForm');
const resetBtn = document.getElementById('resetBtn');
const results = document.getElementById('results');
const loadingOverlay = document.getElementById('loadingOverlay');
const toast = document.getElementById('toast');
const savedCalculations = document.getElementById('savedCalculations');

// Tab Management
document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        const tab = btn.dataset.tab;

        // Update buttons
        document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');

        // Update content
        document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
        document.getElementById(`${tab}-tab`).classList.add('active');

        // Load saved calculations when switching to that tab
        if (tab === 'saved') {
            loadSavedCalculations();
        }
    });
});

// Utility Functions
function showLoading(show = true) {
    loadingOverlay.classList.toggle('active', show);
}

function showToast(message, type = 'success') {
    toast.textContent = message;
    toast.className = `toast ${type} show`;
    setTimeout(() => {
        toast.classList.remove('show');
    }, 3000);
}

function formatCurrency(value) {
    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD',
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
    }).format(value);
}

function formatNumber(value, decimals = 2) {
    return new Intl.NumberFormat('en-US', {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
    }).format(value);
}

// API Calls
async function fetchStockData(symbol) {
    showLoading(true);
    try {
        const response = await fetch(`${API_BASE}/api/stocks/comprehensive/${symbol}`);
        const data = await response.json();

        if (!data.success) {
            throw new Error(data.error || 'Failed to fetch stock data');
        }

        return data.data;
    } catch (error) {
        showToast(error.message, 'error');
        throw error;
    } finally {
        showLoading(false);
    }
}

async function calculateDCF(inputs) {
    showLoading(true);
    try {
        const response = await fetch(`${API_BASE}/api/valuation/dcf`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(inputs),
        });

        const data = await response.json();

        if (!data.success) {
            throw new Error(data.error || 'Failed to calculate DCF');
        }

        return data.data;
    } catch (error) {
        showToast(error.message, 'error');
        throw error;
    } finally {
        showLoading(false);
    }
}

async function quickValuation(symbol) {
    showLoading(true);
    try {
        const response = await fetch(`${API_BASE}/api/valuation/summary/${symbol}`);
        const data = await response.json();

        if (!data.success) {
            throw new Error(data.error || 'Failed to calculate valuation');
        }

        return data.data;
    } catch (error) {
        showToast(error.message, 'error');
        throw error;
    } finally {
        showLoading(false);
    }
}

async function saveCalculation(calculationData) {
    try {
        const response = await fetch(`${API_BASE}/api/valuation/save`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(calculationData),
        });

        const data = await response.json();

        if (!data.success) {
            throw new Error(data.error || 'Failed to save calculation');
        }

        showToast('Calculation saved successfully!', 'success');
        return data.data;
    } catch (error) {
        showToast(error.message, 'error');
        throw error;
    }
}

async function loadSavedCalculations() {
    try {
        const response = await fetch(`${API_BASE}/api/valuation/saved`);
        const data = await response.json();

        if (!data.success) {
            throw new Error(data.error || 'Failed to load saved calculations');
        }

        displaySavedCalculations(data.data);
    } catch (error) {
        savedCalculations.innerHTML = `<p class="placeholder error">${error.message}</p>`;
    }
}

async function deleteCalculation(id) {
    try {
        const response = await fetch(`${API_BASE}/api/valuation/saved/${id}`, {
            method: 'DELETE',
        });

        const data = await response.json();

        if (!data.success) {
            throw new Error(data.error || 'Failed to delete calculation');
        }

        showToast('Calculation deleted', 'success');
        loadSavedCalculations();
    } catch (error) {
        showToast(error.message, 'error');
    }
}

// Display Functions
function displayStockInfo(data) {
    const { quote, financials } = data;

    stockInfo.innerHTML = `
        <h3>${quote.name} (${quote.symbol})</h3>
        <div class="stock-info-grid">
            <div class="info-item">
                <div class="info-label">Current Price</div>
                <div class="info-value">${formatCurrency(quote.currentPrice)}</div>
            </div>
            <div class="info-item">
                <div class="info-label">Market Cap</div>
                <div class="info-value">${quote.marketCap ? formatCurrency(quote.marketCap) : 'N/A'}</div>
            </div>
            <div class="info-item">
                <div class="info-label">P/E Ratio</div>
                <div class="info-value">${quote.peRatio ? formatNumber(quote.peRatio) : 'N/A'}</div>
            </div>
            <div class="info-item">
                <div class="info-label">Free Cash Flow</div>
                <div class="info-value">${formatCurrency(financials.freeCashFlow)}</div>
            </div>
            <div class="info-item">
                <div class="info-label">Operating CF</div>
                <div class="info-value">${financials.operatingCashFlow ? formatCurrency(financials.operatingCashFlow) : 'N/A'}</div>
            </div>
            <div class="info-item">
                <div class="info-label">CapEx</div>
                <div class="info-value">${financials.capitalExpenditures ? formatCurrency(financials.capitalExpenditures) : 'N/A'}</div>
            </div>
        </div>
    `;

    // Auto-populate form
    document.getElementById('symbol').value = quote.symbol;
    document.getElementById('freeCashFlow').value = financials.freeCashFlow;
}

function displayResults(data) {
    const marginOfSafetyClass = data.marginOfSafety > 0 ? 'success-color' : 'danger-color';
    const recommendation = data.marginOfSafety > 20 ? 'BUY' : data.marginOfSafety < -10 ? 'SELL' : 'HOLD';

    results.innerHTML = `
        <div class="result-summary">
            <div class="result-title">${data.name} (${data.symbol})</div>
            <div class="result-metrics">
                <div class="metric">
                    <div class="metric-label">Intrinsic Value</div>
                    <div class="metric-value">${data.intrinsicValuePerShare ? formatCurrency(data.intrinsicValuePerShare) : formatCurrency(data.intrinsicValue)}</div>
                </div>
                <div class="metric">
                    <div class="metric-label">Current Price</div>
                    <div class="metric-value">${data.currentPrice ? formatCurrency(data.currentPrice) : 'N/A'}</div>
                </div>
                <div class="metric">
                    <div class="metric-label">Margin of Safety</div>
                    <div class="metric-value" style="color: ${data.marginOfSafety > 0 ? '#10b981' : '#ef4444'}">
                        ${data.marginOfSafety !== undefined ? formatNumber(data.marginOfSafety) + '%' : 'N/A'}
                    </div>
                </div>
            </div>
        </div>

        <div class="recommendation ${recommendation}">
            ${recommendation === 'BUY' ? '🟢' : recommendation === 'SELL' ? '🔴' : '🟡'}
            ${recommendation}
            ${data.marginOfSafety !== undefined ?
                `- Stock is ${data.marginOfSafety > 0 ? 'undervalued' : 'overvalued'} by ${Math.abs(data.marginOfSafety).toFixed(1)}%`
                : ''}
        </div>

        <div class="detail-grid">
            <div class="detail-item">
                <span class="detail-label">Enterprise Value</span>
                <span class="detail-value">${formatCurrency(data.intrinsicValue)}</span>
            </div>
            <div class="detail-item">
                <span class="detail-label">15% Discounted Value</span>
                <span class="detail-value">${formatCurrency(data.discountedIntrinsicValue)}</span>
            </div>
            <div class="detail-item">
                <span class="detail-label">PV of Cash Flows</span>
                <span class="detail-value">${formatCurrency(data.presentValueOfCashFlows)}</span>
            </div>
            <div class="detail-item">
                <span class="detail-label">PV of Terminal Value</span>
                <span class="detail-value">${formatCurrency(data.presentValueOfTerminalValue)}</span>
            </div>
            <div class="detail-item">
                <span class="detail-label">Terminal Value</span>
                <span class="detail-value">${formatCurrency(data.terminalValue)}</span>
            </div>
            ${data.intrinsicValuePerShare ? `
            <div class="detail-item">
                <span class="detail-label">Value Per Share</span>
                <span class="detail-value">${formatCurrency(data.intrinsicValuePerShare)}</span>
            </div>` : ''}
        </div>

        <div class="save-section">
            <button type="button" class="btn-primary" id="saveBtn">💾 Save Calculation</button>
        </div>
    `;

    // Add save button listener
    document.getElementById('saveBtn').addEventListener('click', () => {
        saveCalculation({
            symbol: data.symbol,
            name: data.name,
            calculation: data,
        });
    });
}

function displaySavedCalculations(calculations) {
    if (calculations.length === 0) {
        savedCalculations.innerHTML = '<p class="placeholder">No saved calculations yet</p>';
        return;
    }

    savedCalculations.innerHTML = calculations.map(calc => `
        <div class="saved-item">
            <div class="saved-header">
                <div>
                    <div class="saved-symbol">${calc.symbol} - ${calc.name}</div>
                    <div class="saved-date">Saved: ${new Date(calc.createdAt).toLocaleDateString()}</div>
                </div>
                <button class="btn-delete" onclick="deleteCalculation('${calc.id}')">Delete</button>
            </div>
            <div class="detail-grid">
                <div class="detail-item">
                    <span class="detail-label">Intrinsic Value</span>
                    <span class="detail-value">${formatCurrency(calc.calculation.intrinsicValue)}</span>
                </div>
                <div class="detail-item">
                    <span class="detail-label">Current Price</span>
                    <span class="detail-value">${calc.calculation.currentPrice ? formatCurrency(calc.calculation.currentPrice) : 'N/A'}</span>
                </div>
                <div class="detail-item">
                    <span class="detail-label">Margin of Safety</span>
                    <span class="detail-value">${calc.calculation.marginOfSafety !== undefined ? formatNumber(calc.calculation.marginOfSafety) + '%' : 'N/A'}</span>
                </div>
            </div>
        </div>
    `).join('');
}

// Event Listeners
fetchDataBtn.addEventListener('click', async () => {
    const symbol = symbolSearch.value.trim().toUpperCase();
    if (!symbol) {
        showToast('Please enter a stock symbol', 'error');
        return;
    }

    try {
        const data = await fetchStockData(symbol);
        displayStockInfo(data);
        showToast('Stock data loaded successfully!', 'success');
    } catch (error) {
        // Error already handled in fetchStockData
    }
});

quickCalcBtn.addEventListener('click', async () => {
    const symbol = symbolSearch.value.trim().toUpperCase();
    if (!symbol) {
        showToast('Please enter a stock symbol', 'error');
        return;
    }

    try {
        const data = await quickValuation(symbol);

        // Display stock info
        if (data.dcfValuation) {
            displayResults(data.dcfValuation);
            showToast('Quick valuation completed!', 'success');
        }
    } catch (error) {
        // Error already handled in quickValuation
    }
});

dcfForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const formData = new FormData(dcfForm);
    const inputs = {
        symbol: formData.get('symbol').toUpperCase(),
        freeCashFlow: parseFloat(formData.get('freeCashFlow')),
        growthRate: parseFloat(formData.get('growthRate')) / 100,
        discountRate: parseFloat(formData.get('discountRate')) / 100,
        terminalGrowthRate: parseFloat(formData.get('terminalGrowthRate')) / 100,
        projectionYears: parseInt(formData.get('projectionYears'), 10),
    };

    try {
        const result = await calculateDCF(inputs);
        displayResults(result);
        showToast('DCF calculation completed!', 'success');
    } catch (error) {
        // Error already handled in calculateDCF
    }
});

resetBtn.addEventListener('click', () => {
    dcfForm.reset();
    results.innerHTML = '<p class="placeholder">Enter stock data and click Calculate to see valuation results</p>';
    stockInfo.innerHTML = '';
});

// Enter key support for symbol search
symbolSearch.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        fetchDataBtn.click();
    }
});

// Make deleteCalculation available globally
window.deleteCalculation = deleteCalculation;

// Initial load of saved calculations
if (document.querySelector('.tab-btn[data-tab="saved"]').classList.contains('active')) {
    loadSavedCalculations();
}
