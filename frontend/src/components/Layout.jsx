import { useContext } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

/**
 * Layout component embeds a modern sidebar wrapper for secure pages.
 */
function Layout({ children }) {
  const { user, logout } = useContext(AuthContext);
  const location = useLocation();

  const menuItems = [
    { name: 'Dashboard', path: '/dashboard', icon: 'dashboard' },
    { name: 'Transactions', path: '/transactions', icon: 'payments' },
    { name: 'Budgets', path: '/budgets', icon: 'account_balance_wallet' },
    { name: 'Reports', path: '/reports', icon: 'leaderboard' },
  ];

  return (
    <div className="flex min-h-screen bg-background text-on-surface">
      {/* Sidebar navigation */}
      <aside className="w-[280px] bg-surface-container-lowest border-r border-outline-variant/30 flex flex-col justify-between p-6 shrink-0 sticky top-0 h-screen">
        <div className="flex flex-col gap-10">
          {/* Logo */}
          <Link to="/" className="text-[26px] font-extrabold text-primary tracking-tighter px-2">
            ExpenseWise
          </Link>

          {/* Navigation Links */}
          <nav className="flex flex-col gap-2">
            {menuItems.map((item) => {
              const isActive = location.pathname === item.path;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`flex items-center gap-4 px-4 py-3.5 rounded-full text-[14px] font-semibold transition-all active-scale ${
                    isActive
                      ? 'bg-primary text-on-primary shadow-sunset-glow'
                      : 'text-on-surface-variant hover:bg-surface-container-low hover:text-primary'
                  }`}
                >
                  <span className="material-symbols-outlined">{item.icon}</span>
                  {item.name}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Footer profile info & Logout */}
        <div className="flex flex-col gap-4 border-t border-outline-variant/30 pt-6">
          <div className="flex items-center gap-3 px-2">
            <div className="w-10 h-10 rounded-full bg-secondary-fixed text-on-secondary-fixed flex items-center justify-center font-bold text-[16px] uppercase shadow-inner">
              {user?.name?.substring(0, 1)}
            </div>
            <div className="flex flex-col min-w-0">
              <p className="text-[14px] font-bold text-on-surface truncate">{user?.name}</p>
              <p className="text-[12px] text-outline truncate">{user?.email}</p>
            </div>
          </div>
          <button
            onClick={logout}
            className="w-full flex items-center justify-center gap-3 py-3 rounded-full border border-primary text-primary font-semibold text-[14px] hover:bg-primary/5 active-scale transition-all cursor-pointer"
          >
            <span className="material-symbols-outlined text-[18px]">logout</span>
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 p-8 md:p-12 overflow-y-auto max-w-[1200px] mx-auto w-full">
        {children}
      </main>
    </div>
  );
}

export default Layout;
