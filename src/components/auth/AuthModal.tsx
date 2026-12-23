import React, { useState } from 'react';
import { Cloud, Lock, Mail, User, X } from 'lucide-react';
import type { AuthUser } from '../../types/lifecraft';
import { loginAccount, signUpAccount } from '../../lib/cloudSync';

interface AuthModalProps {
  initialMode?: 'signup' | 'login';
  onClose: () => void;
  onAuthenticated: (token: string, user: AuthUser) => Promise<void>;
}

export const AuthModal: React.FC<AuthModalProps> = ({
  initialMode = 'signup',
  onClose,
  onAuthenticated,
}) => {
  const [mode, setMode] = useState<'signup' | 'login'>(initialMode);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const auth =
        mode === 'signup'
          ? await signUpAccount(name, email, password)
          : await loginAccount(email, password);
      await onAuthenticated(auth.token, auth.user);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65 backdrop-blur-md">
      <div className="glass-surface-strong rounded-3xl w-full max-w-md p-6 relative">
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-xl glass-input cursor-pointer"
          aria-label="Close auth modal"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="flex items-center gap-3 mb-4">
          <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-indigo-500 to-cyan-400 flex items-center justify-center text-white shadow-lg">
            <Cloud className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-lg font-extrabold" style={{ color: 'var(--text-primary)' }}>
              {mode === 'signup' ? 'Create Your Account' : 'Welcome Back'}
            </h3>
            <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
              Sync habits, journal & focus stats across phone and desktop.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2 mb-5">
          <button
            type="button"
            onClick={() => {
              setMode('signup');
              setError('');
            }}
            className={`py-2 rounded-xl text-xs font-bold cursor-pointer ${
              mode === 'signup' ? 'bg-indigo-500 text-white shadow' : 'glass-input'
            }`}
          >
            Sign Up
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('login');
              setError('');
            }}
            className={`py-2 rounded-xl text-xs font-bold cursor-pointer ${
              mode === 'login' ? 'bg-indigo-500 text-white shadow' : 'glass-input'
            }`}
          >
            Log In
          </button>
        </div>

        {error && (
          <div className="mb-4 rounded-xl bg-rose-500/20 border border-rose-500/40 px-3.5 py-2.5 text-xs font-semibold text-rose-300">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3.5">
          {mode === 'signup' && (
            <div>
              <label className="block text-xs font-semibold mb-1" style={{ color: 'var(--text-secondary)' }}>
                Your Name
              </label>
              <div className="relative">
                <User className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2" style={{ color: 'var(--text-muted)' }} />
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Gaurav"
                  className="w-full pl-10 pr-3.5 py-2.5 rounded-xl glass-input text-sm"
                />
              </div>
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold mb-1" style={{ color: 'var(--text-secondary)' }}>
              Email Address
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2" style={{ color: 'var(--text-muted)' }} />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full pl-10 pr-3.5 py-2.5 rounded-xl glass-input text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1" style={{ color: 'var(--text-secondary)' }}>
              Password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2" style={{ color: 'var(--text-muted)' }} />
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="At least 6 characters"
                className="w-full pl-10 pr-3.5 py-2.5 rounded-xl glass-input text-sm"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-2xl bg-gradient-to-r from-indigo-500 to-cyan-500 text-white font-bold text-sm shadow-lg disabled:opacity-60 cursor-pointer mt-2"
          >
            {loading
              ? mode === 'signup'
                ? 'Creating account & syncing…'
                : 'Signing in & syncing…'
              : mode === 'signup'
                ? 'Create Account & Sync'
                : 'Sign In & Sync'}
          </button>
        </form>
      </div>
    </div>
  );
};
