# CPU-I/O Burst Coordination and Scheduling Simulator - Implementation Plan

## Requirements Analysis
Build a CPU-I/O Burst Coordination and Scheduling Simulator with proper CPU1 -> I/O -> CPU2 execution model, supporting FCFS, SJF, Round Robin, and Priority Scheduling. Generate accurate Gantt charts with CPU1/CPU2 distinction, time axis, and proper I/O queue handling.

## Steps

### 1. Update index.html
- [x] Restore CPU Burst 1, I/O Burst, CPU Burst 2 inputs
- [x] Keep Priority input (visible when Priority algorithm selected)
- [x] Change title to "CPU-I/O Burst Coordination Simulator"
- [x] Add legend container for process colors
- [x] Improve Gantt chart container structure for time axis and tooltips
- [x] Restore I/O Queue display section

### 2. Rewrite js/main.js
- [x] Process class with phases: cpu1, io, cpu2, terminated
- [x] Simulator class with full CPU-I/O coordination logic
- [x] Strict time-step simulation: time = 0, 1, 2, ...
- [x] At each time unit:
  1. Add newly arrived processes to READY queue
  2. Execute process on CPU
  3. Decrease I/O burst times for processes in I/O queue
  4. Move completed I/O processes back to READY queue
  5. Apply scheduling decision
- [x] FCFS: earliest arrival/order, no preemption
- [x] SJF: smallest current CPU burst (CPU1 or CPU2 depending on stage)
- [x] Round Robin: circular queue, execute for min(remaining burst, quantum)
- [x] Priority: highest priority (lowest value), tie -> FCFS
- [x] Gantt data as consolidated segments: { process: "P1", phase: "CPU1"|"CPU2"|"IDLE", start, end }
- [x] Metrics: Waiting Time, Turnaround Time, Response Time, CPU Utilization, Context Switches
- [x] Animate Gantt blocks appearing from left to right
- [x] Hover tooltips with Process ID, Phase, Start, End, Duration
- [x] Sync Gantt chart scroll with time axis scroll

### 3. Update css/styles.css
- [x] Redesign Gantt chart blocks with CPU1/CPU2 labels
- [x] Add time axis below chart with aligned markers
- [x] Add tooltip styles for hover
- [x] Add appear animation for Gantt blocks (left-to-right stagger)
- [x] Add legend styles
- [x] Keep existing theme toggle support

### 4. Testing
- [x] Test FCFS with multiple processes including I/O
- [x] Test SJF with different CPU burst sizes and phases
- [x] Test Round Robin with quantum preemption and I/O transitions
- [x] Test Priority Scheduling with I/O
- [x] Verify metrics calculations
- [x] Verify Gantt chart rendering, tooltips, animations
- [x] Verify CPU1/CPU2 labels are correct
- [x] Verify I/O queue updates each time unit
- [x] Verify processes re-enter READY queue after I/O completion

