import { 
  Timetable, 
  TimetableDataset, 
  GAParameters, 
  SAParameters, 
  EvolutionStats,
  ConstraintViolation
} from '../data/interfaces';
import { GeneticAlgorithm } from './geneticAlgorithm';
import { SimulatedAnnealing } from './simulatedAnnealing';
import { FitnessEvaluator } from './fitnessEvaluator';

export interface EvolutionCallbacks {
  onGenerationComplete: (stats: EvolutionStats) => void;
  onEvolutionComplete: (bestTimetable: Timetable, violations: ConstraintViolation[]) => void;
  onProgress: (progress: number) => void;
}

/**
 * Main controller for the hybrid GA+SA evolution algorithm
 * Orchestrates the optimization process and provides real-time feedback
 */
export class EvolutionController {
  private dataset: TimetableDataset;
  private ga: GeneticAlgorithm;
  private sa: SimulatedAnnealing;
  private fitnessEvaluator: FitnessEvaluator;
  private isRunning: boolean = false;
  private shouldStop: boolean = false;

  constructor(dataset: TimetableDataset) {
    this.dataset = dataset;
    this.ga = new GeneticAlgorithm(dataset);
    this.sa = new SimulatedAnnealing(dataset);
    this.fitnessEvaluator = new FitnessEvaluator(dataset);
  }

  /**
   * Start the evolution process with given parameters
   */
  async runEvolution(
    gaParams: GAParameters,
    saParams: SAParameters,
    callbacks: EvolutionCallbacks
  ): Promise<void> {
    if (this.isRunning) {
      throw new Error('Evolution is already running');
    }

    this.isRunning = true;
    this.shouldStop = false;

    try {
      console.log('🧬 Starting Hybrid GA+SA Evolution...');
      console.log('📊 Dataset Stats:', {
        teachers: this.dataset.teachers.length,
        groups: this.dataset.studentGroups.length,
        classrooms: this.dataset.classrooms.length,
        timeSlots: this.dataset.timeSlots.length
      });

      // Generate initial population
      console.log('🎲 Generating initial population...');
      let population = this.ga.generateInitialPopulation(gaParams.populationSize);
      
      let bestTimetable = this.getBestTimetable(population);
      let bestFitness = bestTimetable.fitness;
      let generationsWithoutImprovement = 0;
      const maxGenerationsWithoutImprovement = 20;

      // Evolution loop
      for (let generation = 0; generation < gaParams.maxGenerations; generation++) {
        if (this.shouldStop) {
          console.log('⏹️ Evolution stopped by user');
          break;
        }

        console.log(`🔄 Generation ${generation + 1}/${gaParams.maxGenerations}`);

        // Genetic Algorithm phase
        population = this.ga.evolveGeneration(population, gaParams);

        // Simulated Annealing phase - optimize best individuals
        const eliteCount = Math.max(1, Math.floor(population.length * gaParams.elitismRate));
        const sortedPopulation = [...population].sort((a, b) => a.fitness - b.fitness);
        
        for (let i = 0; i < eliteCount && i < 3; i++) { // Limit SA to top 3 for performance
          if (this.shouldStop) break;
          
          console.log(`🔥 Applying SA to elite individual ${i + 1}/${eliteCount}`);
          const optimized = this.sa.optimize(sortedPopulation[i], saParams);
          
          // Replace if improved
          if (optimized.fitness < sortedPopulation[i].fitness) {
            population[population.indexOf(sortedPopulation[i])] = optimized;
          }
        }

        // Update statistics
        const currentBest = this.getBestTimetable(population);
        const avgFitness = population.reduce((sum, t) => sum + t.fitness, 0) / population.length;
        
        const stats: EvolutionStats = {
          generation: generation + 1,
          bestFitness: currentBest.fitness,
          averageFitness: avgFitness,
          hardViolations: currentBest.hardConstraintViolations,
          softViolations: currentBest.softConstraintViolations
        };

        // Check for improvement
        if (currentBest.fitness < bestFitness) {
          bestFitness = currentBest.fitness;
          bestTimetable = currentBest;
          generationsWithoutImprovement = 0;
          console.log(`✨ New best fitness: ${bestFitness.toFixed(2)}`);
        } else {
          generationsWithoutImprovement++;
        }

        // Progress callback
        const progress = ((generation + 1) / gaParams.maxGenerations) * 100;
        callbacks.onProgress(progress);
        callbacks.onGenerationComplete(stats);

        // Early termination if no improvement
        if (generationsWithoutImprovement >= maxGenerationsWithoutImprovement) {
          console.log('🏁 Early termination - no improvement for', maxGenerationsWithoutImprovement, 'generations');
          break;
        }

        // Perfect solution found (no hard violations)
        if (currentBest.hardConstraintViolations === 0 && currentBest.softConstraintViolations < 5) {
          console.log('🎯 Near-perfect solution found!');
          break;
        }

        // Yield control to prevent UI blocking
        await this.sleep(10);
      }

      // Final evaluation with detailed violations
      const finalEvaluation = this.fitnessEvaluator.evaluateTimetable(bestTimetable);
      bestTimetable.fitness = finalEvaluation.fitness;
      bestTimetable.hardConstraintViolations = finalEvaluation.hardViolations;
      bestTimetable.softConstraintViolations = finalEvaluation.softViolations;

      console.log('🏆 Evolution completed!');
      console.log('📈 Final Results:', {
        fitness: bestTimetable.fitness.toFixed(2),
        hardViolations: bestTimetable.hardConstraintViolations,
        softViolations: bestTimetable.softConstraintViolations,
        feasible: bestTimetable.hardConstraintViolations === 0
      });

      callbacks.onEvolutionComplete(bestTimetable, finalEvaluation.violations);

    } catch (error) {
      console.error('❌ Evolution error:', error);
      throw error;
    } finally {
      this.isRunning = false;
      this.shouldStop = false;
    }
  }

  /**
   * Stop the evolution process
   */
  stopEvolution(): void {
    if (this.isRunning) {
      console.log('🛑 Stopping evolution...');
      this.shouldStop = true;
    }
  }

  /**
   * Check if evolution is currently running
   */
  isEvolutionRunning(): boolean {
    return this.isRunning;
  }

  /**
   * Get the best timetable from a population
   */
  private getBestTimetable(population: Timetable[]): Timetable {
    return population.reduce((best, current) => 
      current.fitness < best.fitness ? current : best
    );
  }

  /**
   * Sleep function for yielding control
   */
  private sleep(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  /**
   * Generate a quick timetable for testing (simplified version)
   */
  async generateQuickTimetable(): Promise<Timetable> {
    const quickParams: GAParameters = {
      populationSize: 20,
      mutationRate: 0.2,
      crossoverRate: 0.7,
      elitismRate: 0.1,
      maxGenerations: 20,
      tournamentSize: 3
    };

    const population = this.ga.generateInitialPopulation(quickParams.populationSize);
    
    for (let i = 0; i < 5; i++) { // Just 5 quick generations
      const evolved = this.ga.evolveGeneration(population, quickParams);
      population.splice(0, population.length, ...evolved);
    }

    return this.getBestTimetable(population);
  }

  /**
   * Evaluate a timetable and return detailed results
   */
  evaluateTimetable(timetable: Timetable): {
    fitness: number;
    hardViolations: number;
    softViolations: number;
    violations: ConstraintViolation[];
  } {
    return this.fitnessEvaluator.evaluateTimetable(timetable);
  }
}