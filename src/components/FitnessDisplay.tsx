import React, { useMemo } from 'react';
import { Timetable, ConstraintViolation } from '../data/interfaces';

interface FitnessDisplayProps {
  timetable: Timetable | null;
  violations?: ConstraintViolation[];
}

/**
 * Component for displaying fitness score and constraint violations
 */
export const FitnessDisplay: React.FC<FitnessDisplayProps> = ({
  timetable,
  violations = []
}) => {
  const fitnessData = useMemo(() => {
    if (!timetable) return null;

    const hardViolations = violations.filter(v => v.type === 'hard');
    const softViolations = violations.filter(v => v.type === 'soft');
    
    // Calculate fitness score quality (inverse of fitness - lower is better)
    const maxPossibleFitness = 10000; // Rough estimate for normalization
    const qualityScore = Math.max(0, 100 - (timetable.fitness / maxPossibleFitness) * 100);
    
    return {
      fitness: timetable.fitness,
      qualityScore,
      hardViolations,
      softViolations,
      hardCount: timetable.hardConstraintViolations,
      softCount: timetable.softConstraintViolations
    };
  }, [timetable, violations]);

  if (!timetable || !fitnessData) {
    return (
      <div className="card p-6 text-center">
        <div className="text-gray-500">
          <div className="text-3xl mb-2">📊</div>
          <h3 className="text-lg font-medium mb-2">No Fitness Data</h3>
          <p className="text-sm">Generate a timetable to see fitness evaluation.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="card p-6 space-y-6">
      <h2 className="text-xl font-bold text-gray-800">Fitness Evaluation</h2>

      {/* Overall Fitness Score */}
      <div className="space-y-3">
        <div className="flex justify-between items-center">
          <span className="text-lg font-medium text-gray-700">Overall Quality</span>
          <span className="text-2xl font-bold text-blue-600">
            {fitnessData.qualityScore.toFixed(1)}%
          </span>
        </div>
        
        <div className="fitness-meter">
          <div 
            className="fitness-indicator"
            style={{ width: `${100 - fitnessData.qualityScore}%` }}
          />
        </div>
        
        <div className="flex justify-between text-sm text-gray-600">
          <span>Perfect</span>
          <span>Poor</span>
        </div>
        
        <div className="text-center text-sm text-gray-500">
          Raw Fitness Score: {fitnessData.fitness.toFixed(2)} (lower is better)
        </div>
      </div>

      {/* Constraint Violations Summary */}
      <div className="grid grid-cols-2 gap-4">
        <div className="text-center p-4 bg-red-50 rounded-lg border border-red-200">
          <div className="text-2xl font-bold text-red-600">{fitnessData.hardCount}</div>
          <div className="text-sm text-red-800">Hard Violations</div>
          <div className="text-xs text-red-600 mt-1">Must be resolved</div>
        </div>
        
        <div className="text-center p-4 bg-yellow-50 rounded-lg border border-yellow-200">
          <div className="text-2xl font-bold text-yellow-600">{fitnessData.softCount}</div>
          <div className="text-sm text-yellow-800">Soft Violations</div>
          <div className="text-xs text-yellow-600 mt-1">Can be improved</div>
        </div>
      </div>

      {/* Detailed Violations */}
      {violations.length > 0 && (
        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-gray-800">Constraint Violations</h3>
          
          <div className="max-h-96 overflow-y-auto custom-scrollbar space-y-2">
            {violations.map((violation, index) => (
              <ViolationCard key={index} violation={violation} />
            ))}
          </div>
        </div>
      )}

      {/* Quality Indicators */}
      <div className="border-t pt-4">
        <h3 className="text-lg font-semibold text-gray-800 mb-3">Quality Indicators</h3>
        
        <div className="space-y-2">
          <QualityIndicator
            label="Hard Constraints"
            status={fitnessData.hardCount === 0 ? 'success' : 'error'}
            message={
              fitnessData.hardCount === 0 
                ? 'All hard constraints satisfied' 
                : `${fitnessData.hardCount} violations need resolution`
            }
          />
          
          <QualityIndicator
            label="Soft Constraints"
            status={fitnessData.softCount < 10 ? 'success' : fitnessData.softCount < 50 ? 'warning' : 'error'}
            message={
              fitnessData.softCount === 0 
                ? 'Perfect soft constraint satisfaction'
                : fitnessData.softCount < 10
                ? 'Good soft constraint satisfaction'
                : fitnessData.softCount < 50
                ? 'Moderate soft constraint violations'
                : 'Many soft constraint violations'
            }
          />
          
          <QualityIndicator
            label="Overall Feasibility"
            status={fitnessData.hardCount === 0 ? 'success' : 'error'}
            message={
              fitnessData.hardCount === 0 
                ? 'Timetable is feasible and can be implemented'
                : 'Timetable has conflicts and cannot be implemented as-is'
            }
          />
        </div>
      </div>
    </div>
  );
};

/**
 * Individual violation card component
 */
const ViolationCard: React.FC<{ violation: ConstraintViolation }> = ({ violation }) => {
  const typeColors = {
    hard: 'border-red-200 bg-red-50 text-red-800',
    soft: 'border-yellow-200 bg-yellow-50 text-yellow-800'
  };

  return (
    <div className={`p-3 rounded-lg border ${typeColors[violation.type]}`}>
      <div className="flex justify-between items-start">
        <div className="flex-1">
          <div className="flex items-center space-x-2">
            <span className={`badge ${violation.type === 'hard' ? 'badge-error' : 'badge-warning'}`}>
              {violation.type.toUpperCase()}
            </span>
            <span className="text-sm font-medium">
              Penalty: {violation.penalty}
            </span>
          </div>
          <p className="text-sm mt-1">{violation.description}</p>
        </div>
      </div>
    </div>
  );
};

/**
 * Quality indicator component
 */
const QualityIndicator: React.FC<{
  label: string;
  status: 'success' | 'warning' | 'error';
  message: string;
}> = ({ label, status, message }) => {
  const statusIcons = {
    success: '✅',
    warning: '⚠️',
    error: '❌'
  };

  const statusColors = {
    success: 'text-green-700',
    warning: 'text-yellow-700',
    error: 'text-red-700'
  };

  return (
    <div className="flex items-start space-x-3">
      <span className="text-lg">{statusIcons[status]}</span>
      <div className="flex-1">
        <div className="font-medium text-gray-800">{label}</div>
        <div className={`text-sm ${statusColors[status]}`}>{message}</div>
      </div>
    </div>
  );
};