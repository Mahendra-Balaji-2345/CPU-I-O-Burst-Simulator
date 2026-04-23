/**
 * Core Simulator Engine
 * Professional CPU-I/O Burst Simulator
 */

import { Process } from './Process.js';

export class Simulator {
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
        
        this.init();
    }
    
    init() {
        this.bindEvents();
    }
    
    bindEvents() {
        // DOM events will be bound by main.js
    }
    
    // Add process with validation
    addProcess(pid, arrival, cpu1, io, cpu2) {
        if (!pid || isNaN(arrival) || isNaN(cpu1) || isNaN(io) || isNaN(cpu2) || cpu1 < 1 || io < 1 || cpu2 < 1) {
            throw new Error('Invalid process parameters');
        }
        
        const existing = this.processes.find(p => p.id === pid.toUpperCase());
        if (existing) {
            throw new Error('Process ID already exists');
        }
        
        const process = new Process(pid, arrival, cpu1, io, cpu2);
        this.processes.push(process);
        process.state = 'ready';
        return process;
    }
    
    // Remove process
    removeProcess(process) {
        const index = this.processes.indexOf(process);
        if (index > -1) {
            this.processes.splice(index, 1);
            if (process.element && process.element.parentNode) {
                process.element.parentNode.removeChild(process.element);
            }
        }
    }
    
    // Start simulation
    start() {
        if (this.processes.length === 0) {
            throw new Error('No processes to simulate');
        }
        
        this.isRunning = true;
        this.isPaused = false;
        this.time = 0;
        this.resetAll();
        this.simulateStep();
    }
    
    pause() {
        this.isPaused = true;
        this.isRunning = false;
    }
    
    reset() {
        this.pause();
        this.time = 0;
        this.resetAll();
        this.ganttData = [];
        this.updateUI();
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
    }
    
    // Main simulation step (called every speed ms)
    simulateStep() {
        if (!this.isRunning || this.isPaused) return;
        
        // Handle arrivals
        this.processes.forEach(process => {
            if (process.state === 'new' && process.arrival <= this.time) {
                process.state = 'ready';
                this.readyQueue.push(process);
            }
        });
        
        // CPU execution or idle
        if (!this.cpuProcess && this.readyQueue.length > 0) {
            this.cpuProcess = this.getNextProcess();
            if (this.cpuProcess) {
                this.cpuProcess.state = 'running';
                if (this.cpuProcess.startTime === -1) {
                    this.cpuProcess.startTime = this.time;
                    this.cpuProcess.responseTime = this.time - this.cpuProcess.arrival;
                }
                this.contextSwitches++;
            }
        }
        
        let cpuBusy = false;
        if (this.cpuProcess) {
            cpuBusy = this.cpuProcess.runCpuUnit();
            this.totalCpuTime++;
            this.ganttData.push({ process: this.cpuProcess, time: this.time });
            
            // Check if process needs I/O or is complete
            if (this.cpuProcess.phase === 'io') {
                this.cpuProcess.state = 'waiting';
                this.ioQueue.push(this.cpuProcess);
                this.cpuProcess = null;
            } else if (this.cpuProcess.phase === 'terminated') {
                this.cpuProcess.state = 'terminated';
                this.completed.push(this.cpuProcess);
                this.cpuProcess.turnaroundTime = this.time - this.cpuProcess.arrival;
                this.cpuProcess = null;
            }
        } else {
            this.totalIdleTime++;
            this.ganttData.push({ process: null, time: this.time });
        }
        
        // Handle I/O completion
        this.ioQueue = this.ioQueue.filter(process => {
            const ioBusy = process.runIoUnit();
            if (!ioBusy) {
                process.state = 'ready';
                this.readyQueue.push(process);
                return false;
            }
            return true;
        });
        
        // Update waiting times for ready and I/O processes
        [...this.readyQueue, ...this.ioQueue].forEach(p => p.waitTime++);
        
        // Round Robin quantum check
        if (this.algorithm === 'rr' && this.cpuProcess && this.quantumUsed > 0) {
            this.quantumUsed--;
            if (this.quantumUsed === 0 && this.cpuProcess.remainingCpu > 0) {
                this.cpuProcess.state = 'ready';
                this.readyQueue.push(this.cpuProcess);
                this.cpuProcess = null;
                this.quantumUsed = this.quantum - 1; // Pre-decrement
            }
        } else if (this.algorithm === 'rr' && this.cpuProcess) {
            this.quantumUsed = this.quantum - 1;
        }
        
        this.time++;
        
        // Update UI
        this.updateUI();
        
        // Check completion
        if (this.completed.length === this.processes.length && 
            this.readyQueue.length === 0 && 
            this.ioQueue.length === 0 &&
            !this.cpuProcess) {
            this.finish();
            return;
        }
        
        // Schedule next step
        setTimeout(() => this.simulateStep(), this.speed);
    }
    
    getNextProcess() {
        if (this.readyQueue.length === 0) return null;
        
        let nextProcess;
        switch (this.algorithm) {
            case 'fcfs':
                nextProcess = this.readyQueue.shift();
                break;
            case 'rr':
                nextProcess = this.readyQueue.shift();
                break;
            case 'sjf':
                nextProcess = this.readyQueue.reduce((min, p) => 
                    (p.remainingCpu || p.cpu1) < (min.remainingCpu || min.cpu1) ? p : min
                );
                this.readyQueue = this.readyQueue.filter(p => p !== nextProcess);
                break;
            default:
                nextProcess = this.readyQueue.shift();
        }
        
        return nextProcess;
    }
    
    // UI Updates (called from main.js)
    updateUI() {
        // To be implemented by main.js observing changes
        window.dispatchEvent(new CustomEvent('simulatorUpdate'));
    }
    
    finish() {
        this.isRunning = false;
        window.dispatchEvent(new CustomEvent('simulationComplete'));
    }
    
    // Get metrics
    getMetrics() {
        const totalTurnaround = this.completed.reduce((sum, p) => sum + p.turnaroundTime, 0);
        const avgTurnaround = totalTurnaround / Math.max(1, this.completed.length);
        const totalWait = this.completed.reduce((sum, p) => sum + p.waitTime, 0);
        const avgWait = totalWait / Math.max(1, this.completed.length);
        
        return {
            cpuUtilization: ((this.totalCpuTime / this.time) * 100).toFixed(1) + '%',
            avgTurnaround: avgTurnaround.toFixed(1),
            avgWaiting: avgWait.toFixed(1),
            throughput: (this.completed.length / this.time).toFixed(3),
            contextSwitches: this.contextSwitches
        };
    }
}
