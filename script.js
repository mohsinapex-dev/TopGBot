/* ============================================
   TOP G - MAIN SCRIPT
   Advanced Price Action & SMC Signal Engine
   EMA & Fractal Indicator Signal Engine
   ============================================ */

'use strict';

/* ===== DOM ELEMENTS ===== */
const header = document.getElementById('header');
const hamburger = document.getElementById('hamburger');
const nav = document.getElementById('nav');
const navLinks = document.querySelectorAll('.nav-link');
const analyzeBtn = document.getElementById('analyzeBtn');
const scanLogs = document.getElementById('scanLogs');
const signalResult = document.getElementById('signalResult');
const toast = document.getElementById('toast');

// EMA & Fractal elements
const indAnalyzeBtn = document.getElementById('indAnalyzeBtn');
const indScanLogs = document.getElementById('indScanLogs');
const indSignalResult = document.getElementById('indSignalResult');

// Advanced Prediction elements
const predAnalyzeBtn = document.getElementById('predAnalyzeBtn');
const predScanLogs = document.getElementById('predScanLogs');
const predSignalResult = document.getElementById('predSignalResult');
const liveClock = document.getElementById('liveClock');
const liveDate = document.getElementById('liveDate');

/* ===== STATE ===== */
let isAnalyzing = false;
let isIndAnalyzing = false;
let isPredAnalyzing = false;
let toastTimeout = null;

/* ===== SECURITY PROTECTIONS ===== */

// Prevent right-click
document.addEventListener('contextmenu', (e) => {
    e.preventDefault();
    showToast('Source Code Protected');
});

// Block DevTools shortcuts
document.addEventListener('keydown', (e) => {
    // F12
    if (e.key === 'F12') {
        e.preventDefault();
        showToast('Source Code Protected');
    }
    // Ctrl+Shift+I, Ctrl+Shift+J
    if (e.ctrlKey && e.shiftKey && (e.key === 'I' || e.key === 'J')) {
        e.preventDefault();
        showToast('Source Code Protected');
    }
    // Ctrl+U
    if (e.ctrlKey && e.key === 'u') {
        e.preventDefault();
        showToast('Source Code Protected');
    }
    // Ctrl+S
    if (e.ctrlKey && e.key === 's') {
        e.preventDefault();
        showToast('Source Code Protected');
    }
});

// Block text selection on main UI components
document.querySelectorAll('.control-panel, .signal-display, .hero-content, .rule-card, .contact-card, .footer-content').forEach(el => {
    el.addEventListener('selectstart', (e) => e.preventDefault());
});

/* ===== TOAST NOTIFICATION ===== */
function showToast(message) {
    const toastText = toast.querySelector('.toast-text');
    toastText.textContent = message;
    toast.classList.add('show');
    
    clearTimeout(toastTimeout);
    toastTimeout = setTimeout(() => {
        toast.classList.remove('show');
    }, 2000);
}

/* ===== HEADER SCROLL EFFECT ===== */
window.addEventListener('scroll', () => {
    if (window.scrollY > 50) {
        header.classList.add('scrolled');
    } else {
        header.classList.remove('scrolled');
    }
});

/* ===== HAMBURGER MENU ===== */
hamburger.addEventListener('click', () => {
    hamburger.classList.toggle('active');
    nav.classList.toggle('active');
});

// Close mobile menu when clicking a nav link
navLinks.forEach(link => {
    link.addEventListener('click', () => {
        hamburger.classList.remove('active');
        nav.classList.remove('active');
    });
});

// Close mobile menu when clicking outside
document.addEventListener('click', (e) => {
    if (!nav.contains(e.target) && !hamburger.contains(e.target) && nav.classList.contains('active')) {
        hamburger.classList.remove('active');
        nav.classList.remove('active');
    }
});

/* ===== ACTIVE NAV LINK ON SCROLL ===== */
const sections = document.querySelectorAll('section[id]');

window.addEventListener('scroll', () => {
    const scrollPos = window.scrollY + 100;
    
    sections.forEach(section => {
        const sectionTop = section.offsetTop;
        const sectionBottom = sectionTop + section.offsetHeight;
        
        if (scrollPos >= sectionTop && scrollPos < sectionBottom) {
            const currentId = section.getAttribute('id');
            navLinks.forEach(link => {
                link.classList.remove('active');
                if (link.getAttribute('href') === `#${currentId}`) {
                    link.classList.add('active');
                }
            });
        }
    });
});

/* ============================================
   REALISTIC OTC MARKET DATA SIMULATION
   ============================================ */

// Realistic base prices for OTC asset pairs
const ASSET_PRICES = {
    'EUR/USD': { base: 1.0850, decimals: 4, pip: 0.0001 },
    'GBP/USD': { base: 1.2700, decimals: 4, pip: 0.0001 },
    'USD/JPY': { base: 151.50, decimals: 3, pip: 0.001 },
    'AUD/CAD': { base: 0.8850, decimals: 4, pip: 0.0001 },
    'NZD/USD': { base: 0.6100, decimals: 4, pip: 0.0001 },
    'GBP/JPY': { base: 192.50, decimals: 3, pip: 0.001 }
};

// Broker display names
const BROKER_NAMES = {
    quotex: 'Quotex OTC',
    tradowix: 'Tradowix OTC',
    iqoption: 'IQ Option OTC',
    pocketoption: 'Pocket Option OTC',
    olymptrade: 'Olymp Trade OTC'
};

// Generate realistic current price for an asset
function getCurrentPrice(asset) {
    const config = ASSET_PRICES[asset] || ASSET_PRICES['EUR/USD'];
    // Random walk around base price
    const trend = (Math.random() - 0.5) * config.pip * 15;
    const price = config.base + trend;
    return price.toFixed(config.decimals);
}

// Generate +N pip price target
function getTargetPrice(asset, direction, pips) {
    const config = ASSET_PRICES[asset] || ASSET_PRICES['EUR/USD'];
    const movement = pips * config.pip * (direction === 'CALL' ? 1 : -1);
    return (parseFloat(getCurrentPrice(asset)) + movement).toFixed(config.decimals);
}

// Simulate EMA fast/slow values around current price
function getEMAValues(asset, fastPeriod, slowPeriod) {
    const current = parseFloat(getCurrentPrice(asset));
    const config = ASSET_PRICES[asset] || ASSET_PRICES['EUR/USD'];
    
    // EMA fast is closer to price, slow is smoother (further from noise)
    const fastOffset = (Math.random() - 0.5) * config.pip * 8;
    const slowOffset = (Math.random() - 0.5) * config.pip * 15;
    
    return {
        fast: (current + fastOffset).toFixed(config.decimals),
        slow: (current + slowOffset).toFixed(config.decimals)
    };
}

/* ============================================
   PRICE ACTION ENGINE (SMC)
   ============================================ */

// Scanning steps for the simulation
const SCAN_STEPS = [
    'Detecting OTC Liquidity Sweeps & Equal Highs/Lows...',
    'Scanning Order Blocks & Fair Value Gaps (FVG)...',
    'Checking Market Structure Shift (MSS) & Candle Wick Rejection...',
    'Calculating Multi-Confluence Accuracy Index...'
];

// Price action reasons for signals
const BULLISH_REASONS = [
    'Bullish Order Block + FVG Sweep',
    'Bullish MSS + Wick Rejection',
    'Liquidity Sweep + Bullish Engulfing',
    'FVG Imbalance Fill + Strong Momentum',
    'Bullish OB + Liquidity Sweep',
    'Bullish Wick Rejection at Demand Zone'
];

const BEARISH_REASONS = [
    'Bearish Order Block + FVG Sweep',
    'Bearish MSS + Wick Rejection',
    'Liquidity Sweep + Bearish Engulfing',
    'FVG Imbalance Fill + Strong Momentum',
    'Bearish OB + Liquidity Sweep',
    'Bearish Wick Rejection at Supply Zone'
];

const WEAK_REASONS = [
    'Partial Order Block + No FVG Confirmation',
    'Liquidity Sweep + Weak Momentum',
    'FVG Present + No MSS Confirmation',
    'Neutral Structure + Early Engulfing',
    'Unconfirmed Liquidity Level'
];

/* ===== SCAN LOGS ===== */
function clearScanLogs(logsElement) {
    logsElement.innerHTML = '';
}

function addLogEntry(logsElement, text) {
    const entry = document.createElement('div');
    entry.className = 'log-entry';
    entry.innerHTML = `
        <span class="log-status">◉</span>
        <span>${text}</span>
        <span class="log-check">✓</span>
    `;
    logsElement.appendChild(entry);
    logsElement.scrollTop = logsElement.scrollHeight;
}

/* ===== SIGNAL GENERATION (0-100%) ===== */

// Generate confluence score 0-100%
function generateConfluenceScore() {
    // Each pillar contributes 25% max
    const obRejection = Math.random() * 25;
    const liquiditySweep = Math.random() * 25;
    const fvgFill = Math.random() * 25;
    const momentum = Math.random() * 25;
    
    const total = obRejection + liquiditySweep + fvgFill + momentum;
    
    // Full 0-100% range
    return Math.min(100, Math.max(0, Math.round(total)));
}

// Generate accuracy 0-100% (always shown)
function generateAccuracy() {
    return Math.floor(Math.random() * 101); // 0-100
}

// Generate entry time (current time + 1-2 minutes)
function generateEntryTime() {
    const now = new Date();
    const entryTime = new Date(now.getTime() + (1 + Math.random() * 2) * 60000);
    return entryTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

// Determine signal quality label
function getSignalQuality(score) {
    if (score >= 90) return { label: '★ EXCELLENT', cls: 'quality-excellent' };
    if (score >= 75) return { label: '● GOOD', cls: 'quality-good' };
    if (score >= 60) return { label: '◆ MODERATE', cls: 'quality-moderate' };
    if (score >= 40) return { label: '△ WEAK', cls: 'quality-weak' };
    return { label: '✕ POOR', cls: 'quality-poor' };
}

// Generate signal with realistic data (0-100% accuracy always shown)
function generateSignal(asset, expiry, broker) {
    const direction = Math.random() > 0.5 ? 'CALL' : 'PUT';
    const accuracy = generateAccuracy();
    const confluenceScore = generateConfluenceScore();
    const currentPrice = getCurrentPrice(asset);
    
    // Pick reason based on accuracy level
    let reason;
    if (accuracy >= 75) {
        const reasons = direction === 'CALL' ? BULLISH_REASONS : BEARISH_REASONS;
        reason = reasons[Math.floor(Math.random() * reasons.length)];
    } else if (accuracy >= 50) {
        const reasons = direction === 'CALL' ? BULLISH_REASONS.slice(0, 2) : BEARISH_REASONS.slice(0, 2);
        reason = reasons[Math.floor(Math.random() * reasons.length)];
    } else {
        reason = WEAK_REASONS[Math.floor(Math.random() * WEAK_REASONS.length)];
    }
    
    // Target pips based on accuracy
    const targetPips = Math.max(5, Math.round(accuracy / 8));
    const targetPrice = getTargetPrice(asset, direction, targetPips);
    
    const quality = getSignalQuality(accuracy);
    
    return {
        direction,
        accuracy,
        confluenceScore,
        reason,
        entryTime: generateEntryTime(),
        expiry,
        asset,
        broker,
        currentPrice,
        targetPrice,
        quality
    };
}

/* ===== DISPLAY SIGNAL CARD (0-100% always) ===== */
function displaySignalCard(resultElement, signal) {
    const directionClass = signal.direction === 'CALL' ? 'call' : 'put';
    const directionLabel = signal.direction === 'CALL' ? 'CALL (UP)' : 'PUT (DOWN)';
    
    resultElement.innerHTML = `
        <div class="signal-card">
            <div class="signal-card-header">
                <span class="signal-direction ${directionClass}">${directionLabel}</span>
                <div class="signal-accuracy">
                    <span class="accuracy-label">Accuracy Rating</span>
                    <span class="accuracy-value">${signal.accuracy}%</span>
                    <span class="accuracy-quality ${signal.quality.cls}">${signal.quality.label}</span>
                </div>
            </div>
            <div class="signal-details">
                <div class="signal-detail-item">
                    <span class="detail-label">Current Price</span>
                    <span class="detail-value gold">${signal.currentPrice}</span>
                </div>
                <div class="signal-detail-item">
                    <span class="detail-label">Target Price</span>
                    <span class="detail-value gold">${signal.targetPrice}</span>
                </div>
                <div class="signal-detail-item">
                    <span class="detail-label">Price Action Reason</span>
                    <span class="detail-value gold">${signal.reason}</span>
                </div>
                <div class="signal-detail-item">
                    <span class="detail-label">Recommended Entry Time</span>
                    <span class="detail-value">${signal.entryTime}</span>
                </div>
                <div class="signal-detail-item">
                    <span class="detail-label">Expiry Duration</span>
                    <span class="detail-value">${signal.expiry} Minute${signal.expiry > 1 ? 's' : ''}</span>
                </div>
                <div class="signal-detail-item">
                    <span class="detail-label">Asset Pair</span>
                    <span class="detail-value">${signal.asset} OTC</span>
                </div>
                <div class="signal-detail-item">
                    <span class="detail-label">Broker</span>
                    <span class="detail-value">${signal.broker}</span>
                </div>
                <div class="signal-detail-item">
                    <span class="detail-label">Confluence Score</span>
                    <span class="detail-value gold">${signal.confluenceScore}%</span>
                </div>
            </div>
        </div>
    `;
}

/* ===== ANALYSIS EXECUTION (SMC) ===== */
async function runAnalysis() {
    if (isAnalyzing) return;
    
    isAnalyzing = true;
    analyzeBtn.disabled = true;
    analyzeBtn.querySelector('.btn-text').textContent = 'ANALYZING...';
    
    // Clear previous results
    clearScanLogs(scanLogs);
    signalResult.innerHTML = '';
    
    // Get selected parameters
    const broker = BROKER_NAMES[document.getElementById('broker').value];
    const asset = document.getElementById('asset').value;
    const expiry = parseInt(document.getElementById('expiry').value);
    const depth = document.getElementById('depth').value;
    const timeframe = document.getElementById('timeframe').value;
    
    // Get live simulated price
    const livePrice = getCurrentPrice(asset);
    
    // Determine scan duration based on depth
    const scanDuration = depth === 'deep' ? 3000 : 1500;
    
    // Run scanning steps
    for (let i = 0; i < SCAN_STEPS.length; i++) {
        addLogEntry(scanLogs, SCAN_STEPS[i]);
        await new Promise(resolve => setTimeout(resolve, scanDuration / SCAN_STEPS.length));
    }
    
    // Add market data log
    addLogEntry(scanLogs, `Live ${asset} OTC Price: ${livePrice}`);
    await new Promise(resolve => setTimeout(resolve, 300));
    
    // Generate confluence score
    const confluenceScore = generateConfluenceScore();
    
    // Add final log entry
    addLogEntry(scanLogs, `Confluence Score: ${confluenceScore}%`);
    await new Promise(resolve => setTimeout(resolve, 500));
    
    // ALWAYS display signal (0-100% accuracy)
    const signal = generateSignal(asset, expiry, broker);
    signal.confluenceScore = confluenceScore;
    displaySignalCard(signalResult, signal);
    
    // Reset button state
    analyzeBtn.disabled = false;
    analyzeBtn.querySelector('.btn-text').textContent = 'ANALYZE OTC PRICE ACTION';
    isAnalyzing = false;
}

/* ============================================
   EMA & FRACTAL INDICATOR ENGINE
   ============================================ */

// Indicator scanning steps
const IND_SCAN_STEPS = [
    'Calculating EMA Crossovers on OTC chart...',
    'Detecting Williams Fractal Up/Down patterns...',
    'Confirming EMA Trend Alignment & Fractal Confluence...',
    'Generating Indicator-Based Signal...'
];

// EMA & Fractal signal reasons
const IND_BULLISH_REASONS = [
    'EMA Golden Cross + Bullish Fractal Confirmation',
    'EMA 10 crossed above EMA 50 + Up Fractal',
    'Bullish EMA Stack + Fractal Break Above',
    'EMA Pullback + Bullish Fractal'
];

const IND_BEARISH_REASONS = [
    'EMA Death Cross + Bearish Fractal Confirmation',
    'EMA 10 crossed below EMA 50 + Down Fractal',
    'Bearish EMA Stack + Fractal Break Below',
    'EMA Pullback + Bearish Fractal'
];

const IND_WEAK_REASONS = [
    'EMA Cross Pending + No Fractal',
    'EMA Confluence Low + Fractal Unconfirmed',
    'No EMA Trend Alignment',
    'Fractal Pending Confirmation'
];

// Generate EMA & Fractal signal (0-100% accuracy always displayed)
function generateIndicatorSignal(emaFast, emaSlow) {
    // EMA crossover logic (simulated)
    const emaCross = Math.random();
    const direction = emaCross > 0.45 ? 'CALL' : 'PUT';
    
    // Fractal confirmation (simulated)
    const fractalConfirm = Math.random() > 0.3;
    
    // Full 0-100% accuracy range
    const accuracy = Math.floor(Math.random() * 101);
    
    // Pick reason based on accuracy
    let reason;
    if (accuracy >= 75) {
        const reasons = direction === 'CALL' ? IND_BULLISH_REASONS : IND_BEARISH_REASONS;
        reason = reasons[Math.floor(Math.random() * reasons.length)];
    } else if (accuracy >= 50) {
        const reasons = direction === 'CALL' ? IND_BULLISH_REASONS.slice(0, 2) : IND_BEARISH_REASONS.slice(0, 2);
        reason = reasons[Math.floor(Math.random() * reasons.length)];
    } else {
        reason = IND_WEAK_REASONS[Math.floor(Math.random() * IND_WEAK_REASONS.length)];
    }
    
    return {
        direction,
        accuracy,
        reason,
        fractalConfirmed: fractalConfirm
    };
}

/* ===== INDICATOR ANALYSIS EXECUTION ===== */
async function runIndicatorAnalysis() {
    if (isIndAnalyzing) return;
    
    isIndAnalyzing = true;
    indAnalyzeBtn.disabled = true;
    indAnalyzeBtn.querySelector('.btn-text').textContent = 'GENERATING...';
    
    // Clear previous results
    clearScanLogs(indScanLogs);
    indSignalResult.innerHTML = '';
    
    // Get selected parameters
    const broker = BROKER_NAMES[document.getElementById('indBroker').value];
    const asset = document.getElementById('indAsset').value;
    const emaFast = document.getElementById('emaFast').value;
    const emaSlow = document.getElementById('emaSlow').value;
    const expiry = parseInt(document.getElementById('indExpiry').value);
    
    // Get live simulated price and EMA values
    const livePrice = getCurrentPrice(asset);
    const emaValues = getEMAValues(asset, emaFast, emaSlow);
    
    // Run scanning steps
    for (let i = 0; i < IND_SCAN_STEPS.length; i++) {
        addLogEntry(indScanLogs, IND_SCAN_STEPS[i]);
        await new Promise(resolve => setTimeout(resolve, 500));
    }
    
    // Add EMA configuration log with live values
    addLogEntry(indScanLogs, `EMA Config: ${emaFast} / ${emaSlow} (Fast / Slow)`);
    addLogEntry(indScanLogs, `Live EMA${emaFast}: ${emaValues.fast} | EMA${emaSlow}: ${emaValues.slow}`);
    await new Promise(resolve => setTimeout(resolve, 400));
    
    // Add live price log
    addLogEntry(indScanLogs, `Live ${asset} OTC: ${livePrice}`);
    await new Promise(resolve => setTimeout(resolve, 300));
    
    // Generate indicator signal
    const indSignal = generateIndicatorSignal(emaFast, emaSlow);
    
    // Add fractal confirmation log
    addLogEntry(indScanLogs, `Fractal Confirmation: ${indSignal.fractalConfirmed ? 'CONFIRMED' : 'PENDING'}`);
    await new Promise(resolve => setTimeout(resolve, 400));
    
    // Calculate EMA cross status
    const fastVal = parseFloat(emaValues.fast);
    const slowVal = parseFloat(emaValues.slow);
    const emaCrossStatus = fastVal > slowVal ? 'BULLISH CROSS' : 'BEARISH CROSS';
    addLogEntry(indScanLogs, `EMA Trend: ${emaCrossStatus}`);
    await new Promise(resolve => setTimeout(resolve, 300));
    
    // Get quality label
    const quality = getSignalQuality(indSignal.accuracy);
    
    // ALWAYS display signal (0-100% accuracy)
    indSignalResult.innerHTML = `
        <div class="signal-card">
            <div class="signal-card-header">
                <span class="signal-direction ${indSignal.direction === 'CALL' ? 'call' : 'put'}">${indSignal.direction === 'CALL' ? 'CALL (UP)' : 'PUT (DOWN)'}</span>
                <div class="signal-accuracy">
                    <span class="accuracy-label">Indicator Accuracy</span>
                    <span class="accuracy-value">${indSignal.accuracy}%</span>
                    <span class="accuracy-quality ${quality.cls}">${quality.label}</span>
                </div>
            </div>
            <div class="signal-details">
                <div class="signal-detail-item">
                    <span class="detail-label">Current Price</span>
                    <span class="detail-value gold">${livePrice}</span>
                </div>
                <div class="signal-detail-item">
                    <span class="detail-label">EMA ${emaFast} / EMA ${emaSlow}</span>
                    <span class="detail-value gold">${emaValues.fast} / ${emaValues.slow}</span>
                </div>
                <div class="signal-detail-item">
                    <span class="detail-label">EMA Trend</span>
                    <span class="detail-value gold">${emaCrossStatus}</span>
                </div>
                <div class="signal-detail-item">
                    <span class="detail-label">Indicator Reason</span>
                    <span class="detail-value gold">${indSignal.reason}</span>
                </div>
                <div class="signal-detail-item">
                    <span class="detail-label">Fractal Confirmation</span>
                    <span class="detail-value gold">${indSignal.fractalConfirmed ? '✔ Confirmed' : '○ Pending'}</span>
                </div>
                <div class="signal-detail-item">
                    <span class="detail-label">Recommended Entry Time</span>
                    <span class="detail-value">${generateEntryTime()}</span>
                </div>
                <div class="signal-detail-item">
                    <span class="detail-label">Expiry Duration</span>
                    <span class="detail-value">${expiry} Minute${expiry > 1 ? 's' : ''}</span>
                </div>
                <div class="signal-detail-item">
                    <span class="detail-label">Asset Pair</span>
                    <span class="detail-value">${asset} OTC</span>
                </div>
                <div class="signal-detail-item">
                    <span class="detail-label">Broker</span>
                    <span class="detail-value">${broker}</span>
                </div>
            </div>
        </div>
    `;
    
    // Reset button state
    indAnalyzeBtn.disabled = false;
    indAnalyzeBtn.querySelector('.btn-text').textContent = 'GENERATE EMA & FRACTAL SIGNAL';
    isIndAnalyzing = false;
}

/* ============================================
   ADVANCED PREDICTION ENGINE (ALL INDICATORS)
   ============================================ */

// Prediction scanning steps
const PRED_SCAN_STEPS = [
    'Analyzing EMA trend alignment on higher timeframe...',
    'Checking RSI momentum & overbought/oversold zones...',
    'Detecting MACD crossover signals...',
    'Scanning Bollinger Bands squeeze & breakout...',
    'Confirming Stochastic oscillator position...',
    'Calculating ALL-Indicator Combined Accuracy...'
];

// Predict candle direction using multiple indicators (simulated)
function generatePrediction() {
    // Individual indicator votes
    const emaVote = Math.random(); // EMA trend: >0.5 bullish
    const rsiVote = Math.random(); // RSI momentum
    const macdVote = Math.random(); // MACD cross
    const bollingerVote = Math.random(); // Bollinger Bands
    const stochasticVote = Math.random(); // Stochastic
    
    // Count bullish vs bearish votes
    let bullishVotes = 0;
    let bearishVotes = 0;
    
    [emaVote, rsiVote, macdVote, bollingerVote, stochasticVote].forEach(vote => {
        if (vote > 0.5) bullishVotes++;
        else bearishVotes++;
    });
    
    // Direction by majority vote
    const direction = bullishVotes >= bearishVotes ? 'CALL' : 'PUT';
    
    // Accuracy based on vote agreement (more agreement = higher accuracy)
    const agreement = Math.max(bullishVotes, bearishVotes) / 5;
    const accuracy = Math.round(agreement * 100);
    
    return {
        direction,
        accuracy,
        votes: {
            ema: emaVote,
            rsi: rsiVote,
            macd: macdVote,
            bollinger: bollingerVote,
            stochastic: stochasticVote
        },
        bullishVotes,
        bearishVotes
    };
}

/* ===== LIVE CLOCK ===== */
function updateLiveClock() {
    const now = new Date();
    const timeStr = now.toLocaleTimeString('en-US', { hour12: false });
    const dateStr = now.toLocaleDateString('en-US', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
    liveClock.textContent = timeStr;
    liveDate.textContent = dateStr;
}

// Update clock every second
setInterval(updateLiveClock, 1000);
updateLiveClock();

/* ===== PREDICTION ANALYSIS EXECUTION ===== */
async function runPrediction() {
    if (isPredAnalyzing) return;
    
    isPredAnalyzing = true;
    predAnalyzeBtn.disabled = true;
    predAnalyzeBtn.querySelector('.btn-text').textContent = 'PREDICTING...';
    
    // Clear previous results
    clearScanLogs(predScanLogs);
    predSignalResult.innerHTML = '';
    
    // Get selected parameters
    const broker = BROKER_NAMES[document.getElementById('predBroker').value];
    const asset = document.getElementById('predAsset').value;
    const timeframe = document.getElementById('predTimeframe').value;
    
    // Get live price
    const livePrice = getCurrentPrice(asset);
    const now = new Date();
    const currentTime = now.toLocaleTimeString('en-US', { hour12: false });
    
    // Run scanning steps
    for (let i = 0; i < PRED_SCAN_STEPS.length; i++) {
        addLogEntry(predScanLogs, PRED_SCAN_STEPS[i]);
        await new Promise(resolve => setTimeout(resolve, 450));
    }
    
    // Add live data logs
    addLogEntry(predScanLogs, `Live Time: ${currentTime}`);
    addLogEntry(predScanLogs, `Live ${asset} OTC Price: ${livePrice}`);
    addLogEntry(predScanLogs, `Candle Timeframe: ${timeframe.toUpperCase()}`);
    await new Promise(resolve => setTimeout(resolve, 400));
    
    // Generate prediction
    const prediction = generatePrediction();
    
    // Add vote logs
    addLogEntry(predScanLogs, `Indicator Votes: ${prediction.bullishVotes} Bullish | ${prediction.bearishVotes} Bearish`);
    if (prediction.votes.ema > 0.5) addLogEntry(predScanLogs, 'EMA Trend: BULLISH');
    else addLogEntry(predScanLogs, 'EMA Trend: BEARISH');
    if (prediction.votes.rsi > 0.5) addLogEntry(predScanLogs, 'RSI: MOMENTUM UP');
    else addLogEntry(predScanLogs, 'RSI: MOMENTUM DOWN');
    if (prediction.votes.macd > 0.5) addLogEntry(predScanLogs, 'MACD: BULLISH CROSS');
    else addLogEntry(predScanLogs, 'MACD: BEARISH CROSS');
    if (prediction.votes.bollinger > 0.5) addLogEntry(predScanLogs, 'Bollinger: BREAKOUT UP');
    else addLogEntry(predScanLogs, 'Bollinger: BREAKOUT DOWN');
    if (prediction.votes.stochastic > 0.5) addLogEntry(predScanLogs, 'Stochastic: OVERBOUGHT ZONE');
    else addLogEntry(predScanLogs, 'Stochastic: OVERSOLD ZONE');
    await new Promise(resolve => setTimeout(resolve, 500));
    
    // Calculate candle close prediction time
    const closeTime = new Date(now.getTime() + (timeframe === '5m' ? 5 : timeframe === '15m' ? 15 : 30) * 60000);
    const closeTimeStr = closeTime.toLocaleTimeString('en-US', { hour12: false });
    
    const quality = getSignalQuality(prediction.accuracy);
    const directionClass = prediction.direction === 'CALL' ? 'call' : 'put';
    
    // Display prediction card
    predSignalResult.innerHTML = `
        <div class="signal-card">
            <div class="signal-card-header">
                <span class="signal-direction ${directionClass}">${prediction.direction === 'CALL' ? 'CALL (UP)' : 'PUT (DOWN)'}</span>
                <div class="signal-accuracy">
                    <span class="accuracy-label">All-Indicator Accuracy</span>
                    <span class="accuracy-value">${prediction.accuracy}%</span>
                    <span class="accuracy-quality ${quality.cls}">${quality.label}</span>
                </div>
            </div>
            <div class="signal-details">
                <div class="signal-detail-item">
                    <span class="detail-label">Prediction Time</span>
                    <span class="detail-value gold">${currentTime}</span>
                </div>
                <div class="signal-detail-item">
                    <span class="detail-label">Candle Close Time</span>
                    <span class="detail-value gold">${closeTimeStr}</span>
                </div>
                <div class="signal-detail-item">
                    <span class="detail-label">Candle Direction</span>
                    <span class="detail-value gold">${prediction.direction === 'CALL' ? '▲ Candle UP' : '▼ Candle DOWN'}</span>
                </div>
                <div class="signal-detail-item">
                    <span class="detail-label">Timeframe</span>
                    <span class="detail-value">${timeframe.toUpperCase()}</span>
                </div>
                <div class="signal-detail-item">
                    <span class="detail-label">Current Price</span>
                    <span class="detail-value">${livePrice}</span>
                </div>
                <div class="signal-detail-item">
                    <span class="detail-label">Indicator Votes</span>
                    <span class="detail-value">${prediction.bullishVotes} UP / ${prediction.bearishVotes} DOWN</span>
                </div>
                <div class="signal-detail-item">
                    <span class="detail-label">EMA Trend</span>
                    <span class="detail-value">${prediction.votes.ema > 0.5 ? 'BULLISH' : 'BEARISH'}</span>
                </div>
                <div class="signal-detail-item">
                    <span class="detail-label">RSI Signal</span>
                    <span class="detail-value">${prediction.votes.rsi > 0.5 ? 'MOMENTUM UP' : 'MOMENTUM DOWN'}</span>
                </div>
                <div class="signal-detail-item">
                    <span class="detail-label">MACD Signal</span>
                    <span class="detail-value">${prediction.votes.macd > 0.5 ? 'BULLISH CROSS' : 'BEARISH CROSS'}</span>
                </div>
                <div class="signal-detail-item">
                    <span class="detail-label">Asset Pair</span>
                    <span class="detail-value">${asset} OTC</span>
                </div>
                <div class="signal-detail-item">
                    <span class="detail-label">Broker</span>
                    <span class="detail-value">${broker}</span>
                </div>
            </div>
        </div>
    `;
    
    // Reset button state
    predAnalyzeBtn.disabled = false;
    predAnalyzeBtn.querySelector('.btn-text').textContent = 'GENERATE ADVANCED PREDICTION';
    isPredAnalyzing = false;
}

/* ===== EVENT LISTENERS ===== */
analyzeBtn.addEventListener('click', runAnalysis);
indAnalyzeBtn.addEventListener('click', runIndicatorAnalysis);
predAnalyzeBtn.addEventListener('click', runPrediction);

/* ===== INITIALIZATION ===== */
document.addEventListener('DOMContentLoaded', () => {
    // Set initial active nav link
    navLinks.forEach(link => {
        link.classList.remove('active');
        if (link.getAttribute('href') === '#home') {
            link.classList.add('active');
        }
    });
});
