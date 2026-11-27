import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, Lock, User, AlertCircle } from 'lucide-react';
import { useAuth } from '@/services/authContext';
import AuthLayout from './AuthLayout';

export default function SignupPage() {
  const { signUp } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    setSubmitting(true);
    const { error } = await signUp(email.trim(), password, name.trim() || 'Stylist');
    setSubmitting(false);
    if (error) {
      setError(error);
      return;
    }
    navigate('/dashboard');
  };

  return (
    <AuthLayout title="Create your studio" subtitle="Start building your digital wardrobe in seconds.">
      <form onSubmit={onSubmit} className="space-y-5" data-testid="signup-form">
        <div>
          <label className="label" htmlFor="name">Display name</label>
          <div className="relative">
            <User size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral/60" />
            <input
              id="name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="input pl-11"
              placeholder="Your name"
              data-testid="signup-name"
            />
          </div>
        </div>
        <div>
          <label className="label" htmlFor="email">Email</label>
          <div className="relative">
            <Mail size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral/60" />
            <input
              id="email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="input pl-11"
              placeholder="you@example.com"
              data-testid="signup-email"
            />
          </div>
        </div>
        <div>
          <label className="label" htmlFor="password">Password</label>
          <div className="relative">
            <Lock size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral/60" />
            <input
              id="password"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="input pl-11"
              placeholder="At least 6 characters"
              data-testid="signup-password"
            />
          </div>
        </div>

        {error && (
          <div className="flex items-start gap-2 text-sm text-terracotta-600 bg-terracotta-50 border border-terracotta-200 rounded-xl px-3.5 py-3" data-testid="signup-error">
            <AlertCircle size={16} className="mt-0.5 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <button type="submit" disabled={submitting} className="btn-primary w-full" data-testid="signup-submit">
          {submitting ? 'Creating account…' : 'Create account'}
        </button>
      </form>

      <p className="text-sm text-neutral mt-6 text-center">
        Already have an account?{' '}
        <Link to="/login" className="text-ink font-medium underline underline-offset-4 hover:text-terracotta-500" data-testid="link-to-login">
          Sign in
        </Link>
      </p>
    </AuthLayout>
  );
}
