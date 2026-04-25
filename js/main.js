// CPU-I/O Burst Coordination Simulator
// Supports FCFS, SJF (Non-preemptive), Round Robin, and Priority Scheduling (Non-preemptive)
// Full CPU1 -> I/O -> CPU2 execution model

const PROCESS_COLORS = [
    { bg: 'linear-gradient(135deg, #dc2626, #ef4444)', name: 'Red' },
    { bg: 'linear-gradient(135deg, #2563eb, #3b82f6)', name: 'Blue' },
    { bg: 'linear-gradient(135deg, #059669, #10b981)', name: 'Green' },
    { bg: 'linear-gradient(135deg, #d97706, #f59e0b)', name: 'Amber' },
    { bg: 'linear-gradient(135deg, #7c3aed, #8b5cf6)', name: 'Violet' },
    { bg: 'linear-gradient(135deg, #db2777, #ec4899)', name: 'Pink' },
    { bg: 'linear-gradient(135deg, #0891b2, #06b6d4)', name: 'Cyan' },
    { bg: 'linear-gradient(135deg, #65a30d, #84cc16)', name: 'Lime' }
];

class Process {
    constructor(id, arrival, cpu1, io, cpu2, priority = 0) {
        this.id = id.toUpperCase();
        this.arrival = parseInt(arrival);
        this.cpu1 = parseInt(cpu1);
        this.io = parseInt(io);
        this.cpu2 = parseInt(cpu2);
        this.priority = parseInt(priority) || 0;

        // Runtime tracking
        this.remainingCpu1 = this.cpu1;
        this.remainingIo = 0;
        this.remainingCpu2 = 0;
        this.phase = 'cpu1'; // 'cpu1', 'io', 'cpu2', 'terminated'

        this.state = 'new'; // 'new', 'ready', 'running', 'waiting', 'terminated'

        this.waitTime = 0;
        this.turnaroundTime = 0;
        this.responseTime = -1;
        this.startTime = -1;
        this.finishTime = -1;
        this.firstRun = true;

        this.colorIndex = Process.colorCounter % PROCESS_COLORS.length;
        Process.colorCounter++;
        this.element = null;
    }

    static colorCounter = 0;

    // Get current CPU burst depending on phase
    get currentCpuBurst() {
        if (this.phase === 'cpu1') return this.cpu1;
        if (this.phase === 'cpu2') return this.cpu2;
        return Infinity;
    }

    // Get remaining CPU time depending on phase
    get remainingCpu() {
        if (this.phase === 'cpu1') return this.remainingCpu1;
        if (this.phase === 'cpu2') return this.remainingCpu2;
        return 0;
    }

    // Run one time unit on CPU
    runCpuUnit() {
        if (this.phase === 'cpu1' && this.remainingCpu1 > 0) {
            this.remainingCpu1--;
            if (this.remainingCpu1 === 0) {
                this.phase = 'io';
                this.remainingIo = this.io;
                this.state = 'waiting';
            }
            return true;
        } else if (this.phase === 'cpu2' && this.remainingCpu2 > 0) {
            this.remainingCpu2--;
            if (this.remainingCpu2 === 0) {
                this.phase = 'terminated';
                this.state = 'terminated';
                this.finishTime = simulator.time + 1;
                this.turnaroundTime = this.finishTime - this.arrival;
            }
            return true;
        }
        return false;
    }

    // Run one time unit on I/O
    runIoUnit() {
        if (this.phase === 'io' && this.remainingIo > 0) {
            this.remainingIo--;
            if (this.remainingIo === 0) {
                this.phase = 'cpu2';
                this.remainingCpu2 = this.cpu2;
                this.state = 'ready';
            }
            return true;
        }
        return false;
    }

    reset() {
        this.remainingCpu1 = this.cpu1;
        this.remainingIo = 0;
        this.remainingCpu2 = 0;
        this.phase = 'cpu1';
        this.state = 'new';
        this.waitTime = 0;
        this.turnaroundTime = 0;
        this.responseTime = -1;
        this.startTime = -1;
        this.finishTime = -1;
        this.firstRun = true;
    }

    createElement(onDelete) {
        const color = PROCESS_COLORS[this.colorIndex];
        this.element = document.createElement('div');
        this.element.className = `process-card p-5 rounded-2xl border-l-4 shadow-xl relative group transition-all duration-300 hover:shadow-2xl mb-3`;
        this.element.style.borderColor = 'rgba(255,255,255,0.2)';
        this.element.innerHTML = `
            <div class="flex items-center justify-between">
                <div class="flex items-center gap-3">
                    <div class="w-10 h-10 rounded-xl flex items-center justify-center shadow-lg" style="background: ${color.bg}">
                        <span class="font-bold text-lg">${this.id}</span>
                    </div>
                    <div>
                        <div class="font-bold text-white">${this.id}</div>
                        <div class="text-xs text-white/70 flex gap-2">
                            <span>AT:${this.arrival}</span>
                            <span>C1:${this.cpu1}</span>
                            <span>IO:${this.io}</span>
                            <span>C2:${this.cpu2}</span>
                            <span class="text-purple-300">P:${this.priority}</span>
                        </div>
                </div>
                <button class="delete-btn opacity-0 group-hover:opacity-100 transition-opacity bg-rose-500/80 hover:bg-rose-600 text-white p-2 rounded-lg">
                    <i class="fas fa-trash text-xs"></i>
                </button>
            </div>
        `;
        this.element.querySelector('.delete-btn').onclick = (e) => {
            e.stopPropagation();
            onDelete(this);
        };
        return this.element;
    }
}

class Simulator {
    constructor() {
        this.processes = [];
        this.readyQueue = [];
        this.ioQueue = [];
        this.completed = [];
        this.cpuProcess = null;
        this.time = 0;
        this.isRunning = false;
        this.isPaused = false;
        this.algorithm = 'fcfs';
        this.quantum = 2;
        this.quantumCounter = 0;
        this.totalCpuTime = 0;
        this.totalIdleTime = 0;
        this.contextSwitches = 0;
        this.ganttSegments = []; // { process: "P1", phase: "CPU1"|"CPU2"|"IDLE", start, end, colorIndex }
        this.speed = 500;
        this.lastSegment = null;
    }

    addProcess(pid, arrival, cpu1, io, cpu2, priority = 0) {
        if (!pid || isNaN(arrival) || isNaN(cpu1) || isNaN(io) || isNaN(cpu2)) {
            throw new Error('Fill all fields with valid numbers');
        }
        if (cpu1 < 1 || io < 1 || cpu2 < 1) {
            throw new Error('All burst times must be at least 1');
        }
        if (this.processes.find(p => p.id === pid.toUpperCase())) {
            throw new Error('Process ID already exists');
        }
        const process = new Process(pid, arrival, cpu1, io, cpu2, priority);
        this.processes.push(process);
        return process;
    }

    start() {
        if (this.processes.length === 0) throw new Error('No processes to simulate');
        this.isRunning = true;
        this.isPaused = false;
        this.resetAll();
        this.simulateStep();
    }

    resetAll() {
        this.processes.forEach(p => p.reset());
        this.readyQueue = [];
        this.ioQueue = [];
        this.completed = [];
        this.cpuProcess = null;
        this.totalCpuTime = 0;
        this.totalIdleTime = 0;
        this.contextSwitches = 0;
        this.quantumCounter = 0;
        this.time = 0;
        this.ganttSegments = [];
        this.lastSegment = null;
    }

    pushGantt(process, time) {
        const pid = process ? process.id : 'IDLE';
        const phase = process ? (process.phase === 'cpu1' ? 'CPU1' : process.phase === 'cpu2' ? 'CPU2' : 'IDLE') : 'IDLE';
        const colorIndex = process ? process.colorIndex : -1;
        const key = `${pid}-${phase}`;

        if (this.lastSegment && this.lastSegment.key === key) {
            this.lastSegment.end = time + 1;
        } else {
            this.lastSegment = { process: pid, phase: phase, key: key, start: time, end: time + 1, colorIndex };
            this.ganttSegments.push(this.lastSegment);
        }
    }

    simulateStep() {
        if (!this.isRunning || this.isPaused) return;

        // 1. Handle arrivals - add newly arrived processes to READY queue
        this.processes.forEach(p => {
            if (p.state === 'new' && p.arrival <= this.time) {
                p.state = 'ready';
                this.readyQueue.push(p);
            }
        });

        // 2. CPU Scheduling - if CPU is free, pick next process from READY queue
        if (!this.cpuProcess && this.readyQueue.length > 0) {
            this.cpuProcess = this.getNextProcess();
            if (this.cpuProcess) {
                this.cpuProcess.state = 'running';
                if (this.cpuProcess.firstRun) {
                    this.cpuProcess.firstRun = false;
                    this.cpuProcess.startTime = this.time;
                    this.cpuProcess.responseTime = this.time - this.cpuProcess.arrival;
                }
                this.contextSwitches++;
                this.quantumCounter = 0;
            }
        }

        // 3. Execute CPU unit
        if (this.cpuProcess) {
            this.cpuProcess.runCpuUnit();
            this.totalCpuTime++;
            this.pushGantt(this.cpuProcess, this.time);

            // Check transitions after execution
            if (this.cpuProcess.phase === 'io') {
                // CPU1 finished -> move to I/O queue
                this.ioQueue.push(this.cpuProcess);
                this.cpuProcess = null;
                this.quantumCounter = 0;
            } else if (this.cpuProcess.phase === 'terminated') {
                // CPU2 finished -> process complete
                this.completed.push(this.cpuProcess);
                this.cpuProcess = null;
                this.quantumCounter = 0;
            }
        } else {
            // CPU idle
            this.totalIdleTime++;
            this.pushGantt(null, this.time);
        }

        // 4. Execute I/O - decrease I/O burst for all processes in I/O queue
        const stillInIo = [];
        this.ioQueue.forEach(p => {
            p.runIoUnit();
            if (p.phase === 'io') {
                // Still in I/O
                stillInIo.push(p);
            } else {
                // I/O completed -> move to READY queue for CPU2
                p.state = 'ready';
                this.readyQueue.push(p);
            }
        });
        this.ioQueue = stillInIo;

        // 5. Update waiting times for processes in READY queue
        this.readyQueue.forEach(p => {
            p.waitTime++;
        });

        // 6. Round Robin quantum check
        if (this.algorithm === 'rr' && this.cpuProcess) {
            this.quantumCounter++;
            if (this.quantumCounter >= this.quantum && this.cpuProcess.remainingCpu > 0) {
                // Preempt process and requeue
                this.cpuProcess.state = 'ready';
                this.readyQueue.push(this.cpuProcess);
                this.cpuProcess = null;
                this.quantumCounter = 0;
            }
        }

        this.time++;
        updateUI();

        // Check completion: all processes done, no ready, no I/O, no CPU running
        if (this.completed.length === this.processes.length &&
            this.readyQueue.length === 0 &&
            this.ioQueue.length === 0 &&
            !this.cpuProcess) {
            this.finish();
            return;
        }

        setTimeout(() => this.simulateStep(), this.speed);
    }

    getNextProcess() {
        if (this.readyQueue.length === 0) return null;

        let nextProcess = null;
        let index = -1;

        switch (this.algorithm) {
            case 'fcfs':
                // First Come First Serve - earliest arrival (readyQueue is already ordered by arrival via pushes)
                nextProcess = this.readyQueue.shift();
                break;

            case 'sjf':
                {
                    // Shortest Job First - smallest current CPU burst (CPU1 or CPU2 depending on phase)
                    let minBurst = Infinity;
                    this.readyQueue.forEach((p, i) => {
                        const burst = p.remainingCpu;
                        if (burst < minBurst) {
                            minBurst = burst;
                            nextProcess = p;
                            index = i;
                        }
                    });
                    if (index >= 0) this.readyQueue.splice(index, 1);
                    break;
                }

            case 'rr':
                // Round Robin - circular queue, take from front
                nextProcess = this.readyQueue.shift();
                break;

            case 'priority':
                {
                    // Priority Scheduling - highest priority (lowest value), FCFS tie-break
                    let minPriority = Infinity;
                    let minArrival = Infinity;
                    this.readyQueue.forEach((p, i) => {
                        if (p.priority < minPriority ||
                            (p.priority === minPriority && p.arrival < minArrival)) {
                            minPriority = p.priority;
                            minArrival = p.arrival;
                            nextProcess = p;
                            index = i;
                        }
                    });
                    if (index >= 0) this.readyQueue.splice(index, 1);
                    break;
                }

            default:
                nextProcess = this.readyQueue.shift();
        }

        return nextProcess;
    }

    pause() {
        this.isPaused = true;
        this.isRunning = false;
    }

    reset() {
        this.pause();
        this.resetAll();
        updateUI();
    }

    finish() {
        this.isRunning = false;
        showToast('Simulation Complete!', 'All processes finished execution');
        updateUI();
    }

    getMetrics() {
        const n = Math.max(1, this.completed.length);
        const totalTurnaround = this.completed.reduce((sum, p) => sum + p.turnaroundTime, 0);
        const totalWait = this.completed.reduce((sum, p) => sum + p.waitTime, 0);
        const totalResponse = this.completed.reduce((sum, p) => sum + (p.responseTime >= 0 ? p.responseTime : 0), 0);

        return {
            cpuUtilization: this.time > 0 ? ((this.totalCpuTime / this.time) * 100).toFixed(1) + '%' : '0%',
            avgTurnaround: (totalTurnaround / n).toFixed(1),
            avgWaiting: (totalWait / n).toFixed(1),
            avgResponse: (totalResponse / n).toFixed(1),
            throughput: this.time > 0 ? (this.completed.length / this.time).toFixed(3) : '0',
            contextSwitches: this.contextSwitches
        };
    }
}

// Global simulator instance
let simulator;

function initSimulator() {
    simulator = new Simulator();

    // Form submission
    document.getElementById('processForm').onsubmit = (e) => {
        e.preventDefault();
        addProcess();
    };

    // Control buttons
    document.getElementById('startBtn').onclick = () => {
        try {
            simulator.algorithm = document.getElementById('algorithm').value;
            simulator.quantum = parseInt(document.getElementById('quantum').value);
            simulator.start();
        } catch (e) {
            showToast('Error!', e.message, 'error');
        }
    };
    document.getElementById('pauseBtn').onclick = () => simulator.pause();
    document.getElementById('resetBtn').onclick = () => simulator.reset();

    // Algorithm change - show/hide quantum and priority
    document.getElementById('algorithm').onchange = handleAlgorithmChange;

    // Quantum slider
    document.getElementById('quantum').oninput = (e) => {
        document.getElementById('quantumValue').textContent = e.target.value;
    };

    // Speed slider
    document.getElementById('speed').oninput = (e) => {
        simulator.speed = parseInt(e.target.value);
        document.getElementById('speedValue').textContent = e.target.value + 'ms';
    };

    // Form validation
    document.getElementById('addProcess').disabled = true;
    ['pid', 'arrival', 'cpu1', 'io', 'cpu2'].forEach(id => {
        document.getElementById(id).addEventListener('input', validateForm);
    });
    document.getElementById('priority').addEventListener('input', validateForm);

    handleAlgorithmChange();
    validateForm();

    // Sync Gantt chart scroll with time axis
    const chart = document.getElementById('ganttChart');
    const timeAxis = document.getElementById('ganttTimeAxis');
    if (chart && timeAxis) {
        chart.addEventListener('scroll', () => {
            timeAxis.scrollLeft = chart.scrollLeft;
        });
        timeAxis.addEventListener('scroll', () => {
            chart.scrollLeft = timeAxis.scrollLeft;
        });
    }

    console.log('CPU-I/O Burst Coordination Simulator Ready!');
}

function handleAlgorithmChange() {
    const algo = document.getElementById('algorithm').value;
    const quantumContainer = document.getElementById('quantumContainer');
    const priorityContainer = document.getElementById('priorityContainer');

    quantumContainer.style.display = algo === 'rr' ? 'block' : 'none';
    priorityContainer.style.display = algo === 'priority' ? 'block' : 'none';
}

function validateForm() {
    const inputs = ['pid', 'arrival', 'cpu1', 'io', 'cpu2'];
    const valid = inputs.every(id => document.getElementById(id).value.trim() !== '');
    document.getElementById('addProcess').disabled = !valid;
}

function addProcess() {
    const pid = document.getElementById('pid').value.trim();
    const arrival = document.getElementById('arrival').value;
    const cpu1 = document.getElementById('cpu1').value;
    const io = document.getElementById('io').value;
    const cpu2 = document.getElementById('cpu2').value;
    const priority = document.getElementById('priority').value || '0';

    try {
        const process = simulator.addProcess(pid, arrival, cpu1, io, cpu2, priority);
        process.createElement((p) => {
            const idx = simulator.processes.indexOf(p);
            simulator.processes.splice(idx, 1);
            p.element.remove();
            updateProcessCount();
            updateLegend();
        });
        document.getElementById('processItems').appendChild(process.element);
        updateProcessCount();
        updateLegend();

        showToast('Process Added!', `${pid} (P:${priority}) added successfully`);
        clearForm();
    } catch (e) {
        showToast('Error!', e.message, 'error');
    }
}

function updateProcessCount() {
    const count = simulator.processes.length;
    document.getElementById('processCount').textContent = `(${count})`;
}

function updateLegend() {
    const legend = document.getElementById('ganttLegend');
    if (!legend) return;
    if (simulator.processes.length === 0) {
        legend.innerHTML = '';
        return;
    }
    legend.innerHTML = simulator.processes.map((p) => {
        const color = PROCESS_COLORS[p.colorIndex % PROCESS_COLORS.length];
        return `<div class="legend-item flex items-center gap-2 text-xs text-white/80 bg-white/5 px-3 py-1.5 rounded-full border border-white/10">
            <span class="w-3 h-3 rounded-full shadow-sm" style="background: ${color.bg}"></span>
            <span class="font-mono font-bold">${p.id}</span>
        </div>`;
    }).join('') + `<div class="legend-item flex items-center gap-2 text-xs text-white/80 bg-white/5 px-3 py-1.5 rounded-full border border-white/10">
        <span class="w-3 h-3 rounded-full shadow-sm" style="background: linear-gradient(135deg, #6b7280, #9ca3af)"></span>
        <span>IDLE</span>
    </div>`;
}

function clearForm() {
    document.getElementById('pid').value = '';
    document.getElementById('arrival').value = 0;
    document.getElementById('cpu1').value = 4;
    document.getElementById('io').value = 3;
    document.getElementById('cpu2').value = 3;
    document.getElementById('priority').value = 0;
    validateForm();
}

function showToast(title, message, type = 'success') {
    const toast = document.getElementById('toast');
    document.getElementById('toastTitle').textContent = title;
    document.getElementById('toastMessage').textContent = message;
    const icon = toast.querySelector('i');

    if (type === 'error') {
        icon.className = 'fas fa-exclamation-triangle text-red-300';
        toast.style.background = 'rgba(239,68,68,0.95)';
    } else {
        icon.className = 'fas fa-check-circle text-emerald-300';
        toast.style.background = 'rgba(34,197,94,0.95)';
    }

    toast.classList.remove('hidden');
    setTimeout(() => toast.classList.add('hidden'), 3000);
}

function updateUI() {
    updateProcessCount();
    updateLegend();

    // Ready Queue
    const readyDiv = document.getElementById('readyQueue');
    if (simulator.readyQueue.length > 0) {
        readyDiv.innerHTML = `
            <div class="flex items-center gap-2 text-emerald-300 font-semibold mb-2">
                <i class="fas fa-clock"></i> Ready Queue
            </div>
            ${simulator.readyQueue.map(p => `
                <div class="flex items-center justify-between mb-1 p-2 bg-white/10 rounded-lg">
                    <span class="font-mono font-bold">${p.id}</span>
                    <span class="text-xs bg-emerald-500/30 px-2 py-1 rounded-full">${p.phase === 'cpu1' ? 'C1:' + p.remainingCpu1 : 'C2:' + p.remainingCpu2}</span>
                </div>
            `).join('')}
        `;
    } else {
        readyDiv.innerHTML = `
            <div class="flex items-center gap-2 text-emerald-300 font-semibold mb-2">
                <i class="fas fa-clock"></i> Ready Queue
            </div>
            <div class="text-white/50 italic py-4">No processes ready</div>
        `;
    }

    // I/O Queue
    const ioDiv = document.getElementById('ioQueue');
    if (simulator.ioQueue.length > 0) {
        ioDiv.innerHTML = `
            <div class="flex items-center gap-2 text-yellow-300 font-semibold mb-2">
                <i class="fas fa-hdd"></i> I/O Queue
            </div>
            ${simulator.ioQueue.map(p => `
                <div class="flex items-center justify-between mb-1 p-2 bg-white/10 rounded-lg">
                    <span class="font-mono font-bold">${p.id}</span>
                    <span class="text-xs bg-yellow-500/30 px-2 py-1 rounded-full">IO:${p.remainingIo}</span>
                </div>
            `).join('')}
        `;
    } else {
        ioDiv.innerHTML = `
            <div class="flex items-center gap-2 text-yellow-300 font-semibold mb-2">
                <i class="fas fa-hdd"></i> I/O Queue
            </div>
            <div class="text-white/50 italic py-4">No I/O operations</div>
        `;
    }

    // Gantt Chart
    const chart = document.getElementById('ganttChart');
    const timeAxis = document.getElementById('ganttTimeAxis');

    if (simulator.ganttSegments.length > 0) {
        // Build proportional Gantt blocks
        const maxTime = Math.max(...simulator.ganttSegments.map(s => s.end));
        const prevCount = parseInt(chart.dataset.segmentCount || '0');
        const chartHtml = simulator.ganttSegments.map((seg, idx) => {
            const duration = seg.end - seg.start;
            const widthPct = (duration / maxTime) * 100;
            const isIdle = seg.process === 'IDLE';
            const color = isIdle
                ? 'linear-gradient(135deg, #4b5563, #6b7280)'
                : PROCESS_COLORS[seg.colorIndex % PROCESS_COLORS.length].bg;
            const textColor = isIdle ? '#d1d5db' : '#fff';
            const animateClass = idx >= prevCount ? 'animate-gantt' : '';
            const label = isIdle ? 'IDLE' : `${seg.process}(${seg.phase})`;

            return `<div class="gantt-bar ${animateClass}" style="
                width: ${widthPct}%;
                background: ${color};
                color: ${textColor};
                animation-delay: ${(idx - prevCount) * 80}ms;
            " data-tooltip="${isIdle ? 'IDLE' : seg.process} | Phase: ${seg.phase} | Start: ${seg.start} | End: ${seg.end} | Duration: ${duration}">
                <span class="gantt-label">${label}</span>
            </div>`;
        }).join('');

        chart.innerHTML = chartHtml;
        chart.dataset.segmentCount = simulator.ganttSegments.length;

        // Time axis markers aligned to segments
        const axisHtml = simulator.ganttSegments.map((seg) => {
            const duration = seg.end - seg.start;
            const widthPct = (duration / maxTime) * 100;
            return `<div class="gantt-axis-segment" style="width: ${widthPct}%">
                <span class="gantt-axis-start">${seg.start}</span>
                <span class="gantt-axis-end">${seg.end}</span>
            </div>`;
        }).join('');

        timeAxis.innerHTML = axisHtml;
        chart.scrollLeft = chart.scrollWidth;
        timeAxis.scrollLeft = timeAxis.scrollWidth;
    } else {
        chart.innerHTML = '<div class="w-full h-full flex items-center justify-center text-white/50">Waiting for simulation...</div>';
        chart.dataset.segmentCount = '0';
        timeAxis.innerHTML = '';
    }

    // Current time
    document.getElementById('currentTime').textContent = simulator.time;

    // Metrics
    const m = simulator.getMetrics();
    document.getElementById('metricsList').innerHTML = `
        <div class="space-y-3">
            <div class="flex justify-between p-3 bg-white/10 rounded-xl">
                <span class="text-white/80"><i class="fas fa-tachometer-alt text-cyan-400 mr-2"></i>CPU Utilization</span>
                <span class="font-bold text-lg text-cyan-400">${m.cpuUtilization}</span>
            </div>
            <div class="flex justify-between p-3 bg-white/10 rounded-xl">
                <span class="text-white/80"><i class="fas fa-clock text-emerald-400 mr-2"></i>Avg Turnaround</span>
                <span class="font-bold text-lg text-emerald-400">${m.avgTurnaround}</span>
            </div>
            <div class="flex justify-between p-3 bg-white/10 rounded-xl">
                <span class="text-white/80"><i class="fas fa-hourglass-half text-yellow-400 mr-2"></i>Avg Waiting</span>
                <span class="font-bold text-lg text-yellow-400">${m.avgWaiting}</span>
            </div>
            <div class="flex justify-between p-3 bg-white/10 rounded-xl">
                <span class="text-white/80"><i class="fas fa-bolt text-orange-400 mr-2"></i>Avg Response</span>
                <span class="font-bold text-lg text-orange-400">${m.avgResponse}</span>
            </div>
            <div class="flex justify-between p-3 bg-white/10 rounded-xl">
                <span class="text-white/80"><i class="fas fa-exchange-alt text-purple-400 mr-2"></i>Context Switches</span>
                <span class="font-bold text-lg text-purple-400">${m.contextSwitches}</span>
            </div>
    `;

    // Per-process metrics table
    if (!simulator.isRunning && simulator.completed.length > 0) {
        const tableDiv = document.getElementById('processMetrics');
        if (tableDiv) {
            tableDiv.innerHTML = `
                <h4 class="text-sm font-bold text-white/80 mb-2">Process Details</h4>
                <table class="w-full text-xs text-left">
                    <thead>
                        <tr class="text-white/60 border-b border-white/20">
                            <th class="pb-1">Process</th>
                            <th class="pb-1">AT</th>
                            <th class="pb-1">C1</th>
                            <th class="pb-1">IO</th>
                            <th class="pb-1">C2</th>
                            <th class="pb-1">Prio</th>
                            <th class="pb-1">FT</th>
                            <th class="pb-1">TAT</th>
                            <th class="pb-1">WT</th>
                            <th class="pb-1">RT</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${simulator.processes.map(p => `
                            <tr class="border-b border-white/10">
                                <td class="py-1 font-mono font-bold">${p.id}</td>
                                <td class="py-1">${p.arrival}</td>
                                <td class="py-1">${p.cpu1}</td>
                                <td class="py-1">${p.io}</td>
                                <td class="py-1">${p.cpu2}</td>
                                <td class="py-1">${p.priority}</td>
                                <td class="py-1">${p.finishTime >= 0 ? p.finishTime : '-'}</td>
                                <td class="py-1">${p.turnaroundTime > 0 ? p.turnaroundTime : '-'}</td>
                                <td class="py-1">${p.waitTime > 0 ? p.waitTime : '-'}</td>
                                <td class="py-1">${p.responseTime >= 0 ? p.responseTime : '-'}</td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            `;
        }
    } else if (!simulator.isRunning && simulator.processes.length > 0 && simulator.completed.length === 0) {
        const tableDiv = document.getElementById('processMetrics');
        if (tableDiv) tableDiv.innerHTML = '';
    }
}

// Sample data loader for quick testing
window.loadSample = function() {
    if (!simulator) return;
    simulator.processes = [];
    document.getElementById('processItems').innerHTML = '';
    Process.colorCounter = 0;

    const samples = [
        { pid: 'P1', arrival: 0, cpu1: 8, io: 3, cpu2: 2, priority: 2 },
        { pid: 'P2', arrival: 1, cpu1: 4, io: 2, cpu2: 3, priority: 1 },
        { pid: 'P3', arrival: 2, cpu1: 9, io: 1, cpu2: 2, priority: 3 },
        { pid: 'P4', arrival: 3, cpu1: 5, io: 2, cpu2: 4, priority: 0 }
    ];

    samples.forEach(s => {
        try {
            const p = simulator.addProcess(s.pid, s.arrival, s.cpu1, s.io, s.cpu2, s.priority);
            p.createElement((proc) => {
                const idx = simulator.processes.indexOf(proc);
                simulator.processes.splice(idx, 1);
                proc.element.remove();
                updateProcessCount();
                updateLegend();
            });
            document.getElementById('processItems').appendChild(p.element);
        } catch (e) {
            console.error(e);
        }
    });
    updateProcessCount();
    updateLegend();
    showToast('Sample Loaded!', '4 processes ready for simulation');
};

window.onload = initSimulator;