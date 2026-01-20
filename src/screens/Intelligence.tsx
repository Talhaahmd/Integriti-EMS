import React from 'react';
import { Brain, TrendingUp, AlertTriangle, Lightbulb, Target } from 'lucide-react';
import { mockAIInsights } from '../utils/mockData';

const IntelligenceHub: React.FC = () => {
    return (
        <div className="intelligence-page">
            <div className="intelligence-header mb-8">
                <div className="flex-between">
                    <div>
                        <h1>AI Intelligence Hub</h1>
                        <p className="text-muted">In-depth talent intelligence and discovered patterns.</p>
                    </div>
                    <div className="ai-status">
                        <span className="dot pulse"></span>
                        AI Engine Active
                    </div>
                </div>
            </div>

            <div className="intelligence-grid">
                <section className="patterns-section">
                    <h2><TrendingUp size={20} className="mr-2" /> Strength Patterns</h2>
                    <div className="insights-row">
                        {mockAIInsights.filter(i => i.type === 'Pattern').map(insight => (
                            <div key={insight.id} className="glass-card pattern-card">
                                <div className="card-top">
                                    <Brain size={24} className="text-blue" />
                                    <span className="text-xs font-bold text-blue uppercase mb-2 block">Discovered Pattern</span>
                                </div>
                                <h3>{insight.title}</h3>
                                <p className="text-sm mt-2">{insight.content}</p>
                                <div className="impact-indicator mt-4">
                                    <div className="impact-label">Potential Impact</div>
                                    <div className="impact-bar"><div className="fill" style={{ width: '85%' }}></div></div>
                                </div>
                            </div>
                        ))}
                    </div>
                </section>

                <section className="risks-section">
                    <h2><AlertTriangle size={20} className="mr-2" /> Growth Risks</h2>
                    <div className="insights-row">
                        {mockAIInsights.filter(i => i.type === 'Risk').map(insight => (
                            <div key={insight.id} className="glass-card risk-card">
                                <div className="card-top">
                                    <AlertTriangle size={24} className="text-rose" />
                                    <span className="text-xs font-bold text-rose uppercase mb-2 block">Efficiency Risk</span>
                                </div>
                                <h3>{insight.title}</h3>
                                <p className="text-sm mt-2">{insight.content}</p>
                                <button className="text-btn-sm mt-4">Suggested Resolution</button>
                            </div>
                        ))}
                    </div>
                </section>

                <section className="recommendations-section">
                    <h2><Lightbulb size={20} className="mr-2" /> Strategic Suggestions</h2>
                    <div className="glass-card multi-insight-card">
                        <div className="suggestion-item">
                            <div className="icon-wrapper bg-blue"><Target size={18} /></div>
                            <div className="suggestion-content">
                                <h4>Engineering → Ops Rotation</h4>
                                <p className="text-xs text-muted">Identify technical interns with strong logistics and coordination scores for cross-department training.</p>
                            </div>
                        </div>
                        <div className="suggestion-item">
                            <div className="icon-wrapper bg-purple"><Brain size={18} /></div>
                            <div className="suggestion-content">
                                <h4>Leadership Mentorship Program</h4>
                                <p className="text-xs text-muted">3 candidates meet the "Ownership & Initiative" threshold for the Q1 leadership track.</p>
                            </div>
                        </div>
                    </div>
                </section>
            </div>

            <style>{`
        .ai-status {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          font-size: 0.75rem;
          font-weight: 700;
          color: var(--accent-emerald);
          background: rgba(16, 185, 129, 0.1);
          padding: 0.5rem 1rem;
          border-radius: 999px;
        }

        .pulse {
          width: 8px;
          height: 8px;
          background: var(--accent-emerald);
          border-radius: 50%;
          box-shadow: 0 0 0 rgba(16, 185, 129, 0.4);
          animation: pulse 2s infinite;
        }

        @keyframes pulse {
          0% { box-shadow: 0 0 0 0 rgba(16, 185, 129, 0.4); }
          70% { box-shadow: 0 0 0 10px rgba(16, 185, 129, 0); }
          100% { box-shadow: 0 0 0 0 rgba(16, 185, 129, 0); }
        }

        .intelligence-grid {
          display: flex;
          flex-direction: column;
          gap: 3rem;
        }

        .intelligence-grid h2 {
          font-size: 1.25rem;
          margin-bottom: 1.5rem;
          display: flex;
          align-items: center;
        }

        .insights-row {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(340px, 1fr));
          gap: 1.5rem;
        }

        .pattern-card {
          border-top: 4px solid var(--accent-blue);
        }

        .risk-card {
          border-top: 4px solid var(--accent-rose);
        }

        .text-blue { color: var(--accent-blue); }
        .text-rose { color: var(--accent-rose); }
        .text-xs { font-size: 0.75rem; }
        .font-bold { font-weight: 700; }
        .uppercase { text-transform: uppercase; }
        .block { display: block; }

        .impact-indicator {
          border-top: 1px solid var(--slate-100);
          padding-top: 1rem;
        }

        .impact-label {
          font-size: 0.7rem;
          color: var(--slate-400);
          margin-bottom: 0.5rem;
        }

        .impact-bar {
          height: 6px;
          background: var(--slate-100);
          border-radius: 3px;
          overflow: hidden;
        }

        .fill {
          height: 100%;
          background: var(--accent-blue);
          border-radius: 3px;
        }

        .text-btn-sm {
          color: var(--accent-rose);
          font-size: 0.8rem;
          font-weight: 700;
          text-decoration: underline;
        }

        .multi-insight-card {
          display: flex;
          flex-direction: column;
          gap: 1.5rem;
        }

        .suggestion-item {
          display: flex;
          gap: 1rem;
          align-items: flex-start;
        }

        .icon-wrapper {
          width: 36px;
          height: 36px;
          border-radius: 8px;
          display: flex;
          align-items: center;
          justify-content: center;
          color: white;
          flex-shrink: 0;
        }

        .suggestion-content h4 {
          font-size: 1rem;
          margin-bottom: 0.25rem;
        }
      `}</style>
        </div>
    );
};

export default IntelligenceHub;
