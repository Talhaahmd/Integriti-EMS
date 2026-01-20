import React, { useState, useMemo } from 'react';
import { useData } from '../context/DataContext';
import { FileText, TrendingDown, Loader2, Calendar, AlertCircle, RefreshCw, Target, Lightbulb } from 'lucide-react';

const Reports: React.FC = () => {
    const { internees, getInterneeAssessments, reports, generateExecutiveReport, loading, error } = useData();
    const [selectedId, setSelectedId] = useState(internees[0]?.id || '');
    const [timeView, setTimeView] = useState<'daily' | 'weekly' | 'monthly'>('daily');
    const [isGeneratingReport, setIsGeneratingReport] = useState(false);

    const latestReport = reports[0];

    const handleGenerateReport = async () => {
        setIsGeneratingReport(true);
        await generateExecutiveReport();
        setIsGeneratingReport(false);
    };

    const internee = useMemo(() => internees.find(i => i.id === selectedId), [selectedId, internees]);
    const allAssessments = useMemo(() => getInterneeAssessments(selectedId), [selectedId, getInterneeAssessments]);

    // Filter assessments based on time view
    const filteredAssessments = useMemo(() => {
        const now = new Date();
        const filterDate = new Date();

        if (timeView === 'daily') {
            filterDate.setDate(now.getDate() - 7); // Last 7 days
        } else if (timeView === 'weekly') {
            filterDate.setDate(now.getDate() - 30); // Last 30 days
        } else {
            filterDate.setMonth(now.getMonth() - 3); // Last 3 months
        }

        return allAssessments.filter(a => new Date(a.assessmentDate) >= filterDate);
    }, [allAssessments, timeView]);

    if (loading) return <div className="flex-center h-screen"><Loader2 size={48} className="animate-spin text-blue" /></div>;
    if (error) return <div className="p-8 text-rose font-bold">{error}</div>;
    if (!internee) return <div className="p-8">Please add an internee to view reports.</div>;

    const getRatingColor = (rating: number) => {
        if (rating === 5) return '#10b981'; // green
        if (rating === 4) return '#3b82f6'; // blue
        if (rating === 3) return '#f59e0b'; // amber
        if (rating === 2) return '#ef4444'; // rose
        return '#dc2626'; // dark red
    };

    const getStatusBadgeClass = (status: string) => {
        const classes = {
            'Healthy': 'status-badge status-healthy',
            'Normal': 'status-badge status-normal',
            'Unhealthy': 'status-badge status-unhealthy',
            'Critical': 'status-badge status-critical'
        };
        return classes[status as keyof typeof classes] || 'status-badge';
    };

    return (
        <div className="reports-page p-8 pb-20">
            <div className="reports-header flex-between mb-8">
                <div>
                    <h1 className="flex items-center gap-3">
                        <FileText size={32} className="text-navy-900" />
                        Executive Daily Assessment Report
                    </h1>
                    <p className="text-muted">Critical PM-level evaluations with day-to-day performance tracking</p>
                </div>
                <div className="controls-group flex gap-3">
                    <select
                        className="internee-select"
                        value={selectedId}
                        onChange={(e) => setSelectedId(e.target.value)}
                    >
                        {internees.map(i => <option key={i.id} value={i.id}>{i.name}</option>)}
                    </select>
                </div>
            </div>

            {/* Timeline Toggle */}
            <div className="timeline-toggle mb-8">
                <button
                    className={`timeline-btn ${timeView === 'daily' ? 'active' : ''}`}
                    onClick={() => setTimeView('daily')}
                >
                    <Calendar size={16} />
                    Daily (7 days)
                </button>
                <button
                    className={`timeline-btn ${timeView === 'weekly' ? 'active' : ''}`}
                    onClick={() => setTimeView('weekly')}
                >
                    <Calendar size={16} />
                    Weekly (30 days)
                </button>
                <button
                    className={`timeline-btn ${timeView === 'monthly' ? 'active' : ''}`}
                    onClick={() => setTimeView('monthly')}
                >
                    <Calendar size={16} />
                    Monthly (90 days)
                </button>
            </div>

            {/* Summary Stats */}
            <div className="summary-grid mb-8">
                <div className="stat-card">
                    <div className="stat-label">Average Rating</div>
                    <div className="stat-value">
                        {filteredAssessments.length > 0
                            ? (filteredAssessments.reduce((sum, a) => sum + a.overallRating, 0) / filteredAssessments.length).toFixed(1)
                            : 'N/A'
                        }/5
                    </div>
                </div>
                <div className="stat-card">
                    <div className="stat-label">Current Status</div>
                    <div className="stat-value">
                        {filteredAssessments[0]?.currentStatus || 'Pending'}
                    </div>
                </div>
                <div className="stat-card">
                    <div className="stat-label">Evaluations</div>
                    <div className="stat-value">{filteredAssessments.length}</div>
                </div>
                <div className="stat-card">
                    <div className="stat-label">Critical Issues</div>
                    <div className="stat-value text-rose">
                        {filteredAssessments.filter(a => a.currentStatus === 'Critical' || a.currentStatus === 'Unhealthy').length}
                    </div>
                </div>
            </div>

            {/* Daily Assessment Table */}
            {filteredAssessments.length === 0 ? (
                <div className="glass-card p-12 text-center">
                    <AlertCircle size={48} className="mx-auto mb-4 text-slate-300" />
                    <h3 className="text-xl font-bold text-slate-600 mb-2">No Assessments Available</h3>
                    <p className="text-muted">Submit evaluations to generate AI-powered daily assessments.</p>
                </div>
            ) : (
                <div className="glass-card p-0 overflow-hidden">
                    <div className="assessment-table">
                        <div className="table-header">
                            <div className="th th-date">Date</div>
                            <div className="th th-rating">Rating</div>
                            <div className="th th-reason">Critical Analysis</div>
                            <div className="th th-improvements">Areas of Improvement</div>
                            <div className="th th-status">Status</div>
                        </div>
                        <div className="table-body">
                            {filteredAssessments.map((assessment) => (
                                <div key={assessment.id} className="table-row">
                                    <div className="td td-date">
                                        <div className="date-label">
                                            {new Date(assessment.assessmentDate).toLocaleDateString('en-US', {
                                                weekday: 'short',
                                                month: 'short',
                                                day: 'numeric'
                                            })}
                                        </div>
                                    </div>
                                    <div className="td td-rating">
                                        <div
                                            className="rating-badge"
                                            style={{
                                                backgroundColor: getRatingColor(assessment.overallRating),
                                                color: 'white'
                                            }}
                                        >
                                            {assessment.overallRating}/5
                                        </div>
                                    </div>
                                    <div className="td td-reason">
                                        <p className="reason-text">{assessment.reasoning}</p>
                                        {assessment.kpiAnalysis && (
                                            <div className="kpi-mini mt-3">
                                                <div className="kpi-mini-item">
                                                    <span className="kpi-label">Execution:</span>
                                                    <span className="kpi-score">{assessment.kpiAnalysis.executionQuality.score}/5</span>
                                                </div>
                                                <div className="kpi-mini-item">
                                                    <span className="kpi-label">Problem Solving:</span>
                                                    <span className="kpi-score">{assessment.kpiAnalysis.problemSolving.score}/5</span>
                                                </div>
                                                <div className="kpi-mini-item">
                                                    <span className="kpi-label">Communication:</span>
                                                    <span className="kpi-score">{assessment.kpiAnalysis.communication.score}/5</span>
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                    <div className="td td-improvements">
                                        <ul className="improvements-list">
                                            {assessment.areasOfImprovement.map((improvement, idx) => (
                                                <li key={idx} className="improvement-item">
                                                    <TrendingDown size={14} className="improvement-icon" />
                                                    {improvement}
                                                </li>
                                            ))}
                                        </ul>
                                    </div>
                                    <div className="td td-status">
                                        <span className={getStatusBadgeClass(assessment.currentStatus)}>
                                            {assessment.currentStatus}
                                        </span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            )}

            <style>{`
                .reports-page { max-width: 1600px; margin: 0 auto; }
                .flex-between { display: flex; justify-content: space-between; align-items: center; }
                .flex-center { display: flex; justify-content: center; align-items: center; }

                .internee-select {
                    appearance: none;
                    background: white;
                    border: 1.5px solid var(--slate-200);
                    padding: 0.75rem 1.25rem;
                    border-radius: 12px;
                    font-weight: 700;
                    font-size: 0.875rem;
                    color: var(--navy-900);
                    outline: none;
                    cursor: pointer;
                    min-width: 200px;
                }

                .timeline-toggle {
                    display: flex;
                    gap: 1rem;
                    background: var(--slate-50);
                    padding: 0.5rem;
                    border-radius: 16px;
                    width: fit-content;
                }

                .timeline-btn {
                    display: flex;
                    align-items: center;
                    gap: 0.5rem;
                    padding: 0.75rem 1.5rem;
                    border-radius: 12px;
                    font-size: 0.875rem;
                    font-weight: 700;
                    color: var(--slate-600);
                    background: transparent;
                    transition: all 0.2s;
                    border: none;
                    cursor: pointer;
                }

                .timeline-btn.active {
                    background: white;
                    color: var(--navy-900);
                    box-shadow: 0 2px 8px rgba(0,0,0,0.08);
                }

                .summary-grid {
                    display: grid;
                    grid-template-columns: repeat(4, 1fr);
                    gap: 1.5rem;
                }

                .stat-card {
                    background: white;
                    border: 1px solid var(--slate-100);
                    border-radius: 16px;
                    padding: 1.5rem;
                    box-shadow: 0 1px 3px rgba(0,0,0,0.05);
                }

                .stat-label {
                    font-size: 0.75rem;
                    font-weight: 700;
                    color: var(--slate-400);
                    text-transform: uppercase;
                    letter-spacing: 0.05em;
                    margin-bottom: 0.5rem;
                }

                .stat-value {
                    font-size: 2rem;
                    font-weight: 900;
                    color: var(--navy-900);
                }

                .assessment-table {
                    width: 100%;
                    overflow-x: auto;
                }

                .table-header {
                    display: grid;
                    grid-template-columns: 140px 100px 2fr 1.5fr 120px;
                    background: var(--slate-50);
                    border-bottom: 2px solid var(--slate-200);
                    padding: 1rem;
                    font-size: 0.75rem;
                    font-weight: 800;
                    color: var(--slate-600);
                    text-transform: uppercase;
                    letter-spacing: 0.05em;
                }

                .table-body {
                    max-height: 70vh;
                    overflow-y: auto;
                }

                .table-row {
                    display: grid;
                    grid-template-columns: 140px 100px 2fr 1.5fr 120px;
                    padding: 1.5rem 1rem;
                    border-bottom: 1px solid var(--slate-100);
                    transition: background 0.2s;
                }

                .table-row:hover {
                    background: var(--slate-50);
                }

                .td {
                    display: flex;
                    align-items: flex-start;
                    padding: 0 0.5rem;
                }

                .date-label {
                    font-weight: 700;
                    font-size: 0.875rem;
                    color: var(--navy-900);
                }

                .rating-badge {
                    padding: 0.5rem 1rem;
                    border-radius: 12px;
                    font-weight: 900;
                    font-size: 1.125rem;
                    text-align: center;
                    min-width: 60px;
                    box-shadow: 0 2px 8px rgba(0,0,0,0.15);
                }

                .reason-text {
                    font-size: 0.9375rem;
                    line-height: 1.6;
                    color: var(--slate-700);
                }

                .kpi-mini {
                    display: flex;
                    gap: 1rem;
                    flex-wrap: wrap;
                }

                .kpi-mini-item {
                    display: flex;
                    gap: 0.5rem;
                    align-items: center;
                    font-size: 0.75rem;
                }

                .kpi-label {
                    color: var(--slate-500);
                    font-weight: 600;
                }

                .kpi-score {
                    color: var(--navy-900);
                    font-weight: 800;
                }

                .improvements-list {
                    list-style: none;
                    padding: 0;
                    margin: 0;
                    display: flex;
                    flex-direction: column;
                    gap: 0.75rem;
                }

                .improvement-item {
                    display: flex;
                    gap: 0.5rem;
                    align-items: flex-start;
                    font-size: 0.875rem;
                    color: var(--slate-700);
                    line-height: 1.5;
                }

                .improvement-icon {
                    color: var(--accent-amber);
                    flex-shrink: 0;
                    margin-top: 2px;
                }

                .status-badge {
                    padding: 0.5rem 1rem;
                    border-radius: 99px;
                    font-size: 0.75rem;
                    font-weight: 800;
                    text-transform: uppercase;
                    letter-spacing: 0.05em;
                    white-space: nowrap;
                }

                .status-healthy {
                    background: #dcfce7;
                    color: #166534;
                    border: 1.5px solid #86efac;
                }

                .status-normal {
                    background: #dbeafe;
                    color: #1e40af;
                    border: 1.5px solid #93c5fd;
                }

                .status-unhealthy {
                    background: #fef3c7;
                    color: #92400e;
                    border: 1.5px solid #fde047;
                }

                .status-critical {
                    background: #fee2e2;
                    color: #991b1b;
                    border: 1.5px solid #fca5a5;
                }

                .animate-spin {
                    animation: spin 1s linear infinite;
                }

                @keyframes spin {
                    from { transform: rotate(0deg); }
                    to { transform: rotate(360deg); }
                }

                @media (max-width: 1400px) {
                    .table-header, .table-row {
                        grid-template-columns: 120px 90px 1.5fr 1fr 110px;
                    }
                }
            `}</style>
        </div>
    );
};

export default Reports;
