import React, { useState } from 'react';
import { useData } from '../context/DataContext';
import { Save, CheckCircle2, Info, ArrowRight } from 'lucide-react';
import type { TaskType } from '../types';

const EvaluationForm: React.FC = () => {
    const { internees, addEvaluation } = useData();
    const [selectedId, setSelectedId] = useState(internees[0]?.id || '');
    const [submitted, setSubmitted] = useState(false);
    const [activeTaskType, setActiveTaskType] = useState<TaskType>('Dev');
    const [ratings, setRatings] = useState({
        execution: 3,
        problemSolving: 3,
        communication: 3,
        ownership: 3,
        initiative: 3,
        velocity: 3
    });
    const [notes, setNotes] = useState({
        expected: '',
        actual: '',
        narrative: ''
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        addEvaluation({
            interneeId: selectedId,
            date: new Date().toISOString().split('T')[0],
            executionQuality: ratings.execution,
            problemSolving: ratings.problemSolving,
            communication: ratings.communication,
            ownership: ratings.ownership,
            speedVsAccuracy: ratings.velocity,
            initiative: ratings.initiative,
            taskType: activeTaskType,
            expectedOutcome: notes.expected,
            actualWorkDone: notes.actual,
            managerNotes: notes.narrative,
            overallRating: Math.round(Object.values(ratings).reduce((a, b) => a + b, 0) / 6)
        });
        setSubmitted(true);
        setTimeout(() => setSubmitted(false), 3000);
    };

    const handleRatingChange = (category: string, value: number) => {
        setRatings(prev => ({ ...prev, [category]: value }));
    };

    return (
        <div className="evaluation-page">
            <div className="evaluation-header mb-8">
                <h1>Daily Talent Evaluation</h1>
                <p className="text-muted">Record objective performance signals and narrative observations.</p>
            </div>

            <div className="evaluation-layout">
                <div className="main-form-column">
                    <form onSubmit={handleSubmit}>
                        {/* Step 1: Selection */}
                        <section className="glass-card mb-6">
                            <div className="flex-between mb-4">
                                <h3 className="section-title">1. Target Selection</h3>
                                <span className="text-xs font-bold text-slate-400">SESSION: {new Date().toLocaleDateString()}</span>
                            </div>
                            <div className="form-group">
                                <label>Select Internee for Evaluation</label>
                                <select
                                    value={selectedId}
                                    onChange={(e) => setSelectedId(e.target.value)}
                                    className="selection-input"
                                >
                                    {internees.map(i => (
                                        <option key={i.id} value={i.id}>{i.name} — {i.department}</option>
                                    ))}
                                </select>
                            </div>
                        </section>

                        {/* Step 2: Metrics */}
                        <section className="glass-card mb-6">
                            <div className="flex-between mb-6">
                                <h3 className="section-title">2. Talent Signals</h3>
                                <div className="flex items-center gap-1 text-xs text-blue font-bold">
                                    <Info size={12} />
                                    SLIDER RANGE: 1 (REACTIVE) - 5 (EXCEPTIONAL)
                                </div>
                            </div>

                            <div className="metrics-container">
                                <div className="metric-group">
                                    <h4 className="group-label">Technical & Execution</h4>
                                    <div className="ratings-stack">
                                        <RatingSlider label="Execution Quality" value={ratings.execution} onChange={(v) => handleRatingChange('execution', v)} />
                                        <RatingSlider label="Problem Solving" value={ratings.problemSolving} onChange={(v) => handleRatingChange('problemSolving', v)} />
                                        <RatingSlider label="Velocity vs Accuracy" value={ratings.velocity} onChange={(v) => handleRatingChange('velocity', v)} />
                                    </div>
                                </div>

                                <div className="metric-group">
                                    <h4 className="group-label">Soft Skills & Ownership</h4>
                                    <div className="ratings-stack">
                                        <RatingSlider label="Communication" value={ratings.communication} onChange={(v) => handleRatingChange('communication', v)} />
                                        <RatingSlider label="Ownership" value={ratings.ownership} onChange={(v) => handleRatingChange('ownership', v)} />
                                        <RatingSlider label="Initiative" value={ratings.initiative} onChange={(v) => handleRatingChange('initiative', v)} />
                                    </div>
                                </div>
                            </div>
                        </section>

                        {/* Step 3: Context */}
                        <section className="glass-card mb-6">
                            <h3 className="section-title mb-6">3. Task Context & Narrative</h3>

                            <div className="form-group mb-4">
                                <label>Task Domain</label>
                                <div className="chip-group">
                                    {['Dev', 'Research', 'QA', 'Ops', 'Coordination', 'Design'].map(type => (
                                        <button
                                            key={type}
                                            type="button"
                                            className={`domain-chip ${activeTaskType === type ? 'active' : ''}`}
                                            onClick={() => setActiveTaskType(type as TaskType)}
                                        >
                                            {type}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <div className="notes-grid mt-6">
                                <div className="form-group">
                                    <label>Scheduled/Expected Outcome</label>
                                    <input
                                        type="text"
                                        placeholder="Briefly state the goal for today..."
                                        value={notes.expected}
                                        onChange={(e) => setNotes({ ...notes, expected: e.target.value })}
                                    />
                                </div>
                                <div className="form-group">
                                    <label>Actual Accomplishment</label>
                                    <input
                                        type="text"
                                        placeholder="What was actually achieved?"
                                        value={notes.actual}
                                        onChange={(e) => setNotes({ ...notes, actual: e.target.value })}
                                    />
                                </div>
                            </div>

                            <div className="form-group mt-6">
                                <label>Executive Observation (The "Why")</label>
                                <textarea
                                    rows={4}
                                    placeholder="Focus on the 'how' and 'why' beyond the numbers. Surfacing potential bias or unique strengths..."
                                    value={notes.narrative}
                                    onChange={(e) => setNotes({ ...notes, narrative: e.target.value })}
                                ></textarea>
                            </div>
                        </section>

                        <div className="action-footer">
                            <button type="submit" className={`submit-btn-large ${submitted ? 'success' : ''}`}>
                                {submitted ? (
                                    <><CheckCircle2 size={24} /> Evaluation Recorded Successfully</>
                                ) : (
                                    <><Save size={24} /> Submit Daily Performance Record <ArrowRight size={20} className="ml-2" /></>
                                )}
                            </button>
                        </div>
                    </form>
                </div>

                <aside className="side-column">
                    <div className="glass-card instruction-card">
                        <h4>Evaluation Philosophy</h4>
                        <p className="text-sm mt-4 leading-relaxed text-slate-600">
                            Integriti IMS favors <strong>narrative depth</strong> over numeric obsession.
                            The metrics above provide the signal, but your observations in Step 3 provide the context for AI placement discovery.
                        </p>
                        <div className="tip-box mt-6">
                            <span className="font-bold text-xs uppercase text-blue">System Note</span>
                            <p className="text-xs mt-1 text-slate-500">Numerical averages are used for trend calculation; narrative notes are used for strategic fit discovery.</p>
                        </div>
                    </div>
                </aside>
            </div>

            <style>{`
        .evaluation-page { max-width: 1200px; margin: 0 auto; padding-bottom: 6rem; }
        .section-title { font-size: 0.875rem; font-weight: 800; text-transform: uppercase; letter-spacing: 0.05em; color: var(--navy-900); }
        .group-label { font-size: 0.75rem; font-weight: 700; color: var(--slate-400); text-transform: uppercase; margin-bottom: 1.5rem; border-bottom: 1px solid var(--slate-100); padding-bottom: 0.5rem; }
        
        .evaluation-layout { display: grid; grid-template-columns: 1fr 340px; gap: 2rem; align-items: start; }
        
        .selection-input { width: 100%; padding: 1rem; border: 1.5px solid var(--slate-200); border-radius: 12px; font-size: 1rem; font-weight: 600; color: var(--navy-900); outline: none; background: var(--slate-50); }
        .selection-input:focus { border-color: var(--accent-blue); background: white; }

        .metrics-container { display: grid; grid-template-columns: 1fr 1fr; gap: 3rem; }
        .ratings-stack { display: flex; flex-direction: column; gap: 2.5rem; }

        .rating-slider-item { display: flex; flex-direction: column; gap: 0.75rem; }
        .slider-wrap { position: relative; width: 100%; height: 8px; background: var(--slate-100); border-radius: 4px; display: flex; align-items: center; }
        .slider-input { width: 100%; -webkit-appearance: none; background: transparent; cursor: pointer; height: 100%; z-index: 2; outline: none; }
        .slider-input::-webkit-slider-thumb { -webkit-appearance: none; width: 20px; height: 20px; background: white; border: 4px solid var(--accent-blue); border-radius: 50%; box-shadow: 0 2px 8px rgba(0,0,0,0.2); }
        .slider-fill { position: absolute; left: 0; top: 0; bottom: 0; background: var(--accent-blue); border-radius: 4px; z-index: 1; }
        .slider-ticks { display: flex; justify-content: space-between; margin-top: 4px; font-size: 0.7rem; font-weight: 700; color: var(--slate-300); }

        .chip-group { display: flex; flex-wrap: wrap; gap: 0.75rem; }
        .domain-chip { padding: 0.6rem 1.25rem; background: white; border: 1.5px solid var(--slate-200); border-radius: 99px; font-size: 0.875rem; font-weight: 600; color: var(--slate-600); transition: all 0.2s; }
        .domain-chip:hover { border-color: var(--accent-blue); color: var(--accent-blue); }
        .domain-chip.active { background: var(--accent-blue); border-color: var(--accent-blue); color: white; }

        .notes-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 1.5rem; }
        .form-group label { display: block; font-size: 0.75rem; font-weight: 700; color: var(--slate-500); text-transform: uppercase; margin-bottom: 0.5rem; }
        .form-group input, .form-group textarea { width: 100%; padding: 0.875rem 1rem; border: 1.5px solid var(--slate-200); border-radius: 12px; background: var(--slate-50); font-size: 0.9375rem; outline: none; }
        .form-group input:focus, .form-group textarea:focus { border-color: var(--accent-blue); background: white; box-shadow: 0 4px 12px rgba(59, 130, 246, 0.05); }

        .submit-btn-large { width: 100%; height: 80px; background: var(--navy-900); color: white; border-radius: 20px; font-size: 1.25rem; font-weight: 800; display: flex; align-items: center; justify-content: center; gap: 1rem; transition: all 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275); }
        .submit-btn-large:hover { background: var(--navy-800); transform: translateY(-4px); box-shadow: 0 12px 24px rgba(15, 23, 42, 0.2); }
        .submit-btn-large.success { background: var(--accent-emerald); }

        .tip-box { background: var(--slate-50); padding: 1rem; border-radius: 12px; border: 1px dashed var(--slate-200); }
        .ml-2 { margin-left: 0.5rem; }
      `}</style>
        </div>
    );
};

const RatingSlider: React.FC<{ label: string, value: number, onChange: (v: number) => void }> = ({ label, value, onChange }) => (
    <div className="rating-slider-item">
        <div className="flex-between">
            <span className="text-sm font-bold text-navy-800">{label}</span>
            <span className="text-xl font-black text-navy-900">{value}</span>
        </div>
        <div className="slider-wrap">
            <div className="slider-fill" style={{ width: `${(value - 1) * 25}%` }}></div>
            <input
                type="range"
                min="1"
                max="5"
                step="1"
                value={value}
                onChange={(e) => onChange(parseInt(e.target.value))}
                className="slider-input"
            />
        </div>
        <div className="slider-ticks">
            <span>1</span><span>2</span><span>3</span><span>4</span><span>5</span>
        </div>
    </div>
);

export default EvaluationForm;
