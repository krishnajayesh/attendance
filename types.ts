export interface AttendanceRecord {
  subjectCode: string;
  subjectName: string;
  present: number;
  absent: number;
  od: number;
  odApprovedPercent: number;
}

export interface CalculatedResult extends AttendanceRecord {
  skippableClasses: number;
  isSafe: boolean;
  currentAttendancePercent: number; // Derived from P / (P+A+OD)
  targetFormulaCheck: number; // Just for debugging logic
}

export interface AnalysisResponse {
  records: AttendanceRecord[];
}