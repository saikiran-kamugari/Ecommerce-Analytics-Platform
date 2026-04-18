import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { BarChart3 } from 'lucide-react';

export default function SignupPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmCode, setConfirmCode] = useState('');
  const [step, setStep] = useState('signup'); // signup | confirm
  const [loading, setLoading] = useState(false);
  const { signUp, confirmSignUp, signIn, error } = useAuth();
  const navigate = useNavigate();

  async function handleSignup(e) {
    e.preventDefault();
    setLoading(true);
    try {
      await signUp(email, password, name);
      setStep('confirm');
    } catch {
      // error in context
    } finally {
      setLoading(false);
    }
  }

  async function handleConfirm(e) {
    e.preventDefault();
    setLoading(true);
    try {
      await confirmSignUp(email, confirmCode);
      await signIn(email, password);
      navigate('/');
    } catch {
      // error in context
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-surface-50 flex items-center justify-center p-6">
      <div className="w-full max-w-sm">
        <div className="flex items-center gap-2.5 mb-8">
          <div className="w-9 h-9 rounded-lg bg-brand-600 flex items-center justify-center">
            <BarChart3 className="text-white" size={18} />
          </div>
          <h1 className="font-display font-bold text-lg text-surface-900">Analytics</h1>
        </div>

        <h2 className="font-display text-2xl font-bold text-surface-900 mb-1">
          {step === 'signup' ? 'Create your account' : 'Verify your email'}
        </h2>
        <p className="text-surface-500 text-sm mb-8">
          {step === 'signup'
            ? 'Start exploring your analytics dashboard'
            : `We've sent a verification code to ${email}`}
        </p>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-lg px-3 py-2.5 mb-4">
            {error}
          </div>
        )}

        {step === 'signup' ? (
          <form onSubmit={handleSignup} className="space-y-4">
            <div>
              <label className="label">Full Name</label>
              <input type="text" value={name} onChange={(e) => setName(e.target.value)} className="input" placeholder="John Doe" required />
            </div>
            <div>
              <label className="label">Email</label>
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="input" placeholder="you@company.com" required />
            </div>
            <div>
              <label className="label">Password</label>
              <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} className="input" placeholder="Min 8 chars, upper, lower, digit" required minLength={8} />
            </div>
            <button type="submit" disabled={loading} className="btn-primary w-full">
              {loading ? 'Creating account...' : 'Create Account'}
            </button>
          </form>
        ) : (
          <form onSubmit={handleConfirm} className="space-y-4">
            <div>
              <label className="label">Verification Code</label>
              <input type="text" value={confirmCode} onChange={(e) => setConfirmCode(e.target.value)} className="input text-center tracking-widest text-lg" placeholder="000000" required maxLength={6} />
            </div>
            <button type="submit" disabled={loading} className="btn-primary w-full">
              {loading ? 'Verifying...' : 'Verify & Sign In'}
            </button>
          </form>
        )}

        <p className="text-center text-sm text-surface-500 mt-6">
          Already have an account?{' '}
          <Link to="/login" className="text-brand-600 font-medium hover:text-brand-700">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
