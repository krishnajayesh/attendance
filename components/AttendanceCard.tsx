import React from 'react';
import { CalculatedResult } from '../types';
import { CheckCircle, XCircle, AlertTriangle } from 'lucide-react';

interface AttendanceCardProps {
  data: CalculatedResult;
}

const AttendanceCard: React.FC<AttendanceCardProps> = ({ data }) => {
  const { 
    subjectCode, 
    subjectName, 
    present, 
    absent, 
    od, 
    odApprovedPercent, 
    skippableClasses,
    currentAttendancePercent 
  } = data;

  // Determine status color and icon
  let statusColor = 'bg-green-50 border-green-200';
  let textColor = 'text-green-700';
  let Icon = CheckCircle;

  if (skippableClasses < 0) {
    statusColor = 'bg-red-50 border-red-200';
    textColor = 'text-red-700';
    Icon = XCircle;
  } else if (skippableClasses === 0) {
    statusColor = 'bg-amber-50 border-amber-200';
    textColor = 'text-amber-700';
    Icon = AlertTriangle;
  }

  const totalClasses = present + absent + od;

  return (
    <div className={`relative overflow-hidden rounded-xl border-l-4 bg-white shadow-sm transition-all hover:shadow-md ${
      skippableClasses < 0 ? 'border-l-red-500' : skippableClasses === 0 ? 'border-l-amber-500' : 'border-l-green-500'
    }`}>
      <div className="p-5">
        <div className="flex justify-between items-start mb-4">
          <div>
            <span className="inline-block px-2 py-1 text-xs font-medium bg-gray-100 text-gray-600 rounded mb-1">
              {subjectCode}
            </span>
            <h3 className="text-lg font-bold text-gray-900 line-clamp-1" title={subjectName}>
              {subjectName}
            </h3>
          </div>
          <div className="text-right">
            <p className="text-xs text-gray-500 uppercase font-semibold">Current</p>
            <p className="text-xl font-bold text-gray-800">
              {(currentAttendancePercent * 100).toFixed(2)}%
            </p>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2 mb-4 text-center">
          <div className="bg-gray-50 p-2 rounded-lg">
            <span className="block text-xs text-gray-500">Present</span>
            <span className="block font-semibold text-gray-800">{present}</span>
          </div>
          <div className="bg-gray-50 p-2 rounded-lg">
            <span className="block text-xs text-gray-500">Absent</span>
            <span className="block font-semibold text-gray-800">{absent}</span>
          </div>
          <div className="bg-gray-50 p-2 rounded-lg">
            <span className="block text-xs text-gray-500">OD/ML</span>
            <span className="block font-semibold text-gray-800">{od}</span>
          </div>
        </div>

        <div className={`mt-4 p-4 rounded-xl flex items-center justify-between ${statusColor}`}>
          <div className="flex items-center space-x-3">
            <Icon className={`w-5 h-5 ${textColor}`} />
            <span className={`font-medium ${textColor}`}>
              {skippableClasses < 0 ? 'Shortage' : 'You can skip'}
            </span>
          </div>
          <div className={`text-2xl font-bold ${textColor}`}>
            {skippableClasses < 0 ? Math.abs(skippableClasses) : skippableClasses}
            <span className="text-sm font-normal ml-1">
              {skippableClasses < 0 ? 'classes needed' : 'classes'}
            </span>
          </div>
        </div>

        {odApprovedPercent > 0 && (
          <div className="mt-2 text-center">
             <span className="text-xs text-gray-400">Includes {odApprovedPercent.toFixed(2)}% OD benefit</span>
          </div>
        )}
      </div>
    </div>
  );
};

export default AttendanceCard;