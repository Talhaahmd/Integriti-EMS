import React, { useState } from 'react';
import { Search, Filter, MoreHorizontal, User, X, MapPin } from 'lucide-react';
import { useData } from '../context/DataContext';
import { useNavigate } from 'react-router-dom';
import type { InterneeStatus, LocationType } from '../types';

const Directory: React.FC = () => {
  const { internees, addInternee } = useData();
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const navigate = useNavigate();

  // Form State
  const [formData, setFormData] = useState({
    name: '',
    department: 'Engineering',
    initialRole: '',
    startDate: new Date().toISOString().split('T')[0],
    status: 'Active' as InterneeStatus,
    email: '',
    location: 'HQ' as LocationType,
    managerNotes: ''
  });

  const filteredInternees = internees.filter(internee =>
    internee.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    internee.department.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    addInternee(formData);
    setIsModalOpen(false);
    setFormData({
      name: '',
      department: 'Engineering',
      initialRole: '',
      startDate: new Date().toISOString().split('T')[0],
      status: 'Active',
      email: '',
      location: 'HQ',
      managerNotes: ''
    });
  };

  return (
    <div className="directory-page">
      <div className="directory-header mb-8">
        <div className="flex-between">
          <div>
            <h1>Internee Directory</h1>
            <p className="text-muted">Manage and monitor all active and historical internees.</p>
          </div>
          <button className="primary-btn" onClick={() => setIsModalOpen(true)}>Add New Internee</button>
        </div>
      </div>

      <div className="directory-controls mb-6">
        <div className="search-input-wrapper">
          <Search size={18} />
          <input
            type="text"
            placeholder="Search by name, role or department..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="filter-actions">
          <button className="secondary-btn">
            <Filter size={18} />
            Filter
          </button>
        </div>
      </div>

      <div className="glass-card table-container">
        <table className="directory-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Department / Role</th>
              <th>Location</th>
              <th>Start Date</th>
              <th>Status</th>
              <th>Analytics</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {filteredInternees.map((internee) => (
              <tr
                key={internee.id}
                onClick={() => navigate(`/internees/${internee.id}`)}
                className="clickable-row"
              >
                <td>
                  <div className="user-cell">
                    <div className="user-avatar">
                      <User size={16} />
                    </div>
                    <div>
                      <span className="user-name">{internee.name}</span>
                      <div className="user-email text-xs text-muted">{internee.email}</div>
                    </div>
                  </div>
                </td>
                <td>
                  <div>{internee.department}</div>
                  <div className="text-xs text-muted">{internee.initialRole}</div>
                </td>
                <td>
                  <div className="flex items-center gap-1">
                    <MapPin size={12} className="text-slate-400" />
                    {internee.location}
                  </div>
                </td>
                <td>{new Date(internee.startDate).toLocaleDateString()}</td>
                <td>
                  <span className={`badge badge-${internee.status.toLowerCase()}`}>
                    {internee.status}
                  </span>
                </td>
                <td>
                  <div className="mini-trend">
                    {[3, 4, 5, 4, 5].map((val, i) => (
                      <div
                        key={i}
                        className="trend-bar"
                        style={{ height: `${val * 4}px` }}
                      />
                    ))}
                  </div>
                </td>
                <td>
                  <button className="icon-btn-sm" onClick={(e) => { e.stopPropagation(); }}>
                    <MoreHorizontal size={18} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {isModalOpen && (
        <div className="modal-overlay">
          <div className="glass-card modal-content scale-in">
            <div className="modal-header">
              <h2>Add New Internee</h2>
              <button className="close-btn" onClick={() => setIsModalOpen(false)}>
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="modal-form">
              <div className="form-grid">
                <div className="form-group row-span-1">
                  <label>Full Name</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. John Smith"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label>Email Address</label>
                  <input
                    type="email"
                    required
                    placeholder="john@example.com"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label>Department</label>
                  <select
                    value={formData.department}
                    onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                  >
                    <option>Engineering</option>
                    <option>Product</option>
                    <option>Design</option>
                    <option>Operations</option>
                    <option>Marketing</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Role / JD</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Junior Dev"
                    value={formData.initialRole}
                    onChange={(e) => setFormData({ ...formData, initialRole: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label>Start Date</label>
                  <input
                    type="date"
                    required
                    value={formData.startDate}
                    onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label>Location</label>
                  <select
                    value={formData.location}
                    onChange={(e) => setFormData({ ...formData, location: e.target.value as LocationType })}
                  >
                    <option value="HQ">HQ</option>
                    <option value="Remote">Remote</option>
                    <option value="Hybrid">Hybrid</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Initial Status</label>
                  <select
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value as InterneeStatus })}
                  >
                    <option value="Active">Active</option>
                    <option value="Observing">Observing</option>
                    <option value="Transitioning">Transitioning</option>
                  </select>
                </div>
              </div>

              <div className="form-group mt-4">
                <label>Manager Notes (Optional)</label>
                <textarea
                  rows={3}
                  placeholder="Initial observations or background..."
                  value={formData.managerNotes}
                  onChange={(e) => setFormData({ ...formData, managerNotes: e.target.value })}
                ></textarea>
              </div>

              <div className="form-actions mt-8">
                <button type="button" className="secondary-btn w-full" onClick={() => setIsModalOpen(false)}>Cancel</button>
                <button type="submit" className="primary-btn w-full">Create Profile</button>
              </div>
            </form>
          </div>
        </div>
      )}

      <style>{`
        .mb-6 { margin-bottom: 1.5rem; }
        .mb-8 { margin-bottom: 2rem; }
        .mt-4 { margin-top: 1rem; }
        .mt-8 { margin-top: 2rem; }
        .w-full { width: 100%; }
        .row-span-1 { grid-column: span 1; }
        .gap-1 { gap: 0.25rem; }
        .items-center { align-items: center; }
        
        .primary-btn {
          background: var(--navy-900);
          color: white;
          padding: 0.625rem 1.25rem;
          border-radius: 8px;
          font-weight: 600;
          font-size: 0.875rem;
          transition: all 0.2s;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .primary-btn:hover {
          background: var(--navy-800);
        }

        .secondary-btn {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 0.5rem;
          background: white;
          border: 1px solid var(--slate-200);
          color: var(--navy-900);
          padding: 0.625rem 1.25rem;
          border-radius: 8px;
          font-weight: 600;
          font-size: 0.875rem;
        }

        .directory-controls {
          display: flex;
          gap: 1rem;
        }

        .search-input-wrapper {
          flex: 1;
          display: flex;
          align-items: center;
          gap: 0.75rem;
          background: white;
          border: 1px solid var(--slate-200);
          border-radius: 8px;
          padding: 0 1rem;
          color: var(--slate-400);
        }

        .search-input-wrapper input {
          border: none;
          outline: none;
          padding: 0.75rem 0;
          width: 100%;
          font-size: 0.875rem;
          color: var(--navy-900);
        }

        .table-container {
          padding: 0;
          overflow: hidden;
        }

        .directory-table {
          width: 100%;
          border-collapse: collapse;
          text-align: left;
        }

        .directory-table th {
          background: var(--slate-50);
          padding: 1rem 1.5rem;
          font-size: 0.75rem;
          font-weight: 600;
          text-transform: uppercase;
          color: var(--slate-500);
          letter-spacing: 0.05em;
          border-bottom: 1px solid var(--slate-200);
        }

        .directory-table td {
          padding: 1.25rem 1.5rem;
          font-size: 0.875rem;
          border-bottom: 1px solid var(--slate-100);
        }

        .clickable-row {
          cursor: pointer;
          transition: background 0.2s;
        }

        .clickable-row:hover {
          background: var(--slate-50);
        }

        .user-cell {
          display: flex;
          align-items: center;
          gap: 0.75rem;
        }

        .user-avatar {
          width: 32px;
          height: 32px;
          background: var(--slate-200);
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          color: var(--slate-500);
        }

        .user-name {
          font-weight: 600;
          color: var(--navy-900);
          display: block;
        }

        .mini-trend {
          display: flex;
          align-items: flex-end;
          gap: 2px;
          height: 24px;
        }

        .trend-bar {
          width: 4px;
          background: var(--accent-emerald);
          border-radius: 1px;
          opacity: 0.6;
        }

        /* Modal Styles */
        .modal-overlay {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: rgba(15, 23, 42, 0.4);
          backdrop-filter: blur(4px);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 1000;
          padding: 1rem;
        }

        .modal-content {
          width: 100%;
          max-width: 600px;
          padding: 2.5rem;
          background: white;
        }

        .modal-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 2rem;
        }

        .close-btn {
          color: var(--slate-400);
        }

        .modal-form .form-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 1.5rem;
        }

        .form-group label {
          display: block;
          font-size: 0.75rem;
          font-weight: 700;
          color: var(--slate-500);
          text-transform: uppercase;
          margin-bottom: 0.5rem;
          letter-spacing: 0.05em;
        }

        .form-group input, 
        .form-group select, 
        .form-group textarea {
          width: 100%;
          padding: 0.75rem 1rem;
          border: 1px solid var(--slate-200);
          border-radius: 8px;
          background: var(--slate-50);
          font-size: 0.9375rem;
          outline: none;
          color: var(--navy-900);
        }

        .form-group input:focus, 
        .form-group select:focus, 
        .form-group textarea:focus {
          border-color: var(--accent-blue);
          box-shadow: 0 0 0 4px rgba(59, 130, 246, 0.1);
        }

        .form-actions {
          display: flex;
          gap: 1rem;
        }

        @keyframes scaleIn {
          from { transform: scale(0.95); opacity: 0; }
          to { transform: scale(1); opacity: 1; }
        }

        .scale-in {
          animation: scaleIn 0.2s ease-out;
        }
      `}</style>
    </div>
  );
};

export default Directory;
