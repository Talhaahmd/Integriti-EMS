import React from 'react';
import Sidebar from './Sidebar';
import { Search, Bell, HelpCircle } from 'lucide-react';

interface LayoutProps {
    children: React.ReactNode;
}

const Layout: React.FC<LayoutProps> = ({ children }) => {
    return (
        <div className="app-container">
            <Sidebar />
            <main className="main-content">
                <header className="main-header">
                    <div className="header-left">
                        <div className="search-bar">
                            <Search size={18} className="search-icon" />
                            <input type="text" placeholder="Search internees, insights, or reports..." />
                        </div>
                    </div>
                    <div className="header-right">
                        <button className="icon-btn">
                            <HelpCircle size={20} />
                        </button>
                        <button className="icon-btn">
                            <Bell size={20} />
                            <span className="notification-dot"></span>
                        </button>
                        <div className="date-display">
                            {new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                        </div>
                    </div>
                </header>
                <div className="content-area">
                    {children}
                </div>
            </main>

            <style>{`
        .main-header {
          height: var(--header-height);
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 0 2rem;
          background: white;
          border-bottom: 1px solid var(--slate-200);
          position: sticky;
          top: 0;
          z-index: 10;
        }

        .header-left .search-bar {
          display: flex;
          align-items: center;
          background: var(--slate-100);
          border-radius: 8px;
          padding: 0.5rem 1rem;
          width: 400px;
          gap: 0.75rem;
        }

        .search-icon {
          color: var(--slate-500);
        }

        .search-bar input {
          border: none;
          background: none;
          outline: none;
          width: 100%;
          font-size: 0.875rem;
          color: var(--navy-900);
        }

        .header-right {
          display: flex;
          align-items: center;
          gap: 1rem;
        }

        .icon-btn {
          width: 40px;
          height: 40px;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 8px;
          color: var(--slate-600);
          transition: all 0.2s;
          position: relative;
        }

        .icon-btn:hover {
          background: var(--slate-100);
          color: var(--navy-900);
        }

        .notification-dot {
          position: absolute;
          top: 8px;
          right: 8px;
          width: 8px;
          height: 8px;
          background: var(--accent-rose);
          border-radius: 50%;
          border: 2px solid white;
        }

        .date-display {
          font-size: 0.875rem;
          font-weight: 500;
          color: var(--slate-600);
          margin-left: 0.5rem;
          padding-left: 1rem;
          border-left: 1px solid var(--slate-200);
        }

        .content-area {
          max-width: 1400px;
          margin: 0 auto;
          padding-top: 2rem;
        }
      `}</style>
        </div>
    );
};

export default Layout;
