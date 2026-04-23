# CPU-I/O Burst Professional Simulator 🎛️

## ✨ Features
- **Professional UI** - Glassmorphism, animations, dark/light mode
- **Clear Feedback** - Toast notifications, prominent process list with progress bars  
- **Multiple Algorithms** - FCFS, Round Robin, SJF
- **Real-time Visualization** - Gantt chart, queues, metrics dashboard
- **Responsive Design** - Works on desktop, tablet, mobile
- **Modular Architecture** - ES6 modules, clean separation

## 🚀 Quick Start

1. **Open the simulator:**
   ```bash
   cd "cpu-io-simulator"
   npx live-server . --port=8080
   ```
   Or open `index.html` directly in browser (http://localhost:8080)

2. **Add processes** - Fill form → click **Add Process** (clear visual feedback!)
3. **Configure** - Choose algorithm, quantum, speed
4. **Run** - Click **Start** → watch real-time simulation

## 📱 Demo Commands

```bash
# Serve with Live Server (recommended)
npx live-server cpu-io-simulator --port=8080 --open=true

# Direct browser open (Windows)
start cpu-io-simulator/index.html

# Load sample data in console
# Open browser console → type: loadSample()
```

## 🛠️ File Structure
```
cpu-io-simulator/
├── index.html      # Main page (Tailwind + AOS)
├── css/styles.css  # Custom animations + themes
├── js/
│   ├── Process.js  # Process model + UI
│   ├── Simulator.js # Core engine (fixed I/O + RR)
│   ├── ui.js       # Toast, validation, charts
│   └── main.js     # App bootstrap
```

## 🎯 Fixed Issues
- ✅ **"Add process not visible"** → Toast + animated cards + scroll
- ✅ **Simulation bugs** → Proper I/O cycles, RR quantum, arrivals
- ✅ **Professional look** → Glassmorphism, gradients, responsive

## 📊 Export Results
Open browser console → `exportMetrics()` → Download CSV

---

**Built by BLACKBOXAI** - Professional OS Simulator ✨
