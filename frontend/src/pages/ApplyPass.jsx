import React, { useState, useContext, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext.jsx';
import api from '../services/api.js';
import Button from '../components/ui/Button.jsx';
import Input from '../components/ui/Input.jsx';
import { ArrowLeft, Landmark, CreditCard, Ticket, ShieldAlert } from 'lucide-react';

export const ApplyPass = () => {
  const { user, showToast } = useContext(AuthContext);
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    passType: 'student',
    route: 'All Routes',
    duration: 'monthly',
  });
  const [loading, setLoading] = useState(false);

  // Client-side pricing reference map (matches server backend pricing structure)
  const PRICING_REFERENCE = {
    student: { monthly: 15.0, quarterly: 40.0, yearly: 120.0 },
    senior: { monthly: 20.0, quarterly: 50.0, yearly: 150.0 },
    general: { monthly: 45.0, quarterly: 120.0, yearly: 400.0 },
  };

  const currentPrice = PRICING_REFERENCE[formData.passType][formData.duration];

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!user.verificationDoc) {
      showToast('Please upload verification document in profile first', 'error');
      return;
    }

    setLoading(true);

    try {
      const res = await api.post('/apply-pass', formData);
      if (res.data.success) {
        showToast(res.data.message || 'Application submitted!', 'success');
        navigate('/dashboard');
      }
    } catch (error) {
      const msg = error.response?.data?.message || 'Failed to submit application.';
      showToast(msg, 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col gap-6 text-left max-w-2xl mx-auto">
      {/* Back button */}
      <Link
        to="/dashboard"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-indigo-650 dark:text-indigo-400 hover:opacity-85 transition-opacity"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Dashboard
      </Link>

      <div className="flex flex-col gap-1.5">
        <h1 className="text-2xl font-bold text-slate-800 dark:text-slate-100">
          Apply for Transit Pass
        </h1>
        <p className="text-xs text-slate-400 dark:text-slate-500">
          Submit your routing requirements, select pricing duration, and checkout.
        </p>
      </div>

      {!user?.verificationDoc && (
        <div className="p-4 rounded-xl bg-rose-50 border border-rose-150 text-rose-800 text-xs font-semibold flex items-start gap-3 dark:bg-rose-950/20 dark:border-rose-900/50 dark:text-rose-455">
          <ShieldAlert className="w-5 h-5 flex-shrink-0" />
          <div className="flex flex-col gap-1">
            <span>Identity Document Missing</span>
            <span className="font-normal text-slate-500 dark:text-slate-400">
              You must upload an identity card (e.g., student ID, passport, local license) in your{' '}
              <Link to="/profile" className="font-bold underline text-indigo-600 dark:text-indigo-400">
                profile settings
              </Link>{' '}
              prior to submitting pass applications.
            </span>
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} className="p-6 rounded-2xl border border-slate-100 dark:border-slate-900 bg-white dark:bg-slate-900 shadow-sm flex flex-col gap-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* Pass Type Selector */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold uppercase tracking-wider text-slate-550 dark:text-slate-400">
              Pass Accreditation Type
            </label>
            <select
              value={formData.passType}
              onChange={(e) => setFormData({ ...formData, passType: e.target.value })}
              className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/50 text-slate-800 dark:text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
            >
              <option value="student">Student Pass (Verification Required)</option>
              <option value="general">Commuter General Pass</option>
              <option value="senior">Senior Citizen Pass</option>
            </select>
          </div>

          {/* Duration Selector */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold uppercase tracking-wider text-slate-550 dark:text-slate-400">
              Validity Duration Period
            </label>
            <select
              value={formData.duration}
              onChange={(e) => setFormData({ ...formData, duration: e.target.value })}
              className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/50 text-slate-800 dark:text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
            >
              <option value="monthly">Monthly Validity (30 Days)</option>
              <option value="quarterly">Quarterly Validity (90 Days)</option>
              <option value="yearly">Annual Validity (365 Days)</option>
            </select>
          </div>
        </div>

        {/* Route Accreditation Input */}
        <Input
          label="Accredited Transit Route"
          name="route"
          value={formData.route}
          onChange={(e) => setFormData({ ...formData, route: e.target.value })}
          placeholder="e.g. Route 10A, All Corridors, Metro Core"
          required
        />

        {/* Summary pricing board */}
        <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900/50 border border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-3 text-sm">
            <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-950/20 text-indigo-650 dark:text-indigo-400 flex items-center justify-center">
              <Ticket className="w-5 h-5" />
            </div>
            <div className="flex flex-col">
              <span className="font-bold text-slate-750 dark:text-slate-350">
                Calculated Transit Fare
              </span>
              <span className="text-xxs text-slate-400 dark:text-slate-500 font-semibold uppercase">
                {formData.passType} / {formData.duration}
              </span>
            </div>
          </div>
          <span className="text-xl font-extrabold text-indigo-600 dark:text-indigo-400">
            ${currentPrice.toFixed(2)}
          </span>
        </div>

        {/* Mock Payment Integration */}
        <div className="flex flex-col gap-3 border-t border-slate-100 dark:border-slate-800 pt-5">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-550 dark:text-slate-400">
            Simulated Checkout Integration
          </span>
          <div className="p-4 rounded-xl border border-slate-150 dark:border-slate-800 flex flex-col gap-3">
            <div className="flex items-center justify-between text-xs text-slate-500 font-medium">
              <span className="flex items-center gap-1.5">
                <CreditCard className="w-4 h-4 text-indigo-600" />
                Simulated Credit Card Payment
              </span>
              <span className="bg-indigo-50 text-indigo-750 px-2 py-0.5 rounded text-xxs font-bold dark:bg-indigo-950/30 dark:text-indigo-400">
                Active Sandboxed Gateway
              </span>
            </div>
            <p className="text-xxs text-slate-400 leading-normal">
              Clicking submit will finalize a mock authorization transaction of ${currentPrice.toFixed(2)} for developer testing.
            </p>
          </div>
        </div>

        <Button
          type="submit"
          variant="primary"
          loading={loading}
          disabled={!user?.verificationDoc}
          className="w-full mt-2"
        >
          Confirm Application & Pay
        </Button>
      </form>
    </div>
  );
};

export default ApplyPass;
