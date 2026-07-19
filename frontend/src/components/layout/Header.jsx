import React, { useContext } from 'react';
import { AuthContext } from '../../context/AuthContext.jsx';
import { Sun, Moon, LogOut, Menu, User } from 'lucide-react';
import { Link } from 'react-router-dom';

export const Header = ({ onMenuToggle }) => {
  const { user, logout, darkMode, setDarkMode } = useContext(AuthContext);

  const getInitials = (name) => {
    if (!name) return 'U';
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .substring(0, 2);
  };

  return (
    <header className="sticky top-0 z-40 flex items-center justify-between px-6 py-4 border-b border-slate-100 dark:border-slate-800/80 bg-white/80 dark:bg-slate-950/80 backdrop-blur-md transition-colors duration-200">
      {/* Sidebar Toggle for Mobile */}
      <div className="flex items-center gap-4">
        <button
          onClick={onMenuToggle}
          className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 lg:hidden focus:outline-none"
        >
          <Menu className="w-5 h-5" />
        </button>
        
        <Link to="/" className="flex items-center gap-2 group lg:hidden">
          <div className="w-8 h-8 rounded-xl bg-indigo-600 flex items-center justify-center text-white font-bold text-base">
            M
          </div>
          <span className="font-bold text-base text-slate-800 dark:text-slate-100">
            METROLINK
          </span>
        </Link>
      </div>

      {/* Right Tools: Dark Mode, Profile Dropdown, Logout */}
      <div className="flex items-center gap-4 ml-auto">
        {/* Dark Mode toggle */}
        <button
          onClick={() => setDarkMode(!darkMode)}
          className="p-2 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-900 transition-colors"
          title="Toggle Dark Mode"
        >
          {darkMode ? <Sun className="w-4.5 h-4.5 text-amber-500" /> : <Moon className="w-4.5 h-4.5" />}
        </button>

        {/* Vertical divider */}
        <span className="h-5 w-[1px] bg-slate-200 dark:bg-slate-800" />

        {/* User profile dropdown block */}
        {user ? (
          <div className="flex items-center gap-3">
            <Link to="/profile" className="flex items-center gap-2 hover:opacity-85 transition-opacity">
              {user.profileAvatar ? (
                <img
                  src={user.profileAvatar}
                  alt={user.name}
                  className="w-9 h-9 rounded-xl object-cover border border-slate-200 dark:border-slate-800"
                  onError={(e) => {
                    e.target.onerror = null;
                    e.target.style.display = 'none';
                  }}
                />
              ) : null}
              {/* Fallback Letter Avatar */}
              <div className="w-9 h-9 rounded-xl bg-indigo-100 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-400 font-bold flex items-center justify-center border border-indigo-200/30">
                {getInitials(user.name)}
              </div>
              <div className="hidden md:flex flex-col text-left">
                <span className="text-sm font-semibold text-slate-800 dark:text-slate-200 leading-tight">
                  {user.name}
                </span>
                <span className="text-xxs text-slate-400 dark:text-slate-500 uppercase tracking-wider font-semibold">
                  {user.role}
                </span>
              </div>
            </Link>

            <button
              onClick={logout}
              className="p-2 rounded-xl text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/20 transition-all ml-1"
              title="Logout Session"
            >
              <LogOut className="w-4.5 h-4.5" />
            </button>
          </div>
        ) : (
          <Link
            to="/login"
            className="flex items-center gap-1.5 text-sm font-semibold text-indigo-600 hover:text-indigo-700 dark:text-indigo-400"
          >
            <User className="w-4 h-4" />
            Sign In
          </Link>
        )}
      </div>
    </header>
  );
};

export default Header;
