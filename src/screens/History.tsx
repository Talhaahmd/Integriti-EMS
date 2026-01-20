import React, { useState, useMemo } from 'react';
import { useData } from '../context/DataContext';
import { Download, Search, Loader2, X } from 'lucide-react';

const History: React.FC = () => {
    const { internees, evaluations, dailyAssessments, loading, error } = useData();
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedInternee, setSelectedInternee] = useState<string>('all');
    const [dateRange, setDateRange] = useState<'week' | 'month' | 'all'>('all');

    // Filter evaluations based on criteria
    const filteredData = useMemo(() => {
        let filtered = evaluations;

        // Filter by internee
        if (selectedInternee !== 'all') {
            filtered = filtered.filter(e => e.interneeId === selectedInternee);
        }

        // Filter by date range
        const now = new Date();
        if (dateRange === 'week') {
            const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
            filtered = filtered.filter(e => new Date(e.date) >= weekAgo);
        } else if (dateRange === 'month') {
            const monthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
            filtered = filtered.filter(e => new Date(e.date) >= monthAgo);
        }

        // Filter by search term
        if (searchTerm) {
            filtered = filtered.filter(e => {
                const internee = internees.find(i => i.id === e.interneeId);
                return (
                    internee?.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                    e.managerNotes.toLowerCase().includes(searchTerm.toLowerCase()) ||
                    e.taskType.toLowerCase().includes(searchTerm.toLowerCase())
                );
            });
        }

        return filtered.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    }, [evaluations, selectedInternee, dateRange, searchTerm, internees]);

    const getInterneeAssessment = (evaluationId: string) => {
        return dailyAssessments.find(a => a.evaluationId === evaluationId);
    };

    const exportToCSV = () => {
        const headers = [
            'Date',
            'Internee',
            'Department',
            'Task Type',
            'Execution Quality',
            'Problem Solving',
            'Communication',
            'Ownership',
            'Speed vs Accuracy',
            'Initiative',
            'Overall Rating',
            'AI Rating',
            'AI Status',
            'Expected Outcome',
            'Actual Work Done',
            'Manager Notes'
        ];

        const rows = filteredData.map(e => {
            const internee = internees.find(i => i.id === e.interneeId);
            const assessment = getInterneeAssessment(e.id);
            return [
                e.date,
                internee?.name || 'N/A',
                internee?.department || 'N/A',
                e.taskType,
                e.executionQuality,
                e.problemSolving,
                e.communication,
                e.ownership,
                e.speedVsAccuracy,
                e.initiative,
                e.overallRating,
                assessment?.overallRating || 'N/A',
                assessment?.currentStatus || 'N/A',
                e.expectedOutcome,
                e.actualWorkDone,
                e.managerNotes
            ];
        });

        const csvContent = [
            headers.join(','),
            ...rows.map(row => row.map(cell => `"${cell}"`).join(','))
        ].join('\n');

        const blob = new Blob([csvContent], { type: 'text/csv' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `evaluation-history-${new Date().toISOString().split('T')[0]}.csv`;
        link.click();
    };

    if (loading) {
        return (
            <div className="flex-center h-screen">
                <Loader2 size={48} className="animate-spin text-blue" />
            </div>
        );
    }

    if (error) {
        return (
            <div className="p-8 text-rose font-bold">
                Error loading history: {error}
            </div>
        );
    }

    return (
        <div className="history-page p-8 pb-20">
            {/* Header */}
            <div className="page-header mb-8">
                <h1 className="text-3xl font-bold text-navy-900 mb-2">Evaluation History</h1>
                <p className="text-muted">Complete historical record of all evaluations across all internees</p>
            </div>

            {/* Filters Bar */}
            <div className="filters-bar glass-card p-6 mb-8">
                <div className="filters-grid">
                    {/* Search */}
                    <div className="filter-group">
                        <label className="filter-label">Search</label>
                        <div className="search-input-wrap">
                            <Search size={18} className="search-icon" />
                            <input
                                type="text"
                                placeholder="Search by name, notes, or task type..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="search-input"
                            />
                            {searchTerm && (
                                <button onClick={() => setSearchTerm('')} className="clear-btn">
                                    <X size={16} />
                                </button>
                            )}
                        </div>
                    </div>

                    {/* Internee Filter */}
                    <div className="filter-group">
                        <label className="filter-label">Internee</label>
                        <select
                            value={selectedInternee}
                            onChange={(e) => setSelectedInternee(e.target.value)}
                            className="filter-select"
                        >
                            <option value="all">All Internees</option>
                            {internees.map(i => (
                                <option key={i.id} value={i.id}>{i.name}</option>
                            ))}
                        </select>
                    </div>

                    {/* Date Range */}
                    <div className="filter-group">
                        <label className="filter-label">Time Period</label>
                        <div className="date-toggle">
                            <button
                                className={`date-btn ${dateRange === 'week' ? 'active' : ''}`}
                                onClick={() => setDateRange('week')}
                            >
                                Week
                            </button>
                            <button
                                className={`date-btn ${dateRange === 'month' ? 'active' : ''}`}
                                onClick={() => setDateRange('month')}
                            >
                                Month
                            </button>
                            <button
                                className={`date-btn ${dateRange === 'all' ? 'active' : ''}`}
                                onClick={() => setDateRange('all')}
                            >
                                All Time
                            </button>
                        </div>
                    </div>

                    {/* Export Button */}
                    <div className="filter-group">
                        <label className="filter-label">&nbsp;</label>
                        <button onClick={exportToCSV} className="export-btn">
                            <Download size={18} />
                            Export CSV
                        </button>
                    </div>
                </div>

                <div className="results-count mt-4">
                    Showing <strong>{filteredData.length}</strong> evaluations
                </div>
            </div>

            {/* Spreadsheet-like Table */}
            <div className="glass-card p-0 overflow-hidden">
                <div className="table-scroll">
                    <table className="history-table">
                        <thead>
                            <tr>
                                <th className="sticky-col">Date</th>
                                <th className="sticky-col-2">Internee</th>
                                <th>Department</th>
                                <th>Task Type</th>
                                <th>Execution</th>
                                <th>Problem Solving</th>
                                <th>Communication</th>
                                <th>Ownership</th>
                                <th>Velocity</th>
                                <th>Initiative</th>
                                <th>Overall</th>
                                <th>AI Rating</th>
                                <th>AI Status</th>
                                <th>Expected Outcome</th>
                                <th>Actual Work</th>
                                <th>Manager Notes</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredData.map((evaluation) => {
                                const internee = internees.find(i => i.id === evaluation.interneeId);
                                const assessment = getInterneeAssessment(evaluation.id);

                                return (
                                    <tr key={evaluation.id}>
                                        <td className="sticky-col date-cell">
                                            {new Date(evaluation.date).toLocaleDateString('en-US', {
                                                month: 'short',
                                                day: 'numeric',
                                                year: 'numeric'
                                            })}
                                        </td>
                                        <td className="sticky-col-2 name-cell">
                                            {internee?.name || 'N/A'}
                                        </td>
                                        <td>{internee?.department || 'N/A'}</td>
                                        <td>
                                            <span className="task-badge">{evaluation.taskType}</span>
                                        </td>
                                        <td className="rating-cell">{evaluation.executionQuality}/5</td>
                                        <td className="rating-cell">{evaluation.problemSolving}/5</td>
                                        <td className="rating-cell">{evaluation.communication}/5</td>
                                        <td className="rating-cell">{evaluation.ownership}/5</td>
                                        <td className="rating-cell">{evaluation.speedVsAccuracy}/5</td>
                                        <td className="rating-cell">{evaluation.initiative}/5</td>
                                        <td className="rating-cell overall">{evaluation.overallRating}/5</td>
                                        <td className="rating-cell">
                                            {assessment ? (
                                                <span className={`ai-rating rating-${assessment.overallRating}`}>
                                                    {assessment.overallRating}/5
                                                </span>
                                            ) : (
                                                <span className="text-muted">Pending</span>
                                            )}
                                        </td>
                                        <td>
                                            {assessment ? (
                                                <span className={`status-badge status-${assessment.currentStatus.toLowerCase()}`}>
                                                    {assessment.currentStatus}
                                                </span>
                                            ) : (
                                                <span className="text-muted">-</span>
                                            )}
                                        </td>
                                        <td className="text-cell">{evaluation.expectedOutcome}</td>
                                        <td className="text-cell">{evaluation.actualWorkDone}</td>
                                        <td className="text-cell">{evaluation.managerNotes}</td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            </div>

            <style>{`
                .history-page {
                    max-width: 100%;
                    margin: 0 auto;
                }

                .filters-bar {
                    background: white;
                    border-radius: 16px;
                }

                .filters-grid {
                    display: grid;
                    grid-template-columns: 2fr 1fr 1fr 1fr;
                    gap: 1.5rem;
                    align-items: end;
                }

                .filter-group {
                    display: flex;
                    flex-direction: column;
                }

                .filter-label {
                    font-size: 0.75rem;
                    font-weight: 700;
                    color: var(--slate-500);
                    text-transform: uppercase;
                    margin-bottom: 0.5rem;
                    letter-spacing: 0.05em;
                }

                .search-input-wrap {
                    position: relative;
                }

                .search-icon {
                    position: absolute;
                    left: 1rem;
                    top: 50%;
                    transform: translateY(-50%);
                    color: var(--slate-400);
                    pointer-events: none;
                }

                .search-input {
                    width: 100%;
                    padding: 0.75rem 3rem 0.75rem 3rem;
                    border: 1.5px solid var(--slate-200);
                    border-radius: 12px;
                    font-size: 0.9375rem;
                    outline: none;
                    transition: border 0.2s;
                }

                .search-input:focus {
                    border-color: var(--accent-blue);
                }

                .clear-btn {
                    position: absolute;
                    right: 1rem;
                    top: 50%;
                    transform: translateY(-50%);
                    background: none;
                    border: none;
                    color: var(--slate-400);
                    cursor: pointer;
                    padding: 0.25rem;
                }

                .filter-select {
                    padding: 0.75rem 1rem;
                    border: 1.5px solid var(--slate-200);
                    border-radius: 12px;
                    font-size: 0.9375rem;
                    font-weight: 600;
                    outline: none;
                    cursor: pointer;
                }

                .date-toggle {
                    display: flex;
                    gap: 0.5rem;
                    background: var(--slate-50);
                    padding: 0.25rem;
                    border-radius: 12px;
                }

                .date-btn {
                    flex: 1;
                    padding: 0.5rem 1rem;
                    border: none;
                    border-radius: 8px;
                    font-size: 0.875rem;
                    font-weight: 700;
                    color: var(--slate-600);
                    background: transparent;
                    cursor: pointer;
                    transition: all 0.2s;
                }

                .date-btn.active {
                    background: white;
                    color: var(--navy-900);
                    box-shadow: 0 2px 4px rgba(0,0,0,0.05);
                }

                .export-btn {
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    gap: 0.5rem;
                    padding: 0.75rem 1.5rem;
                    background: var(--navy-900);
                    color: white;
                    border: none;
                    border-radius: 12px;
                    font-size: 0.875rem;
                    font-weight: 700;
                    cursor: pointer;
                    transition: all 0.2s;
                }

                .export-btn:hover {
                    background: var(--navy-800);
                    transform: translateY(-1px);
                }

                .results-count {
                    font-size: 0.875rem;
                    color: var(--slate-600);
                }

                .results-count strong {
                    color: var(--navy-900);
                    font-weight: 800;
                }

                .table-scroll {
                    overflow-x: auto;
                    max-height: 70vh;
                    overflow-y: auto;
                }

                .history-table {
                    width: 100%;
                    border-collapse: separate;
                    border-spacing: 0;
                    font-size: 0.875rem;
                }

                .history-table thead tr {
                    background: var(--slate-50);
                    position: sticky;
                    top: 0;
                    z-index: 10;
                }

                .history-table th {
                    padding: 1rem;
                    text-align: left;
                    font-size: 0.75rem;
                    font-weight: 800;
                    color: var(--slate-600);
                    text-transform: uppercase;
                    letter-spacing: 0.05em;
                    border-bottom: 2px solid var(--slate-200);
                    white-space: nowrap;
                    background: var(--slate-50);
                }

                .history-table tbody tr {
                    border-bottom: 1px solid var(--slate-100);
                    transition: background 0.2s;
                }

                .history-table tbody tr:hover {
                    background: var(--slate-50);
                }

                .history-table td {
                    padding: 1rem;
                    border-bottom: 1px solid var(--slate-100);
                    vertical-align: top;
                }

                .sticky-col {
                    position: sticky;
                    left: 0;
                    background: white;
                    z-index: 5;
                    box-shadow: 2px 0 4px rgba(0,0,0,0.05);
                }

                .sticky-col-2 {
                    position: sticky;
                    left: 130px;
                    background: white;
                    z-index: 5;
                    box-shadow: 2px 0 4px rgba(0,0,0,0.05);
                }

                .history-table tbody tr:hover .sticky-col,
                .history-table tbody tr:hover .sticky-col-2 {
                    background: var(--slate-50);
                }

                .date-cell {
                    font-weight: 700;
                    color: var(--navy-900);
                    min-width: 130px;
                }

                .name-cell {
                    font-weight: 700;
                    color: var(--navy-900);
                    min-width: 150px;
                }

                .task-badge {
                    padding: 0.375rem 0.75rem;
                    background: var(--slate-100);
                    border-radius: 6px;
                    font-size: 0.75rem;
                    font-weight: 700;
                    color: var(--slate-700);
                    white-space: nowrap;
                }

                .rating-cell {
                    text-align: center;
                    font-weight: 700;
                    color: var(--navy-900);
                }

                .rating-cell.overall {
                    background: var(--slate-50);
                    font-size: 1rem;
                }

                .ai-rating {
                    padding: 0.375rem 0.75rem;
                    border-radius: 6px;
                    font-weight: 800;
                    white-space: nowrap;
                }

                .rating-5 { background: #dcfce7; color: #166534; }
                .rating-4 { background: #dbeafe; color: #1e40af; }
                .rating-3 { background: #fef3c7; color: #92400e; }
                .rating-2 { background: #fee2e2; color: #991b1b; }
                .rating-1 { background: #fecaca; color: #7f1d1d; }

                .status-badge {
                    padding: 0.375rem 0.75rem;
                    border-radius: 99px;
                    font-size: 0.75rem;
                    font-weight: 800;
                    text-transform: uppercase;
                    white-space: nowrap;
                }

                .status-healthy { background: #dcfce7; color: #166534; }
                .status-normal { background: #dbeafe; color: #1e40af; }
                .status-unhealthy { background: #fef3c7; color: #92400e; }
                .status-critical { background: #fee2e2; color: #991b1b; }

                .text-cell {
                    max-width: 250px;
                    line-height: 1.5;
                    color: var(--slate-700);
                }

                .flex-center {
                    display: flex;
                    justify-content: center;
                    align-items: center;
                }

                .animate-spin {
                    animation: spin 1s linear infinite;
                }

                @keyframes spin {
                    from { transform: rotate(0deg); }
                    to { transform: rotate(360deg); }
                }

                @media (max-width: 1400px) {
                    .filters-grid {
                        grid-template-columns: 1fr;
                        gap: 1rem;
                    }
                }
            `}</style>
        </div>
    );
};

export default History;
