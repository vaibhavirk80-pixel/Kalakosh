import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Users,
  Package,
  MessageSquare,
  FolderKanban,
  Trash2,
  Power,
  Plus,
  CheckCircle,
  Pencil,
} from 'lucide-react';
import api from '../api/axios';
import { useToast } from '../context/ToastContext';
import AnimatedCounter from '../components/AnimatedCounter';
import { formatPrice, statusConfig } from '../utils/helpers';

export default function AdminDashboard() {
  const { toast } = useToast();
  const [tab, setTab] = useState('stats');
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [enquiries, setEnquiries] = useState([]);

  const [catForm, setCatForm] = useState({ name: '', description: '', icon: '✨' });
  const [editingCatId, setEditingCatId] = useState(null);

  const loadAll = async () => {
    try {
      const [sRes, uRes, cRes, pRes, eRes] = await Promise.all([
        api.get('/admin/stats'),
        api.get('/admin/users'),
        api.get('/categories'),
        api.get('/products?limit=50'),
        api.get('/enquiries'),
      ]);
      setStats(sRes.data.data);
      setUsers(uRes.data.data || []);
      setCategories(cRes.data.data || []);
      setProducts(pRes.data.data?.products || []);
      setEnquiries(eRes.data.data || []);
    } catch {
      toast('Failed to fetch admin data.', 'error');
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const toggleUser = async (id) => {
    try {
      const res = await api.put(`/admin/users/${id}/toggle-active`);
      toast(res.data.message);
      await loadAll();
    } catch (err) {
      toast(err.response?.data?.message || 'Action failed.', 'error');
    }
  };

  const deleteUser = async (id) => {
    if (!window.confirm('Delete this user and all their associated data?')) return;
    try {
      await api.delete(`/admin/users/${id}`);
      toast('User deleted.');
      await loadAll();
    } catch (err) {
      toast(err.response?.data?.message || 'Delete failed.', 'error');
    }
  };

  const saveCategory = async (e) => {
    e.preventDefault();
    try {
      if (editingCatId) {
        await api.put(`/categories/${editingCatId}`, catForm);
        toast('Category updated.');
      } else {
        await api.post('/categories', catForm);
        toast('Category created.');
      }
      setCatForm({ name: '', description: '', icon: '✨' });
      setEditingCatId(null);
      await loadAll();
    } catch (err) {
      toast(err.response?.data?.message || 'Could not save category.', 'error');
    }
  };

  const deleteCategory = async (id) => {
    if (!window.confirm('Delete this category?')) return;
    try {
      await api.delete(`/categories/${id}`);
      toast('Category deleted.');
      await loadAll();
    } catch (err) {
      toast(err.response?.data?.message || 'Cannot delete category.', 'error');
    }
  };

  const deleteProduct = async (id) => {
    if (!window.confirm('Remove this product from the platform?')) return;
    try {
      await api.delete(`/products/${id}`);
      toast('Product deleted.');
      await loadAll();
    } catch (err) {
      toast(err.response?.data?.message || 'Delete failed.', 'error');
    }
  };

  const closeEnquiry = async (id) => {
    try {
      await api.put(`/enquiries/${id}/close`);
      toast('Enquiry marked as closed.');
      await loadAll();
    } catch (err) {
      toast(err.response?.data?.message || 'Failed to close enquiry.', 'error');
    }
  };

  const deleteEnquiry = async (id) => {
    if (!window.confirm('Delete this enquiry?')) return;
    try {
      await api.delete(`/enquiries/${id}`);
      toast('Enquiry deleted.');
      await loadAll();
    } catch (err) {
      toast(err.response?.data?.message || 'Delete failed.', 'error');
    }
  };

  const maxCatCount = Math.max(...(stats?.products?.byCategory?.map((c) => c.count) || [1]), 1);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10"
    >
      <div className="mb-8">
        <p className="text-xs uppercase tracking-[0.25em] text-terracotta">Platform Administration</p>
        <h1 className="font-serif text-3xl sm:text-4xl font-bold text-ivory mt-1">Admin Command Center</h1>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 overflow-x-auto no-scrollbar border-b border-white/10 pb-3 mb-8">
        {[
          { id: 'stats', label: 'Analytics & Charts' },
          { id: 'users', label: `Users (${users.length})` },
          { id: 'categories', label: `Categories (${categories.length})` },
          { id: 'products', label: `All Products (${products.length})` },
          { id: 'enquiries', label: `All Enquiries (${enquiries.length})` },
        ].map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition ${
              tab === t.id
                ? 'bg-saffron/20 text-saffron border border-saffron/40'
                : 'text-ivory/70 hover:text-ivory hover:bg-white/5'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Analytics Tab */}
      {tab === 'stats' && stats && (
        <div className="space-y-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            <div className="glass-card p-6">
              <Users className="w-6 h-6 text-saffron mb-2" />
              <p className="text-xs text-ivory/60 uppercase">Total Users</p>
              <p className="font-serif text-3xl font-bold text-ivory mt-1">
                <AnimatedCounter value={stats.users.total} />
              </p>
              <p className="text-xs text-peacock mt-1">
                {stats.users.activeArtisans}/{stats.users.artisans} artisans active
              </p>
            </div>
            <div className="glass-card p-6">
              <Package className="w-6 h-6 text-peacock mb-2" />
              <p className="text-xs text-ivory/60 uppercase">Products Listed</p>
              <p className="font-serif text-3xl font-bold text-ivory mt-1">
                <AnimatedCounter value={stats.products.total} />
              </p>
            </div>
            <div className="glass-card p-6">
              <FolderKanban className="w-6 h-6 text-terracotta mb-2" />
              <p className="text-xs text-ivory/60 uppercase">Craft Categories</p>
              <p className="font-serif text-3xl font-bold text-ivory mt-1">
                <AnimatedCounter value={stats.categories} />
              </p>
            </div>
            <div className="glass-card p-6">
              <MessageSquare className="w-6 h-6 text-saffron mb-2" />
              <p className="text-xs text-ivory/60 uppercase">Total Enquiries</p>
              <p className="font-serif text-3xl font-bold text-ivory mt-1">
                <AnimatedCounter value={stats.enquiries.total} />
              </p>
              <p className="text-xs text-amber-300 mt-1">{stats.enquiries.pending} pending</p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Category Distribution Chart */}
            <div className="glass-card p-6">
              <h3 className="font-serif text-xl font-semibold text-ivory mb-5">
                Products by Craft Category
              </h3>
              <div className="space-y-4">
                {stats.products.byCategory.map((item) => (
                  <div key={item.category}>
                    <div className="flex justify-between text-xs mb-1">
                      <span className="text-ivory/85">{item.category}</span>
                      <span className="text-saffron font-semibold">{item.count}</span>
                    </div>
                    <div className="h-2.5 bg-white/10 rounded-full overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${(item.count / maxCatCount) * 100}%` }}
                        transition={{ duration: 0.7 }}
                        className="h-full bg-gradient-to-r from-saffron to-terracotta rounded-full"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Enquiry Status Chart */}
            <div className="glass-card p-6">
              <h3 className="font-serif text-xl font-semibold text-ivory mb-5">Enquiry Resolution</h3>
              <div className="space-y-5">
                {[
                  { label: 'Pending', count: stats.enquiries.pending, color: 'bg-amber-400' },
                  { label: 'Responded', count: stats.enquiries.responded, color: 'bg-peacock' },
                  { label: 'Closed', count: stats.enquiries.closed, color: 'bg-ivory/50' },
                ].map((row) => {
                  const pct = stats.enquiries.total
                    ? Math.round((row.count / stats.enquiries.total) * 100)
                    : 0;
                  return (
                    <div key={row.label}>
                      <div className="flex justify-between text-xs mb-1">
                        <span className="text-ivory/80">{row.label}</span>
                        <span className="text-ivory font-medium">
                          {row.count} ({pct}%)
                        </span>
                      </div>
                      <div className="h-3 bg-white/10 rounded-full overflow-hidden">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${pct}%` }}
                          transition={{ duration: 0.7 }}
                          className={`h-full ${row.color} rounded-full`}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Manage Users Tab */}
      {tab === 'users' && (
        <div className="glass-card overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-white/10 text-xs uppercase text-ivory/60">
              <tr>
                <th className="p-4">Name</th>
                <th className="p-4">Email</th>
                <th className="p-4">Role</th>
                <th className="p-4">Status</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {users.map((u) => (
                <tr key={u._id} className="hover:bg-white/[0.02]">
                  <td className="p-4 font-medium text-ivory">{u.name}</td>
                  <td className="p-4 text-ivory/70">{u.email}</td>
                  <td className="p-4 capitalize">
                    <span className="px-2.5 py-0.5 rounded-full text-xs bg-white/10 text-saffron">
                      {u.role}
                    </span>
                  </td>
                  <td className="p-4">
                    <span
                      className={`text-xs px-2.5 py-0.5 rounded-full border ${
                        u.isActive
                          ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/40'
                          : 'bg-rose-500/15 text-rose-300 border-rose-500/40'
                      }`}
                    >
                      {u.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td className="p-4 text-right space-x-2">
                    {u.role !== 'admin' && (
                      <>
                        <button
                          onClick={() => toggleUser(u._id)}
                          className="p-2 rounded-lg border border-white/15 hover:border-saffron text-ivory/80 hover:text-saffron"
                          title={u.isActive ? 'Deactivate' : 'Activate'}
                        >
                          <Power className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => deleteUser(u._id)}
                          className="p-2 rounded-lg border border-rose-500/30 text-rose-300 hover:bg-rose-500/15"
                          title="Delete User"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Manage Categories Tab */}
      {tab === 'categories' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <form onSubmit={saveCategory} className="lg:col-span-4 glass-card p-6 space-y-4 h-fit">
            <h3 className="font-serif text-xl font-semibold text-ivory">
              {editingCatId ? 'Edit Category' : 'Add Category'}
            </h3>
            <input
              required
              value={catForm.name}
              onChange={(e) => setCatForm({ ...catForm, name: e.target.value })}
              placeholder="Category name"
              className="input-dark text-sm"
            />
            <input
              value={catForm.icon}
              onChange={(e) => setCatForm({ ...catForm, icon: e.target.value })}
              placeholder="Emoji icon (e.g. 🏺)"
              className="input-dark text-sm"
            />
            <textarea
              rows={3}
              value={catForm.description}
              onChange={(e) => setCatForm({ ...catForm, description: e.target.value })}
              placeholder="Short description"
              className="input-dark text-sm"
            />
            <div className="flex gap-2">
              <button type="submit" className="btn-saffron flex-1 text-sm inline-flex items-center justify-center gap-1">
                <Plus className="w-4 h-4" /> {editingCatId ? 'Update' : 'Create'}
              </button>
              {editingCatId && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingCatId(null);
                    setCatForm({ name: '', description: '', icon: '✨' });
                  }}
                  className="btn-outline text-sm"
                >
                  Cancel
                </button>
              )}
            </div>
          </form>

          <div className="lg:col-span-8 space-y-3">
            {categories.map((c) => (
              <div key={c._id} className="glass-card p-4 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <span className="text-2xl">{c.icon}</span>
                  <div>
                    <p className="font-serif font-semibold text-ivory">{c.name}</p>
                    <p className="text-xs text-ivory/60">{c.description}</p>
                  </div>
                </div>
                <div className="flex gap-2 shrink-0">
                  <button
                    onClick={() => {
                      setEditingCatId(c._id);
                      setCatForm({ name: c.name, description: c.description || '', icon: c.icon || '✨' });
                    }}
                    className="p-2 rounded-lg border border-white/15 hover:border-saffron text-ivory/80"
                  >
                    <Pencil className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => deleteCategory(c._id)}
                    className="p-2 rounded-lg border border-rose-500/30 text-rose-300 hover:bg-rose-500/15"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* All Products Tab */}
      {tab === 'products' && (
        <div className="glass-card overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-white/10 text-xs uppercase text-ivory/60">
              <tr>
                <th className="p-4">Product</th>
                <th className="p-4">Category</th>
                <th className="p-4">Artisan</th>
                <th className="p-4">Price</th>
                <th className="p-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {products.map((p) => (
                <tr key={p._id} className="hover:bg-white/[0.02]">
                  <td className="p-4 font-medium text-ivory">{p.name}</td>
                  <td className="p-4 text-ivory/70">{p.category?.name}</td>
                  <td className="p-4 text-ivory/70">{p.artisan?.name}</td>
                  <td className="p-4 text-saffron font-semibold">{formatPrice(p.price)}</td>
                  <td className="p-4 text-right">
                    <button
                      onClick={() => deleteProduct(p._id)}
                      className="p-2 rounded-lg border border-rose-500/30 text-rose-300 hover:bg-rose-500/15"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* All Enquiries Tab */}
      {tab === 'enquiries' && (
        <div className="space-y-4">
          {enquiries.map((e) => (
            <div key={e._id} className="glass-card p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <h4 className="font-serif font-semibold text-ivory">{e.product?.name}</h4>
                  <span className={`text-[10px] px-2.5 py-0.5 rounded-full border uppercase ${statusConfig[e.status]}`}>
                    {e.status}
                  </span>
                </div>
                <p className="text-xs text-ivory/60">
                  Customer: {e.customer?.name} → Artisan: {e.artisan?.name}
                </p>
                <p className="text-sm text-ivory/85 pt-1">{e.message}</p>
                {e.response && <p className="text-xs text-peacock pt-1">Reply: {e.response}</p>}
              </div>
              <div className="flex gap-2 shrink-0">
                {e.status !== 'closed' && (
                  <button
                    onClick={() => closeEnquiry(e._id)}
                    className="btn-outline text-xs py-2 px-3 inline-flex items-center gap-1"
                  >
                    <CheckCircle className="w-3.5 h-3.5" /> Close
                  </button>
                )}
                <button
                  onClick={() => deleteEnquiry(e._id)}
                  className="p-2 rounded-lg border border-rose-500/30 text-rose-300 hover:bg-rose-500/15"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </motion.div>
  );
}