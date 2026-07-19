import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Cpu, Cloud, Database, HardDrive } from 'lucide-react';

export const About = () => {
  return (
    <div className="flex flex-col min-h-screen bg-slate-50 dark:bg-slate-950 p-6">
      <div className="max-w-3xl mx-auto w-full flex flex-col gap-6 my-12 text-left">
        <Link to="/" className="inline-flex items-center gap-1.5 text-sm font-semibold text-indigo-600 dark:text-indigo-400 hover:opacity-85 transition-opacity">
          <ArrowLeft className="w-4 h-4" />
          Back to Home
        </Link>

        <h1 className="text-3xl font-black text-slate-800 dark:text-slate-100">
          About Metrolink Transit
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
          The Metrolink Cloud Bus Pass System is a production-quality, secure enterprise platform designed to modernize transit pass application processes for students and commuters. 
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-4">
          <div className="p-5 rounded-2xl border border-slate-100 dark:border-slate-900 bg-white dark:bg-slate-900/50 shadow-sm flex gap-4">
            <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-950/30 text-indigo-600 dark:text-indigo-400 flex items-center justify-center flex-shrink-0">
              <Cpu className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-sm text-slate-800 dark:text-slate-100">Express MVC Backend</h3>
              <p className="text-xs text-slate-400 dark:text-slate-500 mt-1 leading-relaxed">
                Separated routing, controllers, schemas, and models enforcing standard design principles and JWT authorization validation.
              </p>
            </div>
          </div>

          <div className="p-5 rounded-2xl border border-slate-100 dark:border-slate-900 bg-white dark:bg-slate-900/50 shadow-sm flex gap-4">
            <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-950/30 text-indigo-600 dark:text-indigo-400 flex items-center justify-center flex-shrink-0">
              <Database className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-sm text-slate-800 dark:text-slate-100">MongoDB Atlas Store</h3>
              <p className="text-xs text-slate-400 dark:text-slate-500 mt-1 leading-relaxed">
                Stores users, activity logs, and bus passes. Uses compound indexing patterns to optimize passenger lookups and analytics queries.
              </p>
            </div>
          </div>

          <div className="p-5 rounded-2xl border border-slate-100 dark:border-slate-900 bg-white dark:bg-slate-900/50 shadow-sm flex gap-4">
            <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-950/30 text-indigo-600 dark:text-indigo-400 flex items-center justify-center flex-shrink-0">
              <Cloud className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-sm text-slate-800 dark:text-slate-100">Cloud Media Hosting</h3>
              <p className="text-xs text-slate-400 dark:text-slate-500 mt-1 leading-relaxed">
                Integrates Cloudinary APIs to store student verification IDs, generated QR verification files, and downloadable PDF tickets.
              </p>
            </div>
          </div>

          <div className="p-5 rounded-2xl border border-slate-100 dark:border-slate-900 bg-white dark:bg-slate-900/50 shadow-sm flex gap-4">
            <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-950/30 text-indigo-600 dark:text-indigo-400 flex items-center justify-center flex-shrink-0">
              <HardDrive className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-sm text-slate-800 dark:text-slate-100">Advanced Auditing</h3>
              <p className="text-xs text-slate-400 dark:text-slate-500 mt-1 leading-relaxed">
                Tracks critical actions like administrative approvals, login blocks, and passenger pass renewals inside activity logs for audit reports.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default About;
