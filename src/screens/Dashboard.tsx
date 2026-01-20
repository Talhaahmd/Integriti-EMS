import React from 'react';
import { Users, ClipboardList, Zap, TrendingUp, Loader2 } from 'lucide-react';
import { useData } from '../context/DataContext';

const Dashboard: React.FC = () => {
  const { internees, insights, loading, error } = useData();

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
        <p className="text-rose font-bold">Error loading dashboard data</p>
        <p className="text-sm text-muted">{error}</p>
      </div>
    );
  }

  return (
    <div className="dashboard-page">
      <div className="dashboard-header mb-8">
        <h1>Talent Intelligence Dashboard</h1>
        <p className="text-muted">Overview of internee performance and AI-driven growth insights.</p>
      </div>

      <div className="stats-grid">
        <div className="glass-card stat-card">
          <div className="stat-icon bg-blue"><Users size={24} /></div>
          <div className="stat-info">
            <span className="stat-label">Active Internees</span>
            <span className="stat-value">{internees.filter(i => i.status === 'Active').length}</span>
          </div>
        </div>
        <div className="glass-card stat-card">
          <div className="stat-icon bg-emerald"><ClipboardList size={24} /></div>
          <div className="stat-info">
            <span className="stat-label">Observing</span>
            <span className="stat-value">{internees.filter(i => i.status === 'Observing').length}</span>
          </div>
        </div>
        <div className="glass-card stat-card">
          <div className="stat-icon bg-purple"><Zap size={24} /></div>
          <div className="stat-info">
            <span className="stat-label">Total Insights</span>
            <span className="stat-value">{insights.length}</span>
          </div>
        </div>
        <div className="glass-card stat-card">
          <div className="stat-icon bg-amber"><TrendingUp size={24} /></div>
          <div className="stat-info">
            <span className="stat-label">Avg. Engagement</span>
            <span className="stat-value">92%</span>
          </div>
        </div>
      </div>

      <div className="dashboard-main-grid">
        <section className="insights-section">
          <div className="section-header">
            <h2>Recent AI Intelligence</h2>
            <button className="text-btn">View All</button>
          </div>
          <div className="insights-list">
            {insights.length > 0 ? insights.map((insight) => (
              <div key={insight.id} className="glass-card insight-card">
                <div className={`insight-type-tag ${insight.type.toLowerCase()}`}>
                  {insight.type}
                </div>
                <h3>{insight.title}</h3>
                <p>{insight.content}</p>
                <div className="insight-footer">
                  <span className="timestamp">
                    {new Date(insight.timestamp).toLocaleDateString()}
                  </span>
                  <button className="action-btn">Analyze Details</button>
                </div>
              </div>
            )) : (
              <div className="glass-card text-center py-8">
                <p className="text-muted italic">No insights generated yet.</p>
              </div>
            )}
          </div>
        </section>

        <section className="activity-section">
          <div className="section-header">
            <h2>System Activity</h2>
          </div>
          <div className="glass-card activity-card">
            <p className="text-muted text-center py-8">Activity feed logic coming soon...</p>
          </div>
        </section>
      </div>

      <style>{`
        .mb-8 { margin-bottom: 2rem; }
        .py-8 { padding-top: 2rem; padding-bottom: 2rem; }
        .text-center { text-align: center; }

        .stats-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
          gap: 1.5rem;
          margin-bottom: 2rem;
        }

        .stat-card {
          display: flex;
          align-items: center;
          gap: 1.25rem;
        }

        .stat-icon {
          width: 48px;
          height: 48px;
          border-radius: 12px;
          display: flex;
          align-items: center;
          justify-content: center;
          color: white;
        }

        .bg-blue { background: var(--accent-blue); }
        .bg-emerald { background: var(--accent-emerald); }
        .bg-purple { background: var(--accent-purple); }
        .bg-amber { background: var(--accent-amber); }

        .stat-info {
          display: flex;
          flex-direction: column;
        }

        .stat-label {
          font-size: 0.875rem;
          color: var(--slate-500);
          font-weight: 500;
        }

        .stat-value {
          font-size: 1.5rem;
          font-weight: 700;
          color: var(--navy-900);
        }

        .dashboard-main-grid {
          display: grid;
          grid-template-columns: 2fr 1fr;
          gap: 2rem;
        }

        .section-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 1.25rem;
        }

        .section-header h2 {
          font-size: 1.25rem;
        }

        .text-btn {
          color: var(--accent-blue);
          font-size: 0.875rem;
          font-weight: 600;
        }

        .insights-list {
          display: flex;
          flex-direction: column;
          gap: 1rem;
        }

        .insight-card {
          position: relative;
          padding: 1.5rem;
        }

        .insight-type-tag {
          font-size: 0.75rem;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.05em;
          margin-bottom: 0.75rem;
        }

        .insight-type-tag.pattern { color: var(--accent-blue); }
        .insight-type-tag.risk { color: var(--accent-rose); }
        .insight-type-tag.intelligence { color: var(--accent-purple); }

        .insight-card h3 {
          font-size: 1.125rem;
          margin-bottom: 0.5rem;
        }

        .insight-card p {
          color: var(--slate-600);
          line-height: 1.5;
          margin-bottom: 1.25rem;
          font-size: 0.9375rem;
        }

        .insight-footer {
          display: flex;
          align-items: center;
          justify-content: space-between;
          border-top: 1px solid var(--slate-100);
          padding-top: 1rem;
        }

        .timestamp {
          font-size: 0.75rem;
          color: var(--slate-400);
        }

        .action-btn {
          font-size: 0.875rem;
          font-weight: 600;
          color: var(--navy-800);
          padding: 0.5rem 1rem;
          background: var(--slate-100);
          border-radius: 6px;
          transition: all 0.2s;
        }

        .action-btn:hover {
          background: var(--slate-200);
        }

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

export default Dashboard;
