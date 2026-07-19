import React, { useState, useContext, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext.jsx';
import { ShieldCheck, Mail, Lock, ArrowRight } from 'lucide-react';
import Button from '../components/ui/Button.jsx';
import Input from '../components/ui/Input.jsx';

export const Login = () => {
  const { loginUser, user } = useContext(AuthContext);
  const navigate = useNavigate();

  const [formData, setFormData] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // Role routing upon successful login
  useEffect(() => {
    if (user) {
      if (user.role === 'admin') {
        navigate('/admin/dashboard');
      } else {
        navigate('/dashboard');
      }
    }
  }, [user]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setLoading(true);

    const result = await loginUser(formData.email, formData.password);
    setLoading(false);
    if (!result.success) {
      setErrorMsg(result.message);
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-slate-50 dark:bg-slate-950 p-6">
      <div className="w-full max-w-md flex flex-col gap-6 text-left">
        <Link to="/" className="flex items-center gap-2 self-center">
          <div className="w-9 h-9 rounded-xl bg-indigo-600 flex items-center justify-center text-white font-extrabold text-lg">
            M
          </div>
          <span className="font-extrabold text-lg text-slate-800 dark:text-slate-100 tracking-tight">
            METROLINK
          </span>
        </Link>

        <div className="p-8 rounded-2xl border border-slate-100 dark:border-slate-900 bg-white dark:bg-slate-900 shadow-xl flex flex-col gap-6">
          <div className="flex flex-col gap-1.5">
            <h1 className="text-2xl font-bold text-slate-850 dark:text-slate-100">
              Welcome Back
            </h1>
            <p className="text-xs text-slate-400 dark:text-slate-500">
              Sign in to manage your transit cards, view scan codes, and renew passes.
            </p>
          </div>

          {errorMsg && (
            <div className="p-3.5 text-xs font-semibold rounded-xl bg-rose-50 border border-rose-250 text-rose-600 dark:bg-rose-950/20 dark:border-rose-900/50">
              {errorMsg}
            </div>
          )}

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div className="relative">
              <Input
                label="Email Address"
                name="email"
                type="email"
                required
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                placeholder="john@example.com"
                className="pl-2"
              />
            </div>
            <div className="relative">
              <Input
                label="Password"
                name="password"
                type="password"
                required
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                placeholder="••••••••"
                className="pl-2"
              />
            </div>

            <Button type="submit" variant="primary" loading={loading} className="w-full mt-2">
              Sign In
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </form>

          {/* Quick Mock Login helper cards */}
          <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900/50 border border-slate-100 dark:border-slate-800 flex flex-col gap-2">
            <p className="text-xxs font-extrabold uppercase tracking-wider text-slate-400">
              Demo Credentials:
            </p>
            <div className="flex flex-col gap-1 text-xxs text-slate-500">
              <p>
                <strong className="text-slate-700 dark:text-slate-350">Passenger:</strong> passenger@example.com / password123
              </p>
              <p>
                <strong className="text-slate-700 dark:text-slate-350">Administrator:</strong> admin@example.com / admin123
              </p>
            </div>
          </div>

          <div className="text-center text-xs text-slate-550">
            Don't have an account?{' '}
            <Link to="/register" className="font-bold text-indigo-650 hover:underline">
              Register Here
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
