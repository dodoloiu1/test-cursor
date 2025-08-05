import React from 'react';
import { TimetableDataset } from '../data/interfaces';

interface EntitySelectorProps {
  dataset: TimetableDataset;
  viewMode: 'student' | 'teacher';
  selectedEntity?: string;
  onEntityChange: (entityId: string) => void;
  onViewModeChange: (mode: 'student' | 'teacher') => void;
}

/**
 * Component for selecting student groups or teachers to view their schedules
 */
export const EntitySelector: React.FC<EntitySelectorProps> = ({
  dataset,
  viewMode,
  selectedEntity,
  onEntityChange,
  onViewModeChange
}) => {
  const entities = viewMode === 'student' ? dataset.studentGroups : dataset.teachers;

  return (
    <div className="card p-4 space-y-4">
      <h3 className="text-lg font-semibold text-gray-800">View Schedule</h3>
      
      {/* View Mode Toggle */}
      <div className="flex space-x-2">
        <button
          onClick={() => onViewModeChange('student')}
          className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
            viewMode === 'student'
              ? 'bg-blue-600 text-white'
              : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
          }`}
        >
          👥 Student Groups
        </button>
        <button
          onClick={() => onViewModeChange('teacher')}
          className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
            viewMode === 'teacher'
              ? 'bg-blue-600 text-white'
              : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
          }`}
        >
          👨‍🏫 Teachers
        </button>
      </div>

      {/* Entity Selection */}
      <div>
        <label className="label">
          Select {viewMode === 'student' ? 'Student Group' : 'Teacher'}
        </label>
        <select
          value={selectedEntity || ''}
          onChange={(e) => onEntityChange(e.target.value)}
          className="input-field w-full"
        >
          <option value="">-- Select {viewMode === 'student' ? 'Group' : 'Teacher'} --</option>
          {entities.map(entity => (
            <option key={entity.id} value={entity.id}>
              {entity.name}
              {viewMode === 'teacher' && (
                <span> - {(entity as any).subjects?.join(', ')}</span>
              )}
            </option>
          ))}
        </select>
      </div>

      {/* Entity Details */}
      {selectedEntity && (
        <EntityDetails
          entity={entities.find(e => e.id === selectedEntity)}
          viewMode={viewMode}
        />
      )}
    </div>
  );
};

/**
 * Display details about the selected entity
 */
const EntityDetails: React.FC<{
  entity: any;
  viewMode: 'student' | 'teacher';
}> = ({ entity, viewMode }) => {
  if (!entity) return null;

  return (
    <div className="bg-gray-50 rounded-lg p-3 space-y-2">
      <h4 className="font-medium text-gray-800">{entity.name}</h4>
      
      {viewMode === 'student' ? (
        <div className="text-sm text-gray-600 space-y-1">
          <div>👥 {entity.size} students</div>
          <div>📚 {entity.subjectRequirements?.length || 0} subjects</div>
          <div className="mt-2">
            <div className="font-medium text-gray-700 mb-1">Subject Requirements:</div>
            <div className="space-y-1">
              {entity.subjectRequirements?.map((req: any, index: number) => (
                <div key={index} className="flex justify-between text-xs">
                  <span>{req.subject}</span>
                  <span className="badge badge-info">{req.hoursPerWeek}h/week</span>
                </div>
              )) || <span className="text-gray-500">No requirements</span>}
            </div>
          </div>
        </div>
      ) : (
        <div className="text-sm text-gray-600 space-y-1">
          <div>📚 Subjects: {entity.subjects?.join(', ') || 'None'}</div>
          <div>⏰ Max {entity.maxHoursPerDay || 0} hours/day</div>
          <div>🔄 Max {entity.maxConsecutiveHours || 0} consecutive hours</div>
          <div>✅ Available {entity.availability?.length || 0} time slots</div>
          <div>⭐ Prefers {entity.preferences?.length || 0} time slots</div>
        </div>
      )}
    </div>
  );
};