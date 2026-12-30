import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';

export default function LoginPage({ onLoginSuccess, initialMode = 'login' }) {
  const [mode, setMode] = useState(initialMode);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const isRegister = mode === 'register';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = isRegister
        ? await api.post('/register', { name, email, password })
        : await api.post('/login', { email, password });

      const token = res.data.token ?? res.data.access_token;
      const user = res.data.user;

      localStorage.setItem('token', token);
      localStorage.setItem('user', JSON.stringify(user));

      if (onLoginSuccess) onLoginSuccess(user);

      if (user?.role === 'admin') {
        navigate('/admin/dashboard', { replace: true });
      } else {
        navigate('/', { replace: true });
      }
    } catch (err) {
      const validationErrors = err.response?.data?.errors;
      const firstError = validationErrors
        ? Object.values(validationErrors).flat()[0]
        : null;
      setError(
        firstError ||
          err.response?.data?.message ||
          (isRegister ? 'Failed to create account.' : 'Invalid email or password.')
      );
    } finally {
      setLoading(false);
    }
  };

  const switchMode = (nextMode) => {
    setMode(nextMode);
    setError('');
  };

  return (
    <div className="min-h-screen w-full bg-[#F7F7F7] flex flex-col justify-center items-center px-6 py-10">
      <div className="w-full max-w-sm bg-white border border-neutral-200 rounded-xl p-8">
        <div className="mb-6">
          <div className="w-8 h-1 bg-[#00704A] mb-4" />
          <h1 className="text-2xl font-bold text-[#1E1E1E] tracking-tight">
            {isRegister ? 'Create account' : 'Sign in'}
          </h1>
          <p className="text-sm text-neutral-500 mt-1">
            {isRegister
              ? 'Register as a customer to start shopping.'
              : 'Enter your email and password to continue.'}
          </p>
        </div>

        <div className="grid grid-cols-2 bg-neutral-100 p-1 rounded-lg mb-6 text-sm font-medium">
          <button
            type="button"
            onClick={() => switchMode('login')}
            className={`py-1.5 rounded-md transition cursor-pointer ${
              !isRegister
                ? 'bg-white text-[#1E1E1E] shadow-xs'
                : 'text-neutral-500 hover:text-[#1E1E1E]'
            }`}
          >
            Sign in
          </button>
          <button
            type="button"
            onClick={() => switchMode('register')}
            className={`py-1.5 rounded-md transition cursor-pointer ${
              isRegister
                ? 'bg-white text-[#1E1E1E] shadow-xs'
                : 'text-neutral-500 hover:text-[#1E1E1E]'
            }`}
          >
            Register
          </button>
        </div>

        {error && (
          <div className="mb-5 p-3 rounded-lg bg-red-50 border border-red-200 text-sm text-red-700">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {isRegister && (
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-600 mb-1.5">
                Full Name
              </label>
              <input
                type="text"
                required
                placeholder="Your full name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-white border border-neutral-300 rounded-lg text-sm text-[#1E1E1E] placeholder:text-neutral-400 focus:outline-none focus:border-[#00704A] focus:ring-1 focus:ring-[#00704A] transition"
              />
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-600 mb-1.5">
              Email
            </label>
            <input
              type="email"
              required
              placeholder="youremail@gmail.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-white border border-neutral-300 rounded-lg text-sm text-[#1E1E1E] placeholder:text-neutral-400 focus:outline-none focus:border-[#00704A] focus:ring-1 focus:ring-[#00704A] transition"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-600 mb-1.5">
              Password
            </label>
            <input
              type="password"
              required
              minLength={isRegister ? 6 : undefined}
              placeholder={isRegister ? 'Minimum 6 characters' : 'Enter your password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-white border border-neutral-300 rounded-lg text-sm text-[#1E1E1E] placeholder:text-neutral-400 focus:outline-none focus:border-[#00704A] focus:ring-1 focus:ring-[#00704A] transition"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[#00704A] hover:bg-[#005C3C] disabled:bg-neutral-400 text-white font-semibold py-2.5 rounded-lg text-sm transition cursor-pointer disabled:cursor-not-allowed mt-2"
          >
            {loading
              ? isRegister
                ? 'Creating account...'
                : 'Signing in...'
              : isRegister
              ? 'Create account'
              : 'Sign in'}
          </button>
        </form>

      </div>
    </div>
  );
}
