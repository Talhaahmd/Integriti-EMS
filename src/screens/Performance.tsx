import React from 'react';
import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    Cell,
    PieChart,
    Pie
} from 'recharts';
import { Layers, Activity, Zap, ShieldCheck, Loader2 } from 'lucide-react';
import { useData } from '../context/DataContext';

const Performance: React.FC = () => {
    const { analytics, loading, error } = useData();

    if (loading) {
        return (
            <div className="flex-center h-screen">
                <Loader2 className="animate-spin text-blue" size={48} />
            </div>
        );
    }

    if (error) {
        return (
            <div className="flex-center h-screen flex-col gap-4">
                <p className="text-rose font-bold">Error loading analytics</p>
                <p className="text-sm text-muted">{error}</p>
            </div>
        );
    }

    // Default data if analytics haven't been generated yet
    const performanceDistribution = analytics?.performanceDistribution || [
        { range: '1-2 (Low)', count: 0, color: 'var(--accent-rose)' },
        { range: '2-3 (Below Avg)', count: 0, color: 'var(--accent-amber)' },
        { range: '3-4 (Healthy)', count: 0, color: 'var(--accent-blue)' },
        { range: '4-5 (Exceptional)', count: 0, color: 'var(--accent-emerald)' },
    ];

    const deptStrengthData = analytics?.deptDistribution
        ? Object.entries(analytics.deptDistribution).map(([name, value]) => ({ name, value }))
        : [];

    const totalCohort = analytics?.totalCohort || 0;
    const avgRating = analytics?.avgRating ? `${(analytics.avgRating * 20).toFixed(0)}%` : '0%';

    return (
        <div className="performance-page p-8">
            <div className="page-header mb-8 flex-between">
                <div>
                    <h1>System Analytics</h1>
                    <p className="text-muted">Bird's-eye view of organizational talent health and distribution.</p>
                </div>
                {analytics?.updatedAt && (
                    <span className="text-xs text-muted">Last updated: {new Date(analytics.updatedAt).toLocaleString()}</span>
                )}
            </div>

            <div className="stats-strip mb-8">
                <StatItem icon={Layers} label="Total Cohort" value={totalCohort.toString()} subtext="Active Internees" />
                <StatItem icon={Activity} label="System Consistency" value={avgRating} subtext="Average Rating Stability" />
                <StatItem icon={Zap} label="Insights Generated" value={analytics ? "Active" : "Pending"} subtext="AI Engine Status" />
                <StatItem icon={ShieldCheck} label="Evaluation Integrity" value="High" subtext="Narrative Compliance" />
            </div>

            <div className="analytics-grid">
                <div className="glass-card full-row mb-8">
                    <div className="card-header pb-4 border-b mb-6">
                        <h3>Overall Performance Distribution</h3>
                        <span className="text-muted text-xs">Normalized across all internees and durations</span>
                    </div>
                    <div className="h-[300px]">
                        {performanceDistribution.some(d => d.count > 0) ? (
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={performanceDistribution}>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                                    <XAxis dataKey="range" axisLine={false} tickLine={false} tick={{ fontSize: 12 }} />
                                    <YAxis axisLine={false} tickLine={false} hide />
                                    <Tooltip cursor={{ fill: '#f8fafc' }} contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }} />
                                    <Bar dataKey="count" radius={[8, 8, 0, 0]} barSize={60}>
                                        {performanceDistribution.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={entry.color} />
                                        ))}
                                    </Bar>
                                </BarChart>
                            </ResponsiveContainer>
                        ) : (
                            <div className="flex-center h-full text-muted italic">No evaluation data collected yet.</div>
                        )}
                    </div>
                </div>

                <div className="glass-row-2">
                    <div className="glass-card">
                        <div className="card-header pb-4 border-b mb-6">
                            <h3>Department Distribution</h3>
                            <span className="text-muted text-xs">Averages by functional unit</span>
                        </div>
                        <div className="h-[300px]">
                            {deptStrengthData.length > 0 ? (
                                <ResponsiveContainer width="100%" height="100%">
                                    <BarChart data={deptStrengthData} layout="vertical">
                                        <XAxis type="number" hide />
                                        <YAxis dataKey="name" type="category" axisLine={false} tickLine={false} width={100} />
                                        <Tooltip contentStyle={{ borderRadius: '12px' }} />
                                        <Bar dataKey="value" fill="var(--accent-blue)" radius={[0, 4, 4, 0]} />
                                    </BarChart>
                                </ResponsiveContainer>
                            ) : (
                                <div className="flex-center h-full text-muted italic">No department data available.</div>
                            )}
                        </div>
                    </div>

                    <div className="glass-card">
                        <div className="card-header pb-4 border-b mb-6">
                            <h3>Strategic Domain Coverage</h3>
                            <span className="text-muted text-xs">AI-identified talent across services</span>
                        </div>
                        <div className="h-[300px] flex items-center justify-center">
                            <PieChart width={300} height={300}>
                                <Pie
                                    data={deptStrengthData.length > 0 ? deptStrengthData : [{ name: 'Pending', value: 100 }]}
                                    cx="50%"
                                    cy="50%"
                                    innerRadius={60}
                                    outerRadius={100}
                                    paddingAngle={5}
                                    dataKey="value"
                                >
                                    {(deptStrengthData.length > 0 ? deptStrengthData : [{ name: 'Pending', value: 100 }]).map((_entry, index) => (
                                        <Cell key={`cell-${index}`} fill={['#0f172a', '#3b82f6', '#10b981', '#f59e0b', '#ef4444'][index % 5]} />
                                    ))}
                                </Pie>
                                <Tooltip />
                            </PieChart>
                        </div>
                    </div>
                </div>
            </div>

            <style>{`
        .h-\\[300px\\] { height: 300px; }
        .glass-row-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 2rem; }
        .stats-strip { display: grid; grid-template-columns: repeat(4, 1fr); gap: 1.5rem; }
        
        .stat-item { padding: 1.5rem; background: white; border: 1px solid var(--slate-100); border-radius: 16px; box-shadow: 0 1px 3px rgba(0,0,0,0.05); }
        .stat-icon-wrap { width: 40px; height: 40px; background: var(--slate-50); border-radius: 10px; display: flex; align-items: center; justify-content: center; color: var(--navy-900); margin-bottom: 1rem; }
        .stat-item .label { font-size: 0.75rem; font-weight: 700; color: var(--slate-500); text-transform: uppercase; letter-spacing: 0.05em; display: block; }
        .stat-item .value { font-size: 1.5rem; font-weight: 800; color: var(--navy-900); display: block; margin: 0.25rem 0; }
        .stat-item .subtext { font-size: 0.75rem; color: var(--slate-400); }

        .full-row { grid-column: 1 / -1; }
        .pb-4 { padding-bottom: 1rem; }

        .flex-between { display: flex; justify-content: space-between; align-items: center; }
        .flex-center { display: flex; justify-content: center; align-items: center; }

        .animate-spin {
          animation: spin 1s linear infinite;
        }

        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
        </div>
    );
};

const StatItem: React.FC<{ icon: any, label: string, value: string, subtext: string }> = ({ icon: Icon, label, value, subtext }) => (
    <div className="stat-item">
        <div className="stat-icon-wrap"><Icon size={20} /></div>
        <span className="label">{label}</span>
        <span className="value">{value}</span>
        <span className="subtext">{subtext}</span>
    </div>
);

export default Performance;
