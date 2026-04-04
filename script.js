// Config
const THRESHOLD = 400; // PPM limit
const MAX_DATA_POINTS = 50;

// UI Elements
const currentValueEl = document.getElementById('current-gas');
const systemDot = document.getElementById('system-dot');
const systemStatus = document.getElementById('system-status');
const bodyEl = document.body;

const cardFan = document.getElementById('card-fan');
const iconFan = document.getElementById('icon-fan');
const statusFan = document.getElementById('status-fan');

const cardValve = document.getElementById('card-valve');
const statusValve = document.getElementById('status-valve');
const iconValve = document.getElementById('icon-valve');

const cardSiren = document.getElementById('card-siren');
const iconSiren = document.getElementById('icon-siren');
const statusSiren = document.getElementById('status-siren');

// Simulate basic audio context for the siren (Browsers require user interaction to actually play audio, but we set it up anyway)
// We'll use visual animations to ensure the "siren rings" instruction is perceived correctly regardless.

// State
let gasData = Array(MAX_DATA_POINTS).fill(150);
let labels = Array(MAX_DATA_POINTS).fill('');
let currentPPM = 150;
let isAlert = false;

// Chart Setup
const ctx = document.getElementById('gasChart').getContext('2d');

Chart.defaults.color = '#9ca3af';
Chart.defaults.font.family = 'Inter';

// Create gradient for chart fill
const safeGradient = ctx.createLinearGradient(0, 0, 0, 400);
safeGradient.addColorStop(0, 'rgba(0, 240, 255, 0.4)');
safeGradient.addColorStop(1, 'rgba(0, 240, 255, 0.0)');

const dangerGradient = ctx.createLinearGradient(0, 0, 0, 400);
dangerGradient.addColorStop(0, 'rgba(255, 0, 60, 0.5)');
dangerGradient.addColorStop(1, 'rgba(255, 0, 60, 0.0)');

const gasChart = new Chart(ctx, {
    type: 'line',
    data: {
        labels: labels,
        datasets: [{
            label: 'Gas PPM',
            data: gasData,
            borderColor: '#00f0ff',
            backgroundColor: safeGradient,
            borderWidth: 2,
            pointRadius: 0,
            fill: true,
            tension: 0.4
        }]
    },
    options: {
        responsive: true,
        maintainAspectRatio: false,
        animation: {
            duration: 0
        },
        plugins: {
            legend: { display: false },
            tooltip: { enabled: false }
        },
        scales: {
            y: {
                min: 0,
                max: 1000,
                grid: {
                    color: 'rgba(255, 255, 255, 0.05)',
                },
                ticks: {
                    font: { family: 'Orbitron' },
                    stepSize: 200
                }
            },
            x: {
                grid: { display: false },
                ticks: { display: false }
            }
        }
    },
    plugins: [{
        id: 'thresholdLine',
        beforeDraw: chart => {
            const yAxis = chart.scales.y;
            const y = yAxis.getPixelForValue(THRESHOLD);
            const ctxPlugin = chart.ctx;
            ctxPlugin.save();
            ctxPlugin.beginPath();
            ctxPlugin.moveTo(chart.chartArea.left, y);
            ctxPlugin.lineTo(chart.chartArea.right, y);
            ctxPlugin.lineWidth = 1;
            ctxPlugin.strokeStyle = 'rgba(255, 0, 60, 0.8)';
            ctxPlugin.setLineDash([10, 5]);
            ctxPlugin.stroke();
            ctxPlugin.restore();
        }
    }]
});

function pad(num, size) {
    let s = num + "";
    while (s.length < size) s = "0" + s;
    return s;
}

// ====== WEB SERIAL API LOGIC ======
let port;
let reader;
let inputDone;
let inputStream;

const connectBtn = document.getElementById('connect-btn');

connectBtn.addEventListener('click', async () => {
    if (port) {
        await disconnectUSB();
        return;
    }
    await connectUSB();
});

async function connectUSB() {
    try {
        if (!navigator.serial) {
            alert('Web Serial API is not supported in this browser. Please use Google Chrome or Microsoft Edge.');
            return;
        }
        
        // Request a port and open a connection at 19200 baud (matching ESP32 code)
        port = await navigator.serial.requestPort();
        await port.open({ baudRate: 19200 });
        
        connectBtn.innerHTML = '<i class="fa-brands fa-usb"></i> DISCONNECT';
        connectBtn.classList.add('connected');
        
        // Read the stream
        let decoder = new TextDecoderStream();
        inputDone = port.readable.pipeTo(decoder.writable);
        inputStream = decoder.readable;
        reader = inputStream.getReader();
        
        readLoop();
    } catch (err) {
        console.error('Error opening port:', err);
    }
}

async function disconnectUSB() {
    if (reader) {
        await reader.cancel();
        await inputDone.catch(() => {});
        reader = null;
        inputDone = null;
    }
    if (port) {
        await port.close();
        port = null;
    }
    
    connectBtn.innerHTML = '<i class="fa-brands fa-usb"></i> CONNECT ESP32';
    connectBtn.classList.remove('connected');
}

let buffer = '';

async function readLoop() {
    while (true) {
        const { value, done } = await reader.read();
        if (value) {
            buffer += value;
            let lines = buffer.split('\n');
            buffer = lines.pop(); // Keep the incomplete remaining characters in the buffer
            
            for (let line of lines) {
                line = line.trim();
                // Check if the line is purely a number (our gasValue)
                if (line && !isNaN(line)) {
                    let newPPM = parseInt(line, 10);
                    updateGasData(newPPM);
                }
            }
        }
        if (done) {
            reader.releaseLock();
            break;
        }
    }
}

function updateGasData(newPPM) {
    currentPPM = newPPM;
    
    // Update Data Array
    gasData.push(currentPPM);
    gasData.shift();

    // Determine state
    isAlert = currentPPM >= THRESHOLD;

    updateUI(isAlert);
    gasChart.update();
}

function updateUI(alertState) {
    currentValueEl.textContent = pad(currentPPM, 3);

    if (alertState) {
        // --- DANGER STATE ---
        currentValueEl.classList.add('danger');
        systemDot.className = 'dot danger';
        systemStatus.textContent = 'CRITICAL ALERT: LEAK DETECTED';
        systemStatus.style.color = 'var(--neon-red)';
        bodyEl.classList.add('alert-mode');

        // Update Chart Profile to Red Alert
        gasChart.data.datasets[0].borderColor = '#ff003c';
        gasChart.data.datasets[0].backgroundColor = dangerGradient;

        // 1. Exhaust fan should be ON
        cardFan.className = 'panel control-card danger';
        iconFan.classList.add('spin-fast');
        statusFan.textContent = 'ACTIVE SPIN';

        // 2. Gas valve should SHUT OFF
        cardValve.className = 'panel control-card danger';
        iconValve.className = 'fa-solid fa-faucet icon'; // visually shuts the drip
        statusValve.textContent = 'SHUT_OFF';

        // 3. Siren should RING
        cardSiren.className = 'panel control-card danger';
        iconSiren.classList.add('ringing');
        statusSiren.textContent = 'RINGING ALARM';

    } else {
        // --- SAFE STATE ---
        currentValueEl.classList.remove('danger');
        systemDot.className = 'dot safe';
        systemStatus.textContent = 'SYSTEM NOMINAL';
        systemStatus.style.color = '#00f0ff';
        bodyEl.classList.remove('alert-mode');

        // Revert Chart Profile to Cyan Safe
        gasChart.data.datasets[0].borderColor = '#00f0ff';
        gasChart.data.datasets[0].backgroundColor = safeGradient;

        // 1. Exhaust fan OFF (standby)
        cardFan.className = 'panel control-card safe';
        iconFan.classList.remove('spin-fast');
        statusFan.textContent = 'STANDBY';

        // 2. Gas valve OPEN
        cardValve.className = 'panel control-card safe';
        iconValve.className = 'fa-solid fa-faucet-drip icon'; // dripping visually
        statusValve.textContent = 'OPEN';

        // 3. Siren INACTIVE
        cardSiren.className = 'panel control-card safe';
        iconSiren.classList.remove('ringing');
        statusSiren.textContent = 'INACTIVE';
    }
}
