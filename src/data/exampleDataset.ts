import { TimetableDataset, TimeSlot, Teacher, StudentGroup, Classroom } from './interfaces';

/**
 * Comprehensive example dataset for a typical high school
 * Contains 30 teachers, 20 student groups, 10 classrooms, and 40 time slots
 */

// Generate time slots for a 5-day week, 8 periods per day
const generateTimeSlots = (): TimeSlot[] => {
  const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
  const periods = [
    { period: 1, start: '08:00', end: '08:45' },
    { period: 2, start: '08:50', end: '09:35' },
    { period: 3, start: '09:40', end: '10:25' },
    { period: 4, start: '10:45', end: '11:30' }, // Break before period 4
    { period: 5, start: '11:35', end: '12:20' },
    { period: 6, start: '13:20', end: '14:05' }, // Lunch break
    { period: 7, start: '14:10', end: '14:55' },
    { period: 8, start: '15:00', end: '15:45' }
  ];

  const timeSlots: TimeSlot[] = [];
  
  days.forEach(day => {
    periods.forEach(({ period, start, end }) => {
      timeSlots.push({
        id: `${day.toLowerCase()}-${period}`,
        day,
        period,
        startTime: start,
        endTime: end
      });
    });
  });

  return timeSlots;
};

// Define subjects
const subjects = [
  'Mathematics', 'English', 'Science', 'History', 'Geography', 
  'Physics', 'Chemistry', 'Biology', 'Art', 'Music', 
  'Physical Education', 'Computer Science', 'French', 'Spanish', 'Drama'
];

// Generate teachers with realistic availability and preferences
const generateTeachers = (timeSlots: TimeSlot[]): Teacher[] => {
  const teacherData = [
    { name: 'Dr. Sarah Johnson', subjects: ['Mathematics', 'Physics'], maxHours: 6, maxConsecutive: 3 },
    { name: 'Prof. Michael Chen', subjects: ['Computer Science', 'Mathematics'], maxHours: 7, maxConsecutive: 4 },
    { name: 'Ms. Emily Davis', subjects: ['English', 'Drama'], maxHours: 6, maxConsecutive: 3 },
    { name: 'Mr. Robert Wilson', subjects: ['History', 'Geography'], maxHours: 6, maxConsecutive: 3 },
    { name: 'Dr. Lisa Anderson', subjects: ['Chemistry', 'Science'], maxHours: 5, maxConsecutive: 3 },
    { name: 'Ms. Jennifer Brown', subjects: ['Biology', 'Science'], maxHours: 6, maxConsecutive: 3 },
    { name: 'Mr. David Martinez', subjects: ['Physical Education'], maxHours: 8, maxConsecutive: 2 },
    { name: 'Ms. Rachel Taylor', subjects: ['Art', 'Drama'], maxHours: 6, maxConsecutive: 3 },
    { name: 'Prof. Thomas Lee', subjects: ['Music'], maxHours: 6, maxConsecutive: 2 },
    { name: 'Dr. Amanda White', subjects: ['French', 'Spanish'], maxHours: 6, maxConsecutive: 3 },
    { name: 'Mr. Christopher Moore', subjects: ['Mathematics'], maxHours: 7, maxConsecutive: 4 },
    { name: 'Ms. Nicole Garcia', subjects: ['English'], maxHours: 6, maxConsecutive: 3 },
    { name: 'Dr. Kevin Rodriguez', subjects: ['Physics', 'Mathematics'], maxHours: 6, maxConsecutive: 3 },
    { name: 'Ms. Stephanie Lewis', subjects: ['Chemistry'], maxHours: 5, maxConsecutive: 3 },
    { name: 'Mr. Daniel Clark', subjects: ['History'], maxHours: 6, maxConsecutive: 3 },
    { name: 'Prof. Maria Gonzalez', subjects: ['Biology'], maxHours: 6, maxConsecutive: 3 },
    { name: 'Ms. Laura Walker', subjects: ['Geography'], maxHours: 6, maxConsecutive: 3 },
    { name: 'Mr. Paul Young', subjects: ['Computer Science'], maxHours: 7, maxConsecutive: 4 },
    { name: 'Dr. Helen King', subjects: ['Science'], maxHours: 6, maxConsecutive: 3 },
    { name: 'Ms. Carol Wright', subjects: ['Art'], maxHours: 6, maxConsecutive: 3 },
    { name: 'Mr. Anthony Lopez', subjects: ['Physical Education'], maxHours: 8, maxConsecutive: 2 },
    { name: 'Prof. Sandra Hill', subjects: ['Music'], maxHours: 6, maxConsecutive: 2 },
    { name: 'Dr. Mark Green', subjects: ['French'], maxHours: 6, maxConsecutive: 3 },
    { name: 'Ms. Betty Adams', subjects: ['Spanish'], maxHours: 6, maxConsecutive: 3 },
    { name: 'Mr. Gary Nelson', subjects: ['Drama'], maxHours: 5, maxConsecutive: 2 },
    { name: 'Dr. Nancy Carter', subjects: ['Mathematics', 'Computer Science'], maxHours: 6, maxConsecutive: 3 },
    { name: 'Prof. Ronald Mitchell', subjects: ['English', 'History'], maxHours: 6, maxConsecutive: 3 },
    { name: 'Ms. Donna Perez', subjects: ['Science', 'Biology'], maxHours: 6, maxConsecutive: 3 },
    { name: 'Mr. Steven Roberts', subjects: ['Geography', 'History'], maxHours: 6, maxConsecutive: 3 },
    { name: 'Dr. Sharon Turner', subjects: ['Chemistry', 'Physics'], maxHours: 5, maxConsecutive: 3 }
  ];

  return teacherData.map((teacher, index) => {
    // Most teachers prefer not to teach very early or very late
    const allSlots = timeSlots.map(slot => slot.id);
    const unavailableSlots = timeSlots
      .filter(slot => 
        (slot.period === 1 && Math.random() < 0.3) || // 30% chance to avoid first period
        (slot.period === 8 && Math.random() < 0.4)    // 40% chance to avoid last period
      )
      .map(slot => slot.id);
    
    const availability = allSlots.filter(slot => !unavailableSlots.includes(slot));
    
    // Generate preferences (usually mid-morning periods)
    const preferences = timeSlots
      .filter(slot => slot.period >= 2 && slot.period <= 5)
      .filter(() => Math.random() < 0.4)
      .map(slot => slot.id);

    return {
      id: `teacher-${index + 1}`,
      name: teacher.name,
      subjects: teacher.subjects,
      availability,
      preferences,
      maxHoursPerDay: teacher.maxHours,
      maxConsecutiveHours: teacher.maxConsecutive
    };
  });
};

// Generate student groups (classes)
const generateStudentGroups = (): StudentGroup[] => {
  const groups = [
    { name: 'Grade 9A', size: 28, level: 9 },
    { name: 'Grade 9B', size: 27, level: 9 },
    { name: 'Grade 9C', size: 29, level: 9 },
    { name: 'Grade 10A', size: 26, level: 10 },
    { name: 'Grade 10B', size: 28, level: 10 },
    { name: 'Grade 10C', size: 25, level: 10 },
    { name: 'Grade 11A', size: 24, level: 11 },
    { name: 'Grade 11B', size: 26, level: 11 },
    { name: 'Grade 11C', size: 23, level: 11 },
    { name: 'Grade 12A', size: 22, level: 12 },
    { name: 'Grade 12B', size: 24, level: 12 },
    { name: 'Grade 12C', size: 21, level: 12 },
    { name: 'Advanced Math', size: 18, level: 11 },
    { name: 'Advanced Science', size: 20, level: 12 },
    { name: 'Art Elective', size: 16, level: 10 },
    { name: 'Music Ensemble', size: 15, level: 11 },
    { name: 'Drama Club', size: 14, level: 10 },
    { name: 'Computer Programming', size: 19, level: 12 },
    { name: 'Language Intensive', size: 17, level: 11 },
    { name: 'Science Lab Group', size: 12, level: 12 }
  ];

  return groups.map((group, index) => {
    const subjectRequirements = [];
    
    // Core subjects for all grades
    if (group.level <= 10) {
      subjectRequirements.push(
        { subject: 'Mathematics', hoursPerWeek: 5 },
        { subject: 'English', hoursPerWeek: 4 },
        { subject: 'Science', hoursPerWeek: 4 },
        { subject: 'History', hoursPerWeek: 3 },
        { subject: 'Geography', hoursPerWeek: 2 },
        { subject: 'Physical Education', hoursPerWeek: 2 },
        { subject: 'Art', hoursPerWeek: 2 }
      );
    } else {
      // Advanced subjects for grades 11-12
      subjectRequirements.push(
        { subject: 'Mathematics', hoursPerWeek: 4 },
        { subject: 'English', hoursPerWeek: 4 },
        { subject: 'Physics', hoursPerWeek: 3, requiresSpecialRoom: true, roomType: 'lab' },
        { subject: 'Chemistry', hoursPerWeek: 3, requiresSpecialRoom: true, roomType: 'lab' },
        { subject: 'Biology', hoursPerWeek: 3, requiresSpecialRoom: true, roomType: 'lab' },
        { subject: 'Computer Science', hoursPerWeek: 3, requiresSpecialRoom: true, roomType: 'computer' }
      );
    }

    // Special subject requirements for elective groups
    if (group.name.includes('Art')) {
      subjectRequirements.push({ subject: 'Art', hoursPerWeek: 8, requiresSpecialRoom: true, roomType: 'art' });
    }
    if (group.name.includes('Music')) {
      subjectRequirements.push({ subject: 'Music', hoursPerWeek: 6, requiresSpecialRoom: true, roomType: 'music' });
    }
    if (group.name.includes('Drama')) {
      subjectRequirements.push({ subject: 'Drama', hoursPerWeek: 5, requiresSpecialRoom: true, roomType: 'drama' });
    }

    return {
      id: `group-${index + 1}`,
      name: group.name,
      size: group.size,
      subjectRequirements
    };
  });
};

// Generate classrooms with different types and capacities
const generateClassrooms = (): Classroom[] => {
  return [
    {
      id: 'room-1',
      name: 'Room 101 - General',
      capacity: 30,
      type: 'regular',
      equipment: ['projector', 'whiteboard']
    },
    {
      id: 'room-2',
      name: 'Room 102 - General',
      capacity: 28,
      type: 'regular',
      equipment: ['projector', 'whiteboard']
    },
    {
      id: 'room-3',
      name: 'Science Lab A',
      capacity: 24,
      type: 'lab',
      equipment: ['lab-benches', 'fume-hood', 'projector', 'safety-equipment']
    },
    {
      id: 'room-4',
      name: 'Science Lab B',
      capacity: 24,
      type: 'lab',
      equipment: ['lab-benches', 'microscopes', 'projector', 'safety-equipment']
    },
    {
      id: 'room-5',
      name: 'Computer Lab',
      capacity: 25,
      type: 'computer',
      equipment: ['computers', 'projector', 'network', 'software']
    },
    {
      id: 'room-6',
      name: 'Art Studio',
      capacity: 20,
      type: 'art',
      equipment: ['easels', 'art-supplies', 'kiln', 'sinks']
    },
    {
      id: 'room-7',
      name: 'Music Room',
      capacity: 25,
      type: 'music',
      equipment: ['piano', 'instruments', 'sound-system', 'music-stands']
    },
    {
      id: 'room-8',
      name: 'Drama Studio',
      capacity: 22,
      type: 'drama',
      equipment: ['stage', 'lighting', 'sound-system', 'costumes']
    },
    {
      id: 'room-9',
      name: 'Gymnasium',
      capacity: 35,
      type: 'gym',
      equipment: ['sports-equipment', 'mats', 'basketball-hoops', 'volleyball-net']
    },
    {
      id: 'room-10',
      name: 'Large Lecture Hall',
      capacity: 50,
      type: 'lecture',
      equipment: ['projector', 'microphone', 'tiered-seating', 'whiteboard']
    }
  ];
};

/**
 * Generate the complete example dataset
 */
export const exampleDataset: TimetableDataset = (() => {
  const timeSlots = generateTimeSlots();
  const teachers = generateTeachers(timeSlots);
  const studentGroups = generateStudentGroups();
  const classrooms = generateClassrooms();

  return {
    timeSlots,
    teachers,
    studentGroups,
    classrooms,
    subjects
  };
})();