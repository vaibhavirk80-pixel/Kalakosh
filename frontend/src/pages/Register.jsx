import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { UserPlus } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export default function Register() {
  const { register } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    phone: '',
    role: 'customer',
  });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const user = await register(form);
      toast(`Welcome to KalaKosh, ${user.name}!`);
      navigate(user.role === 'artisan' ? '/artisan/dashboard' : '/products');
    } catch (err) {
      const details = err.response?.data?.data;
      const msg = Array.isArray(details)
        ? details.map((d) => d.message).join(' ')
        : err.response?.data?.message || 'Registration failed.';
      toast(msg, 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-md mx-auto px-4 py-14"
    >
      <div className="glass-card p-8 border-peacock/25">
        <div className="text-center mb-6">
          <h1 className="font-serif text-3xl font-bold text-ivory">Join KalaKosh</h1>
          <p className="text-sm text-ivory/60 mt-1">Showcase crafts or support local makers</p>
        </div>

        {/* Role Selector */}
        <div className="grid grid-cols-2 gap-3 mb-5">
          {['customer', 'artisan'].map((r) => (
            <button
              type="button"
              key={r}
              onClick={() => setForm({ ...form, role: r })}
              className={`py-2.5 rounded-xl border text-sm font-medium capitalize transition ${
                form.role === r
                  ? 'border-saffron bg-saffron/15 text-saffron'
                  : 'border-white/15 text-ivory/70 hover:border-white/30'
              }`}
            >
              {r === 'customer' ? '🛍️ Customer' : '🏺 Artisan'}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs text-ivory/70 mb-1">Full Name</label>
            <input
              type="text"
              required
              minLength={2}
              maxLength={50}
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="Your full name"
              className="input-dark"
            />
          </div>
          <div>
            <label className="block text-xs text-ivory/70 mb-1">Email Address</label>
            <input
              type="email"
              required
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder="you@example.com"
              className="input-dark"
            />
          </div>
          <div>
            <label className="block text-xs text-ivory/70 mb-1">Phone (optional)</label>
            <input
              type="text"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              placeholder="+91 98765 43210"
              className="input-dark"
            />
          </div>
          <div>
            <label className="block text-xs text-ivory/70 mb-1">
              Password (min 8 chars, include a letter & number)
            </label>
            <input
              type="password"
              required
              minLength={8}
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              placeholder="e.g. Craft2026"
              className="input-dark"
            />
          </div>
          <button type="submit" disabled={loading} className="btn-saffron w-full flex items-center justify-center gap-2">
            <UserPlus className="w-4 h-4" /> {loading ? 'Creating Account...' : 'Create Account'}
          </button>
        </form>

        <p className="text-center text-sm text-ivory/65 mt-6">
          Already have an account?{' '}
          <Link to="/login" className="text-saffron hover:underline font-medium">
            Sign in
          </Link>
        </p>
      </div>
    </motion.div>
  );
}