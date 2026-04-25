# CPU-I/O Burst Coordination Simulator 🎛️

## ✨ Features
- **Professional UI** - Glassmorphism, animations, dark/light mode
- **CPU-I/O Burst Coordination** - Full CPU1 → I/O → CPU2 execution model
- **Multiple Algorithms** - FCFS, SJF (Non-preemptive), Round Robin, Priority (Non-preemptive)
- **Interactive Gantt Chart** - Proportional blocks with CPU1/CPU2 labels, time axis, hover tooltips, left-to-right animations
- **Real-time Visualization** - Ready queue, I/O queue, metrics dashboard, process legend
- **Responsive Design** - Works on desktop, tablet, mobile

## 🚀 Quick Start

1. **Open the simulator:**
   ```bash
   npx live-server . --port=8080
   ```
   Or open `index.html` directly in browser.

2. **Add processes** - Fill form → click **Add Process**
3. **Configure** - Choose algorithm, quantum (for RR), speed
4. **Run** - Click **Start** → watch real-time simulation

## 📱 Demo Commands

```bash
# Serve with Live Server (recommended)
npx live-server . --port=8080 --open=true

# Load sample data in console
# Open browser console → type: loadSample()
```

## 📊 Execution Model

Each process follows: **CPU1 → I/O → CPU2 → DONE**

- At arrival time → enters READY queue
- After CPU1 → moves to I/O queue
- After I/O → returns to READY queue for CPU2
- Only one process runs on CPU at a time
- Multiple processes can perform I/O simultaneously

## 📊 Algorithms

- **FCFS** - First Come First Serve
- **SJF** - Shortest Job First (Non-preemptive), uses current CPU burst (CPU1 or CPU2)
- **Round Robin** - Time quantum based preemption
- **Priority** - Lower number = Higher priority (Non-preemptive)

## 📁 File Structure
```
├── index.html      # Main page (Tailwind + AOS)
├── css/styles.css  # Custom animations + themes + Gantt styles
├── js/main.js      # App bootstrap, Process, Simulator, UI
├── README.md
└── TODO.md
```

---

**Built by BLACKBOXAI** - Professional OS Simulator ✨

