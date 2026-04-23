/**
 * UI Utilities for CPU-I/O Simulator
 * Toast notifications, form validation, animations
 */

export class UI {
    constructor(simulator) {
        this.simulator = simulator;
        this.init();
    }
    
    init() {
        this.bindEvents();
        this.updateProcessList();
        this.updateQueues();
        this.updateMetrics();
        this.updateThemeToggle();
    }
    
    bindEvents() {
        // Form submission
        document.getElementById('processForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleAddProcess();
        });
        
        // Control buttons
        document.getElementById('startBtn').onclick = () => this.startSimulation();
        document.getElementById('pauseBtn').onclick = () => this.pauseSimulation();
        document.getElementById('resetBtn').onclick = () => this.resetSimulation();
        
        // Algorithm & quantum
        document.getElementById('algorithm').onchange = (e) => {
            this.simulator.algorithm = e.target.value;
        };
        document.getElementById('quantum').oninput = (e) => {
            this.simulator.quantum = parseInt(e.target.value);
            document.getElementById('quantumValue').textContent = e.target.value;
        };
        document.getElementById('speed').oninput = (e) => {
            this.simulator.speed = parseInt(e.target.value);
            document.getElementById('speedValue').textContent = e.target.value + 'ms';
        };
        
        // Real-time validation
        ['pid', 'arrival', 'cpu1', 'io', 'cpu2'].forEach(id => {
            document.getElementById(id).addEventListener('input', () => this.validateForm());
        });
        
        // Toast close
        document.getElementById('toastClose').onclick = () => this.hideToast();
        
        // Global simulator updates
        window.addEventListener('simulatorUpdate', () => {
            this.updateProcessList();
            this.updateQueues();
            this.updateGantt();
            this.updateMetrics();
            document.getElementById('currentTime').textContent = this.simulator.time;
        });
    }
    
    handleAddProcess() {
        try {
            const pid = document.getElementById('pid').value.trim();
            const arrival = document.getElementById('arrival').value;
            const cpu1 = document.getElementById('cpu1').value;
            const io = document.getElementById('io').value;
            const cpu2 = document.getElementById('cpu2').value;
            
            const process = this.simulator.addProcess(pid, arrival, cpu1, io, cpu2);
            process.createElement((p) => this.simulator.removeProcess(p));
            
            document.getElementById('processItems').appendChild(process.element);
            document.getElementById('processCount').textContent = `(${this.simulator.processes.length})`;
            
            this.showToast('Process added successfully!', `${pid} ready for simulation`);
            this.clearForm();
            document.getElementById('addProcess').classList.add('success-glow', 'confetti-burst');
            
            // Reset button glow
            setTimeout(() => {
                document.getElementById('addProcess').classList.remove('success-glow', 'confetti-burst');
            }, 2000);
            
            document.getElementById('processesList').scrollTop = document.getElementById('processesList').scrollHeight;
            
        } catch (error) {
            this.showToast('Error!', error.message, 'error');
            document.getElementById('processForm').classList.add('shake');
            setTimeout(() => document.getElementById('processForm').classList.remove('shake'), 500);
        }
    }
    
    validateForm() {
        const inputs = Array.from(document.querySelectorAll('#processForm input'));
        const valid = inputs.every(input => input.value.trim());
        document.getElementById('addProcess').disabled = !valid;
        inputs.forEach(input => {
            input.classList.toggle('ring-2', !input.value.trim());
            input.classList.toggle('ring-green-400/50', input.value.trim());
        });
    }
    
    clearForm() {
        document.getElementById('processForm').reset();
        document.getElementById('pid').value = '';
        document.getElementById('arrival').value = 0;
        document.getElementById('cpu1').value = 4;
        document.getElementById('io').value = 3;
        document.getElementById('cpu2').value = 3;
        this.validateForm();
    }
    
    startSimulation() {
        try {
            this.simulator.start();
            this.showToast('Simulation started!');
            document.getElementById('loadingOverlay').classList.remove('hidden');
        } catch (error) {
            this.showToast('Cannot start!', error.message, 'error');
        }
    }
    
    pauseSimulation() {
        this.simulator.pause();
        this.showToast('Simulation paused');
        document.getElementById('loadingOverlay').classList.add('hidden');
    }
    
    resetSimulation() {
        this.simulator.reset();
        this.updateProcessList();
        this.updateQueues();
        this.updateGantt();
        this.showToast('Simulation reset');
    }
    
    showToast(title, message, type = 'success') {
        const toast = document.getElementById('toast');
        document.getElementById('toastTitle').textContent = title;
        document.getElementById('toastMessage').textContent = message;
        
        // Icon and color
        const icon = toast.querySelector('i');
        if (type === 'error') {
            icon.className = 'fas fa-exclamation-triangle text-2xl text-red-300';
            toast.style.background = 'rgba(239, 68, 68, 0.95)';
            toast.style.borderColor = 'rgba(239, 68, 68, 0.5)';
        } else {
            icon.className = 'fas fa-check-circle text-2xl text-emerald-300';
            toast.style.background = 'rgba(34, 197, 94, 0.95)';
            toast.style.borderColor = 'rgba(34, 197, 94, 0.5)';
        }
        
        toast.classList.remove('hidden', 'fade-out');
        toast.classList.add('animate-toast');
        
        // Auto hide
        setTimeout(() => {
            toast.classList.add('fade-out');
            setTimeout(() => toast.classList.add('hidden'), 300);
        }, 4000);
    }
    
    hideToast() {
        const toast = document.getElementById('toast');
        toast.classList.add('fade-out');
        setTimeout(() => toast.classList.add('hidden'), 300);
    }
    
    updateProcessList() {
        // Already handled when adding
    }
    
    updateQueues() {
        const readyHTML = this.simulator.readyQueue.length ? 
            this.simulator.readyQueue.map(p => `<div class="flex items-center gap-2 mb-1 p-2 bg-white/10 rounded-lg">
                <span class="font-mono">${p.id}</span>
                <span class="text-xs bg-emerald-500/30 px-2 py-1 rounded-full">${p.remainingCpu || '?'}</span>
            </div>`).join('') : '<div class="text-white/50 italic">No processes ready</div>';
        
        const ioHTML = this.simulator.ioQueue.length ? 
            this.simulator.ioQueue.map(p => `<div class="flex items-center gap-2 mb-1 p-2 bg-white/10 rounded-lg">
                <span class="font-mono">${p.id}</span>
                <span class="text-xs bg-yellow-500/30 px-2 py-1 rounded-full">${p.remainingIo || '?'}</span>
            </div>`).join('') : '<div class="text-white/50 italic">No I/O operations</div>';
        
        document.getElementById('readyQueue').innerHTML = readyHTML;
        document.getElementById('ioQueue').innerHTML = ioHTML;
    }
    
    updateGantt() {
        const chart = document.getElementById('ganttChart');
        if (this.simulator.ganttData.length === 0) return;
        
        const html = this.simulator.ganttData.slice(-50).map((item, idx) => { // Last 50 units
            if (!item.process) {
                return `<div class="gantt-bar gantt-idle flex-shrink-0" title="Idle t=${this.simulator.time - 49 + idx}">
                    IDLE
                </div>`;
            }
            return `<div class="gantt-bar process-${item.process.colorIndex} flex-shrink-0" title="${item.process.id} t=${this.simulator.time - 49 + idx}">
                ${item.process.id}
            </div>`;
        }).join('');
        
        chart.innerHTML = html;
        chart.scrollLeft = chart.scrollWidth;
    }
    
    updateMetrics() {
        const metrics = this.simulator.getMetrics();
        const metricsHTML = `
            <div class="space-y-3">
                <div class="flex justify-between p-3 bg-white/5 rounded-xl">
                    <span class="text-white/80"><i class="fas fa-tachometer-alt mr-2 text-cyan-400"></i>CPU Utilization</span>
                    <span class="font-bold text-2xl text-cyan-400">${metrics.cpuUtilization}</span>
                </div>
                <div class="flex justify-between p-3 bg-white/5 rounded-xl">
                    <span class="text-white/80"><i class="fas fa-clock mr-2 text-emerald-400"></i>Avg Turnaround</span>
                    <span class="font-bold text-xl text-emerald-400">${metrics.avgTurnaround}</span>
                </div>
                <div class="flex justify-between p-3 bg-white/5 rounded-xl">
                    <span class="text-white/80"><i class="fas fa-hourglass-half mr-2 text-yellow-400"></i>Avg Waiting</span>
                    <span class="font-bold text-xl text-yellow-400">${metrics.avgWaiting}</span>
                </div>
                <div class="flex justify-between p-3 bg-white/5 rounded-xl">
                    <span class="text-white/80"><i class="fas fa-exchange-alt mr-2 text-purple-400"></i>Context Switches</span>
                    <span class="font-bold text-xl text-purple-400">${metrics.contextSwitches}</span>
                </div>
            </div>
        `;
        document.getElementById('metricsList').innerHTML = metricsHTML;
    }
    
    updateThemeToggle() {
        document.getElementById('themeToggle').onclick = () => {
            document.documentElement.classList.toggle('dark');
            document.documentElement.classList.toggle('light-theme');
            const icon = document.querySelector('#themeToggle i');
            if (document.documentElement.classList.contains('dark')) {
                icon.className = 'fas fa-moon text-xl';
            } else {
                icon.className = 'fas fa-sun text-xl';
            }
            localStorage.setItem('theme', document.documentElement.classList.contains('dark') ? 'dark' : 'light');
        };
        
        // Load saved theme
        if (localStorage.getItem('theme') === 'light') {
            document.documentElement.classList.remove('dark');
            document.documentElement.classList.add('light-theme');
            document.querySelector('#themeToggle i').className = 'fas fa-sun text-xl';
        }
    }
}
