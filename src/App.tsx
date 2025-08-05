import React, { useState, useCallback, useRef, useEffect } from 'react';
import { 
  Timetable, 
  TimetableDataset, 
  GAParameters, 
  SAParameters, 
  EvolutionStats,
  ConstraintViolation
} from './data/interfaces';
import { exampleDataset } from './data/exampleDataset';
import { EvolutionController } from './algorithms/evolutionController';
import { TimetableGrid } from './components/TimetableGrid';
import { ControlPanel } from './components/ControlPanel';
import { EntitySelector } from './components/EntitySelector';
import { FitnessDisplay } from './components/FitnessDisplay';

/**
 * Main Application Component
 * Intelligent Timetable Generator using Hybrid GA+SA Optimization
 */
function App() {
  // Core state
  const [dataset] = useState<TimetableDataset>(exampleDataset);
  const [currentTimetable, setCurrentTimetable] = useState<Timetable | null>(null);
  const [violations, setViolations] = useState<ConstraintViolation[]>([]);
  
  // Evolution state
  const [isRunning, setIsRunning] = useState(false);
  const [evolutionStats, setEvolutionStats] = useState<EvolutionStats>();
  const [progress, setProgress] = useState(0);
  
  // UI state
  const [viewMode, setViewMode] = useState<'student' | 'teacher'>('student');
  const [selectedEntity, setSelectedEntity] = useState<string>('');
  
  // Algorithm controller
  const evolutionController = useRef<EvolutionController | null>(null);

  // Initialize evolution controller
  useEffect(() => {
    evolutionController.current = new EvolutionController(dataset);
    
    // Select first entity by default
    if (dataset.studentGroups.length > 0) {
      setSelectedEntity(dataset.studentGroups[0].id);
    }

    return () => {
      if (evolutionController.current?.isEvolutionRunning()) {
        evolutionController.current.stopEvolution();
      }
    };
  }, [dataset]);

  // Evolution callbacks
  const handleGenerationComplete = useCallback((stats: EvolutionStats) => {
    setEvolutionStats(stats);
  }, []);

  const handleEvolutionComplete = useCallback((timetable: Timetable, violationList: ConstraintViolation[]) => {
    setCurrentTimetable(timetable);
    setViolations(violationList);
    setIsRunning(false);
    setProgress(100);
    
    console.log('🎉 Evolution completed successfully!');
    console.log('Best timetable:', timetable);
  }, []);

  const handleProgress = useCallback((progressValue: number) => {
    setProgress(progressValue);
  }, []);

  // Start evolution
  const handleStartEvolution = useCallback(async (gaParams: GAParameters, saParams: SAParameters) => {
    if (!evolutionController.current || isRunning) return;

    try {
      setIsRunning(true);
      setProgress(0);
      setEvolutionStats(undefined);
      
      await evolutionController.current.runEvolution(gaParams, saParams, {
        onGenerationComplete: handleGenerationComplete,
        onEvolutionComplete: handleEvolutionComplete,
        onProgress: handleProgress
      });
    } catch (error) {
      console.error('Evolution failed:', error);
      setIsRunning(false);
      alert('Evolution failed: ' + (error as Error).message);
    }
  }, [isRunning, handleGenerationComplete, handleEvolutionComplete, handleProgress]);

  // Stop evolution
  const handleStopEvolution = useCallback(() => {
    if (evolutionController.current?.isEvolutionRunning()) {
      evolutionController.current.stopEvolution();
      setIsRunning(false);
    }
  }, []);

  // Generate quick demo timetable
  const handleGenerateDemo = useCallback(async () => {
    if (!evolutionController.current || isRunning) return;

    try {
      console.log('🚀 Generating demo timetable...');
      const demoTimetable = await evolutionController.current.generateQuickTimetable();
      const evaluation = evolutionController.current.evaluateTimetable(demoTimetable);
      
      demoTimetable.fitness = evaluation.fitness;
      demoTimetable.hardConstraintViolations = evaluation.hardViolations;
      demoTimetable.softConstraintViolations = evaluation.softViolations;
      
      setCurrentTimetable(demoTimetable);
      setViolations(evaluation.violations);
      
      console.log('✅ Demo timetable generated');
    } catch (error) {
      console.error('Demo generation failed:', error);
      alert('Demo generation failed: ' + (error as Error).message);
    }
  }, [isRunning]);

  // Handle view mode changes
  const handleViewModeChange = useCallback((mode: 'student' | 'teacher') => {
    setViewMode(mode);
    // Reset selection when switching modes
    const entities = mode === 'student' ? dataset.studentGroups : dataset.teachers;
    if (entities.length > 0) {
      setSelectedEntity(entities[0].id);
    }
  }, [dataset]);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-3">
              <div className="text-2xl">🗓️</div>
              <div>
                <h1 className="text-xl font-bold text-gray-900">
                  Intelligent Timetable Generator
                </h1>
                <p className="text-sm text-gray-500">
                  Hybrid Genetic Algorithm + Simulated Annealing Optimization
                </p>
              </div>
            </div>
            
            <div className="flex items-center space-x-4">
              <button
                onClick={handleGenerateDemo}
                disabled={isRunning}
                className="btn-secondary text-sm disabled:opacity-50"
              >
                🚀 Quick Demo
              </button>
              
              <div className="text-sm text-gray-600">
                {dataset.teachers.length} Teachers • {dataset.studentGroups.length} Groups • {dataset.classrooms.length} Rooms
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="space-y-8">
          
          {/* Control Panel */}
          <ControlPanel
            isRunning={isRunning}
            onStartEvolution={handleStartEvolution}
            onStopEvolution={handleStopEvolution}
            stats={evolutionStats}
            progress={progress}
          />

          {/* Main Grid - Timetable and Controls */}
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
            
            {/* Left Sidebar - Entity Selection and Fitness */}
            <div className="lg:col-span-1 space-y-6">
              <EntitySelector
                dataset={dataset}
                viewMode={viewMode}
                selectedEntity={selectedEntity}
                onEntityChange={setSelectedEntity}
                onViewModeChange={handleViewModeChange}
              />
              
              <FitnessDisplay
                timetable={currentTimetable}
                violations={violations}
              />
            </div>

            {/* Main Content - Timetable Grid */}
            <div className="lg:col-span-3">
              <TimetableGrid
                timetable={currentTimetable}
                dataset={dataset}
                viewMode={viewMode}
                selectedEntity={selectedEntity}
              />
            </div>
          </div>

          {/* Dataset Information */}
          <div className="card p-6">
            <h2 className="text-xl font-bold text-gray-800 mb-4">Dataset Information</h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <DatasetSummary
                title="Teachers"
                count={dataset.teachers.length}
                icon="👨‍🏫"
                details={[
                  `${dataset.subjects.length} subjects taught`,
                  `Average ${calculateAverage(dataset.teachers.map(t => t.availability.length))} available slots`,
                  `${dataset.teachers.filter(t => t.preferences.length > 0).length} have preferences`
                ]}
              />
              
              <DatasetSummary
                title="Student Groups"
                count={dataset.studentGroups.length}
                icon="👥"
                details={[
                  `${calculateSum(dataset.studentGroups.map(g => g.size))} total students`,
                  `Average ${calculateAverage(dataset.studentGroups.map(g => g.size))} students/group`,
                  `${calculateSum(dataset.studentGroups.map(g => g.subjectRequirements.length))} total subject requirements`
                ]}
              />
              
              <DatasetSummary
                title="Classrooms"
                count={dataset.classrooms.length}
                icon="🏫"
                details={[
                  `${new Set(dataset.classrooms.map(c => c.type)).size} different types`,
                  `Average ${calculateAverage(dataset.classrooms.map(c => c.capacity))} capacity`,
                  `${dataset.classrooms.reduce((sum, c) => sum + c.capacity, 0)} total capacity`
                ]}
              />
              
              <DatasetSummary
                title="Time Slots"
                count={dataset.timeSlots.length}
                icon="⏰"
                details={[
                  `${new Set(dataset.timeSlots.map(t => t.day)).size} days per week`,
                  `${Math.max(...dataset.timeSlots.map(t => t.period))} periods per day`,
                  `${dataset.timeSlots.length} total scheduling slots`
                ]}
              />
            </div>
          </div>

          {/* Instructions */}
          <div className="card p-6">
            <h2 className="text-xl font-bold text-gray-800 mb-4">How to Use</h2>
            
            <div className="grid md:grid-cols-3 gap-6">
              <div className="space-y-2">
                <div className="flex items-center space-x-2">
                  <span className="text-2xl">⚙️</span>
                  <h3 className="font-semibold">1. Configure Parameters</h3>
                </div>
                <p className="text-sm text-gray-600">
                  Adjust genetic algorithm and simulated annealing parameters, or use quick presets for different optimization goals.
                </p>
              </div>
              
              <div className="space-y-2">
                <div className="flex items-center space-x-2">
                  <span className="text-2xl">🚀</span>
                  <h3 className="font-semibold">2. Run Evolution</h3>
                </div>
                <p className="text-sm text-gray-600">
                  Start the optimization process. Watch real-time progress and fitness improvements across generations.
                </p>
              </div>
              
              <div className="space-y-2">
                <div className="flex items-center space-x-2">
                  <span className="text-2xl">📅</span>
                  <h3 className="font-semibold">3. View Results</h3>
                </div>
                <p className="text-sm text-gray-600">
                  Explore the generated timetable by selecting different student groups or teachers. Review constraint violations and fitness scores.
                </p>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-white border-t mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center text-gray-500">
            <p className="text-sm">
              Built with React + TypeScript • Hybrid GA+SA Optimization • 
              Teacher Availability Enforced • Real-time Constraint Validation
            </p>
            <p className="text-xs mt-2">
              This application demonstrates advanced scheduling optimization techniques 
              for educational timetabling problems.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}

/**
 * Dataset summary component
 */
const DatasetSummary: React.FC<{
  title: string;
  count: number;
  icon: string;
  details: string[];
}> = ({ title, count, icon, details }) => {
  return (
    <div className="text-center space-y-2">
      <div className="text-3xl">{icon}</div>
      <div className="text-2xl font-bold text-blue-600">{count}</div>
      <div className="font-medium text-gray-800">{title}</div>
      <div className="space-y-1">
        {details.map((detail, index) => (
          <div key={index} className="text-xs text-gray-600">{detail}</div>
        ))}
      </div>
    </div>
  );
};

// Utility functions
function calculateAverage(numbers: number[]): number {
  return Math.round(numbers.reduce((sum, n) => sum + n, 0) / numbers.length);
}

function calculateSum(numbers: number[]): number {
  return numbers.reduce((sum, n) => sum + n, 0);
}

export default App;