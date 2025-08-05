import React, { useMemo } from 'react';
import { Timetable, TimetableDataset, ClassAssignment } from '../data/interfaces';

interface TimetableGridProps {
  timetable: Timetable | null;
  dataset: TimetableDataset;
  viewMode: 'student' | 'teacher';
  selectedEntity?: string;
}

// interface GridCell {
//   timeSlot: TimeSlot;
//   assignment?: ClassAssignment;
//   isConflict?: boolean;
//   isPreferred?: boolean;
// }

/**
 * Interactive timetable grid component
 * Displays schedules in a weekly grid format with conflict highlighting
 */
export const TimetableGrid: React.FC<TimetableGridProps> = ({
  timetable,
  dataset,
  viewMode,
  selectedEntity
}) => {
  // This could be used for future grid optimizations
  // const gridData = useMemo(() => { ... }, [timetable, dataset, viewMode, selectedEntity]);

  const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
  const periods = [1, 2, 3, 4, 5, 6, 7, 8];

  if (!timetable) {
    return (
      <div className="card p-8 text-center">
        <div className="text-gray-500">
          <div className="text-4xl mb-4">📅</div>
          <h3 className="text-lg font-medium mb-2">No Timetable Generated</h3>
          <p>Run the evolution algorithm to generate a timetable.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="card p-6">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-bold text-gray-800">
          {viewMode === 'student' ? 'Student Group' : 'Teacher'} Schedule
          {selectedEntity && (
            <span className="ml-2 text-blue-600">
              ({getEntityName(selectedEntity, viewMode, dataset)})
            </span>
          )}
        </h2>
        
        <div className="flex items-center space-x-4 text-sm">
          <div className="flex items-center">
            <div className="w-4 h-4 bg-purple-200 border border-purple-400 rounded mr-2"></div>
            <span>Scheduled</span>
          </div>
          <div className="flex items-center">
            <div className="w-4 h-4 bg-red-200 border border-red-400 rounded mr-2"></div>
            <span>Conflict</span>
          </div>
          <div className="flex items-center">
            <div className="w-4 h-4 bg-green-200 border border-green-400 rounded mr-2"></div>
            <span>Preferred</span>
          </div>
        </div>
      </div>

      <div className="overflow-auto custom-scrollbar">
        <div 
          className="timetable-grid min-w-[800px]"
          style={{
            gridTemplateColumns: `100px repeat(${days.length}, 1fr)`,
            gridTemplateRows: `40px repeat(${periods.length}, minmax(60px, auto))`
          }}
        >
          {/* Header row */}
          <div className="time-slot bg-gray-100 font-semibold flex items-center justify-center">
            Time
          </div>
          {days.map(day => (
            <div 
              key={day} 
              className="time-slot bg-gray-100 font-semibold flex items-center justify-center"
            >
              {day}
            </div>
          ))}

          {/* Time slots and assignments */}
          {periods.map(period => (
            <React.Fragment key={period}>
              {/* Time column */}
              <div className="time-slot bg-gray-50 font-medium flex items-center justify-center">
                <div className="text-center">
                  <div className="text-sm">Period {period}</div>
                  <div className="text-xs text-gray-500">
                    {getTimeForPeriod(period, dataset)}
                  </div>
                </div>
              </div>

              {/* Day columns */}
              {days.map(day => {
                const timeSlot = dataset.timeSlots.find(
                  ts => ts.day === day && ts.period === period
                );
                
                if (!timeSlot) return <div key={`${day}-${period}`} className="time-slot" />;

                const assignment = getAssignmentForSlot(timeSlot.id, timetable, viewMode, selectedEntity);
                const isConflict = checkForConflict(timeSlot.id, timetable);
                const isPreferred = checkIfPreferred(timeSlot.id, viewMode, selectedEntity, dataset);

                const cellClasses = [
                  'time-slot',
                  assignment ? 'occupied' : '',
                  isConflict ? 'conflict' : '',
                  isPreferred && !assignment ? 'preferred' : ''
                ].filter(Boolean).join(' ');

                return (
                  <div key={`${day}-${period}`} className={cellClasses}>
                    {assignment ? (
                      <AssignmentCard 
                        assignment={assignment} 
                        dataset={dataset} 
                        viewMode={viewMode}
                      />
                    ) : (
                      <div className="text-xs text-gray-400 text-center">
                        {isPreferred ? 'Preferred' : 'Free'}
                      </div>
                    )}
                  </div>
                );
              })}
            </React.Fragment>
          ))}
        </div>
      </div>

      {/* Summary statistics */}
      <div className="mt-4 pt-4 border-t border-gray-200">
        <TimetableStats timetable={timetable} dataset={dataset} />
      </div>
    </div>
  );
};

/**
 * Individual assignment card component
 */
const AssignmentCard: React.FC<{
  assignment: ClassAssignment;
  dataset: TimetableDataset;
  viewMode: 'student' | 'teacher';
}> = ({ assignment, dataset, viewMode }) => {
  const teacher = dataset.teachers.find(t => t.id === assignment.teacherId);
  const group = dataset.studentGroups.find(g => g.id === assignment.studentGroupId);
  const classroom = dataset.classrooms.find(c => c.id === assignment.classroomId);

  return (
    <div className="text-xs space-y-1">
      <div className="font-semibold text-purple-800">{assignment.subject}</div>
      
      {viewMode === 'student' ? (
        <>
          <div className="text-gray-700">{teacher?.name}</div>
          <div className="text-gray-600">{classroom?.name}</div>
        </>
      ) : (
        <>
          <div className="text-gray-700">{group?.name}</div>
          <div className="text-gray-600">{classroom?.name}</div>
        </>
      )}
    </div>
  );
};

/**
 * Timetable statistics component
 */
const TimetableStats: React.FC<{
  timetable: Timetable;
  dataset: TimetableDataset;
}> = ({ timetable, dataset }) => {
  const stats = useMemo(() => {
    const totalSlots = dataset.timeSlots.length;
    const usedSlots = timetable.assignments.length;
    const utilizationRate = ((usedSlots / totalSlots) * 100).toFixed(1);

    // Count conflicts
    const teacherConflicts = new Set();
    const roomConflicts = new Set();
    
    const slotMap = new Map<string, ClassAssignment[]>();
    
    timetable.assignments.forEach(assignment => {
      if (!slotMap.has(assignment.timeSlotId)) {
        slotMap.set(assignment.timeSlotId, []);
      }
      slotMap.get(assignment.timeSlotId)!.push(assignment);
    });

    slotMap.forEach((assignments, slotId) => {
      if (assignments.length > 1) {
        const teachers = new Set(assignments.map(a => a.teacherId));
        const rooms = new Set(assignments.map(a => a.classroomId));
        
        if (teachers.size < assignments.length) {
          teacherConflicts.add(slotId);
        }
        if (rooms.size < assignments.length) {
          roomConflicts.add(slotId);
        }
      }
    });

    return {
      totalSlots,
      usedSlots,
      utilizationRate,
      teacherConflicts: teacherConflicts.size,
      roomConflicts: roomConflicts.size,
      hardViolations: timetable.hardConstraintViolations,
      softViolations: timetable.softConstraintViolations
    };
  }, [timetable, dataset]);

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
      <div className="text-center">
        <div className="text-2xl font-bold text-blue-600">{stats.usedSlots}</div>
        <div className="text-gray-600">Classes Scheduled</div>
      </div>
      
      <div className="text-center">
        <div className="text-2xl font-bold text-green-600">{stats.utilizationRate}%</div>
        <div className="text-gray-600">Utilization</div>
      </div>
      
      <div className="text-center">
        <div className="text-2xl font-bold text-red-600">{stats.hardViolations}</div>
        <div className="text-gray-600">Hard Violations</div>
      </div>
      
      <div className="text-center">
        <div className="text-2xl font-bold text-yellow-600">{stats.softViolations}</div>
        <div className="text-gray-600">Soft Violations</div>
      </div>
    </div>
  );
};

// Helper functions

function getAssignmentForSlot(
  timeSlotId: string, 
  timetable: Timetable, 
  viewMode: 'student' | 'teacher', 
  selectedEntity?: string
): ClassAssignment | undefined {
  if (!selectedEntity) return undefined;

  return timetable.assignments.find(assignment => {
    if (assignment.timeSlotId !== timeSlotId) return false;
    
    if (viewMode === 'student') {
      return assignment.studentGroupId === selectedEntity;
    } else {
      return assignment.teacherId === selectedEntity;
    }
  });
}

function checkForConflict(timeSlotId: string, timetable: Timetable): boolean {
  const assignmentsAtSlot = timetable.assignments.filter(a => a.timeSlotId === timeSlotId);
  
  if (assignmentsAtSlot.length <= 1) return false;
  
  // Check for teacher or room conflicts
  const teachers = new Set(assignmentsAtSlot.map(a => a.teacherId));
  const rooms = new Set(assignmentsAtSlot.map(a => a.classroomId));
  
  return teachers.size < assignmentsAtSlot.length || rooms.size < assignmentsAtSlot.length;
}

function checkIfPreferred(
  timeSlotId: string, 
  viewMode: 'student' | 'teacher', 
  selectedEntity: string | undefined, 
  dataset: TimetableDataset
): boolean {
  if (viewMode !== 'teacher' || !selectedEntity) return false;
  
  const teacher = dataset.teachers.find(t => t.id === selectedEntity);
  return teacher?.preferences.includes(timeSlotId) || false;
}

function getEntityName(
  entityId: string, 
  viewMode: 'student' | 'teacher', 
  dataset: TimetableDataset
): string {
  if (viewMode === 'student') {
    const group = dataset.studentGroups.find(g => g.id === entityId);
    return group?.name || entityId;
  } else {
    const teacher = dataset.teachers.find(t => t.id === entityId);
    return teacher?.name || entityId;
  }
}

function getTimeForPeriod(period: number, dataset: TimetableDataset): string {
  const timeSlot = dataset.timeSlots.find(ts => ts.period === period);
  return timeSlot ? `${timeSlot.startTime}-${timeSlot.endTime}` : '';
}