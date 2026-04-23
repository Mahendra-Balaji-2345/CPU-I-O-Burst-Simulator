/**
 * Process class for CPU-I/O Burst Simulator
 * Professional Edition
 */

export class Process {
    constructor(id, arrival, cpu1, io, cpu2) {
        this.id = id.toUpperCase();
        this.arrival = parseInt(arrival);
        this.cpu1 = parseInt(cpu1);
        this.io = parseInt(io);
        this.cpu2 = parseInt(cpu2);
        
        // Runtime tracking
        this.remainingCpu1 = this.cpu1;
        this.remainingIo = 0; // Set when entering I/O
        this.remainingCpu2 = 0; // Set when entering CPU2
        this.phase = 'cpu1'; // 'cpu1', 'io', 'cpu2', 'terminated'
        
        // Statistics
        this.waitTime = 0;
        this.turnaroundTime = 0;
        this.responseTime = -1;
        this.startTime = -1;
        this.finishTime = -1;
        this.colorIndex = Math.floor(Math.random() * 5) + 1;
        
        // Queue management
        this.state = 'new'; // new, ready, running, waiting, terminated
        
        // UI
        this.element = null;
    }
    
    // Get current remaining CPU time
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
            }
            return true;
        } else if (this.phase === 'cpu2' && this.remainingCpu2 > 0) {
            this.remainingCpu2--;
            if (this.remainingCpu2 === 0) {
                this.phase = 'terminated';
                this.finishTime = simulator.time; // Global simulator reference needed later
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
            }
            return true;
        }
        return false;
    }
    
    // Reset for new simulation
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
    
    // Create UI element for process list
    createElement(onDelete) {
        const colors = ['from-red-400 to-pink-500', 'from-blue-400 to-cyan-500', 'from-emerald-400 to-teal-500', 
                       'from-amber-400 to-orange-500', 'from-violet-400 to-purple-500'];
        
        this.element = document.createElement('div');
        this.element.className = `process-card p-6 rounded-2xl border-l-4 shadow-xl relative group transition-all duration-300 hover:shadow-2xl ${this.phase}`;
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
            <div class="grid grid-cols-5 gap-2 mt-4">
                <div class="bg-white/20 h-3 rounded-full">
                    <div class="bg-gradient-to-r from-green-400 to-emerald-500 h-3 rounded-full transition-all duration-300" 
                         style="width: ${Math.max(0, (1 - this.remainingCpu1/this.cpu1)*100)}%"></div>
                </div>
                <div class="bg-white/20 h-3 rounded-full">
                    <div class="bg-gradient-to-r from-yellow-400 to-orange-500 h-3 rounded-full transition-all duration-300" 
                         style="width: ${this.phase === 'io' ? Math.max(0, (1 - this.remainingIo/this.io)*100) : 0}%"></div>
                </div>
                <div class="bg-white/20 h-3 rounded-full">
                    <div class="bg-gradient-to-r from-blue-400 to-indigo-500 h-3 rounded-full transition-all duration-300" 
                         style="width: ${this.phase === 'cpu2' ? Math.max(0, (1 - this.remainingCpu2/this.cpu2)*100) : 0}%"></div>
                </div>
            </div>
        `;
        
        // Delete button functionality
        const deleteBtn = this.element.querySelector('.delete-process');
        if (deleteBtn) {
            deleteBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                onDelete(this);
            });
        }
        
        return this.element;
    }
    
    updateDisplay() {
        if (this.element) {
            // Update state badges
            const stateBadge = this.element.querySelector('[class*="bg-white"]');
            if (stateBadge) stateBadge.textContent = this.state.toUpperCase();
            
            // Update progress bars
            const cpu1Bar = this.element.querySelector('div[style*="CPU1"]');
cpu1Bar.style.width = `${Math.max(0, (1 - this.remainingCpu1/this.cpu1)*100)}%`;
            
            const ioBar = this.element.querySelector('div[style*="IO"]');
ioBar.style.width = `${this.phase === 'io' ? Math.max(0, (1 - this.remainingIo/this.io)*100) : 0}%`;
            
            const cpu2Bar = this.element.querySelector('div[style*="CPU2"]');
cpu2Bar.style.width = `${this.phase === 'cpu2' ? Math.max(0, (1 - this.remainingCpu2/this.cpu2)*100) : 0}%`;
        }
    }
}
