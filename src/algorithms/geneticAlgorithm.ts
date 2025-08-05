import { 
  Timetable, 
  ClassAssignment, 
  TimetableDataset, 
  GAParameters,
  StudentGroup
} from '../data/interfaces';
import { FitnessEvaluator } from './fitnessEvaluator';
import { randomChoice, randomInt, tournamentSelection, generateId, shuffle } from '../utils/random';

/**
 * Genetic Algorithm implementation for timetable optimization
 * Creates initial population, applies selection, crossover, and mutation
 */
export class GeneticAlgorithm {
  private dataset: TimetableDataset;
  private fitnessEvaluator: FitnessEvaluator;

  constructor(dataset: TimetableDataset) {
    this.dataset = dataset;
    this.fitnessEvaluator = new FitnessEvaluator(dataset);
  }

  /**
   * Generate initial population of random timetables
   */
  generateInitialPopulation(populationSize: number): Timetable[] {
    const population: Timetable[] = [];

    for (let i = 0; i < populationSize; i++) {
      const timetable = this.generateRandomTimetable();
      const evaluation = this.fitnessEvaluator.evaluateTimetable(timetable);
      
      timetable.fitness = evaluation.fitness;
      timetable.hardConstraintViolations = evaluation.hardViolations;
      timetable.softConstraintViolations = evaluation.softViolations;
      
      population.push(timetable);
    }

    return population;
  }

  /**
   * Generate a single random timetable
   * Attempts to respect basic constraints during generation
   */
  private generateRandomTimetable(): Timetable {
    const assignments: ClassAssignment[] = [];
    const usedSlots = new Set<string>(); // Track teacher-timeslot and room-timeslot combinations

    // Generate assignments for each student group's subject requirements
    for (const group of this.dataset.studentGroups) {
      for (const requirement of group.subjectRequirements) {
        for (let hour = 0; hour < requirement.hoursPerWeek; hour++) {
          const assignment = this.generateRandomAssignment(group, requirement.subject, usedSlots);
          if (assignment) {
            assignments.push(assignment);
            // Track usage to avoid conflicts
            usedSlots.add(`teacher-${assignment.teacherId}-${assignment.timeSlotId}`);
            usedSlots.add(`room-${assignment.classroomId}-${assignment.timeSlotId}`);
          }
        }
      }
    }

    return {
      id: generateId(),
      assignments,
      fitness: Infinity,
      hardConstraintViolations: 0,
      softConstraintViolations: 0
    };
  }

  /**
   * Generate a random assignment for a specific group and subject
   */
  private generateRandomAssignment(
    group: StudentGroup, 
    subject: string, 
    usedSlots: Set<string>
  ): ClassAssignment | null {
    // Find available teachers for this subject
    const availableTeachers = this.dataset.teachers.filter(teacher => 
      teacher.subjects.includes(subject)
    );

    if (availableTeachers.length === 0) return null;

    // Find suitable classrooms
    const requirement = group.subjectRequirements.find((req: any) => req.subject === subject);
    let suitableRooms = this.dataset.classrooms.filter(room => 
      room.capacity >= group.size
    );

    // Filter by room type if special room required
    if (requirement?.requiresSpecialRoom && requirement.roomType) {
      suitableRooms = suitableRooms.filter(room => room.type === requirement.roomType);
    }

    if (suitableRooms.length === 0) return null;

    // Try to find a valid assignment (with timeout to avoid infinite loops)
    let attempts = 0;
    const maxAttempts = 100;

    while (attempts < maxAttempts) {
      const teacher = randomChoice(availableTeachers);
      const room = randomChoice(suitableRooms);
      const timeSlot = randomChoice(this.dataset.timeSlots);

      // Check if teacher is available at this time
      if (!teacher.availability.includes(timeSlot.id)) {
        attempts++;
        continue;
      }

      // Check if teacher and room are free at this time
      const teacherKey = `teacher-${teacher.id}-${timeSlot.id}`;
      const roomKey = `room-${room.id}-${timeSlot.id}`;

      if (!usedSlots.has(teacherKey) && !usedSlots.has(roomKey)) {
        return {
          studentGroupId: group.id,
          teacherId: teacher.id,
          classroomId: room.id,
          timeSlotId: timeSlot.id,
          subject
        };
      }

      attempts++;
    }

    // If we can't find a valid assignment, return a random one anyway
    // The fitness function will penalize constraint violations
    const teacher = randomChoice(availableTeachers);
    const room = randomChoice(suitableRooms);
    const timeSlot = randomChoice(this.dataset.timeSlots);

    return {
      studentGroupId: group.id,
      teacherId: teacher.id,
      classroomId: room.id,
      timeSlotId: timeSlot.id,
      subject
    };
  }

  /**
   * Evolve population for one generation
   */
  evolveGeneration(
    population: Timetable[], 
    parameters: GAParameters
  ): Timetable[] {
    const fitnessScores = population.map(timetable => timetable.fitness);
    const newPopulation: Timetable[] = [];

    // Elitism: Keep best individuals
    const eliteCount = Math.floor(population.length * parameters.elitismRate);
    const sortedPopulation = [...population].sort((a, b) => a.fitness - b.fitness);
    newPopulation.push(...sortedPopulation.slice(0, eliteCount));

    // Generate rest of population through selection, crossover, and mutation
    while (newPopulation.length < population.length) {
      // Selection
      const parent1 = tournamentSelection(population, fitnessScores, parameters.tournamentSize);
      const parent2 = tournamentSelection(population, fitnessScores, parameters.tournamentSize);

      // Crossover
      let offspring: Timetable[];
      if (Math.random() < parameters.crossoverRate) {
        offspring = this.crossover(parent1, parent2);
      } else {
        offspring = [this.copyTimetable(parent1), this.copyTimetable(parent2)];
      }

      // Mutation
      for (const child of offspring) {
        if (Math.random() < parameters.mutationRate) {
          this.mutate(child);
        }

        // Evaluate fitness
        const evaluation = this.fitnessEvaluator.evaluateTimetable(child);
        child.fitness = evaluation.fitness;
        child.hardConstraintViolations = evaluation.hardViolations;
        child.softConstraintViolations = evaluation.softViolations;

        newPopulation.push(child);
        
        if (newPopulation.length >= population.length) break;
      }
    }

    return newPopulation.slice(0, population.length);
  }

  /**
   * Crossover operation: Combine two parent timetables
   * Uses uniform crossover - each assignment has 50% chance of coming from either parent
   */
  private crossover(parent1: Timetable, parent2: Timetable): Timetable[] {
    const child1Assignments: ClassAssignment[] = [];
    const child2Assignments: ClassAssignment[] = [];

    // Group assignments by student group and subject for easier crossover
    const parent1Groups = this.groupAssignmentsByGroupAndSubject(parent1.assignments);
    const parent2Groups = this.groupAssignmentsByGroupAndSubject(parent2.assignments);

    // For each group-subject combination, decide which parent to inherit from
    const allKeys = new Set([...parent1Groups.keys(), ...parent2Groups.keys()]);

    for (const key of allKeys) {
      const assignments1 = parent1Groups.get(key) || [];
      const assignments2 = parent2Groups.get(key) || [];

      if (Math.random() < 0.5) {
        child1Assignments.push(...assignments1);
        child2Assignments.push(...assignments2);
      } else {
        child1Assignments.push(...assignments2);
        child2Assignments.push(...assignments1);
      }
    }

    return [
      {
        id: generateId(),
        assignments: child1Assignments,
        fitness: Infinity,
        hardConstraintViolations: 0,
        softConstraintViolations: 0
      },
      {
        id: generateId(),
        assignments: child2Assignments,
        fitness: Infinity,
        hardConstraintViolations: 0,
        softConstraintViolations: 0
      }
    ];
  }

  /**
   * Group assignments by student group and subject for crossover operations
   */
  private groupAssignmentsByGroupAndSubject(
    assignments: ClassAssignment[]
  ): Map<string, ClassAssignment[]> {
    const groups = new Map<string, ClassAssignment[]>();

    for (const assignment of assignments) {
      const key = `${assignment.studentGroupId}-${assignment.subject}`;
      if (!groups.has(key)) {
        groups.set(key, []);
      }
      groups.get(key)!.push(assignment);
    }

    return groups;
  }

  /**
   * Mutation operation: Make small random changes to timetable
   */
  private mutate(timetable: Timetable): void {
    if (timetable.assignments.length === 0) return;

    const mutationType = randomInt(1, 4);

    switch (mutationType) {
      case 1:
        this.mutateTeacher(timetable);
        break;
      case 2:
        this.mutateClassroom(timetable);
        break;
      case 3:
        this.mutateTimeSlot(timetable);
        break;
      case 4:
        this.swapAssignments(timetable);
        break;
    }
  }

  /**
   * Mutation: Change teacher for a random assignment
   */
  private mutateTeacher(timetable: Timetable): void {
    const assignment = randomChoice(timetable.assignments);
    const availableTeachers = this.dataset.teachers.filter(teacher => 
      teacher.subjects.includes(assignment.subject) &&
      teacher.availability.includes(assignment.timeSlotId)
    );

    if (availableTeachers.length > 0) {
      assignment.teacherId = randomChoice(availableTeachers).id;
    }
  }

  /**
   * Mutation: Change classroom for a random assignment
   */
  private mutateClassroom(timetable: Timetable): void {
    const assignment = randomChoice(timetable.assignments);
    const group = this.dataset.studentGroups.find(g => g.id === assignment.studentGroupId);
    
    if (!group) return;

    let suitableRooms = this.dataset.classrooms.filter(room => 
      room.capacity >= group.size
    );

    // Check for special room requirements
    const requirement = group.subjectRequirements.find(req => req.subject === assignment.subject);
    if (requirement?.requiresSpecialRoom && requirement.roomType) {
      suitableRooms = suitableRooms.filter(room => room.type === requirement.roomType);
    }

    if (suitableRooms.length > 0) {
      assignment.classroomId = randomChoice(suitableRooms).id;
    }
  }

  /**
   * Mutation: Change time slot for a random assignment
   */
  private mutateTimeSlot(timetable: Timetable): void {
    const assignment = randomChoice(timetable.assignments);
    const teacher = this.dataset.teachers.find(t => t.id === assignment.teacherId);
    
    if (!teacher) return;

    // Only use time slots where teacher is available
    const availableSlots = this.dataset.timeSlots.filter(slot => 
      teacher.availability.includes(slot.id)
    );

    if (availableSlots.length > 0) {
      assignment.timeSlotId = randomChoice(availableSlots).id;
    }
  }

  /**
   * Mutation: Swap time slots between two random assignments
   */
  private swapAssignments(timetable: Timetable): void {
    if (timetable.assignments.length < 2) return;

    const assignments = shuffle(timetable.assignments);
    const assignment1 = assignments[0];
    const assignment2 = assignments[1];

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