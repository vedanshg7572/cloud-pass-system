import React, { useContext } from 'react';
import { Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext.jsx';
import { ArrowRight, ShieldCheck, QrCode, FileText, CheckCircle2 } from 'lucide-react';

export const Home = () => {
  const { user } = useContext(AuthContext);

  const getDashboardPath = () => {
    if (!user) return '/login';
    return user.role === 'admin' ? '/admin/dashboard' : '/dashboard';
  };

  return (
    <div className="flex flex-col min-h-screen bg-slate-50 dark:bg-slate-950 transition-colors duration-200">
      {/* Landing Header */}
      <nav className="flex items-center justify-between px-6 py-4 border-b border-slate-100 dark:border-slate-900 bg-white dark:bg-slate-950">
        <Link to="/" className="flex items-center gap-2 group">
          <div className="w-9 h-9 rounded-xl bg-indigo-600 flex items-center justify-center text-white font-extrabold text-lg">
            M
          </div>
          <span className="font-extrabold text-lg text-slate-800 dark:text-slate-100 tracking-tight">
            METROLINK
          </span>
        </Link>
        <div className="flex items-center gap-4">
          <Link to="/about" className="text-sm font-semibold text-slate-500 hover:text-indigo-600 dark:hover:text-indigo-400">
            About
          </Link>
          <Link to="/contact" className="text-sm font-semibold text-slate-500 hover:text-indigo-600 dark:hover:text-indigo-400">
            Contact
          </Link>
          <Link
            to={getDashboardPath()}
            className="inline-flex items-center justify-center px-4 py-2 text-sm font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl transition-all shadow-md shadow-indigo-100 dark:shadow-none"
          >
            Dashboard
            <ArrowRight className="w-4 h-4 ml-1.5" />
          </Link>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="flex-1 max-w-6xl mx-auto px-6 py-16 md:py-24 flex flex-col md:flex-row items-center gap-12 text-left">
        <div className="flex-1 flex flex-col gap-6">
          <span className="px-3 py-1 self-start text-xs font-bold text-indigo-700 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/30 rounded-full border border-indigo-200/20 uppercase tracking-widest">
            Cloud Platform
          </span>
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-black text-slate-900 dark:text-slate-50 tracking-tight leading-none">
            Smart, Secure <br />
            <span className="text-indigo-600 dark:text-indigo-400">Transit Passes</span>
          </h1>
          <p className="text-base text-slate-500 dark:text-slate-400 leading-relaxed max-w-lg">
            Apply, renew, and scan your bus pass instantly. Metrolink provides passengers, students, and administrators with a cloud-connected digital ticketing experience.
          </p>
          <div className="flex items-center gap-4 mt-2">
            {user ? (
              <Link
                to="/dashboard"
                className="px-6 py-3 font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl shadow-lg shadow-indigo-200/50 dark:shadow-none transition-all"
              >
                Access Transit Hub
              </Link>
            ) : (
              <>
                <Link
                  to="/register"
                  className="px-6 py-3 font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl shadow-lg shadow-indigo-200/50 dark:shadow-none transition-all"
                >
                  Create Account
                </Link>
                <Link
                  to="/login"
                  className="px-6 py-3 font-bold text-slate-700 dark:text-slate-300 border border-slate-300 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-900 rounded-xl transition-all"
                >
                  Sign In
                </Link>
              </>
            )}
          </div>
        </div>

        {/* Feature Highlights Grid */}
        <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-6 w-full">
          <div className="p-6 rounded-2xl border border-slate-100 dark:border-slate-900 bg-white dark:bg-slate-900/40 shadow-sm flex flex-col gap-4">
            <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-950/30 flex items-center justify-center text-indigo-600 dark:text-indigo-400">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-slate-800 dark:text-slate-100">Document Verification</h3>
            <p className="text-xs text-slate-400 dark:text-slate-500 leading-relaxed">
              Upload your student identity cards securely. Administrators verify documents via real-time administrative panels.
            </p>
          </div>

          <div className="p-6 rounded-2xl border border-slate-100 dark:border-slate-900 bg-white dark:bg-slate-900/40 shadow-sm flex flex-col gap-4">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 flex items-center justify-center text-emerald-600 dark:text-emerald-400">
              <QrCode className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-slate-800 dark:text-slate-100">Signed QR Tickets</h3>
            <p className="text-xs text-slate-400 dark:text-slate-500 leading-relaxed">
              Pass QR codes are signed with secure HMAC algorithms, allowing instant verification on inspector terminals.
            </p>
          </div>

          <div className="p-6 rounded-2xl border border-slate-100 dark:border-slate-900 bg-white dark:bg-slate-900/40 shadow-sm flex flex-col gap-4">
            <div className="w-10 h-10 rounded-xl bg-rose-50 dark:bg-rose-950/30 flex items-center justify-center text-rose-600 dark:text-rose-400">
              <FileText className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-slate-800 dark:text-slate-100">Printable PDFs</h3>
            <p className="text-xs text-slate-400 dark:text-slate-500 leading-relaxed">
              Download transit tickets as official PDFs with integrated branding elements, details, and signatures.
            </p>
          </div>

          <div className="p-6 rounded-2xl border border-slate-100 dark:border-slate-900 bg-white dark:bg-slate-900/40 shadow-sm flex flex-col gap-4 justify-center items-start">
            <h3 className="font-bold text-slate-800 dark:text-slate-100">Transit Statistics</h3>
            <div className="flex flex-col gap-1.5 mt-2">
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
                <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                99.9% Uptime Hosting
              </div>
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
                <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                128-Bit Encryption
              </div>
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
                <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                PCI Compliant Fare Configs
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer banner */}
      <footer className="border-t border-slate-100 dark:border-slate-900 py-6 text-center text-xs text-slate-400 dark:text-slate-600">
        &copy; {new Date().getFullYear()} Metrolink Transit Solutions. All rights reserved.
      </footer>
    </div>
  );
};

export default Home;
