import React, { useState, useMemo } from 'react';
import { useData } from '../context/DataContext';
import { FileText, TrendingDown, Loader2, Calendar, AlertCircle, RefreshCw, Target, Lightbulb, Download, CheckCircle2, AlertTriangle, XCircle, TrendingUp } from 'lucide-react';
import { Radar } from 'react-chartjs-2';
import {
    Chart as ChartJS,
    RadialLinearScale,
    PointElement,
    LineElement,
    Filler,
    Tooltip,
    Legend,
} from 'chart.js';

ChartJS.register(
    RadialLinearScale,
    PointElement,
    LineElement,
    Filler,
    Tooltip,
    Legend
);

const Reports: React.FC = () => {
    const { internees, getInterneeAssessments, getCandidateReports, generateCandidateReport, loading, error } = useData();
    const [selectedId, setSelectedId] = useState(internees[0]?.id || '');
    const [isGeneratingReport, setIsGeneratingReport] = useState(false);

    const reports = useMemo(() => getCandidateReports(selectedId), [selectedId, getCandidateReports]);
    const latestReport = reports[0];
    const internee = useMemo(() => internees.find(i => i.id === selectedId), [selectedId, internees]);

    const handleGenerateReport = async () => {
        if (!selectedId) return;
        setIsGeneratingReport(true);
        await generateCandidateReport(selectedId);
        setIsGeneratingReport(false);
    };

    const handleDownloadReport = () => {
        if (!latestReport || !internee) return;

        const headers = ['Report Date', 'Candidate', 'Role', 'Grade', 'Verdict', 'Recommendation', 'Reliability', 'Growth Velocity', 'Manager Note'];
        const row = [
            new Date(latestReport.reportDate).toLocaleDateString(),
            internee.name,
            internee.initialRole,
            latestReport.readinessGrade,
            latestReport.readinessVerdict,
            latestReport.recommendation,
            latestReport.reliabilityScore + '%',
            latestReport.growthVelocity + '%',
            latestReport.managerNote
        ];

        const csvContent = [
            headers.join(','),
            row.map(cell => `"${(cell || '').replace(/"/g, '""')}"`).join(',')
        ].join('\n');

        const blob = new Blob([csvContent], { type: 'text/csv' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `${internee.name.replace(/\s+/g, '_')}_Executive_Report_${new Date(latestReport.reportDate).toISOString().split('T')[0]}.csv`;
        link.click();
    };

    const cpiData = latestReport ? {
        labels: ['Execution', 'Problem Solving', 'Ownership', 'Speed/Accuracy', 'Communication', 'Initiative'],
        datasets: [
            {
                label: 'Candidate CPI',
                data: [
                    latestReport.cpiScores.execution,
                    latestReport.cpiScores.problemSolving,
                    latestReport.cpiScores.ownership,
                    latestReport.cpiScores.speedVsAccuracy,
                    latestReport.cpiScores.communication,
                    latestReport.cpiScores.initiative
                ],
                backgroundColor: 'rgba(59, 130, 246, 0.2)',
                borderColor: 'rgba(59, 130, 246, 1)',
                borderWidth: 2,
            },
        ],
    } : null;

    if (loading) return <div className="flex-center h-screen"><Loader2 size={48} className="animate-spin text-blue" /></div>;
    if (error) return <div className="p-8 text-rose font-bold">{error}</div>;
    if (!internee) return <div className="p-8">Please add an internee to view reports.</div>;

    return (
        <div className="reports-page p-8 pb-20">
            <div className="reports-header flex-between mb-8">
                <div>
                    <h1 className="flex items-center gap-3">
                        <FileText size={32} className="text-navy-900" />
                        Executive Candidate Report
                    </h1>
                    <p className="text-muted">Deep-dive readiness analysis for executive decision making</p>
                </div>
                <div className="controls-group flex gap-3">
                    <select className="internee-select" value={selectedId} onChange={(e) => setSelectedId(e.target.value)}>
                        {internees.map(i => <option key={i.id} value={i.id}>{i.name}</option>)}
                    </select>
                </div>
            </div>

            {/* Main Executive Report Card */}
            <div className="glass-card p-8 mb-8">
                <div className="flex-between mb-8 border-b border-slate-100 pb-4">
                    <div>
                        <h2 className="text-2xl font-bold text-navy-900">{internee.name}</h2>
                        <div className="flex gap-4 text-sm text-slate-500 mt-1">
                            <span>{internee.initialRole}</span>
                            <span>•</span>
                            <span>{internee.department}</span>
                        </div>
                    </div>
                    <div className="flex gap-3">
                        <button onClick={handleDownloadReport} disabled={!latestReport} className="btn-secondary-exec">
                            <Download size={16} /> Download Sheet
                        </button>
                        <button onClick={handleGenerateReport} disabled={isGeneratingReport} className="btn-generate">
                            <RefreshCw size={16} className={isGeneratingReport ? 'animate-spin' : ''} />
                            {isGeneratingReport ? 'Analyzing...' : 'Generate Candidate Report'}
                        </button>
                    </div>
                </div>

                {latestReport ? (
                    <div className="report-content">
                        {/* Top Metrics Grid */}
                        <div className="grid grid-cols-12 gap-8 mb-8">
                            {/* Left: CPI Chart */}
                            <div className="col-span-5 bg-slate-50 rounded-2xl p-4 flex-center">
                                <div style={{ width: '100%', height: '300px' }}>
                                    {cpiData && <Radar data={cpiData} options={{
                                        scales: { r: { min: 0, max: 5, ticks: { stepSize: 1 } } },
                                        plugins: { legend: { display: false } }
                                    }} />}
                                </div>
                            </div>

                            {/* Middle: Grade & Verdict */}
                            <div className="col-span-4 flex flex-col gap-4">
                                <div className="p-6 bg-slate-50 rounded-2xl text-center h-full flex flex-col justify-center">
                                    <div className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-2">Readiness Grade</div>
                                    <div className={`text-6xl font-black mb-2 ${latestReport.readinessGrade === 'A' ? 'text-emerald-600' :
                                            latestReport.readinessGrade === 'B' ? 'text-blue-600' :
                                                latestReport.readinessGrade === 'C' ? 'text-amber-500' : 'text-rose-600'
                                        }`}>{latestReport.readinessGrade}</div>
                                    <div className="text-lg font-bold text-navy-900">{latestReport.readinessVerdict}</div>
                                </div>
                            </div>

                            {/* Right: Velocity & Reliability */}
                            <div className="col-span-3 flex flex-col gap-4">
                                <div className="p-5 bg-slate-50 rounded-2xl">
                                    <div className="text-xs font-bold text-slate-400 uppercase mb-1">Reliability Score</div>
                                    <div className="text-3xl font-black text-navy-900">{latestReport.reliabilityScore}%</div>
                                </div>
                                <div className="p-5 bg-slate-50 rounded-2xl">
                                    <div className="text-xs font-bold text-slate-400 uppercase mb-1">Growth Velocity</div>
                                    <div className="text-3xl font-black text-navy-900">{latestReport.growthVelocity}%</div>
                                </div>
                                <div className="p-5 bg-white border-2 border-slate-100 rounded-2xl">
                                    <div className="text-xs font-bold text-slate-400 uppercase mb-1">Reviewer Rec.</div>
                                    <div className="font-bold text-navy-900 uppercase tracking-wide">{latestReport.recommendation}</div>
                                </div>
                            </div>
                        </div>

                        {/* Executive Summary List */}
                        <div className="grid grid-cols-2 gap-8 mb-8">
                            <div>
                                <h3 className="flex items-center gap-2 font-bold text-navy-900 mb-4">
                                    <CheckCircle2 size={20} className="text-emerald-500" /> Top Strengths
                                </h3>
                                <ul className="space-y-3">
                                    {latestReport.strengths.map((s, i) => (
                                        <li key={i} className="flex gap-3 text-sm text-slate-700 bg-emerald-50/50 p-3 rounded-lg border border-emerald-100">
                                            <span className="font-bold text-emerald-600">✓</span> {s}
                                        </li>
                                    ))}
                                </ul>
                            </div>
                            <div>
                                <h3 className="flex items-center gap-2 font-bold text-navy-900 mb-4">
                                    <AlertTriangle size={20} className="text-amber-500" /> Primary Risks
                                </h3>
                                <ul className="space-y-3">
                                    {latestReport.weaknesses.map((w, i) => (
                                        <li key={i} className="flex gap-3 text-sm text-slate-700 bg-amber-50/50 p-3 rounded-lg border border-amber-100">
                                            <span className="font-bold text-amber-600">!</span> {w}
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        </div>

                        {/* Manager Note */}
                        <div className="bg-slate-900 text-slate-200 p-6 rounded-xl">
                            <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-3">Manager's Final Note</h3>
                            <p className="font-serif italic text-lg leading-relaxed">"{latestReport.managerNote}"</p>
                        </div>

                    </div>
                ) : (
                    <div className="py-20 text-center">
                        <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-4">
                            <Target className="text-slate-300" size={32} />
                        </div>
                        <h3 className="text-lg font-bold text-navy-900 mb-2">No Report Generated</h3>
                        <p className="text-slate-500 max-w-sm mx-auto">Generate a deep-dive candidate report to see CPI analysis, grading, and readiness score.</p>
                    </div>
                )}
            </div>

            <style>{`
                .reports-page { max-width: 1200px; margin: 0 auto; }
                .flex-between { display: flex; justify-content: space-between; align-items: center; }
                .flex-center { display: flex; justify-content: center; align-items: center; }
                .internee-select {
                    appearance: none; background: white; border: 1.5px solid var(--slate-200);
                    padding: 0.75rem 1.25rem; border-radius: 12px; font-weight: 700;
                    color: var(--navy-900); cursor: pointer; min-width: 250px;
                }
                .btn-generate {
                    display: flex; align-items: center; gap: 0.5rem; padding: 0.75rem 1.5rem;
                    background: var(--navy-900); color: white; border: none; border-radius: 12px;
                    font-weight: 700; cursor: pointer; transition: all 0.2s;
                }
                .btn-generate:hover:not(:disabled) { background: var(--navy-800); transform: translateY(-1px); }
                .btn-secondary-exec {
                    display: flex; align-items: center; gap: 0.5rem; padding: 0.75rem 1.5rem;
                    background: white; border: 1px solid var(--slate-200); color: var(--navy-900);
                    border-radius: 12px; font-weight: 700; cursor: pointer; transition: all 0.2s;
                }
                .btn-secondary-exec:hover { background: var(--slate-50); }
            `}</style>
        </div>
    );
};

export default Reports;
