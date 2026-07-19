import React, { useContext, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext.jsx';
import api from '../services/api.js';
import Badge from '../components/ui/Badge.jsx';
import Button from '../components/ui/Button.jsx';
import { CardSkeleton } from '../components/ui/Skeleton.jsx';
import { Ticket, ShieldAlert, CheckCircle2, RefreshCw, FileText, ArrowRight, UserCheck } from 'lucide-react';

export const Dashboard = () => {
  const { user } = useContext(AuthContext);
  const [passes, setPasses] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchPasses = async () => {
    try {
      const res = await api.get('/my-pass');
      if (res.data.success) {
        setPasses(res.data.passes);
      }
    } catch (error) {
      console.error('Failed to retrieve passes:', error.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPasses();
  }, []);

  const latestPass = passes[0];

  if (loading) {
    return (
      <div className="flex flex-col gap-6 text-left">
        <div className="h-10 w-48 bg-slate-200 dark:bg-slate-800 animate-pulse rounded-lg" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <CardSkeleton />
          <CardSkeleton />
          <CardSkeleton />
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-8 text-left">
      {/* Welcome Hero block */}
      <div className="flex flex-col gap-1.5">
        <h1 className="text-2xl font-bold text-slate-800 dark:text-slate-100">
          Welcome back, {user?.name}!
        </h1>
        <p className="text-xs text-slate-400 dark:text-slate-500">
          Manage your active bus passes, renew validity, or view scan logs from your transit dashboard.
        </p>
      </div>

      {/* Grid of Main Dashboard Modules */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        {/* Pass Status Card Column */}
        <div className="lg:col-span-2 flex flex-col gap-6">
          {/* Active Pass Visual Banner */}
          {latestPass ? (
            <div className="p-6 rounded-2xl border border-slate-100 dark:border-slate-900 bg-white dark:bg-slate-900 shadow-sm flex flex-col gap-6">
              <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-950/30 text-indigo-650 dark:text-indigo-400 flex items-center justify-center">
                    <Ticket className="w-5 h-5" />
                  </div>
                  <div className="flex flex-col">
                    <span className="text-sm font-bold text-slate-800 dark:text-slate-100">
                      {latestPass.passType.toUpperCase()} PASS
                    </span>
                    <span className="text-xxs text-slate-400 dark:text-slate-500 font-semibold uppercase tracking-wider mt-0.5">
                      ID: {latestPass.passId}
                    </span>
                  </div>
                </div>
                <Badge status={latestPass.status} />
              </div>

              {/* Pass specifics */}
              <div className="grid grid-cols-2 md:grid-cols-3 gap-6 text-sm">
                <div className="flex flex-col gap-1">
                  <span className="text-xxs font-semibold uppercase text-slate-400 tracking-wider">Transit Route</span>
                  <span className="font-bold text-slate-700 dark:text-slate-200">{latestPass.route}</span>
                </div>
                <div className="flex flex-col gap-1">
                  <span className="text-xxs font-semibold uppercase text-slate-400 tracking-wider">Duration</span>
                  <span className="font-bold text-slate-700 dark:text-slate-200 uppercase">{latestPass.duration}</span>
                </div>
                <div className="flex flex-col gap-1">
                  <span className="text-xxs font-semibold uppercase text-slate-400 tracking-wider">Cost Paid</span>
                  <span className="font-bold text-slate-700 dark:text-slate-200">${latestPass.price.toFixed(2)}</span>
                </div>

                {latestPass.status === 'approved' && (
                  <>
                    <div className="flex flex-col gap-1 col-span-2 md:col-span-1">
                      <span className="text-xxs font-semibold uppercase text-slate-400 tracking-wider">Valid From</span>
                      <span className="font-semibold text-slate-700 dark:text-slate-350">
                        {new Date(latestPass.validFrom).toLocaleDateString()}
                      </span>
                    </div>
                    <div className="flex flex-col gap-1 col-span-2 md:col-span-1">
                      <span className="text-xxs font-semibold uppercase text-slate-400 tracking-wider">Expiry Date</span>
                      <span className="font-semibold text-slate-700 dark:text-slate-350">
                        {new Date(latestPass.validTo).toLocaleDateString()}
                      </span>
                    </div>
                  </>
                )}
              </div>

              {/* Remarks/reasons banner if pass is rejected */}
              {latestPass.status === 'rejected' && latestPass.rejectionReason && (
                <div className="p-4 rounded-xl bg-rose-50 border border-rose-150 text-rose-800 text-xs font-medium dark:bg-rose-950/20 dark:border-rose-900/50 dark:text-rose-400">
                  <strong>Rejection remarks:</strong> {latestPass.rejectionReason}
                </div>
              )}

              {/* Actions panel */}
              <div className="flex flex-wrap items-center gap-4 border-t border-slate-100 dark:border-slate-800 pt-4 mt-2">
                <Link to="/my-pass" className="flex-1 min-w-[150px]">
                  <Button variant="primary" className="w-full">
                    <FileText className="w-4 h-4 mr-2" />
                    View & Print Ticket
                  </Button>
                </Link>
                {latestPass.status === 'approved' && (
                  <Link to="/renew-pass" className="flex-1 min-w-[150px]">
                    <Button variant="outline" className="w-full">
                      <RefreshCw className="w-4 h-4 mr-2" />
                      Request Renewal
                    </Button>
                  </Link>
                )}
              </div>
            </div>
          ) : (
            /* No Pass Prompt Card */
            <div className="p-8 rounded-2xl border border-dashed border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/50 flex flex-col items-center justify-center text-center gap-4 py-12">
              <div className="w-12 h-12 rounded-2xl bg-indigo-50 dark:bg-indigo-950/30 text-indigo-650 dark:text-indigo-400 flex items-center justify-center">
                <Ticket className="w-6 h-6" />
              </div>
              <div className="flex flex-col gap-1 max-w-sm">
                <h3 className="font-bold text-base text-slate-850 dark:text-slate-105">No Active Bus Pass</h3>
                <p className="text-xs text-slate-400 dark:text-slate-500 leading-relaxed">
                  You don't have any pending or active bus pass applications. Apply now to get your cryptographically signed QR transit card.
                </p>
              </div>
              <Link to="/apply-pass">
                <Button variant="primary" className="mt-2">
                  Apply For Pass
                  <ArrowRight className="w-4 h-4 ml-1.5" />
                </Button>
              </Link>
            </div>
          )}

          {/* Quick Info card explaining the validation cycle */}
          <div className="p-5 rounded-2xl border border-slate-100 dark:border-slate-900 bg-slate-50 dark:bg-slate-900/30 flex gap-4 text-xs">
            <CheckCircle2 className="w-5 h-5 text-indigo-600 dark:text-indigo-400 flex-shrink-0 mt-0.5" />
            <div>
              <h4 className="font-bold text-slate-800 dark:text-slate-100">Verification Steps</h4>
              <p className="text-slate-400 dark:text-slate-500 leading-relaxed mt-1">
                Once submitted, pass requests remain in <span className="font-semibold">Pending</span> status. Administrators inspect uploaded credentials. If approved, the system generates secure printable PDF passes. Pass holders present QR codes upon boarding.
              </p>
            </div>
          </div>
        </div>

        {/* Identity Verification Column */}
        <div className="flex flex-col gap-6">
          <div className="p-6 rounded-2xl border border-slate-100 dark:border-slate-900 bg-white dark:bg-slate-900 shadow-sm flex flex-col gap-4">
            <h3 className="font-bold text-sm text-slate-800 dark:text-slate-100 border-b border-slate-100 dark:border-slate-800 pb-3 flex items-center gap-2">
              <UserCheck className="w-4 h-4 text-slate-500" />
              Verification Profile
            </h3>

            {user?.verificationDoc ? (
              <div className="flex flex-col gap-4">
                <div className="flex items-center gap-3 bg-slate-50 dark:bg-slate-900/60 p-3.5 rounded-xl border border-slate-100 dark:border-slate-800">
                  <div className="w-8 h-8 rounded-lg bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 dark:text-emerald-450 flex items-center justify-center flex-shrink-0">
                    <CheckCircle2 className="w-4 h-4" />
                  </div>
                  <div className="flex flex-col overflow-hidden">
                    <span className="text-xs font-semibold text-slate-700 dark:text-slate-300 truncate">
                      Document Uploaded
                    </span>
                    <span className="text-xxs text-slate-450 dark:text-slate-500 font-medium">
                      Status: {user.isVerified ? 'Verified Profile' : 'Pending Verification Review'}
                    </span>
                  </div>
                </div>

                <div className="border border-slate-100 dark:border-slate-800 rounded-xl overflow-hidden max-h-[140px] flex justify-center items-center bg-slate-100 dark:bg-slate-950">
                  <img
                    src={user.verificationDoc}
                    alt="ID Verification doc"
                    className="max-w-full max-h-full object-contain"
                  />
                </div>

                {!user.isVerified && (
                  <p className="text-xxs text-slate-450 dark:text-slate-500 leading-normal text-center">
                    Review and approvals can take up to 24-48 business hours.
                  </p>
                )}
              </div>
            ) : (
              <div className="flex flex-col gap-4 py-3">
                <div className="flex items-center gap-3 bg-rose-50 dark:bg-rose-950/15 p-3.5 rounded-xl border border-rose-100 dark:border-rose-900/30">
                  <div className="w-8 h-8 rounded-lg bg-rose-100/50 dark:bg-rose-950/30 text-rose-600 dark:text-rose-455 flex items-center justify-center flex-shrink-0">
                    <ShieldAlert className="w-4 h-4" />
                  </div>
                  <div className="flex flex-col">
                    <span className="text-xs font-bold text-rose-800 dark:text-rose-400">
                      ID Required
                    </span>
                    <span className="text-xxs text-rose-500 dark:text-rose-500/80 font-semibold mt-0.5 leading-tight">
                      Please upload ID doc in profile settings.
                    </span>
                  </div>
                </div>

                <Link to="/profile">
                  <Button variant="outline" className="w-full text-xs">
                    Upload Identity Doc
                  </Button>
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
