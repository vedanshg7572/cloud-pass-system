import React, { useContext } from 'react';
import { NavLink, Link } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext.jsx';
import {
  LayoutDashboard,
  FilePlus,
  Ticket,
  User,
  ShieldCheck,
  ClipboardList,
  Home,
  Info,
  Mail,
  X,
  Bus,
} from 'lucide-react';

export const Sidebar = ({ isOpen, onClose }) => {
  const { user } = useContext(AuthContext);

  const getPassengerLinks = () => [
    { name: 'Dashboard', path: '/dashboard', icon: <LayoutDashboard className="w-5 h-5" /> },
    { name: 'Apply Pass', path: '/apply-pass', icon: <FilePlus className="w-5 h-5" /> },
    { name: 'My Pass', path: '/my-pass', icon: <Ticket className="w-5 h-5" /> },
    { name: 'Profile', path: '/profile', icon: <User className="w-5 h-5" /> },
  ];

  const getAdminLinks = () => [
    { name: 'Admin Dashboard', path: '/admin/dashboard', icon: <ShieldCheck className="w-5 h-5" /> },
    { name: 'Applications', path: '/admin/applications', icon: <ClipboardList className="w-5 h-5" /> },
    { name: 'Profile', path: '/profile', icon: <User className="w-5 h-5" /> },
  ];

  const getPublicLinks = () => [
    { name: 'Home Landing', path: '/', icon: <Home className="w-5 h-5" /> },
    { name: 'About Metro', path: '/about', icon: <Info className="w-5 h-5" /> },
    { name: 'Contact Us', path: '/contact', icon: <Mail className="w-5 h-5" /> },
  ];

  const links = user?.role === 'admin' ? getAdminLinks() : ['passenger', 'student'].includes(user?.role) ? getPassengerLinks() : getPublicLinks();

  const linkClass = ({ isActive }) =>
    `flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all duration-150 ${
      isActive
        ? 'bg-indigo-600 text-white shadow-md shadow-indigo-100 dark:shadow-none'
        : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-900/60'
    }`;

  return (
    <>
      {/* Mobile Drawer Overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/40 backdrop-blur-sm lg:hidden transition-opacity duration-200"
          onClick={onClose}
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex flex-col w-64 border-r border-slate-100 dark:border-slate-800/80 bg-white dark:bg-slate-950 transition-transform duration-300 lg:static lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Sidebar Header Banner */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-slate-100 dark:border-slate-800/80">
          <Link to="/" className="flex items-center gap-2.5 group">
            <div className="w-9 h-9 rounded-xl bg-indigo-600 flex items-center justify-center text-white font-black text-lg transition-transform group-hover:scale-105">
              M
            </div>
            <div className="flex flex-col text-left">
              <span className="font-extrabold text-base text-slate-800 dark:text-slate-100 tracking-tight leading-none">
                METROLINK
              </span>
              <span className="text-xxs font-medium text-indigo-600 dark:text-indigo-400 mt-1 uppercase tracking-widest">
                Transit Portal
              </span>
            </div>
          </Link>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-900 lg:hidden"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation links */}
        <nav className="flex-1 px-4 py-6 space-y-1.5 overflow-y-auto">
          {links.map((link) => (
            <NavLink key={link.path} to={link.path} onClick={onClose} className={linkClass}>
              {link.icon}
              {link.name}
            </NavLink>
          ))}
        </nav>

        {/* Sidebar Footer info */}
        <div className="p-4 border-t border-slate-100 dark:border-slate-800/80">
          <div className="flex items-center gap-2.5 p-3 rounded-xl bg-slate-50 dark:bg-slate-900/40 border border-slate-100 dark:border-slate-800/40">
            <Bus className="w-5 h-5 text-indigo-600 dark:text-indigo-400 flex-shrink-0" />
            <div className="text-left overflow-hidden">
              <p className="text-xs font-semibold text-slate-700 dark:text-slate-300 truncate">
                System Status
              </p>
              <p className="text-xxs font-semibold text-emerald-500 uppercase tracking-wider flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 inline-block" />
                Operational
              </p>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
