import { 
  Timetable, 
  ClassAssignment, 
  TimetableDataset, 
  SAParameters
} from '../data/interfaces';
import { FitnessEvaluator } from './fitnessEvaluator';
import { randomChoice, randomInt, generateId } from '../utils/random';

/**
 * Simulated Annealing implementation for local optimization
 * Applied after genetic algorithm to fine-tune solutions
 */
export class SimulatedAnnealing {
  private dataset: TimetableDataset;
  private fitnessEvaluator: FitnessEvaluator;

  constructor(dataset: TimetableDataset) {
    this.dataset = dataset;
    this.fitnessEvaluator = new FitnessEvaluator(dataset);
  }

  /**
   * Apply simulated annealing to optimize a timetable
   * Returns improved timetable with better fitness score
   */
  optimize(
    initialTimetable: Timetable, 
    parameters: SAParameters
  ): Timetable {
    let currentSolution = this.copyTimetable(initialTimetable);
    let bestSolution = this.copyTimetable(currentSolution);
    
    let temperature = parameters.initialTemperature;
    const coolingRate = parameters.coolingRate;

    for (let iteration = 0; iteration < parameters.maxIterations; iteration++) {
      // Generate neighbor solution
      const neighbor = this.generateNeighbor(currentSolution);
      
      // Evaluate neighbor
      const evaluation = this.fitnessEvaluator.evaluateTimetable(neighbor);
      neighbor.fitness = evaluation.fitness;
      neighbor.hardConstraintViolations = evaluation.hardViolations;
      neighbor.softConstraintViolations = evaluation.softViolations;

      // Calculate fitness difference
      const deltaFitness = neighbor.fitness - currentSolution.fitness;

      // Accept or reject neighbor
      if (deltaFitness < 0 || this.acceptanceProbability(deltaFitness, temperature) > Math.random()) {
        currentSolution = neighbor;

        // Update best solution if current is better
        if (currentSolution.fitness < bestSolution.fitness) {
          bestSolution = this.copyTimetable(currentSolution);
        }
      }

      // Cool down temperature
      temperature *= coolingRate;
      
      // Early termination if temperature is too low
      if (temperature < parameters.finalTemperature) {
        break;
      }
    }

    return bestSolution;
  }

  /**
   * Generate a neighbor solution by making small modifications
   * Focuses on improving soft constraints while maintaining hard constraints
   */
  private generateNeighbor(timetable: Timetable): Timetable {
    const neighbor = this.copyTimetable(timetable);
    
    // Choose modification type
    const modificationType = randomInt(1, 5);
    
    switch (modificationType) {
      case 1:
        this.swapTimeSlots(neighbor);
        break;
      case 2:
        this.moveToPreferredTime(neighbor);
        break;
      case 3:
        this.redistributeClasses(neighbor);
        break;
      case 4:
        this.optimizeTeacherSchedule(neighbor);
        break;
      case 5:
        this.consolidateSubjects(neighbor);
        break;
    }

    return neighbor;
  }

  /**
   * Neighbor generation: Swap time slots between compatible assignments
   */
  private swapTimeSlots(timetable: Timetable): void {
    if (timetable.assignments.length < 2) return;

    const assignments = [...timetable.assignments];
    const assignment1 = randomChoice(assignments);
    const assignment2 = randomChoice(assignments.filter(a => a !== assignment1));

    // Check if swap is valid (teachers available at swapped times)
    const teacher1 = this.dataset.teachers.find(t => t.id === assignment1.teacherId);
    const teacher2 = this.dataset.teachers.find(t => t.id === assignment2.teacherId);

    if (teacher1?.availability.includes(assignment2.timeSlotId) &&
        teacher2?.availability.includes(assignment1.timeSlotId)) {
      // Swap time slots
      const temp = assignment1.timeSlotId;
      assignment1.timeSlotId = assignment2.timeSlotId;
      assignment2.timeSlotId = temp;
    }
  }

  /**
   * Neighbor generation: Move assignment to teacher's preferred time
   */
  private moveToPreferredTime(timetable: Timetable): void {
    // Find assignments where teacher has preferences
    const candidateAssignments = timetable.assignments.filter(assignment => {
      const teacher = this.dataset.teachers.find(t => t.id === assignment.teacherId);
      return teacher && teacher.preferences.length > 0 && 
             !teacher.preferences.includes(assignment.timeSlotId);
    });

    if (candidateAssignments.length === 0) return;

    const assignment = randomChoice(candidateAssignments);
    const teacher = this.dataset.teachers.find(t => t.id === assignment.teacherId);
    
    if (!teacher) return;

    // Find a preferred time slot that's available
    const availablePreferences = teacher.preferences.filter(prefSlot => {
      // Check if slot is conflict-free
      return !timetable.assignments.some(other => 
        other !== assignment && 
        (other.timeSlotId === prefSlot && 
         (other.teacherId === assignment.teacherId || 
          other.classroomId === assignment.classroomId))
      );
    });

    if (availablePreferences.length > 0) {
      assignment.timeSlotId = randomChoice(availablePreferences);
    }
  }

  /**
   * Neighbor generation: Redistribute classes to balance daily load
   */
  private redistributeClasses(timetable: Timetable): void {
    // Find student groups with uneven daily distribution
    const groupSchedules = new Map<string, Map<string, ClassAssignment[]>>();
    
    for (const assignment of timetable.assignments) {
      const timeSlot = this.dataset.timeSlots.find(ts => ts.id === assignment.timeSlotId);
      if (!timeSlot) continue;

      if (!groupSchedules.has(assignment.studentGroupId)) {
        groupSchedules.set(assignment.studentGroupId, new Map());
      }
      
      const dailySchedule = groupSchedules.get(assignment.studentGroupId)!;
      if (!dailySchedule.has(timeSlot.day)) {
        dailySchedule.set(timeSlot.day, []);
      }
      
      dailySchedule.get(timeSlot.day)!.push(assignment);
    }

    // Find groups with uneven distribution
    for (const [, dailySchedule] of groupSchedules) {
      const dailyCounts = Array.from(dailySchedule.values()).map(assignments => assignments.length);
      const maxDaily = Math.max(...dailyCounts);
      const minDaily = Math.min(...dailyCounts);

      if (maxDaily - minDaily > 1) {
        // Try to move a class from heavy day to light day
        const heavyDays = Array.from(dailySchedule.entries())
          .filter(([, assignments]) => assignments.length === maxDaily);
        const lightDays = Array.from(dailySchedule.entries())
          .filter(([, assignments]) => assignments.length === minDaily);

        if (heavyDays.length > 0 && lightDays.length > 0) {
          const [, heavyAssignments] = randomChoice(heavyDays);
          const [lightDay] = randomChoice(lightDays);
          
          const assignmentToMove = randomChoice(heavyAssignments);
          const teacher = this.dataset.teachers.find(t => t.id === assignmentToMove.teacherId);
          
          if (teacher) {
            // Find available slot on light day
            const lightDaySlots = this.dataset.timeSlots
              .filter(slot => slot.day === lightDay && teacher.availability.includes(slot.id))
              .filter(slot => !timetable.assignments.some(other => 
                other !== assignmentToMove && 
                other.timeSlotId === slot.id && 
                (other.teacherId === assignmentToMove.teacherId || 
                 other.classroomId === assignmentToMove.classroomId)
              ));

            if (lightDaySlots.length > 0) {
              assignmentToMove.timeSlotId = randomChoice(lightDaySlots).id;
            }
          }
        }
      }
    }
  }

  /**
   * Neighbor generation: Optimize teacher schedule to reduce gaps
   */
  private optimizeTeacherSchedule(timetable: Timetable): void {
    // Find teachers with gaps in their schedule
    const teacherSchedules = new Map<string, Map<string, number[]>>();
    
    for (const assignment of timetable.assignments) {
      const timeSlot = this.dataset.timeSlots.find(ts => ts.id === assignment.timeSlotId);
      if (!timeSlot) continue;

      if (!teacherSchedules.has(assignment.teacherId)) {
        teacherSchedules.set(assignment.teacherId, new Map());
      }
      
      const dailySchedule = teacherSchedules.get(assignment.teacherId)!;
      if (!dailySchedule.has(timeSlot.day)) {
        dailySchedule.set(timeSlot.day, []);
      }
      
      dailySchedule.get(timeSlot.day)!.push(timeSlot.period);
    }

    // Find teacher with gaps and try to consolidate
    for (const [teacherId, dailySchedule] of teacherSchedules) {
      for (const [day, periods] of dailySchedule) {
        const sortedPeriods = periods.sort((a, b) => a - b);
        
        // Find gaps
        for (let i = 1; i < sortedPeriods.length; i++) {
          const gap = sortedPeriods[i] - sortedPeriods[i-1] - 1;
          
          if (gap > 0) {
            // Try to move a class to fill the gap
            const gapPeriod = sortedPeriods[i-1] + 1;
            const gapSlot = this.dataset.timeSlots.find(slot => 
              slot.day === day && slot.period === gapPeriod
            );
            
            if (gapSlot) {
              // Find assignment that could be moved to fill gap
              const movableAssignment = timetable.assignments.find(assignment => {
                const timeSlot = this.dataset.timeSlots.find(ts => ts.id === assignment.timeSlotId);
                return assignment.teacherId === teacherId && 
                       timeSlot && timeSlot.day === day &&
                       timeSlot.period > sortedPeriods[i];
              });

              if (movableAssignment) {
                // Check if gap slot is available
                const isAvailable = !timetable.assignments.some(other => 
                  other !== movableAssignment && 
                  other.timeSlotId === gapSlot.id
                );

                if (isAvailable) {
                  movableAssignment.timeSlotId = gapSlot.id;
                  break;
                }
              }
            }
          }
        }
      }
    }
  }

  /**
   * Neighbor generation: Consolidate subject classes for better flow
   */
  private consolidateSubjects(timetable: Timetable): void {
    // Group assignments by student group and subject
    const subjectGroups = new Map<string, ClassAssignment[]>();
    
    for (const assignment of timetable.assignments) {
      const key = `${assignment.studentGroupId}-${assignment.subject}`;
      if (!subjectGroups.has(key)) {
        subjectGroups.set(key, []);
      }
      subjectGroups.get(key)!.push(assignment);
    }

    // For groups with multiple classes of same subject, try to schedule them close together
    for (const [, assignments] of subjectGroups) {
      if (assignments.length > 1) {
        // Sort by current time slot
        const sortedAssignments = assignments
          .map(assignment => ({
            assignment,
            timeSlot: this.dataset.timeSlots.find(ts => ts.id === assignment.timeSlotId)
          }))
          .filter(item => item.timeSlot)
          .sort((a, b) => {
            if (a.timeSlot!.day !== b.timeSlot!.day) {
              return a.timeSlot!.day.localeCompare(b.timeSlot!.day);
            }
            return a.timeSlot!.period - b.timeSlot!.period;
          });

        // Try to move scattered classes closer together
        if (sortedAssignments.length >= 2) {
          const firstAssignment = sortedAssignments[0].assignment;
          const teacher = this.dataset.teachers.find(t => t.id === firstAssignment.teacherId);
          
          if (teacher) {
            // Find next available slot after first assignment
            const firstTimeSlot = sortedAssignments[0].timeSlot!;
            const nextSlots = this.dataset.timeSlots
              .filter(slot => 
                slot.day === firstTimeSlot.day && 
                slot.period === firstTimeSlot.period + 1 &&
                teacher.availability.includes(slot.id)
              )
              .filter(slot => !timetable.assignments.some(other => 
                other.timeSlotId === slot.id && 
                (other.teacherId === firstAssignment.teacherId || 
                 other.classroomId === firstAssignment.classroomId)
              ));

            if (nextSlots.length > 0 && sortedAssignments.length > 1) {
              const secondAssignment = sortedAssignments[1].assignment;
              secondAssignment.timeSlotId = nextSlots[0].id;
            }
          }
        }
      }
    }
  }

  /**
   * Calculate acceptance probability for worse solutions (Metropolis criterion)
   */
  private acceptanceProbability(deltaFitness: number, temperature: number): number {
    if (deltaFitness < 0) return 1.0; // Always accept better solutions
    return Math.exp(-deltaFitness / temperature);
  }

  /**
   * Create a deep copy of a timetable
   */
  private copyTimetable(timetable: Timetable): Timetable {
    return {
      id: generateId(),
      assignments: timetable.assignments.map(assignment => ({ ...assignment })),
      fitness: timetable.fitness,
      hardConstraintViolations: timetable.hardConstraintViolations,
      softConstraintViolations: timetable.softConstraintViolations
    };
  }
}