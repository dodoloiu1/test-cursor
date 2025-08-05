import { 
  Timetable, 
  ClassAssignment, 
  TimetableDataset, 
  ConstraintViolation
} from '../data/interfaces';

/**
 * Comprehensive fitness evaluation system for timetable optimization
 * Handles both hard constraints (MUST be satisfied) and soft constraints (preferred)
 */
export class FitnessEvaluator {
  private dataset: TimetableDataset;
  private hardConstraintPenalty: number = 1000;
  private softConstraintPenalty: number = 10;

  constructor(dataset: TimetableDataset) {
    this.dataset = dataset;
  }

  /**
   * Evaluate the fitness of a complete timetable
   * Lower scores are better (penalties for violations)
   */
  evaluateTimetable(timetable: Timetable): {
    fitness: number;
    hardViolations: number;
    softViolations: number;
    violations: ConstraintViolation[];
  } {
    const violations: ConstraintViolation[] = [];
    let hardViolations = 0;
    let softViolations = 0;

    // Check all hard constraints
    violations.push(...this.checkTeacherAvailability(timetable.assignments));
    violations.push(...this.checkTeacherConflicts(timetable.assignments));
    violations.push(...this.checkClassroomConflicts(timetable.assignments));
    violations.push(...this.checkClassroomCapacity(timetable.assignments));
    violations.push(...this.checkClassroomSpecialization(timetable.assignments));
    violations.push(...this.checkSubjectRequirements(timetable.assignments));
    violations.push(...this.checkStudentScheduleGaps(timetable.assignments));

    // Check all soft constraints
    violations.push(...this.checkTeacherGaps(timetable.assignments));
    violations.push(...this.checkTeacherPreferences(timetable.assignments));
    violations.push(...this.checkClassDistribution(timetable.assignments));
    violations.push(...this.checkTeacherWorkload(timetable.assignments));

    // Count violations and calculate fitness
    hardViolations = violations.filter(v => v.type === 'hard').length;
    softViolations = violations.filter(v => v.type === 'soft').length;

    const totalPenalty = violations.reduce((sum, v) => sum + v.penalty, 0);
    const fitness = totalPenalty;

    return { fitness, hardViolations, softViolations, violations };
  }

  /**
   * HARD CONSTRAINT: Teacher must be available at assigned time
   * This is critical - if teacher is absent, they cannot teach!
   */
  private checkTeacherAvailability(assignments: ClassAssignment[]): ConstraintViolation[] {
    const violations: ConstraintViolation[] = [];

    for (const assignment of assignments) {
      const teacher = this.dataset.teachers.find(t => t.id === assignment.teacherId);
      if (!teacher) continue;

      // Check if teacher is available at this time slot
      if (!teacher.availability.includes(assignment.timeSlotId)) {
        violations.push({
          type: 'hard',
          description: `Teacher ${teacher.name} is not available at ${this.getTimeSlotDescription(assignment.timeSlotId)}`,
          penalty: this.hardConstraintPenalty,
          assignment
        });
      }
    }

    return violations;
  }

  /**
   * HARD CONSTRAINT: No teacher can be in two places at once
   */
  private checkTeacherConflicts(assignments: ClassAssignment[]): ConstraintViolation[] {
    const violations: ConstraintViolation[] = [];
    const teacherSchedule = new Map<string, Map<string, ClassAssignment>>();

    // Build teacher schedule map
    for (const assignment of assignments) {
      if (!teacherSchedule.has(assignment.teacherId)) {
        teacherSchedule.set(assignment.teacherId, new Map());
      }
      const timeSlotSchedule = teacherSchedule.get(assignment.teacherId)!;
      
      if (timeSlotSchedule.has(assignment.timeSlotId)) {
        const teacher = this.dataset.teachers.find(t => t.id === assignment.teacherId);
        
        violations.push({
          type: 'hard',
          description: `Teacher ${teacher?.name} has conflicting classes at ${this.getTimeSlotDescription(assignment.timeSlotId)}`,
          penalty: this.hardConstraintPenalty,
          assignment
        });
      } else {
        timeSlotSchedule.set(assignment.timeSlotId, assignment);
      }
    }

    return violations;
  }

  /**
   * HARD CONSTRAINT: No classroom can have multiple classes simultaneously
   */
  private checkClassroomConflicts(assignments: ClassAssignment[]): ConstraintViolation[] {
    const violations: ConstraintViolation[] = [];
    const classroomSchedule = new Map<string, Map<string, ClassAssignment>>();

    for (const assignment of assignments) {
      if (!classroomSchedule.has(assignment.classroomId)) {
        classroomSchedule.set(assignment.classroomId, new Map());
      }
      const timeSlotSchedule = classroomSchedule.get(assignment.classroomId)!;
      
      if (timeSlotSchedule.has(assignment.timeSlotId)) {
        const classroom = this.dataset.classrooms.find(c => c.id === assignment.classroomId);
        
        violations.push({
          type: 'hard',
          description: `Classroom ${classroom?.name} has conflicting bookings at ${this.getTimeSlotDescription(assignment.timeSlotId)}`,
          penalty: this.hardConstraintPenalty,
          assignment
        });
      } else {
        timeSlotSchedule.set(assignment.timeSlotId, assignment);
      }
    }

    return violations;
  }

  /**
   * HARD CONSTRAINT: Classroom capacity must accommodate student group size
   */
  private checkClassroomCapacity(assignments: ClassAssignment[]): ConstraintViolation[] {
    const violations: ConstraintViolation[] = [];

    for (const assignment of assignments) {
      const classroom = this.dataset.classrooms.find(c => c.id === assignment.classroomId);
      const studentGroup = this.dataset.studentGroups.find(g => g.id === assignment.studentGroupId);
      
      if (classroom && studentGroup && classroom.capacity < studentGroup.size) {
        violations.push({
          type: 'hard',
          description: `Classroom ${classroom.name} (capacity ${classroom.capacity}) cannot accommodate ${studentGroup.name} (${studentGroup.size} students)`,
          penalty: this.hardConstraintPenalty,
          assignment
        });
      }
    }

    return violations;
  }

  /**
   * HARD CONSTRAINT: Special subjects require appropriate classroom types
   */
  private checkClassroomSpecialization(assignments: ClassAssignment[]): ConstraintViolation[] {
    const violations: ConstraintViolation[] = [];

    for (const assignment of assignments) {
      const classroom = this.dataset.classrooms.find(c => c.id === assignment.classroomId);
      const studentGroup = this.dataset.studentGroups.find(g => g.id === assignment.studentGroupId);
      
      if (!classroom || !studentGroup) continue;

      // Find subject requirement
      const subjectReq = studentGroup.subjectRequirements.find(req => req.subject === assignment.subject);
      
      if (subjectReq?.requiresSpecialRoom && subjectReq.roomType !== classroom.type) {
        violations.push({
          type: 'hard',
          description: `Subject ${assignment.subject} requires ${subjectReq.roomType} classroom, but assigned to ${classroom.type} (${classroom.name})`,
          penalty: this.hardConstraintPenalty,
          assignment
        });
      }
    }

    return violations;
  }

  /**
   * HARD CONSTRAINT: All required subject hours must be scheduled
   */
  private checkSubjectRequirements(assignments: ClassAssignment[]): ConstraintViolation[] {
    const violations: ConstraintViolation[] = [];

    for (const group of this.dataset.studentGroups) {
      for (const requirement of group.subjectRequirements) {
        const scheduledHours = assignments.filter(a => 
          a.studentGroupId === group.id && a.subject === requirement.subject
        ).length;

        if (scheduledHours < requirement.hoursPerWeek) {
          violations.push({
            type: 'hard',
            description: `${group.name} needs ${requirement.hoursPerWeek} hours of ${requirement.subject}, but only ${scheduledHours} scheduled`,
            penalty: this.hardConstraintPenalty * (requirement.hoursPerWeek - scheduledHours)
          });
        }
      }
    }

    return violations;
  }

  /**
   * HARD CONSTRAINT: Students should not have gaps in their daily schedule
   * Classes should start at period 1 or 2 and run consecutively
   */
  private checkStudentScheduleGaps(assignments: ClassAssignment[]): ConstraintViolation[] {
    const violations: ConstraintViolation[] = [];

    for (const group of this.dataset.studentGroups) {
      const groupAssignments = assignments.filter(a => a.studentGroupId === group.id);
      
      // Group by day
      const dailySchedules = new Map<string, ClassAssignment[]>();
      for (const assignment of groupAssignments) {
        const timeSlot = this.dataset.timeSlots.find(ts => ts.id === assignment.timeSlotId);
        if (!timeSlot) continue;

        if (!dailySchedules.has(timeSlot.day)) {
          dailySchedules.set(timeSlot.day, []);
        }
        dailySchedules.get(timeSlot.day)!.push(assignment);
      }

      // Check each day for gaps
      for (const [day, dayAssignments] of dailySchedules) {
        const periods = dayAssignments
          .map(a => this.dataset.timeSlots.find(ts => ts.id === a.timeSlotId)?.period)
          .filter(p => p !== undefined)
          .sort((a, b) => a! - b!) as number[];

        if (periods.length > 1) {
          // Check if classes start too late (should start by period 2)
          if (periods[0] > 2) {
            violations.push({
              type: 'hard',
              description: `${group.name} starts classes too late on ${day} (period ${periods[0]})`,
              penalty: this.hardConstraintPenalty
            });
          }

          // Check for gaps between consecutive classes
          for (let i = 1; i < periods.length; i++) {
            if (periods[i] - periods[i-1] > 1) {
              violations.push({
                type: 'hard',
                description: `${group.name} has a gap between periods ${periods[i-1]} and ${periods[i]} on ${day}`,
                penalty: this.hardConstraintPenalty
              });
            }
          }
        }
      }
    }

    return violations;
  }

  /**
   * SOFT CONSTRAINT: Minimize gaps in teacher schedules
   */
  private checkTeacherGaps(assignments: ClassAssignment[]): ConstraintViolation[] {
    const violations: ConstraintViolation[] = [];

    for (const teacher of this.dataset.teachers) {
      const teacherAssignments = assignments.filter(a => a.teacherId === teacher.id);
      
      // Group by day
      const dailySchedules = new Map<string, number[]>();
      for (const assignment of teacherAssignments) {
        const timeSlot = this.dataset.timeSlots.find(ts => ts.id === assignment.timeSlotId);
        if (!timeSlot) continue;

        if (!dailySchedules.has(timeSlot.day)) {
          dailySchedules.set(timeSlot.day, []);
        }
        dailySchedules.get(timeSlot.day)!.push(timeSlot.period);
      }

      // Count gaps for each day
      for (const [day, periods] of dailySchedules) {
        const sortedPeriods = periods.sort((a, b) => a - b);
        for (let i = 1; i < sortedPeriods.length; i++) {
          const gap = sortedPeriods[i] - sortedPeriods[i-1] - 1;
          if (gap > 0) {
            violations.push({
              type: 'soft',
              description: `Teacher ${teacher.name} has ${gap} free period(s) between classes on ${day}`,
              penalty: this.softConstraintPenalty * gap
            });
          }
        }
      }
    }

    return violations;
  }

  /**
   * SOFT CONSTRAINT: Respect teacher time preferences
   */
  private checkTeacherPreferences(assignments: ClassAssignment[]): ConstraintViolation[] {
    const violations: ConstraintViolation[] = [];

    for (const assignment of assignments) {
      const teacher = this.dataset.teachers.find(t => t.id === assignment.teacherId);
      if (!teacher) continue;

      // Penalty for scheduling outside preferred times
      if (teacher.preferences.length > 0 && !teacher.preferences.includes(assignment.timeSlotId)) {
        violations.push({
          type: 'soft',
          description: `Teacher ${teacher.name} assigned outside preferred time at ${this.getTimeSlotDescription(assignment.timeSlotId)}`,
          penalty: this.softConstraintPenalty,
          assignment
        });
      }
    }

    return violations;
  }

  /**
   * SOFT CONSTRAINT: Distribute classes evenly across the week
   */
  private checkClassDistribution(assignments: ClassAssignment[]): ConstraintViolation[] {
    const violations: ConstraintViolation[] = [];

    for (const group of this.dataset.studentGroups) {
      const groupAssignments = assignments.filter(a => a.studentGroupId === group.id);
      
      // Count classes per day
      const dailyCounts = new Map<string, number>();
      for (const assignment of groupAssignments) {
        const timeSlot = this.dataset.timeSlots.find(ts => ts.id === assignment.timeSlotId);
        if (!timeSlot) continue;

        dailyCounts.set(timeSlot.day, (dailyCounts.get(timeSlot.day) || 0) + 1);
      }

      // Check for uneven distribution
      const counts = Array.from(dailyCounts.values());
      const maxDaily = Math.max(...counts);
      const minDaily = Math.min(...counts);
      
      if (maxDaily - minDaily > 2) {
        violations.push({
          type: 'soft',
          description: `${group.name} has uneven class distribution (${minDaily}-${maxDaily} classes per day)`,
          penalty: this.softConstraintPenalty * (maxDaily - minDaily)
        });
      }
    }

    return violations;
  }

  /**
   * SOFT CONSTRAINT: Respect teacher workload limits
   */
  private checkTeacherWorkload(assignments: ClassAssignment[]): ConstraintViolation[] {
    const violations: ConstraintViolation[] = [];

    for (const teacher of this.dataset.teachers) {
      const teacherAssignments = assignments.filter(a => a.teacherId === teacher.id);
      
      // Check daily workload
      const dailySchedules = new Map<string, ClassAssignment[]>();
      for (const assignment of teacherAssignments) {
        const timeSlot = this.dataset.timeSlots.find(ts => ts.id === assignment.timeSlotId);
        if (!timeSlot) continue;

        if (!dailySchedules.has(timeSlot.day)) {
          dailySchedules.set(timeSlot.day, []);
        }
        dailySchedules.get(timeSlot.day)!.push(assignment);
      }

      for (const [day, dayAssignments] of dailySchedules) {
        // Check maximum hours per day
        if (dayAssignments.length > teacher.maxHoursPerDay) {
          violations.push({
            type: 'soft',
            description: `Teacher ${teacher.name} exceeds max daily hours (${dayAssignments.length}/${teacher.maxHoursPerDay}) on ${day}`,
            penalty: this.softConstraintPenalty * (dayAssignments.length - teacher.maxHoursPerDay)
          });
        }

        // Check consecutive hours
        const periods = dayAssignments
          .map(a => this.dataset.timeSlots.find(ts => ts.id === a.timeSlotId)?.period)
          .filter(p => p !== undefined)
          .sort((a, b) => a! - b!) as number[];

        let consecutiveCount = 1;
        for (let i = 1; i < periods.length; i++) {
          if (periods[i] === periods[i-1] + 1) {
            consecutiveCount++;
          } else {
            if (consecutiveCount > teacher.maxConsecutiveHours) {
              violations.push({
                type: 'soft',
                description: `Teacher ${teacher.name} has ${consecutiveCount} consecutive hours (max ${teacher.maxConsecutiveHours}) on ${day}`,
                penalty: this.softConstraintPenalty * (consecutiveCount - teacher.maxConsecutiveHours)
              });
            }
            consecutiveCount = 1;
          }
        }
      }
    }

    return violations;
  }

  /**
   * Helper method to get human-readable time slot description
   */
  private getTimeSlotDescription(timeSlotId: string): string {
    const timeSlot = this.dataset.timeSlots.find(ts => ts.id === timeSlotId);
    return timeSlot ? `${timeSlot.day} ${timeSlot.startTime}-${timeSlot.endTime}` : timeSlotId;
  }
}