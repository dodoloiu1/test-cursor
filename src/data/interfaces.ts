/**
 * Core data interfaces for the timetable generator system
 */

/** Time slot representation (e.g., "Monday 9:00-10:00") */
export interface TimeSlot {
  id: string;
  day: string;
  period: number;
  startTime: string;
  endTime: string;
}

/** Teacher information and constraints */
export interface Teacher {
  id: string;
  name: string;
  subjects: string[];
  availability: string[]; // Array of time slot IDs when teacher is available
  preferences: string[]; // Preferred time slot IDs
  maxHoursPerDay: number;
  maxConsecutiveHours: number;
}

/** Student group/class information */
export interface StudentGroup {
  id: string;
  name: string;
  size: number;
  subjectRequirements: SubjectRequirement[];
  fixedSlots?: FixedSlot[]; // Pre-assigned classes (e.g., lunch, assembly)
}

/** Subject requirement for a student group */
export interface SubjectRequirement {
  subject: string;
  hoursPerWeek: number;
  requiresSpecialRoom?: boolean;
  roomType?: string;
}

/** Fixed time slot assignment */
export interface FixedSlot {
  timeSlotId: string;
  subject: string;
  teacherId?: string;
  roomId?: string;
}

/** Classroom information */
export interface Classroom {
  id: string;
  name: string;
  capacity: number;
  type: string; // "lab", "regular", "gym", "music", etc.
  equipment: string[];
}

/** Individual class assignment in timetable */
export interface ClassAssignment {
  studentGroupId: string;
  teacherId: string;
  classroomId: string;
  timeSlotId: string;
  subject: string;
}

/** Complete timetable representation (chromosome) */
export interface Timetable {
  id: string;
  assignments: ClassAssignment[];
  fitness: number;
  hardConstraintViolations: number;
  softConstraintViolations: number;
}

/** Algorithm parameters */
export interface GAParameters {
  populationSize: number;
  mutationRate: number;
  crossoverRate: number;
  elitismRate: number;
  maxGenerations: number;
  tournamentSize: number;
}

export interface SAParameters {
  initialTemperature: number;
  finalTemperature: number;
  coolingRate: number;
  maxIterations: number;
}

/** Constraint violation details for debugging */
export interface ConstraintViolation {
  type: 'hard' | 'soft';
  description: string;
  penalty: number;
  assignment?: ClassAssignment;
}

/** Evolution statistics */
export interface EvolutionStats {
  generation: number;
  bestFitness: number;
  averageFitness: number;
  hardViolations: number;
  softViolations: number;
}

/** Complete dataset for timetable generation */
export interface TimetableDataset {
  teachers: Teacher[];
  studentGroups: StudentGroup[];
  classrooms: Classroom[];
  timeSlots: TimeSlot[];
  subjects: string[];
}