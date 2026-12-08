import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { LogIn } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export default function Login() {
  const { login } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const user = await login(email, password);
      toast(`Welcome back, ${user.name}!`);
      if (user.role === 'admin') navigate('/admin/dashboard');
      else if (user.role === 'artisan') navigate('/artisan/dashboard');
      else navigate('/products');
    } catch (err) {
      toast(err.response?.data?.message || 'Login failed. Check your credentials.', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-md mx-auto px-4 py-16"
    >
      <div className="glass-card p-8 border-saffron/25">
        <div className="text-center mb-6">
          <h1 className="font-serif text-3xl font-bold text-ivory">Sign In</h1>
          <p className="text-sm text-ivory/60 mt-1">Enter the Midnight Bazaar</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs text-ivory/70 mb-1.5">Email Address</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="input-dark"
            />
          </div>
          <div>
            <label className="block text-xs text-ivory/70 mb-1.5">Password</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="input-dark"
            />
          </div>
          <button type="submit" disabled={loading} className="btn-saffron w-full flex items-center justify-center gap-2">
            <LogIn className="w-4 h-4" /> {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        <div className="mt-6 p-3.5 rounded-xl bg-white/5 border border-white/10 text-xs text-ivory/65 space-y-1">
          <p className="font-semibold text-saffron">Demo Accounts (Password: Password123):</p>
          <p>Admin: admin@kalakosh.in</p>
          <p>Artisan: raghav@kalakosh.in</p>
          <p>Customer: arjun@example.com</p>
        </div>

        <p className="text-center text-sm text-ivory/65 mt-6">
          New to KalaKosh?{' '}
          <Link to="/register" className="text-saffron hover:underline font-medium">
            Create an account
          </Link>
        </p>
      </div>
    </motion.div>
  );
}