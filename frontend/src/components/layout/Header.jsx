import React, { useState, useRef, useEffect } from 'react';
import { Menu, LogOut, User, RefreshCw } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export default function Header({ onMenuClick }) {
  const { user, signOut } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    function handleClickOutside(e) {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <header className="h-16 bg-white border-b border-surface-200 flex items-center justify-between px-4 md:px-6 sticky top-0 z-30">
      <div className="flex items-center gap-3">
        <button
          onClick={onMenuClick}
          className="lg:hidden p-2 rounded-lg hover:bg-surface-100 text-surface-600"
        >
          <Menu size={20} />
        </button>
      </div>

      <div className="flex items-center gap-3" ref={menuRef}>
        <button
          onClick={() => window.location.reload()}
          className="p-2 rounded-lg hover:bg-surface-100 text-surface-500 transition-colors"
          title="Refresh data"
        >
          <RefreshCw size={16} />
        </button>

        <div className="relative">
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className="flex items-center gap-2 px-3 py-1.5 rounded-lg hover:bg-surface-100 transition-colors"
          >
            <div className="w-7 h-7 rounded-full bg-brand-100 text-brand-700 flex items-center justify-center text-xs font-semibold">
              {user?.name?.[0]?.toUpperCase() || 'U'}
            </div>
            <span className="text-sm font-medium text-surface-700 hidden sm:block">
              {user?.name || 'User'}
            </span>
          </button>

          {menuOpen && (
            <div className="absolute right-0 mt-1 w-48 bg-white border border-surface-200 rounded-xl shadow-lg py-1 z-50">
              <div className="px-3 py-2 border-b border-surface-100">
                <p className="text-sm font-medium text-surface-900 truncate">
                  {user?.name}
                </p>
                <p className="text-xs text-surface-500 truncate">
                  {user?.email}
                </p>
              </div>
              <button
                onClick={signOut}
                className="w-full flex items-center gap-2 px-3 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors"
              >
                <LogOut size={14} />
                Sign Out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
