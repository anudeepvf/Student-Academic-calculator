// Academic Suite Calculations & Types

export interface GradeResult {
  grade: string;
  point: number;
  status: string;
  color: string; // Tailwind color class (e.g. text-brand-success)
  bg: string;    // Tailwind bg class (e.g. bg-brand-success/10)
}

export interface PredictionResult {
  requiredFinalMarks: number;
  isPossible: boolean;
  successProbability: number; // 0 to 100
  recommendation: string;
  status: 'excellent' | 'possible' | 'difficult' | 'impossible';
}

export interface AttendanceResult {
  percentage: number;
  eligible: boolean;
  classesToAttend: number;  // Consecutive classes needed to reach 75%
  classesCanMiss: number;   // Classes you can miss and still maintain >= 75%
}

export interface CalculationHistoryItem {
  id: string;
  timestamp: string;
  calculatorType: 'percentage' | 'cgpa' | 'converter' | 'grade' | 'prediction' | 'attendance';
  inputs: Record<string, string | number | number[]>;
  outputs: Record<string, string | number | boolean>;
}

// 1. Grade System Boundaries
// 90-100 = O (Outstanding)
// 80-89 = A+
// 70-79 = A
// 60-69 = B+
// 50-59 = B
// 40-49 = C
// Below 40 = F
export function getGradeDetails(marks: number): GradeResult {
  const rounded = Math.round(marks * 100) / 100;
  if (rounded >= 90 && rounded <= 100) {
    return { grade: 'O', point: 10, status: 'Outstanding', color: 'text-emerald-600 dark:text-emerald-400', bg: 'bg-emerald-500/15' };
  } else if (rounded >= 80 && rounded < 90) {
    return { grade: 'A+', point: 9, status: 'Excellent', color: 'text-blue-600 dark:text-blue-400', bg: 'bg-blue-500/15' };
  } else if (rounded >= 70 && rounded < 80) {
    return { grade: 'A', point: 8, status: 'Very Good', color: 'text-indigo-600 dark:text-indigo-400', bg: 'bg-indigo-500/15' };
  } else if (rounded >= 60 && rounded < 70) {
    return { grade: 'B+', point: 7, status: 'Good', color: 'text-amber-600 dark:text-amber-400', bg: 'bg-amber-500/15' };
  } else if (rounded >= 50 && rounded < 60) {
    return { grade: 'B', point: 6, status: 'Above Average', color: 'text-orange-600 dark:text-orange-400', bg: 'bg-orange-500/15' };
  } else if (rounded >= 40 && rounded < 50) {
    return { grade: 'C', point: 5, status: 'Pass', color: 'text-yellow-600 dark:text-yellow-400', bg: 'bg-yellow-500/15' };
  } else {
    return { grade: 'F', point: 0, status: 'Fail', color: 'text-rose-600 dark:text-rose-400', bg: 'bg-rose-500/15' };
  }
}

// 2. Percentage Calculator
export function calculatePercentage(obtained: number, total: number) {
  if (total <= 0) return { percentage: 0, gradeDetails: getGradeDetails(0) };
  const percentage = (obtained / total) * 100;
  const gradeDetails = getGradeDetails(percentage);
  return {
    percentage: Math.round(percentage * 100) / 100,
    gradeDetails
  };
}

// 3. CGPA Calculator
export function calculateCGPA(semesters: number[]): { cgpa: number; status: string; color: string } {
  if (semesters.length === 0) return { cgpa: 0, status: 'N/A', color: 'text-slate-500' };
  const validSemesters = semesters.filter(s => s >= 0 && s <= 10);
  if (validSemesters.length === 0) return { cgpa: 0, status: 'N/A', color: 'text-slate-500' };
  
  const sum = validSemesters.reduce((acc, curr) => acc + curr, 0);
  const cgpa = Math.round((sum / validSemesters.length) * 100) / 100;
  
  let status = 'Fail';
  let color = 'text-rose-600';
  
  if (cgpa >= 9.0) {
    status = 'Outstanding';
    color = 'text-emerald-600 dark:text-emerald-400';
  } else if (cgpa >= 8.0) {
    status = 'First Class with Distinction';
    color = 'text-blue-600 dark:text-blue-400';
  } else if (cgpa >= 6.5) {
    status = 'First Class';
    color = 'text-indigo-600 dark:text-indigo-400';
  } else if (cgpa >= 5.0) {
    status = 'Second Class';
    color = 'text-amber-600 dark:text-amber-400';
  } else if (cgpa >= 4.0) {
    status = 'Pass';
    color = 'text-yellow-600 dark:text-yellow-400';
  }
  
  return { cgpa, status, color };
}

// 4. Two-way Percentage ↔ CGPA Converter
// Mode A: Percentage → CGPA: CGPA = Percentage / 9.5
// Mode B: CGPA → Percentage: Percentage = CGPA * 9.5
export function percentageToCgpa(percentage: number): number {
  if (percentage < 0) return 0;
  if (percentage > 100) return 10;
  return Math.round((percentage / 9.5) * 100) / 100;
}

export function cgpaToPercentage(cgpa: number): number {
  if (cgpa < 0) return 0;
  if (cgpa > 10) return 100;
  return Math.round((cgpa * 9.5) * 100) / 100;
}

// 5. Result Prediction Calculator
// Inputs: Internal Marks (out of e.g. 30/40), Assignment Marks (out of e.g. 10/20),
// Current Average (%), Target Percentage (%).
// Output: Required Marks in Final Exam, Predicted Result, Success Probability
// Assumes a general structure of internal assessment (e.g. 40%) and final exam (e.g. 60%) to hit a target.
// To keep it standard and intuitive:
// Final score = Internal Marks + Assignment Marks + Final Exam Marks.
// Let's assume Final Exam is worth 50% or 60% of the total course.
// Let's make a standard scheme:
// Total course marks = 100.
// Internals: 30 marks max.
// Assignments: 20 marks max.
// Final Exam: 50 marks max.
// Target marks needed = Target Percentage (since total is 100).
// Required in Final Exam = Target Marks - Internals - Assignments.
export function predictFinalMarks(
  internals: number,
  assignments: number,
  maxInternals: number = 30,
  maxAssignments: number = 20,
  maxFinal: number = 50,
  targetPercentage: number
): PredictionResult {
  const currentTotal = internals + assignments;
  const maxPossibleTotal = maxInternals + maxAssignments + maxFinal;
  
  // Convert target percentage to required marks
  const requiredTotalMarks = (targetPercentage / 100) * maxPossibleTotal;
  const requiredFinalMarks = Math.max(0, requiredTotalMarks - currentTotal);
  
  let isPossible = requiredFinalMarks <= maxFinal;
  
  // Calculate Success Probability based on how high the required score is relative to max final marks.
  let successProbability = 0;
  let status: PredictionResult['status'] = 'impossible';
  let recommendation = '';
  
  if (isPossible) {
    const ratio = requiredFinalMarks / maxFinal;
    if (ratio <= 0.4) {
      successProbability = 95;
      status = 'excellent';
      recommendation = 'You are in an excellent position! Keep up the good work; a basic effort will secure your target.';
    } else if (ratio <= 0.65) {
      successProbability = 80;
      status = 'possible';
      recommendation = 'Very achievable. Consistent studying and decent revision should comfortably hit your target.';
    } else if (ratio <= 0.85) {
      successProbability = 50;
      status = 'difficult';
      recommendation = 'Challenging but doable. You need a highly focused prep for the final exam to reach this target.';
    } else {
      successProbability = 20;
      status = 'difficult';
      recommendation = 'Highly challenging. You need a near-perfect final score. Double down on core subjects immediately.';
    }
  } else {
    successProbability = 0;
    status = 'impossible';
    recommendation = 'Unfortunately, your current internal & assignment scores make it mathematically impossible to reach this target, even with a perfect final exam score.';
  }
  
  return {
    requiredFinalMarks: Math.round(requiredFinalMarks * 100) / 100,
    isPossible,
    successProbability,
    recommendation,
    status
  };
}

// 6. Attendance Calculator
// Inputs: Total classes conducted, classes attended.
// Target: 75%
// Attendance = (Attended / Conducted) * 100
export function calculateAttendance(attended: number, conducted: number): AttendanceResult {
  if (conducted <= 0) {
    return { percentage: 0, eligible: false, classesToAttend: 0, classesCanMiss: 0 };
  }
  
  const percentage = (attended / conducted) * 100;
  const eligible = percentage >= 75;
  
  let classesToAttend = 0;
  let classesCanMiss = 0;
  
  if (percentage < 75) {
    // How many consecutive classes to attend to reach 75%?
    // Formula: (attended + x) / (conducted + x) >= 0.75
    // attended + x >= 0.75 * conducted + 0.75 * x
    // 0.25 * x >= 0.75 * conducted - attended
    // x >= (0.75 * conducted - attended) / 0.25
    // x >= 3 * conducted - 4 * attended
    classesToAttend = Math.max(0, Math.ceil(3 * conducted - 4 * attended));
  } else {
    // How many classes can we miss while maintaining >= 75%?
    // Formula: attended / (conducted + y) >= 0.75
    // attended >= 0.75 * conducted + 0.75 * y
    // 0.75 * y <= attended - 0.75 * conducted
    // y <= (attended - 0.75 * conducted) / 0.75
    // y <= (attended / 0.75) - conducted
    // y <= (4/3) * attended - conducted
    classesCanMiss = Math.max(0, Math.floor((4 / 3) * attended - conducted));
  }
  
  return {
    percentage: Math.round(percentage * 100) / 100,
    eligible,
    classesToAttend,
    classesCanMiss
  };
}
