import React, { useState, useEffect, useContext } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext.jsx';
import api from '../services/api.js';
import Button from '../components/ui/Button.jsx';
import { CardSkeleton } from '../components/ui/Skeleton.jsx';
import { ArrowLeft, RefreshCw, AlertTriangle, HelpCircle } from 'lucide-react';

export const RenewPass = () => {
  const { showToast } = useContext(AuthContext);
  const navigate = useNavigate();

  const [passes, setPasses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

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

  const activePass = passes.find((p) => p.status === 'approved');

  const checkRenewalEligibility = (pass) => {
    if (!pass) return { eligible: false, reason: 'No active pass found.' };
    
    const today = new Date();
    const isExpired = pass.status === 'expired' || (pass.validTo && new Date(pass.validTo) < today);
    const daysRemaining = pass.validTo
      ? (new Date(pass.validTo).getTime() - today.getTime()) / (1000 * 60 * 60 * 24)
      : 0;

    if (isExpired) {
      return { eligible: true, isExpired: true };
    }

    if (daysRemaining <= 7) {
      return { eligible: true, isExpired: false, daysRemaining: Math.ceil(daysRemaining) };
    }

    return {
      eligible: false,
      reason: `Your current pass is active and expires in ${Math.ceil(daysRemaining)} days. Renewals are only permitted within 7 days of expiration.`,
    };
  };

  const eligibility = checkRenewalEligibility(activePass);

  const handleRenew = async () => {
    if (!activePass) return;
    setSubmitting(true);

    try {
      const res = await api.put('/renew-pass', { passId: activePass.passId });
      if (res.data.success) {
        showToast(res.data.message || 'Renewal requested successfully!', 'success');
        navigate('/dashboard');
      }
    } catch (error) {
      const msg = error.response?.data?.message || 'Renewal request failed.';
      showToast(msg, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col gap-6 text-left max-w-xl mx-auto">
        <Skeleton className="h-8 w-40 rounded" />
        <CardSkeleton />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6 text-left max-w-xl mx-auto">
      {/* Back navigation */}
      <Link
        to="/dashboard"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-indigo-650 dark:text-indigo-400 hover:opacity-85 transition-opacity"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Dashboard
      </Link>

      <div className="flex flex-col gap-1.5">
        <h1 className="text-2xl font-bold text-slate-800 dark:text-slate-100">
          Renew Transit Pass
        </h1>
        <p className="text-xs text-slate-400 dark:text-slate-500">
          Extend pass expiration window by submitting a renewal validation request.
        </p>
      </div>

      {!activePass ? (
        <div className="p-8 rounded-2xl border border-slate-100 dark:border-slate-850 bg-white dark:bg-slate-900 text-center flex flex-col items-center gap-4 py-12">
          <div className="w-12 h-12 rounded-2xl bg-amber-50 dark:bg-amber-950/20 text-amber-650 dark:text-amber-400 flex items-center justify-center">
            <HelpCircle className="w-6 h-6" />
          </div>
          <div className="flex flex-col gap-1 max-w-xs">
            <h3 className="font-bold text-sm text-slate-800 dark:text-slate-250">No Eligible Pass</h3>
            <p className="text-xs text-slate-400 dark:text-slate-500 leading-relaxed">
              We couldn't detect an active pass associated with your profile eligible for renewal.
            </p>
          </div>
          <Link to="/apply-pass">
            <Button variant="primary" className="text-xs">Apply for a new Pass</Button>
          </Link>
        </div>
      ) : !eligibility.eligible ? (
        <div className="p-6 rounded-2xl border border-slate-100 dark:border-slate-850 bg-white dark:bg-slate-900 flex flex-col gap-5">
          <div className="p-4 rounded-xl bg-amber-50 border border-amber-150 text-amber-800 text-xs font-semibold flex gap-2.5 dark:bg-amber-950/20 dark:border-amber-900/50 dark:text-amber-400">
            <AlertTriangle className="w-5 h-5 flex-shrink-0" />
            <span>{eligibility.reason}</span>
          </div>

          {/* Current active pass card details */}
          <div className="flex flex-col gap-3 bg-slate-50 dark:bg-slate-900/40 border border-slate-100 dark:border-slate-800 p-4 rounded-xl text-xs">
            <div className="flex justify-between">
              <span className="text-slate-400 font-semibold uppercase">Pass ID:</span>
              <span className="font-bold text-slate-850 dark:text-slate-200">{activePass.passId}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400 font-semibold uppercase">Pass Type:</span>
              <span className="font-bold text-slate-850 dark:text-slate-200 capitalize">{activePass.passType}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400 font-semibold uppercase">Current Expiration:</span>
              <span className="font-bold text-slate-850 dark:text-slate-200">
                {new Date(activePass.validTo).toLocaleDateString()}
              </span>
            </div>
          </div>

          <Link to="/dashboard">
            <Button variant="outline" className="w-full text-xs">
              Return to Dashboard
            </Button>
          </Link>
        </div>
      ) : (
        /* Eligible for Renewal Card */
        <div className="p-6 rounded-2xl border border-slate-100 dark:border-slate-850 bg-white dark:bg-slate-900 shadow-sm flex flex-col gap-6">
          <div className="p-4 rounded-xl bg-indigo-50 border border-indigo-150 text-indigo-850 text-xs font-medium dark:bg-indigo-950/20 dark:border-indigo-900/50 dark:text-indigo-400">
            {eligibility.isExpired ? (
              <strong>Your pass is expired.</strong>
            ) : (
              <strong>Your pass expires in {eligibility.daysRemaining} days.</strong>
            )}{' '}
            Requesting renewal extends pass validity dates.
          </div>

          <div className="flex flex-col gap-3 bg-slate-50 dark:bg-slate-900/40 p-4 rounded-xl text-xs border border-slate-100 dark:border-slate-800">
            <div className="flex justify-between">
              <span className="text-slate-400 font-semibold uppercase">Pass ID:</span>
              <span className="font-bold text-slate-800 dark:text-slate-200">{activePass.passId}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400 font-semibold uppercase">Accredited Route:</span>
              <span className="font-bold text-slate-800 dark:text-slate-200">{activePass.route}</span>
            </div>
            <div className="flex justify-between font-semibold border-t border-slate-200 dark:border-slate-800/80 pt-2 mt-2">
              <span className="text-slate-500">Calculated Renewal Fee:</span>
              <span className="text-indigo-650 dark:text-indigo-400 text-sm font-bold">
                ${activePass.price.toFixed(2)}
              </span>
            </div>
          </div>

          <p className="text-xxs text-slate-400 dark:text-slate-500 leading-normal">
            Note: Pass renewal requests are forwarded to administrators. Once approved, validity spans will be extended from the previous expiry point or from today's date (whichever is later).
          </p>

          <Button
            onClick={handleRenew}
            variant="primary"
            loading={submitting}
            className="w-full flex items-center justify-center"
          >
            <RefreshCw className="w-4 h-4 mr-2" />
            Request Pass Renewal
          </Button>
        </div>
      )}
    </div>
  );
};

export default RenewPass;
