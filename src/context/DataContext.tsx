import React, { createContext, useContext, useState, useEffect } from 'react';
import type { Internee, Evaluation, AIInsight, TaskHistoryEntry, SystemAnalytics, ExecutiveReport, DailyAssessment, CandidateReport } from '../types';
import { supabase } from '../utils/supabase';

interface DataContextType {
    internees: Internee[];
    evaluations: Evaluation[];
    insights: AIInsight[];
    analytics: SystemAnalytics | null;
    reports: ExecutiveReport[];
    dailyAssessments: DailyAssessment[];
    candidateReports: CandidateReport[];
    loading: boolean;
    error: string | null;
    addInternee: (internee: Omit<Internee, 'id'>) => Promise<void>;
    addEvaluation: (evaluation: Omit<Evaluation, 'id'>) => Promise<void>;
    getInterneeEvaluations: (id: string) => Evaluation[];
    getInterneeAssessments: (id: string) => DailyAssessment[];
    getInterneeTaskHistory: (id: string) => TaskHistoryEntry[];
    getCandidateReports: (interneeId: string) => CandidateReport[];
    refreshData: () => Promise<void>;
    generateExecutiveReport: () => Promise<void>;
    generateCandidateReport: (interneeId: string) => Promise<void>;
    triggerAIProcessing: (interneeId: string, evaluationId: string) => Promise<void>;
}

const DataContext = createContext<DataContextType | undefined>(undefined);

export const DataProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [internees, setInternees] = useState<Internee[]>([]);
    const [evaluations, setEvaluations] = useState<Evaluation[]>([]);
    const [insights, setInsights] = useState<AIInsight[]>([]);
    const [analytics, setAnalytics] = useState<SystemAnalytics | null>(null);
    const [reports, setReports] = useState<ExecutiveReport[]>([]);
    const [candidateReports, setCandidateReports] = useState<CandidateReport[]>([]);
    const [dailyAssessments, setDailyAssessments] = useState<DailyAssessment[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const fetchData = async () => {
        setLoading(true);
        setError(null);
        try {
            // Fetch Internees
            const { data: interneeData, error: interneeError } = await supabase
                .from('internees')
                .select('*')
                .order('name');

            if (interneeError) throw interneeError;

            const mappedInternees: Internee[] = interneeData.map(i => ({
                id: i.id,
                name: i.name,
                initialRole: i.initial_role,
                department: i.department,
                startDate: i.start_date,
                status: i.status,
                managerNotes: i.manager_notes,
                email: i.email,
                location: i.location,
                strategicFit: i.strategic_fit
            }));

            // Fetch Evaluations
            const { data: evalData, error: evalError } = await supabase
                .from('evaluations')
                .select('*')
                .order('date', { ascending: false });

            if (evalError) throw evalError;

            const mappedEvaluations: Evaluation[] = evalData.map(e => ({
                id: e.id,
                interneeId: e.internee_id,
                date: e.date,
                executionQuality: e.execution_quality,
                problemSolving: e.problem_solving,
                communication: e.communication,
                ownership: e.ownership,
                speedVsAccuracy: e.speed_vs_accuracy,
                initiative: e.initiative,
                taskType: e.task_type,
                expectedOutcome: e.expected_outcome,
                actualWorkDone: e.actual_work_done,
                managerNotes: e.manager_notes,
                overallRating: e.overall_rating
            }));

            // Fetch Insights
            const { data: insightData, error: insightError } = await supabase
                .from('ai_insights')
                .select('*')
                .order('timestamp', { ascending: false });

            if (insightError) throw insightError;

            const mappedInsights: AIInsight[] = insightData.map(ai => ({
                id: ai.id,
                interneeId: ai.internee_id,
                type: ai.type,
                title: ai.title,
                content: ai.content,
                timestamp: ai.timestamp
            }));

            // Fetch Analytics
            const { data: analyticsData, error: analyticsError } = await supabase
                .from('system_analytics')
                .select('*')
                .eq('metric_name', 'system_overview')
                .single();

            if (analyticsError && analyticsError.code !== 'PGRST116') { // PGRST116 means no rows found for single()
                throw analyticsError;
            }

            if (analyticsData) {
                setAnalytics({
                    totalCohort: analyticsData.metric_value.total_cohort,
                    deptDistribution: analyticsData.metric_value.dept_distribution,
                    avgRating: analyticsData.metric_value.avg_rating,
                    performanceDistribution: analyticsData.metric_value.performance_distribution,
                    updatedAt: analyticsData.updated_at
                });
            } else {
                setAnalytics(null);
            }

            // Fetch Reports
            const { data: reportData, error: reportError } = await supabase
                .from('executive_reports')
                .select('*')
                .order('created_at', { ascending: false });

            if (reportError) throw reportError;

            if (reportData) {
                setReports(reportData.map(r => ({
                    id: r.id,
                    title: r.title,
                    summary: r.summary,
                    keyFindings: r.key_findings,
                    recommendations: r.recommendations,
                    reportDate: r.report_date,
                    createdAt: r.created_at
                })));
            }

            // Fetch Daily Assessments
            const { data: assessmentData, error: assessmentError } = await supabase
                .from('daily_assessments')
                .select('*')
                .order('assessment_date', { ascending: false });

            if (assessmentError) throw assessmentError;

            if (assessmentData) {
                setDailyAssessments(assessmentData.map(a => ({
                    id: a.id,
                    interneeId: a.internee_id,
                    evaluationId: a.evaluation_id,
                    assessmentDate: a.assessment_date,
                    overallRating: a.overall_rating,
                    reasoning: a.reasoning,
                    areasOfImprovement: a.areas_of_improvement,
                    currentStatus: a.current_status,
                    kpiAnalysis: a.kpi_analysis,
                    createdAt: a.created_at
                })));
            }

            // Fetch Candidate Reports
            const { data: candData, error: candError } = await supabase
                .from('candidate_reports')
                .select('*')
                .order('report_date', { ascending: false });

            if (candError) throw candError;

            const mappedCandidateReports: CandidateReport[] = candData ? candData.map(r => ({
                id: r.id,
                interneeId: r.internee_id,
                reportDate: r.report_date,
                cpiScores: r.cpi_scores,
                reliabilityScore: r.reliability_score,
                growthVelocity: r.growth_velocity,
                strengths: r.strengths,
                weaknesses: r.weaknesses,
                readinessGrade: r.readiness_grade,
                readinessVerdict: r.readiness_verdict,
                recommendation: r.recommendation,
                managerNote: r.manager_note
            })) : [];

            setInternees(mappedInternees);
            setEvaluations(mappedEvaluations);
            setInsights(mappedInsights);
            setCandidateReports(mappedCandidateReports);
        } catch (err: any) {
            console.error('Error fetching data from Supabase:', err.message);
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const triggerAIProcessing = async (interneeId: string, evaluationId: string) => {
        try {
            // Call the local Node.js backend
            const response = await fetch('http://localhost:5001/api/process-evaluation', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ interneeId, evaluationId })
            });
            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.message || 'Failed to trigger AI processing');
            }
            // Refresh data to show new insights/analytics
            fetchData();
        } catch (err: any) {
            console.error('AI Processing Trigger Error:', err.message);
            setError(err.message);
        }
    };

    const addInternee = async (newInternee: Omit<Internee, 'id'>) => {
        try {
            const { data, error } = await supabase
                .from('internees')
                .insert([{
                    name: newInternee.name,
                    initial_role: newInternee.initialRole,
                    department: newInternee.department,
                    start_date: newInternee.startDate,
                    status: newInternee.status,
                    manager_notes: newInternee.managerNotes,
                    email: newInternee.email,
                    location: newInternee.location,
                    strategic_fit: newInternee.strategicFit
                }])
                .select();

            if (error) throw error;

            if (data) {
                const mapped = {
                    id: data[0].id,
                    name: data[0].name,
                    initialRole: data[0].initial_role,
                    department: data[0].department,
                    startDate: data[0].start_date,
                    status: data[0].status,
                    managerNotes: data[0].manager_notes,
                    email: data[0].email,
                    location: data[0].location,
                    strategicFit: data[0].strategic_fit
                };
                setInternees(prev => [...prev, mapped]);
            }
        } catch (err: any) {
            console.error('Error adding internee:', err.message);
            throw err;
        }
    };

    const addEvaluation = async (newEval: Omit<Evaluation, 'id'>) => {
        try {
            const { data, error } = await supabase
                .from('evaluations')
                .insert([{
                    internee_id: newEval.interneeId,
                    date: newEval.date,
                    execution_quality: newEval.executionQuality,
                    problem_solving: newEval.problemSolving,
                    communication: newEval.communication,
                    ownership: newEval.ownership,
                    speed_vs_accuracy: newEval.speedVsAccuracy,
                    initiative: newEval.initiative,
                    task_type: newEval.taskType,
                    expected_outcome: newEval.expectedOutcome,
                    actual_work_done: newEval.actualWorkDone,
                    manager_notes: newEval.managerNotes,
                    overall_rating: newEval.overallRating
                }])
                .select();

            if (error) throw error;

            if (data) {
                const evaluationId = data[0].id;
                const mapped = {
                    id: evaluationId,
                    interneeId: data[0].internee_id,
                    date: data[0].date,
                    executionQuality: data[0].execution_quality,
                    problemSolving: data[0].problem_solving,
                    communication: data[0].communication,
                    ownership: data[0].ownership,
                    speedVsAccuracy: data[0].speed_vs_accuracy,
                    initiative: data[0].initiative,
                    taskType: data[0].task_type,
                    expectedOutcome: data[0].expected_outcome,
                    actualWorkDone: data[0].actual_work_done,
                    managerNotes: data[0].manager_notes,
                    overallRating: data[0].overall_rating
                };
                setEvaluations(prev => [mapped, ...prev]);

                // Proactively trigger AI processing
                triggerAIProcessing(newEval.interneeId, evaluationId);
            }
        } catch (err: any) {
            console.error('Error adding evaluation:', err.message);
            throw err;
        }
    };

    const generateExecutiveReport = async () => {
        try {
            const response = await fetch('http://localhost:5001/api/generate-executive-report', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' }
            });
            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.message || 'Failed to generate executive report');
            }
            fetchData();
        } catch (err: any) {
            console.error('Generate Report Error:', err);
            if (err.message === 'Failed to fetch') {
                setError('Cannot connect to AI Backend. Is the server running on port 5001?');
            } else {
                setError(err.message);
            }
        }
    };

    const generateCandidateReport = async (interneeId: string) => {
        try {
            const response = await fetch('http://localhost:5001/api/generate-candidate-report', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ interneeId })
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.message || 'Failed to generate candidate report');
            }
            fetchData();
        } catch (err: any) {
            console.error('Generate Candidate Report Error:', err);
            if (err.message === 'Failed to fetch') {
                setError('Cannot connect to AI Backend. Is the server running on port 5001?');
            } else {
                setError(err.message);
            }
        }
    };

    const getInterneeEvaluations = (id: string) => {
        return evaluations.filter(e => e.interneeId === id).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    };

    const getInterneeAssessments = (id: string) => {
        return dailyAssessments
            .filter(a => a.interneeId === id)
            .sort((a, b) => new Date(b.assessmentDate).getTime() - new Date(a.assessmentDate).getTime());
    };

    const getCandidateReports = (interneeId: string) => {
        return candidateReports
            .filter(r => r.interneeId === interneeId)
            .sort((a, b) => new Date(b.reportDate).getTime() - new Date(a.reportDate).getTime());
    };

    const getInterneeTaskHistory = (id: string): TaskHistoryEntry[] => {
        const interneeEvals = evaluations.filter(e => e.interneeId === id);
        return interneeEvals.map(e => ({
            id: `task-${e.id}`,
            date: e.date,
            taskTitle: e.expectedOutcome.length > 30 ? e.expectedOutcome.substring(0, 30) + '...' : e.expectedOutcome,
            type: e.taskType,
            expectedOutcome: e.expectedOutcome,
            actualOutcome: e.actualWorkDone,
            status: 'Completed',
            avgScore: e.overallRating
        }));
    };

    return (
        <DataContext.Provider value={{
            internees,
            evaluations,
            insights,
            analytics,
            reports,
            dailyAssessments,
            candidateReports,
            loading,
            error,
            addInternee,
            addEvaluation,
            getInterneeEvaluations,
            getInterneeAssessments,
            getCandidateReports,
            getInterneeTaskHistory,
            refreshData: fetchData,
            generateExecutiveReport,
            generateCandidateReport,
            triggerAIProcessing
        }}>
            {children}
        </DataContext.Provider>
    );
};

export const useData = () => {
    const context = useContext(DataContext);
    if (!context) throw new Error('useData must be used within a DataProvider');
    return context;
};
