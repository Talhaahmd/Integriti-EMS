export type InterneeStatus = 'Active' | 'Observing' | 'Transitioning';

export type TaskType = 'Dev' | 'Research' | 'QA' | 'Ops' | 'Coordination' | 'Design' | 'Other';

export type LocationType = 'Remote' | 'HQ' | 'Hybrid';

export interface StrategicFit {
  domain: string;
  match: number;
  reasoning: string;
}

export interface Internee {
  id: string;
  name: string;
  initialRole: string;
  department: string;
  startDate: string;
  status: InterneeStatus;
  managerNotes: string;
  email: string;
  location: LocationType;
  strategicFit?: StrategicFit[];
}

export interface TaskHistoryEntry {
  id: string;
  date: string;
  taskTitle: string;
  taskObjective?: string;
  type: TaskType;
  expectedOutcome: string;
  actualOutcome: string;
  status: 'Completed' | 'In Progress' | 'Blocked' | 'Stalled';
  avgScore: number;
}

export interface Evaluation {
  id: string;
  interneeId: string;
  date: string;
  executionQuality: number; // 1-5
  problemSolving: number; // 1-5
  communication: number; // 1-5
  ownership: number; // 1-5
  speedVsAccuracy: number; // 1-5
  initiative: number; // 1-5
  taskType: TaskType;
  expectedOutcome: string;
  actualWorkDone: string;
  managerNotes: string;
  overallRating: number;
}

export interface AIInsight {
  id: string;
  interneeId?: string;
  type: 'Pattern' | 'Risk' | 'Suggestion' | 'Intelligence';
  title: string;
  content: string;
  timestamp: string;
}

export interface DepartmentFit {
  department: string;
  matchPercentage: number;
  reasoning: string;
}

export interface SystemAnalytics {
  totalCohort: number;
  deptDistribution: Record<string, number>;
  avgRating: number;
  performanceDistribution: { range: string, count: number, color: string }[];
  updatedAt: string;
}

export interface ExecutiveReport {
  id: string;
  title: string;
  summary: string;
  keyFindings: string[];
  recommendations: string[];
  reportDate: string;
}

export interface DailyAssessment {
  id: string;
  interneeId: string;
  evaluationId: string;
  assessmentDate: string;
  overallRating: 1 | 2 | 3 | 4 | 5;
  reasoning: string;
  areasOfImprovement: string[];
  currentStatus: 'Healthy' | 'Normal' | 'Unhealthy' | 'Critical';
  kpiAnalysis?: {
    executionQuality: { score: number; insight: string };
    problemSolving: { score: number; insight: string };
    communication: { score: number; insight: string };
    ownership: { score: number; insight: string };
    velocity: { score: number; insight: string };
    initiative: { score: number; insight: string };
  };
  createdAt: string;
}

export interface CandidateReport {
  id: string;
  interneeId: string;
  reportDate: string;
  cpiScores: {
    execution: number;
    problemSolving: number;
    ownership: number;
    speedVsAccuracy: number;
    communication: number;
    initiative: number;
  };
  reliabilityScore: number;
  growthVelocity: number;
  strengths: string[];
  weaknesses: string[];
  readinessGrade: 'A' | 'B' | 'C' | 'D';
  readinessVerdict: string;
  recommendation: 'Continue' | 'Extend' | 'Convert' | 'Terminate';
  managerNote: string;
}
