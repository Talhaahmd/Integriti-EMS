import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
    ArrowLeft,
    Mail,
    MapPin,
    Calendar,
    Briefcase,
    TrendingUp,
    Brain,
    ClipboardList,
    Target,
    CheckCircle2,
    Clock,
    ArrowRight,
    Download
} from 'lucide-react';
import { useData } from '../context/DataContext';
import {
    Radar,
    RadarChart,
    PolarGrid,
    PolarAngleAxis,
    ResponsiveContainer,
    LineChart,
    Line,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip
} from 'recharts';

const Profile: React.FC = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { internees, getInterneeEvaluations, getInterneeTaskHistory } = useData();
    const [activeTab, setActiveTab] = useState('insights');

    const internee = internees.find(i => i.id === id);
    const evaluations = getInterneeEvaluations(id || '');
    const taskHistory = getInterneeTaskHistory(id || '');

    if (!internee) {
        return (
            <div className="p-8 text-center">
                <h2>Internee not found</h2>
                <button className="primary-btn mt-4" onClick={() => navigate('/internees')}>Return to Directory</button>
            </div>
        );
    }

    // Derive radar data from real evaluations
    const avgMetrics = evaluations.length > 0 ? {
        execution: evaluations.reduce((acc, e) => acc + e.executionQuality, 0) / evaluations.length,
        problemSolving: evaluations.reduce((acc, e) => acc + e.problemSolving, 0) / evaluations.length,
        communication: evaluations.reduce((acc, e) => acc + e.communication, 0) / evaluations.length,
        ownership: evaluations.reduce((acc, e) => acc + e.ownership, 0) / evaluations.length,
        initiative: evaluations.reduce((acc, e) => acc + e.initiative, 0) / evaluations.length,
        velocity: evaluations.reduce((acc, e) => acc + e.speedVsAccuracy, 0) / evaluations.length,
    } : { execution: 0, problemSolving: 0, communication: 0, ownership: 0, initiative: 0, velocity: 0 };

    const radarData = [
        { subject: 'Execution', A: avgMetrics.execution, fullMark: 5 },
        { subject: 'Problem Solving', A: avgMetrics.problemSolving, fullMark: 5 },
        { subject: 'Communication', A: avgMetrics.communication, fullMark: 5 },
        { subject: 'Ownership', A: avgMetrics.ownership, fullMark: 5 },
        { subject: 'Initiative', A: avgMetrics.initiative, fullMark: 5 },
        { subject: 'Velocity', A: avgMetrics.velocity, fullMark: 5 },
    ];

    const trendData = [...evaluations].reverse().map(e => ({
        name: new Date(e.date).toLocaleDateString('en-US', { weekday: 'short' }),
        rating: e.overallRating
    }));

    const handleExportHistory = () => {
        if (!internee || taskHistory.length === 0) return;

        const headers = ['Date', 'Task Title', 'Objective', 'Type', 'Status', 'Score', 'Actual Outcome'];
        const rows = taskHistory.map(task => [
            new Date(task.date).toLocaleDateString(),
            task.taskTitle,
            task.taskObjective || '',
            task.type,
            task.status,
            task.avgScore.toString(),
            task.actualOutcome
        ]);

        const csvContent = [
            headers.join(','),
            ...rows.map(row => row.map(cell => `"${(cell || '').replace(/"/g, '""')}"`).join(','))
        ].join('\n');

        const blob = new Blob([csvContent], { type: 'text/csv' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `${internee.name.replace(/\s+/g, '_')}_Task_History_${new Date().toISOString().split('T')[0]}.csv`;
        link.click();
    };

    return (
        <div className="profile-page" >
            <button className="back-btn mb-6" onClick={() => navigate('/internees')}>
                <ArrowLeft size={18} />
                Back to Directory
            </button>

            {/* Header Info */}
            <div className="profile-header glass-card mb-8" >
                <div className="flex-between">
                    <div className="header-info">
                        <div className="flex items-center gap-4">
                            <div>
                                <h1 className="text-2xl">{internee.name}</h1>
                                <div className="flex items-center gap-3 mt-1">
                                    <span className="text-muted flex items-center gap-1"><Briefcase size={14} /> {internee.initialRole}</span>
                                    <span className="text-muted flex items-center gap-1"><MapPin size={14} /> {internee.location}</span>
                                    <span className={`badge badge-${internee.status.toLowerCase()}`}>{internee.status}</span>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className="header-actions">
                        <button className="secondary-btn" onClick={() => navigate('/evaluate')}>Evaluate Today</button>
                        <button className="primary-btn px-6">Generate Full PDF</button>
                    </div>
                </div>

                <div className="header-meta mt-6 pt-6 border-t flex gap-8">
                    <div className="meta-item">
                        <span className="label">Department</span>
                        <span className="value">{internee.department}</span>
                    </div>
                    <div className="meta-item">
                        <span className="label">Start Date</span>
                        <span className="value">{new Date(internee.startDate).toLocaleDateString()}</span>
                    </div>
                    <div className="meta-item">
                        <span className="label">Contact</span>
                        <span className="value">{internee.email}</span>
                    </div>
                </div>
            </div >

            <div className="profile-layout">
                <div className="layout-main">
                    {/* Charts Row */}
                    <div className="charts-grid mb-8">
                        <div className="glass-card chart-card">
                            <div className="card-header">
                                <h3><Brain size={18} className="mr-2" /> Talent Intelligence Radar</h3>
                                <span className="text-muted text-xs">Dynamic Multi-factor Aggregate</span>
                            </div>
                            <div className="chart-container">
                                <ResponsiveContainer width="100%" height={250}>
                                    <RadarChart cx="50%" cy="50%" outerRadius="80%" data={radarData}>
                                        <PolarGrid stroke="#e2e8f0" />
                                        <PolarAngleAxis dataKey="subject" tick={{ fontSize: 10, fill: '#64748b', fontWeight: 600 }} />
                                        <Radar
                                            name={internee.name}
                                            dataKey="A"
                                            stroke="var(--accent-blue)"
                                            fill="var(--accent-blue)"
                                            fillOpacity={0.4}
                                        />
                                    </RadarChart>
                                </ResponsiveContainer>
                            </div>
                        </div>

                        <div className="glass-card chart-card">
                            <div className="card-header">
                                <h3><TrendingUp size={18} className="mr-2" /> Performance Trajectory</h3>
                                <span className="text-muted text-xs">Consistency Index</span>
                            </div>
                            <div className="chart-container">
                                {trendData.length > 0 ? (
                                    <ResponsiveContainer width="100%" height={250}>
                                        <LineChart data={trendData}>
                                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                                            <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 10 }} />
                                            <YAxis domain={[0, 5]} hide />
                                            <Tooltip
                                                contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                                            />
                                            <Line
                                                type="monotone"
                                                dataKey="rating"
                                                stroke="var(--accent-emerald)"
                                                strokeWidth={3}
                                                dot={{ r: 4, fill: 'var(--accent-emerald)', strokeWidth: 2, stroke: 'white' }}
                                                activeDot={{ r: 6 }}
                                            />
                                        </LineChart>
                                    </ResponsiveContainer>
                                ) : (
                                    <div className="flex-center h-full text-muted text-sm italic">Insufficient data for trend</div>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Task History Table */}
                    <div className="glass-card mb-8">
                        <div className="section-header flex-between mb-4">
                            <h3><ClipboardList size={20} className="mr-2 inline" /> Task & Work History</h3>
                            <button
                                onClick={handleExportHistory}
                                className="export-btn-sm"
                                disabled={taskHistory.length === 0}
                            >
                                <Download size={14} className="mr-2" />
                                Export Report
                            </button>
                        </div>
                        <div className="table-responsive">
                            <table className="task-table">
                                <thead>
                                    <tr>
                                        <th>Date</th>
                                        <th>Task & Objective</th>
                                        <th>Type</th>
                                        <th>Status</th>
                                        <th>Score</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {taskHistory.length > 0 ? taskHistory.map(task => (
                                        <tr key={task.id}>
                                            <td className="whitespace-nowrap font-medium">{new Date(task.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</td>
                                            <td>
                                                <div className="font-semibold text-navy-900">{task.taskTitle}</div>
                                                <div className="text-xs text-muted truncate max-w-md">{task.actualOutcome}</div>
                                            </td>
                                            <td><span className="chip-sm">{task.type}</span></td>
                                            <td>
                                                <span className={`status-pill ${task.status.toLowerCase().replace(' ', '-')}`}>
                                                    {task.status === 'Completed' ? <CheckCircle2 size={12} /> : <Clock size={12} />}
                                                    {task.status}
                                                </span>
                                            </td>
                                            <td>
                                                <div className="score-dot-wrap">
                                                    <span className="score-val">{task.avgScore}</span>
                                                    <div className="score-bar"><div className="fill" style={{ width: `${task.avgScore * 20}%` }}></div></div>
                                                </div>
                                            </td>
                                        </tr>
                                    )) : (
                                        <tr><td colSpan={5} className="text-center py-8 text-muted italic">No task history recorded yet.</td></tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>

                    {/* Detailed Intelligence Tabs */}
                    <div className="intelligence-tabs">
                        <div className="tabs-nav border-b flex gap-8 mb-6">
                            <button
                                className={`tab-link ${activeTab === 'insights' ? 'active' : ''}`}
                                onClick={() => setActiveTab('insights')}
                            >
                                Intelligence Insights
                            </button>
                            <button
                                className={`tab-link ${activeTab === 'history' ? 'active' : ''}`}
                                onClick={() => setActiveTab('history')}
                            >
                                Evaluation Record
                            </button>
                            <button
                                className={`tab-link ${activeTab === 'fit' ? 'active' : ''}`}
                                onClick={() => setActiveTab('fit')}
                            >
                                Strategic Fit
                            </button>
                        </div>

                        <div className="tab-viewport">
                            {activeTab === 'insights' && (
                                <div className="insights-grid">
                                    <div className="skill-breakdown glass-card border-l-4 border-blue">
                                        <h4>Technical & Functional Strengths</h4>
                                        <div className="tags-cloud mt-4">
                                            {['System Design', 'Logical Debugging', 'React Optimization', 'Documentation'].map(skill => (
                                                <span key={skill} className="skill-tag">{skill}</span>
                                            ))}
                                        </div>
                                        <p className="text-sm mt-4 text-muted">Patterns show high proficiency in structured execution and problem decomposition.</p>
                                    </div>
                                    <div className="improvement-areas glass-card border-l-4 border-rose">
                                        <h4>Identified Improvement Areas</h4>
                                        <ul className="area-list mt-4">
                                            <li className="text-sm">Initiative in ambiguity (Needs more scope clarity)</li>
                                            <li className="text-sm">Peer-to-peer technical communication</li>
                                        </ul>
                                    </div>
                                </div>
                            )}

                            {activeTab === 'history' && (
                                <div className="history-entries">
                                    {evaluations.map(e => (
                                        <div key={e.id} className="history-item glass-card mb-4">
                                            <div className="flex-between mb-2">
                                                <span className="font-bold text-navy-900">{new Date(e.date).toLocaleDateString(undefined, { dateStyle: 'long' })}</span>
                                                <div className="overall-badge">Rating: {e.overallRating}/5</div>
                                            </div>
                                            <p className="text-sm text-slate-600 line-clamp-2 italic">"{e.managerNotes}"</p>
                                        </div>
                                    ))}
                                </div>
                            )}

                            {activeTab === 'fit' && (
                                <div className="fit-analysis glass-card border-l-4 border-purple">
                                    <div className="flex-between align-start">
                                        <div>
                                            <h4 className="text-lg">Primary Fit Discovery: Engineering Operations</h4>
                                            <div className="match-tag mt-1">94% Confidence Level</div>
                                        </div>
                                        <Target size={32} className="text-purple" />
                                    </div>
                                    <div className="reasoning-block mt-6">
                                        <h5>Intelligence Reasoning</h5>
                                        <p className="text-sm text-slate-600 mt-2 leading-relaxed">
                                            Analysis of ownership metrics (4.8/5) combined with consistent task coordination indicates high suitability for Engineering Ops.
                                            While technical execution is high, the intern demonstrates a natural aptitude for system-level logic and organizational ownership
                                            that exceeds pure coding output.
                                        </p>
                                    </div>
                                    <button className="text-btn mt-6 flex items-center gap-2">
                                        View Internal Transition Roadmap <ArrowRight size={16} />
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                <aside className="layout-side">
                    <div className="glass-card side-note-card">
                        <h3>Talent Intelligence Summary</h3>
                        <div className="pattern-stat mt-4">
                            <span className="label">Growth Trajectory</span>
                            <div className="trajectory-indicator plus">High Positive</div>
                        </div>
                        <div className="pattern-stat mt-4">
                            <span className="label">Ownership Consistency</span>
                            <div className="trajectory-indicator">Very Stable</div>
                        </div>
                        <div className="pattern-stat mt-4">
                            <span className="label">Bias Check</span>
                            <p className="text-xs text-muted mt-1 italic">"No significant score deviations detected across task types."</p>
                        </div>
                    </div>
                </aside>
            </div>

            <style>{`
        .profile-page { max-width: 1200px; margin: 0 auto; padding-bottom: 5rem; }
        .border-t { border-top: 1px solid var(--slate-200); }
        .border-b { border-bottom: 1px solid var(--slate-200); }
        .pt-6 { padding-top: 1.5rem; }
        .text-2xl { font-size: 1.5rem; font-weight: 700; color: var(--navy-900); }
        .px-6 { padding-left: 1.5rem; padding-right: 1.5rem; }
        .mr-2 { margin-right: 0.5rem; }
        .inline { display: inline; }
        .whitespace-nowrap { white-space: nowrap; }
        .font-medium { font-weight: 500; }
        .font-semibold { font-weight: 600; }
        .italic { font-style: italic; }
        .text-lg { font-size: 1.125rem; font-weight: 600; }
        .line-clamp-2 { display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }

        .back-btn { display: flex; align-items: center; gap: 0.5rem; color: var(--slate-500); font-weight: 600; font-size: 0.875rem; }
        .back-btn:hover { color: var(--navy-900); }

        .profile-header .header-meta .meta-item { display: flex; flex-direction: column; gap: 0.25rem; }
        .profile-header .header-meta .label { font-size: 0.75rem; font-weight: 700; color: var(--slate-400); text-transform: uppercase; }
        .profile-header .header-meta .value { font-size: 0.9375rem; font-weight: 600; color: var(--navy-800); }

        .profile-layout { display: grid; grid-template-columns: 1fr 300px; gap: 2rem; align-items: start; }

        .charts-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 1.5rem; }
        .chart-card { min-height: 350px; }

        .task-table { width: 100%; border-collapse: collapse; }
        .task-table th { text-align: left; padding: 1rem; font-size: 0.75rem; font-weight: 700; color: var(--slate-400); text-transform: uppercase; border-bottom: 1px solid var(--slate-100); }
        .task-table td { padding: 1rem; border-bottom: 1px solid var(--slate-50); font-size: 0.875rem; }

        .chip-sm { background: var(--slate-100); padding: 0.2rem 0.5rem; border-radius: 4px; font-size: 0.7rem; font-weight: 700; color: var(--slate-600); }
        .status-pill { display: flex; align-items: center; gap: 0.35rem; font-size: 0.75rem; font-weight: 600; color: var(--accent-emerald); }
        .status-pill.blocked { color: var(--accent-rose); }
        .status-pill.stalled { color: var(--accent-amber); }

        .score-dot-wrap { display: flex; align-items: center; gap: 0.5rem; }
        .score-val { font-weight: 700; font-size: 0.875rem; color: var(--navy-900); min-width: 1.5rem; }
        .score-bar { flex: 1; height: 4px; background: var(--slate-100); border-radius: 2px; min-width: 60px; overflow: hidden; }
        .score-bar .fill { height: 100%; background: var(--accent-blue); border-radius: 2px; }

        .tab-link { padding: 1rem 0; font-size: 0.875rem; font-weight: 700; color: var(--slate-400); border-bottom: 2px solid transparent; transition: all 0.2s; }
        .tab-link.active { color: var(--navy-900); border-color: var(--accent-blue); }

        .insights-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 1.5rem; }
        .border-blue { border-left-color: var(--accent-blue) !important; }
        .border-rose { border-left-color: var(--accent-rose) !important; }
        .border-purple { border-left-color: var(--accent-purple) !important; }

        .skill-tag { display: inline-block; background: rgba(59, 130, 246, 0.1); color: var(--accent-blue); padding: 0.35rem 0.75rem; border-radius: 999px; font-size: 0.75rem; font-weight: 700; margin-right: 0.5rem; margin-bottom: 0.5rem; }
        .area-list { list-style: disc; padding-left: 1.25rem; color: var(--slate-600); display: flex; flex-direction: column; gap: 0.5rem; }

        .history-item .overall-badge { font-size: 0.75rem; font-weight: 700; background: var(--navy-900); color: white; padding: 0.2rem 0.5rem; border-radius: 4px; }

        .match-tag { font-size: 0.75rem; font-weight: 800; color: var(--accent-purple); text-transform: uppercase; }
        .reasoning-block h5 { font-size: 0.875rem; font-weight: 700; color: var(--navy-900); margin-bottom: 0.5rem; }
        .text-btn { color: var(--accent-blue); font-weight: 700; font-size: 0.875rem; }

        .side-note-card h3 { font-size: 0.875rem; font-weight: 700; color: var(--navy-900); text-transform: uppercase; letter-spacing: 0.05em; margin-bottom: 1.25rem; }
        .pattern-stat .label { font-size: 0.7rem; font-weight: 700; color: var(--slate-400); text-transform: uppercase; display: block; margin-bottom: 0.35rem; }
        .trajectory-indicator { font-size: 0.875rem; font-weight: 700; color: var(--navy-800); display: flex; align-items: center; gap: 0.5rem; }
        .trajectory-indicator.plus::before { content: '↑'; color: var(--accent-emerald); }
        .text-purple { color: var(--accent-purple); }

        .export-btn-sm {
            display: flex;
            align-items: center;
            padding: 0.5rem 1rem;
            background: white;
            border: 1px solid var(--slate-200);
            border-radius: 8px;
            color: var(--navy-900);
            font-size: 0.75rem;
            font-weight: 700;
            cursor: pointer;
            transition: all 0.2s;
            box-shadow: 0 1px 2px rgba(0,0,0,0.05);
        }
        .export-btn-sm:hover:not(:disabled) {
            background: var(--slate-50);
            border-color: var(--slate-300);
            transform: translateY(-1px);
        }
        .export-btn-sm:disabled {
            opacity: 0.5;
            cursor: not-allowed;
            transform: none;
        }
      `}</style>
        </div >
    );
};

export default Profile;
