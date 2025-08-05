/**
 * Random utility functions for genetic algorithm operations
 */

/**
 * Generate random integer between min and max (inclusive)
 */
export function randomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

/**
 * Select random element from array
 */
export function randomChoice<T>(array: T[]): T {
  return array[randomInt(0, array.length - 1)];
}

/**
 * Select multiple random elements from array without replacement
 */
export function randomSample<T>(array: T[], count: number): T[] {
  const shuffled = [...array].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, Math.min(count, array.length));
}

/**
 * Shuffle array in place using Fisher-Yates algorithm
 */
export function shuffle<T>(array: T[]): T[] {
  const result = [...array];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

/**
 * Tournament selection for genetic algorithm
 */
export function tournamentSelection<T>(
  population: T[], 
  fitnessScores: number[], 
  tournamentSize: number
): T {
  const tournament = randomSample(
    population.map((individual, index) => ({ individual, fitness: fitnessScores[index] })),
    tournamentSize
  );
  
  // Select best individual (lowest fitness score)
  tournament.sort((a, b) => a.fitness - b.fitness);
  return tournament[0].individual;
}

/**
 * Roulette wheel selection (fitness proportionate)
 */
export function rouletteWheelSelection<T>(
  population: T[],
  fitnessScores: number[]
): T {
  // Convert fitness to selection probabilities (lower fitness = higher probability)
  const maxFitness = Math.max(...fitnessScores);
  const weights = fitnessScores.map(fitness => maxFitness - fitness + 1);
  const totalWeight = weights.reduce((sum, weight) => sum + weight, 0);
  
  let random = Math.random() * totalWeight;
  
  for (let i = 0; i < population.length; i++) {
    random -= weights[i];
    if (random <= 0) {
      return population[i];
    }
  }
  
  return population[population.length - 1];
}

/**
 * Generate random UUID for timetable IDs
 */
export function generateId(): string {
  return Math.random().toString(36).substr(2, 9);
}