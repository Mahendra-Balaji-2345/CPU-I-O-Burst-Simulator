// Main application entry point - Non-module version for compatibility
// CPU-I/O Burst Simulator Professional Edition

class Process {
    constructor(id, arrival, cpu1, io, cpu2) {
        this.id = id.toUpperCase();
        this.arrival = parseInt(arrival);
        this.cpu1 = parseInt(cpu1);
        this.io = parseInt(io);
        this.cpu2 = parseInt(cpu2);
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
        this.colorIndex = Math.floor(Math.random() * 5) + 1;
        this.element = null;
    }

    get remainingCpu() {
        if (this.phase === 'cpu1') return this.remainingCpu1;
        if (this.phase === 'cpu2') return this.remainingCpu2;
        return 0;
    }

    runCpuUnit() {
        if (this.phase === 'cpu1' && this.remainingCpu1 > 0) {
            this.remainingCpu1--;
            if (this.remainingCpu1 === 0) {
                this.phase = 'io';
                this.remainingIo = this.io;
            }
            return true;
        } else if (this.phase === 'cpu2' && this.remainingCpu2 > 0) {
            this.remainingCpu2--;
            if (this.remainingCpu2 === 0) {
                this.phase = 'terminated';
                this.finishTime = simulator.time;
            }
            return true;
        }
        return false;
    }

    runIoUnit() {
        if (this.phase === 'io' && this.remainingIo > 0) {
            this.remainingIo--;
            if (this.remainingIo === 0) {
                this.phase = 'cpu2';
                this.remainingCpu2 = this.cpu2;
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
    }

    createElement(onDelete) {
        const colors = ['from-red-400 to-pink-500', 'from-blue-400 to-cyan-500', 'from-emerald-400 to-teal-500', 'from-amber-400 to-orange-500', 'from-violet-400 to-purple-500'];
        this.element = document.createElement('div');
        this.element.className = `process-card p-6 rounded-2xl border-l-4 shadow-xl relative group transition-all duration-300 hover:shadow-2xl`;
        this.element.innerHTML = `
            <div class="flex items-start justify-between mb-4">
                <div class="flex items-center gap-4">
                    <div class="w-12 h-12 rounded-2xl bg-gradient-to-br ${colors[this.colorIndex-1]} flex items-center justify-center shadow-lg flex-shrink-0">
                        <span class="font-bold text-xl">${this.id}</span>
                    </div>
                    <div>
                        <div class="text-2xl font-bold text-white mb-1">${this.id}</div>
                        <div class="flex flex-wrap gap-2 text-sm text-white/70 mb-1">
                            <span>Arrival: ${this.arrival}</span>
                            <span>CPU1: ${this.cpu1}</span>
                            <span>IO: ${this.io}</span>
                            <span>CPU2: ${this.cpu2}</span>
                        </div>
                        <div class="flex gap-4 text-xs">
                            <span class="px-2 py-1 bg-white/20 rounded-full">${this.state.toUpperCase()}</span>
                            <span class="px-2 py-1 bg-white/10 rounded-full">${this.phase.toUpperCase()}</span>
                        </div>
                    </div>
                </div>
                <button class="delete-btn opacity-0 -translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-200 bg-rose-500/80 hover:bg-rose-600 text-white p-2 rounded-xl shadow-lg absolute -top-3 -right-3 delete-process">
                    <i class="fas fa-trash text-sm"></i>
                </button>
            </div>
        `;
        this.element.querySelector('.delete-process').onclick = (e) => {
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
        this.quantumUsed = 0;
        this.totalCpuTime = 0;
        this.totalIdleTime = 0;
        this.contextSwitches = 0;
        this.ganttData = [];
        this.speed = 500;
    }

    addProcess(pid, arrival, cpu1, io, cpu2) {
        if (!pid || isNaN(arrival) || isNaN(cpu1) || isNaN(io) || isNaN(cpu2)) {
            throw new Error('Fill all fields with valid numbers');
        }
        const process = new Process(pid, arrival, cpu1, io, cpu2);
        this.processes.push(process);
        process.state = 'ready';
        return process;
    }

    start() {
        if (this.processes.length === 0) throw new Error('No processes');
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
        this.quantumUsed = 0;
        this.time = 0;
        this.ganttData = [];
    }

    simulateStep() {
        if (!this.isRunning || this.isPaused) return;
        
        // Arrivals
        this.processes.forEach(p => {
            if (p.state === 'new' && p.arrival <= this.time) {
                p.state = 'ready';
                this.readyQueue.push(p);
            }
        });

        // CPU
        if (!this.cpuProcess && this.readyQueue.length > 0) {
            this.cpuProcess = this.readyQueue.shift();
            this.cpuProcess.state = 'running';
            this.contextSwitches++;
        }

        if (this.cpuProcess) {
            this.cpuProcess.runCpuUnit();
            this.totalCpuTime++;
            this.ganttData.push({process: this.cpuProcess, time: this.time});

            if (this.cpuProcess.phase === 'io') {
                this.cpuProcess.state = 'waiting';
                this.ioQueue.push(this.cpuProcess);
                this.cpuProcess = null;
            } else if (this.cpuProcess.phase === 'terminated') {
                this.completed.push(this.cpuProcess);
                this.cpuProcess = null;
            }
        } else {
            this.totalIdleTime++;
            this.ganttData.push({process: null, time: this.time});
        }

        // I/O
        this.ioQueue = this.ioQueue.filter(p => {
            p.runIoUnit();
            if (p.phase !== 'io') {
                p.state = 'ready';
                this.readyQueue.push(p);
                return false;
            }
            return true;
        });

        this.time++;
        updateUI();
        
        setTimeout(() => this.simulateStep(), this.speed);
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

    getMetrics() {
        const totalT = this.completed.reduce((sum, p) => sum + p.turnaroundTime, 0);
        return {
            cpuUtilization: ((this.totalCpuTime / this.time) * 100).toFixed(1) + '%',
            avgTurnaround: (totalT / Math.max(1, this.completed.length)).toFixed(1),
            contextSwitches: this.contextSwitches
        };
    }
}

// UI Manager
let simulator;
let uiProcesses = [];

function initSimulator() {
    simulator = new Simulator();
    
    document.getElementById('processForm').onsubmit = (e) => {
        e.preventDefault();
        addProcess();
    };

    document.getElementById('startBtn').onclick = () => simulator.start();
    document.getElementById('pauseBtn').onclick = () => simulator.pause();
    document.getElementById('resetBtn').onclick = () => simulator.reset();
    
    document.getElementById('addProcess').disabled = true;
    
    ['pid', 'arrival', 'cpu1', 'io', 'cpu2'].forEach(id => {
        document.getElementById(id).oninput = validateForm;
    });
    
    validateForm();
    console.log('✅ Simple Simulator Ready!');
}

function validateForm() {
    const inputs = Array.from(document.querySelectorAll('#processForm input'));
    const valid = inputs.every(i => i.value.trim());
    document.getElementById('addProcess').disabled = !valid;
}

function addProcess() {
    const pid = document.getElementById('pid').value.trim();
    const arrival = document.getElementById('arrival').value;
    const cpu1 = document.getElementById('cpu1').value;
    const io = document.getElementById('io').value;
    const cpu2 = document.getElementById('cpu2').value;
    
    try {
        const process = simulator.addProcess(pid, arrival, cpu1, io, cpu2);
        process.createElement((p) => {
            const idx = simulator.processes.indexOf(p);
            simulator.processes.splice(idx, 1);
            p.element.remove();
            document.getElementById('processCount').textContent = `(${simulator.processes.length})`;
        });
        document.getElementById('processItems').appendChild(process.element);
        document.getElementById('processCount').textContent = `(${simulator.processes.length})`;
        
        showToast('✅ Process Added!', `${pid} ready!`);
        clearForm();
        document.getElementById('processesList').scrollTop = document.getElementById('processesList').scrollHeight;
    } catch (e) {
        showToast('❌ Error', e.message);
    }
}

function clearForm() {
    document.getElementById('pid').value = '';
    document.getElementById('arrival').value = 0;
    document.getElementById('cpu1').value = 4;
    document.getElementById('io').value = 3;
    document.getElementById('cpu2').value = 3;
    validateForm();
}

function showToast(title, message, type = 'success') {
    const toast = document.getElementById('toast');
    document.getElementById('toastTitle').textContent = title;
    document.getElementById('toastMessage').textContent = message;
    const icon = toast.querySelector('i');
    icon.className = type === 'error' ? 'fas fa-exclamation-triangle text-red-300' : 'fas fa-check-circle text-emerald-300';
    toast.style.background = type === 'error' ? 'rgba(239,68,68,0.95)' : 'rgba(34,197,94,0.95)';
    toast.classList.remove('hidden');
    
    setTimeout(() => toast.classList.add('hidden'), 3000);
}

function updateUI() {
    // Queues
    const readyDiv = document.getElementById('readyQueue');
    readyDiv.innerHTML = simulator.readyQueue.length ? 
        simulator.readyQueue.map(p => `<div class="flex items-center gap-2 mb-1 p-2 bg-white/10 rounded-lg">
            <span class="font-mono">${p.id}</span>
            <span class="text-xs bg-emerald-500/30 px-2 py-1 rounded-full">${p.remainingCpu || '?'}</span>
        </div>`).join('') : '<div class="text-white/50 italic py-4">No processes ready</div>';
    
    const ioDiv = document.getElementById('ioQueue');
    ioDiv.innerHTML = simulator.ioQueue.length ? 
        simulator.ioQueue.map(p => `<div class="flex items-center gap-2 mb-1 p-2 bg-white/10 rounded-lg">
            <span class="font-mono">${p.id}</span>
            <span class="text-xs bg-yellow-500/30 px-2 py-1 rounded-full">${p.remainingIo || '?'}</span>
        </div>`).join('') : '<div class="text-white/50 italic py-4">No I/O operations</div>';
    
    // Gantt - Show ALL data, auto-scroll
    const chart = document.getElementById('ganttChart');
    if (simulator.ganttData.length > 0) {
        const html = simulator.ganttData.map(item => {
            if (!item.process) return '<div class="gantt-bar gantt-idle flex-shrink-0" style="min-width: 35px;">IDLE</div>';
            return `<div class="gantt-bar process-${item.process.colorIndex} flex-shrink-0" style="min-width: 35px;">${item.process.id}</div>`;
        }).join('');
        chart.innerHTML = html;
        chart.scrollLeft = chart.scrollWidth;
        chart.parentElement.scrollLeft = chart.scrollWidth;
    } else {
        chart.innerHTML = '<div class="w-full h-full flex items-center justify-center text-white/50">Waiting for simulation...</div>';
    }
    
    // Metrics - Always show current state
    const m = simulator.getMetrics();
    document.getElementById('metricsList').innerHTML = `
        <div class="flex justify-between p-3 bg-white/10 rounded-xl mb-2">
            <span class="text-white/80"><i class="fas fa-tachometer-alt text-cyan-400"></i> CPU Usage</span>
            <span class="font-bold text-xl text-cyan-400">${m.cpuUtilization}</span>
        </div>
        <div class="flex justify-between p-3 bg-white/10 rounded-xl mb-2">
            <span class="text-white/80"><i class="fas fa-clock text-emerald-400"></i> Avg Turnaround</span>
            <span class="font-bold text-lg text-emerald-400">${m.avgTurnaround}</span>
        </div>
        <div class="flex justify-between p-3 bg-white/10 rounded-xl">
            <span class="text-white/80"><i class="fas fa-exchange-alt text-purple-400"></i> Context Switches</span>
            <span class="font-bold text-lg text-purple-400">${m.contextSwitches}</span>
        </div>
    `;
    
    document.getElementById('currentTime').textContent = simulator.time;
    
    // Status indicator
    const statusPanels = document.querySelectorAll('#readyQueue, #ioQueue, #ganttContainer');
    if (!simulator.isRunning) {
        statusPanels.forEach(panel => panel.style.opacity = '0.6');
    } else {
        statusPanels.forEach(panel => panel.style.opacity = '1');
    }
}

window.onload = initSimulator;

// Theme toggle
document.getElementById('themeToggle').onclick = () => {
    document.body.classList.toggle('light-theme');
};
