import React, { useState, useCallback } from 'react';
import { GAParameters, SAParameters, EvolutionStats } from '../data/interfaces';

interface ControlPanelProps {
  isRunning: boolean;
  onStartEvolution: (gaParams: GAParameters, saParams: SAParameters) => void;
  onStopEvolution: () => void;
  stats?: EvolutionStats;
  progress?: number;
}

/**
 * Control panel for configuring and running the timetable optimization
 * Includes parameter inputs for both GA and SA algorithms
 */
export const ControlPanel: React.FC<ControlPanelProps> = ({
  isRunning,
  onStartEvolution,
  onStopEvolution,
  stats,
  progress = 0
}) => {
  // Default algorithm parameters
  const [gaParams, setGAParams] = useState<GAParameters>({
    populationSize: 50,
    mutationRate: 0.15,
    crossoverRate: 0.8,
    elitismRate: 0.1,
    maxGenerations: 100,
    tournamentSize: 5
  });

  const [saParams, setSAParams] = useState<SAParameters>({
    initialTemperature: 1000,
    finalTemperature: 0.1,
    coolingRate: 0.95,
    maxIterations: 100
  });

  const handleStartEvolution = useCallback(() => {
    onStartEvolution(gaParams, saParams);
  }, [gaParams, saParams, onStartEvolution]);

  const updateGAParam = useCallback((key: keyof GAParameters, value: number) => {
    setGAParams(prev => ({ ...prev, [key]: value }));
  }, []);

  const updateSAParam = useCallback((key: keyof SAParameters, value: number) => {
    setSAParams(prev => ({ ...prev, [key]: value }));
  }, []);

  return (
    <div className="card p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-gray-800">Algorithm Control</h2>
        <div className="flex space-x-2">
          {!isRunning ? (
            <button
              onClick={handleStartEvolution}
              className="btn-primary flex items-center space-x-2"
            >
              <span>▶️</span>
              <span>Start Evolution</span>
            </button>
          ) : (
            <button
              onClick={onStopEvolution}
              className="btn-danger flex items-center space-x-2"
            >
              <span>⏹️</span>
              <span>Stop Evolution</span>
            </button>
          )}
        </div>
      </div>

      {/* Progress Display */}
      {isRunning && (
        <div className="space-y-2">
          <div className="flex justify-between items-center">
            <span className="text-sm font-medium text-gray-700">Progress</span>
            <span className="text-sm text-gray-500">
              {stats ? `Generation ${stats.generation}/${gaParams.maxGenerations}` : 'Starting...'}
            </span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-3">
            <div 
              className="evolution-progress h-3 rounded-full transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>
          {stats && (
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <span className="text-gray-600">Best Fitness: </span>
                <span className="font-medium">{stats.bestFitness.toFixed(2)}</span>
              </div>
              <div>
                <span className="text-gray-600">Avg Fitness: </span>
                <span className="font-medium">{stats.averageFitness.toFixed(2)}</span>
              </div>
              <div>
                <span className="text-gray-600">Hard Violations: </span>
                <span className="font-medium text-red-600">{stats.hardViolations}</span>
              </div>
              <div>
                <span className="text-gray-600">Soft Violations: </span>
                <span className="font-medium text-yellow-600">{stats.softViolations}</span>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Algorithm Parameters */}
      <div className="grid md:grid-cols-2 gap-6">
        {/* Genetic Algorithm Parameters */}
        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-gray-800 border-b pb-2">
            Genetic Algorithm Parameters
          </h3>
          
          <ParameterInput
            label="Population Size"
            value={gaParams.populationSize}
            onChange={(value) => updateGAParam('populationSize', value)}
            min={10}
            max={200}
            step={10}
            disabled={isRunning}
            description="Number of candidate timetables in each generation"
          />

          <ParameterInput
            label="Mutation Rate"
            value={gaParams.mutationRate}
            onChange={(value) => updateGAParam('mutationRate', value)}
            min={0.01}
            max={0.5}
            step={0.01}
            disabled={isRunning}
            description="Probability of random changes in offspring"
          />

          <ParameterInput
            label="Crossover Rate"
            value={gaParams.crossoverRate}
            onChange={(value) => updateGAParam('crossoverRate', value)}
            min={0.1}
            max={1.0}
            step={0.1}
            disabled={isRunning}
            description="Probability of combining parent timetables"
          />

          <ParameterInput
            label="Elitism Rate"
            value={gaParams.elitismRate}
            onChange={(value) => updateGAParam('elitismRate', value)}
            min={0.0}
            max={0.5}
            step={0.05}
            disabled={isRunning}
            description="Fraction of best solutions preserved each generation"
          />

          <ParameterInput
            label="Max Generations"
            value={gaParams.maxGenerations}
            onChange={(value) => updateGAParam('maxGenerations', value)}
            min={10}
            max={500}
            step={10}
            disabled={isRunning}
            description="Maximum number of evolution cycles"
          />

          <ParameterInput
            label="Tournament Size"
            value={gaParams.tournamentSize}
            onChange={(value) => updateGAParam('tournamentSize', value)}
            min={2}
            max={10}
            step={1}
            disabled={isRunning}
            description="Number of candidates in selection tournaments"
          />
        </div>

        {/* Simulated Annealing Parameters */}
        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-gray-800 border-b pb-2">
            Simulated Annealing Parameters
          </h3>
          
          <ParameterInput
            label="Initial Temperature"
            value={saParams.initialTemperature}
            onChange={(value) => updateSAParam('initialTemperature', value)}
            min={100}
            max={5000}
            step={100}
            disabled={isRunning}
            description="Starting temperature for SA acceptance probability"
          />

          <ParameterInput
            label="Final Temperature"
            value={saParams.finalTemperature}
            onChange={(value) => updateSAParam('finalTemperature', value)}
            min={0.01}
            max={10}
            step={0.1}
            disabled={isRunning}
            description="Ending temperature (algorithm stops here)"
          />

          <ParameterInput
            label="Cooling Rate"
            value={saParams.coolingRate}
            onChange={(value) => updateSAParam('coolingRate', value)}
            min={0.8}
            max={0.99}
            step={0.01}
            disabled={isRunning}
            description="Temperature reduction factor each iteration"
          />

          <ParameterInput
            label="Max Iterations"
            value={saParams.maxIterations}
            onChange={(value) => updateSAParam('maxIterations', value)}
            min={50}
            max={500}
            step={25}
            disabled={isRunning}
            description="Maximum SA iterations per GA generation"
          />
        </div>
      </div>

      {/* Quick Presets */}
      <div className="border-t pt-4">
        <h3 className="text-lg font-semibold text-gray-800 mb-3">Quick Presets</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <PresetButton
            name="Fast & Rough"
            description="Quick optimization with basic results"
            disabled={isRunning}
            onClick={() => {
              setGAParams({
                populationSize: 30,
                mutationRate: 0.2,
                crossoverRate: 0.7,
                elitismRate: 0.1,
                maxGenerations: 50,
                tournamentSize: 3
              });
              setSAParams({
                initialTemperature: 500,
                finalTemperature: 1,
                coolingRate: 0.9,
                maxIterations: 50
              });
            }}
          />
          
          <PresetButton
            name="Balanced"
            description="Good quality with reasonable time"
            disabled={isRunning}
            onClick={() => {
              setGAParams({
                populationSize: 50,
                mutationRate: 0.15,
                crossoverRate: 0.8,
                elitismRate: 0.1,
                maxGenerations: 100,
                tournamentSize: 5
              });
              setSAParams({
                initialTemperature: 1000,
                finalTemperature: 0.1,
                coolingRate: 0.95,
                maxIterations: 100
              });
            }}
          />
          
          <PresetButton
            name="High Quality"
            description="Best results, longer computation time"
            disabled={isRunning}
            onClick={() => {
              setGAParams({
                populationSize: 100,
                mutationRate: 0.1,
                crossoverRate: 0.85,
                elitismRate: 0.15,
                maxGenerations: 200,
                tournamentSize: 7
              });
              setSAParams({
                initialTemperature: 2000,
                finalTemperature: 0.01,
                coolingRate: 0.98,
                maxIterations: 200
              });
            }}
          />
        </div>
      </div>
    </div>
  );
};

/**
 * Individual parameter input component
 */
const ParameterInput: React.FC<{
  label: string;
  value: number;
  onChange: (value: number) => void;
  min: number;
  max: number;
  step: number;
  disabled: boolean;
  description: string;
}> = ({ label, value, onChange, min, max, step, disabled, description }) => {
  return (
    <div className="space-y-1">
      <div className="flex justify-between items-center">
        <label className="label">{label}</label>
        <span className="text-sm font-medium text-blue-600">{value}</span>
      </div>
      
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(parseFloat(e.target.value))}
        disabled={disabled}
        className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer disabled:cursor-not-allowed disabled:opacity-50"
      />
      
      <div className="flex justify-between text-xs text-gray-500">
        <span>{min}</span>
        <span>{max}</span>
      </div>
      
      <p className="text-xs text-gray-600">{description}</p>
    </div>
  );
};

/**
 * Preset configuration button
 */
const PresetButton: React.FC<{
  name: string;
  description: string;
  disabled: boolean;
  onClick: () => void;
}> = ({ name, description, disabled, onClick }) => {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className="btn-secondary text-left p-3 h-auto disabled:opacity-50 disabled:cursor-not-allowed"
    >
      <div className="font-medium text-sm">{name}</div>
      <div className="text-xs text-gray-600 mt-1">{description}</div>
    </button>
  );
};