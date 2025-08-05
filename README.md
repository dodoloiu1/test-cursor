# 🗓️ Intelligent Timetable Generator

A sophisticated React + TypeScript application that generates optimal school timetables using a hybrid Genetic Algorithm + Simulated Annealing optimization approach. This system enforces teacher availability constraints and provides real-time visualization of the optimization process.

## ✨ Key Features

### 🧬 Advanced Optimization Algorithms
- **Hybrid GA+SA**: Combines the global search capabilities of Genetic Algorithms with the local optimization power of Simulated Annealing
- **Real-time Evolution**: Watch fitness improvements across generations with live progress tracking
- **Constraint Satisfaction**: Strict enforcement of hard constraints (teacher availability, room conflicts) and optimization of soft constraints (preferences, distribution)

### 📊 Comprehensive Constraint Handling
- **Hard Constraints** (Must be satisfied):
  - ✅ Teacher availability enforcement - No teacher assigned when absent
  - ✅ No teacher or classroom double-booking
  - ✅ Classroom capacity and specialization matching
  - ✅ All required subject hours scheduled
  - ✅ Consecutive student schedules without gaps

- **Soft Constraints** (Optimized):
  - ⭐ Teacher time preferences
  - 📅 Even class distribution across the week
  - ⏰ Minimize gaps in teacher schedules
  - 👥 Respect teacher workload limits

### 🎛️ Interactive User Interface
- **Responsive Design**: Works seamlessly on desktop and tablet devices
- **Real-time Controls**: Adjustable algorithm parameters with preset configurations
- **Dynamic Visualization**: Interactive timetable grid with conflict highlighting
- **Detailed Analytics**: Fitness scores, constraint violations, and quality indicators

### 📈 Intelligent Dataset
- **30 Teachers** with realistic subjects, availability, and preferences
- **20 Student Groups** with varying sizes and subject requirements
- **10 Specialized Classrooms** (labs, studios, general purpose)
- **40 Time Slots** across a 5-day school week (8 periods/day)

## 🚀 Quick Start

### Prerequisites
- Node.js 16+ 
- npm or yarn

### Installation & Setup

```bash
# Clone and navigate to project
git clone <repository-url>
cd timetable-generator

# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

### 🎯 Usage Instructions

1. **Configure Parameters**: Adjust GA and SA settings using the control panel, or select from quick presets (Fast & Rough, Balanced, High Quality)

2. **Run Evolution**: Click "Start Evolution" to begin the optimization process. Monitor real-time progress and statistics.

3. **Explore Results**: Use the entity selector to view schedules for different student groups or teachers. Check the fitness display for constraint violations and quality metrics.

4. **Quick Demo**: Use the "Quick Demo" button for a fast sample timetable generation.

## 🏗️ Architecture

### Core Components

```
src/
├── algorithms/           # Optimization algorithms
│   ├── geneticAlgorithm.ts      # GA implementation
│   ├── simulatedAnnealing.ts    # SA implementation
│   ├── fitnessEvaluator.ts      # Constraint evaluation
│   └── evolutionController.ts   # Main optimization controller
├── components/          # React UI components
│   ├── TimetableGrid.tsx        # Interactive schedule grid
│   ├── ControlPanel.tsx         # Algorithm controls
│   ├── EntitySelector.tsx       # Group/teacher selection
│   └── FitnessDisplay.tsx       # Results visualization
├── data/               # Data structures and dataset
│   ├── interfaces.ts           # TypeScript interfaces
│   └── exampleDataset.ts       # Sample school data
└── utils/              # Helper functions
    └── random.ts              # Random utilities for algorithms
```

### Algorithm Flow

1. **Initialization**: Generate random population of candidate timetables
2. **Evolution Loop**: 
   - Apply genetic operations (selection, crossover, mutation)
   - Optimize elite individuals with simulated annealing
   - Evaluate fitness and track improvements
3. **Termination**: Stop when optimal solution found or max generations reached

## 🔧 Configuration Options

### Genetic Algorithm Parameters
- **Population Size**: Number of candidate solutions (10-200)
- **Mutation Rate**: Probability of random changes (0.01-0.5)
- **Crossover Rate**: Parent combination probability (0.1-1.0)
- **Elitism Rate**: Best solutions preserved (0.0-0.5)
- **Tournament Size**: Selection competition size (2-10)

### Simulated Annealing Parameters
- **Initial Temperature**: Starting acceptance threshold (100-5000)
- **Cooling Rate**: Temperature reduction factor (0.8-0.99)
- **Max Iterations**: SA steps per generation (50-500)

## 📋 Technical Requirements Met

✅ **Frontend-Only**: Runs entirely in browser, no backend required  
✅ **React + TypeScript**: Modern TSX components with type safety  
✅ **Teacher Availability**: Strict enforcement prevents invalid assignments  
✅ **Hybrid Optimization**: GA+SA combination for optimal results  
✅ **Real-time UI**: Live progress tracking and parameter adjustment  
✅ **Comprehensive Constraints**: Both hard and soft constraint handling  
✅ **Production Ready**: Optimized build, responsive design, error handling  

## 🌐 Deployment

### Vercel Deployment
The application is configured for seamless Vercel deployment:

```bash
# Deploy to Vercel
vercel --prod
```

### Manual Deployment
```bash
# Build production bundle
npm run build

# Deploy dist/ folder to any static hosting service
```

## 🎓 Educational Value

This project demonstrates:
- **Advanced Algorithm Design**: Hybrid metaheuristic optimization
- **React Architecture**: Modern component-based UI development
- **TypeScript Integration**: Type-safe development practices
- **Real-time Systems**: Live algorithm visualization and control
- **Constraint Programming**: Complex scheduling problem modeling

## 🔍 Algorithm Details

### Fitness Evaluation
The fitness function evaluates solutions based on:
- Hard constraint violations (heavy penalties)
- Soft constraint violations (lighter penalties)
- Overall solution feasibility

### Genetic Operations
- **Selection**: Tournament selection for parent choosing
- **Crossover**: Uniform crossover preserving subject groupings
- **Mutation**: Multiple mutation types (teacher, room, time, swap)

### Simulated Annealing
- **Temperature Schedule**: Exponential cooling
- **Neighborhood Generation**: Smart local modifications
- **Acceptance Criteria**: Metropolis criterion for worse solutions

## 🛠️ Development

### Code Quality
- ESLint configuration for code consistency
- TypeScript for type safety
- Modular component architecture
- Comprehensive error handling

### Performance Optimizations
- Efficient data structures for constraint checking
- Memoized computations for UI updates
- Worker-friendly algorithm design
- Responsive UI with smooth animations

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Implement changes with tests
4. Submit a pull request

## 📄 License

This project is open source and available under the MIT License.

---

Built with ❤️ using React, TypeScript, and advanced optimization algorithms.