import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Package,
  MessageSquare,
  UserCheck,
  Plus,
  Pencil,
  Trash2,
  Send,
  Upload,
  X,
} from 'lucide-react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import AnimatedCounter from '../components/AnimatedCounter';
import { availabilityConfig, formatPrice, getImageUrl, statusConfig } from '../utils/helpers';

const emptyProduct = {
  name: '',
  category: '',
  description: '',
  price: '',
  availability: 'in_stock',
  stockQuantity: 1,
  materials: '',
  tags: '',
};

export default function ArtisanDashboard() {
  const { user, artisanProfile, refreshUser } = useAuth();
  const { toast } = useToast();

  const [tab, setTab] = useState('overview');
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [enquiries, setEnquiries] = useState([]);
  const [loading, setLoading] = useState(true);

  // Product Form State
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [productForm, setProductForm] = useState(emptyProduct);
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [previewUrls, setPreviewUrls] = useState([]);
  const [savingProduct, setSavingProduct] = useState(false);

  // Inline Enquiry Reply State
  const [replyText, setReplyText] = useState({});
  const [sendingReplyId, setSendingReplyId] = useState(null);

  // Profile Form State
  const [profileForm, setProfileForm] = useState({
    craftSpecialty: '',
    bio: '',
    location: '',
    experienceYears: 0,
    instagram: '',
    facebook: '',
    website: '',
  });
  const [photoFile, setPhotoFile] = useState(null);
  const [photoPreview, setPhotoPreview] = useState('');
  const [savingProfile, setSavingProfile] = useState(false);

  const loadData = async () => {
    setLoading(true);
    try {
      const [prodRes, catRes, enqRes] = await Promise.all([
        api.get('/products/mine'),
        api.get('/categories'),
        api.get('/enquiries/received'),
      ]);
      setProducts(prodRes.data.data || []);
      setCategories(catRes.data.data || []);
      setEnquiries(enqRes.data.data || []);
    } catch {
      toast('Failed to load studio data.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    if (artisanProfile) {
      setProfileForm({
        craftSpecialty: artisanProfile.craftSpecialty || '',
        bio: artisanProfile.bio || '',
        location: artisanProfile.location || '',
        experienceYears: artisanProfile.experienceYears || 0,
        instagram: artisanProfile.socialLinks?.instagram || '',
        facebook: artisanProfile.socialLinks?.facebook || '',
        website: artisanProfile.socialLinks?.website || '',
      });
      setPhotoPreview(artisanProfile.profilePhoto ? getImageUrl(artisanProfile.profilePhoto) : '');
    }
  }, [artisanProfile]);

  const openCreateModal = () => {
    setEditingId(null);
    setProductForm({ ...emptyProduct, category: categories[0]?._id || '' });
    setSelectedFiles([]);
    setPreviewUrls([]);
    setShowModal(true);
  };

  const openEditModal = (prod) => {
    setEditingId(prod._id);
    setProductForm({
      name: prod.name || '',
      category: prod.category?._id || prod.category || '',
      description: prod.description || '',
      price: prod.price ?? '',
      availability: prod.availability || 'in_stock',
      stockQuantity: prod.stockQuantity ?? 1,
      materials: prod.materials || '',
      tags: (prod.tags || []).join(', '),
    });
    setSelectedFiles([]);
    setPreviewUrls((prod.images || []).map(getImageUrl));
    setShowModal(true);
  };

  const handleFileChange = (e) => {
    const files = Array.from(e.target.files || []).slice(0, 5);
    setSelectedFiles(files);
    setPreviewUrls(files.map((f) => URL.createObjectURL(f)));
  };

  const handleSaveProduct = async (e) => {
    e.preventDefault();
    setSavingProduct(true);
    try {
      const fd = new FormData();
      Object.entries(productForm).forEach(([k, v]) => fd.append(k, v));
      selectedFiles.forEach((file) => fd.append('images', file));

      if (editingId) {
        await api.put(`/products/${editingId}`, fd, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
        toast('Product updated successfully.');
      } else {
        await api.post('/products', fd, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
        toast('Product added to your studio!');
      }
      setShowModal(false);
      await loadData();
    } catch (err) {
      const errs = err.response?.data?.data;
      const msg = Array.isArray(errs)
        ? errs.map((x) => x.message).join(' ')
        : err.response?.data?.message || 'Could not save product.';
      toast(msg, 'error');
    } finally {
      setSavingProduct(false);
    }
  };

  const handleDeleteProduct = async (id) => {
    if (!window.confirm('Delete this product and its enquiries?')) return;
    try {
      await api.delete(`/products/${id}`);
      toast('Product deleted.');
      setProducts((prev) => prev.filter((p) => p._id !== id));
    } catch (err) {
      toast(err.response?.data?.message || 'Delete failed.', 'error');
    }
  };

  const handleSendReply = async (enquiryId) => {
    const text = (replyText[enquiryId] || '').trim();
    if (text.length < 5) {
      toast('Reply must be at least 5 characters.', 'error');
      return;
    }
    setSendingReplyId(enquiryId);
    try {
      const res = await api.put(`/enquiries/${enquiryId}/respond`, { response: text });
      setEnquiries((prev) => prev.map((e) => (e._id === enquiryId ? res.data.data : e)));
      setReplyText((prev) => ({ ...prev, [enquiryId]: '' }));
      toast('Response sent to customer!');
    } catch (err) {
      toast(err.response?.data?.message || 'Could not send response.', 'error');
    } finally {
      setSendingReplyId(null);
    }
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      const fd = new FormData();
      Object.entries(profileForm).forEach(([k, v]) => fd.append(k, v));
      if (photoFile) fd.append('profilePhoto', photoFile);

      const method = artisanProfile ? 'put' : 'post';
      await api[method]('/artisans/profile', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      await refreshUser();
      toast('Artisan profile saved!');
    } catch (err) {
      const errs = err.response?.data?.data;
      const msg = Array.isArray(errs)
        ? errs.map((x) => x.message).join(' ')
        : err.response?.data?.message || 'Failed to save profile.';
      toast(msg, 'error');
    } finally {
      setSavingProfile(false);
    }
  };

  const pendingCount = enquiries.filter((e) => e.status === 'pending').length;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10"
    >
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
        <div>
          <p className="text-xs uppercase tracking-[0.25em] text-saffron">Artisan Studio</p>
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-ivory mt-1">
            Namaste, {user?.name}
          </h1>
        </div>
        <button onClick={openCreateModal} className="btn-saffron inline-flex items-center gap-2 text-sm self-start">
          <Plus className="w-4 h-4" /> Add New Craft
        </button>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 overflow-x-auto no-scrollbar border-b border-white/10 pb-3 mb-8">
        {[
          { id: 'overview', label: 'Overview' },
          { id: 'products', label: `My Products (${products.length})` },
          { id: 'enquiries', label: `Enquiries Inbox (${pendingCount} pending)` },
          { id: 'profile', label: 'Edit Profile' },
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

      {/* Overview Tab */}
      {tab === 'overview' && (
        <div className="space-y-8">
          {!artisanProfile && (
            <div className="glass-card p-5 border-saffron/40 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div>
                <h3 className="font-serif text-lg font-semibold text-saffron">Complete your Maker Profile</h3>
                <p className="text-sm text-ivory/75">
                  Add your bio, craft specialty, and workshop location so customers can discover you in Meet the Makers.
                </p>
              </div>
              <button onClick={() => setTab('profile')} className="btn-saffron text-sm shrink-0">
                Set Up Profile
              </button>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            <div className="glass-card p-6">
              <Package className="w-6 h-6 text-saffron mb-3" />
              <p className="text-xs uppercase tracking-wider text-ivory/60">Listed Crafts</p>
              <p className="font-serif text-4xl font-bold text-ivory mt-1">
                <AnimatedCounter value={products.length} />
              </p>
            </div>
            <div className="glass-card p-6">
              <MessageSquare className="w-6 h-6 text-terracotta mb-3" />
              <p className="text-xs uppercase tracking-wider text-ivory/60">Pending Enquiries</p>
              <p className="font-serif text-4xl font-bold text-saffron mt-1">
                <AnimatedCounter value={pendingCount} />
              </p>
            </div>
            <div className="glass-card p-6">
              <UserCheck className="w-6 h-6 text-peacock mb-3" />
              <p className="text-xs uppercase tracking-wider text-ivory/60">Total Enquiries</p>
              <p className="font-serif text-4xl font-bold text-peacock mt-1">
                <AnimatedCounter value={enquiries.length} />
              </p>
            </div>
          </div>
        </div>
      )}

      {/* My Products Tab */}
      {tab === 'products' && (
        <div>
          {loading ? (
            <div className="glass-card h-48 animate-pulse" />
          ) : products.length === 0 ? (
            <div className="glass-card p-12 text-center">
              <p className="font-serif text-xl text-ivory">Your studio has no crafts yet.</p>
              <button onClick={openCreateModal} className="btn-saffron mt-4 text-sm">
                Add Your First Product
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {products.map((prod) => {
                const badge = availabilityConfig[prod.availability] || availabilityConfig.in_stock;
                return (
                  <div key={prod._id} className="glass-card overflow-hidden flex flex-col">
                    <div className="h-48 relative bg-midnightLight">
                      <img
                        src={getImageUrl(prod.images?.[0])}
                        alt={prod.name}
                        className="w-full h-full object-cover"
                      />
                      <span className={`absolute top-3 right-3 text-xs px-2.5 py-1 rounded-full border ${badge.classes}`}>
                        {badge.label}
                      </span>
                    </div>
                    <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                      <div>
                        <p className="text-xs text-peacock">{prod.category?.name}</p>
                        <h3 className="font-serif text-lg font-semibold text-ivory mt-0.5">{prod.name}</h3>
                        <p className="font-serif text-lg font-bold text-saffron mt-1">
                          {formatPrice(prod.price)}
                        </p>
                      </div>
                      <div className="flex gap-2 pt-3 border-t border-white/10">
                        <button
                          onClick={() => openEditModal(prod)}
                          className="btn-outline flex-1 py-2 text-xs flex items-center justify-center gap-1.5"
                        >
                          <Pencil className="w-3.5 h-3.5" /> Edit
                        </button>
                        <button
                          onClick={() => handleDeleteProduct(prod._id)}
                          className="px-3 py-2 rounded-xl border border-rose-500/40 text-rose-300 hover:bg-rose-500/15 text-xs flex items-center justify-center"
                          title="Delete"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Enquiries Inbox Tab */}
      {tab === 'enquiries' && (
        <div className="space-y-4">
          {enquiries.length === 0 ? (
            <div className="glass-card p-10 text-center text-ivory/60">No enquiries received yet.</div>
          ) : (
            enquiries.map((enq) => (
              <div key={enq._id} className="glass-card p-5 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <h3 className="font-serif text-lg font-semibold text-ivory">{enq.product?.name}</h3>
                    <p className="text-xs text-ivory/60">
                      From <span className="text-ivory">{enq.customer?.name}</span> ({enq.customer?.email})
                    </p>
                  </div>
                  <span
                    className={`self-start text-xs px-3 py-1 rounded-full border uppercase ${
                      statusConfig[enq.status]
                    }`}
                  >
                    {enq.status}
                  </span>
                </div>

                <p className="text-sm text-ivory/85 bg-white/[0.03] border border-white/10 rounded-xl p-3.5">
                  {enq.message}
                </p>

                {enq.response && (
                  <div className="bg-peacock/10 border border-peacock/30 rounded-xl p-3.5 text-sm text-ivory">
                    <span className="text-xs uppercase text-peacock font-semibold block mb-1">Your Reply</span>
                    {enq.response}
                  </div>
                )}

                {enq.status !== 'closed' && (
                  <div className="flex flex-col sm:flex-row gap-2">
                    <input
                      type="text"
                      value={replyText[enq._id] || ''}
                      onChange={(e) => setReplyText({ ...replyText, [enq._id]: e.target.value })}
                      placeholder={enq.response ? 'Update your reply...' : 'Write your response (min 5 chars)...'}
                      className="input-dark text-sm flex-1"
                    />
                    <button
                      disabled={sendingReplyId === enq._id}
                      onClick={() => handleSendReply(enq._id)}
                      className="btn-saffron text-sm inline-flex items-center justify-center gap-1.5 shrink-0"
                    >
                      <Send className="w-3.5 h-3.5" />
                      {sendingReplyId === enq._id ? 'Sending...' : 'Respond'}
                    </button>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      )}

      {/* Edit Profile Tab */}
      {tab === 'profile' && (
        <form onSubmit={handleSaveProfile} className="glass-card p-6 sm:p-8 max-w-3xl space-y-5">
          <h2 className="font-serif text-2xl font-bold text-ivory">Artisan Studio Profile</h2>

          <div className="flex items-center gap-5">
            <img
              src={photoPreview || getImageUrl('')}
              alt="Profile Preview"
              className="w-20 h-20 rounded-2xl object-cover border border-saffron/40"
            />
            <label className="btn-outline text-xs cursor-pointer inline-flex items-center gap-2">
              <Upload className="w-4 h-4" /> Upload Photo (JPG/PNG/WEBP, max 2 MB)
              <input
                type="file"
                accept=".jpg,.jpeg,.png,.webp"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) {
                    setPhotoFile(file);
                    setPhotoPreview(URL.createObjectURL(file));
                  }
                }}
              />
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-ivory/70 mb-1">Craft Specialty *</label>
              <input
                required
                value={profileForm.craftSpecialty}
                onChange={(e) => setProfileForm({ ...profileForm, craftSpecialty: e.target.value })}
                placeholder="e.g. Channapatna Lacquerware"
                className="input-dark"
              />
            </div>
            <div>
              <label className="block text-xs text-ivory/70 mb-1">Location *</label>
              <input
                required
                value={profileForm.location}
                onChange={(e) => setProfileForm({ ...profileForm, location: e.target.value })}
                placeholder="e.g. Mysuru, Karnataka"
                className="input-dark"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs text-ivory/70 mb-1">Years of Experience</label>
            <input
              type="number"
              min={0}
              max={80}
              value={profileForm.experienceYears}
              onChange={(e) => setProfileForm({ ...profileForm, experienceYears: e.target.value })}
              className="input-dark max-w-xs"
            />
          </div>

          <div>
            <label className="block text-xs text-ivory/70 mb-1">Maker Bio * (min 10 chars)</label>
            <textarea
              required
              minLength={10}
              maxLength={1000}
              rows={4}
              value={profileForm.bio}
              onChange={(e) => setProfileForm({ ...profileForm, bio: e.target.value })}
              placeholder="Tell customers about your craft heritage, techniques, and inspiration..."
              className="input-dark"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <input
              value={profileForm.instagram}
              onChange={(e) => setProfileForm({ ...profileForm, instagram: e.target.value })}
              placeholder="Instagram URL"
              className="input-dark text-sm"
            />
            <input
              value={profileForm.facebook}
              onChange={(e) => setProfileForm({ ...profileForm, facebook: e.target.value })}
              placeholder="Facebook URL"
              className="input-dark text-sm"
            />
            <input
              value={profileForm.website}
              onChange={(e) => setProfileForm({ ...profileForm, website: e.target.value })}
              placeholder="Website URL"
              className="input-dark text-sm"
            />
          </div>

          <button type="submit" disabled={savingProfile} className="btn-saffron text-sm">
            {savingProfile ? 'Saving Profile...' : 'Save Artisan Profile'}
          </button>
        </form>
      )}

      {/* Add/Edit Product Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="glass-card bg-midnightLight border-saffron/30 w-full max-w-2xl p-6 my-8">
            <div className="flex items-center justify-between mb-5">
              <h2 className="font-serif text-2xl font-bold text-ivory">
                {editingId ? 'Edit Handicraft' : 'Add New Handicraft'}
              </h2>
              <button onClick={() => setShowModal(false)} className="text-ivory/60 hover:text-ivory">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveProduct} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-ivory/70 mb-1">Product Name *</label>
                  <input
                    required
                    value={productForm.name}
                    onChange={(e) => setProductForm({ ...productForm, name: e.target.value })}
                    className="input-dark text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs text-ivory/70 mb-1">Category *</label>
                  <select
                    required
                    value={productForm.category}
                    onChange={(e) => setProductForm({ ...productForm, category: e.target.value })}
                    className="input-dark text-sm"
                  >
                    <option value="">Select Category</option>
                    {categories.map((c) => (
                      <option key={c._id} value={c._id}>
                        {c.icon} {c.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs text-ivory/70 mb-1">Description * (10–1000 chars)</label>
                <textarea
                  required
                  minLength={10}
                  maxLength={1000}
                  rows={3}
                  value={productForm.description}
                  onChange={(e) => setProductForm({ ...productForm, description: e.target.value })}
                  className="input-dark text-sm"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs text-ivory/70 mb-1">Price (INR) *</label>
                  <input
                    type="number"
                    required
                    min={0}
                    value={productForm.price}
                    onChange={(e) => setProductForm({ ...productForm, price: e.target.value })}
                    className="input-dark text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs text-ivory/70 mb-1">Availability</label>
                  <select
                    value={productForm.availability}
                    onChange={(e) => setProductForm({ ...productForm, availability: e.target.value })}
                    className="input-dark text-sm"
                  >
                    <option value="in_stock">In Stock</option>
                    <option value="made_to_order">Made to Order</option>
                    <option value="out_of_stock">Out of Stock</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs text-ivory/70 mb-1">Stock Quantity</label>
                  <input
                    type="number"
                    min={0}
                    value={productForm.stockQuantity}
                    onChange={(e) => setProductForm({ ...productForm, stockQuantity: e.target.value })}
                    className="input-dark text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-ivory/70 mb-1">Materials</label>
                  <input
                    value={productForm.materials}
                    onChange={(e) => setProductForm({ ...productForm, materials: e.target.value })}
                    placeholder="e.g. River clay, mineral glaze"
                    className="input-dark text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs text-ivory/70 mb-1">Tags (comma separated)</label>
                  <input
                    value={productForm.tags}
                    onChange={(e) => setProductForm({ ...productForm, tags: e.target.value })}
                    placeholder="pottery, handmade, decor"
                    className="input-dark text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs text-ivory/70 mb-1.5">
                  Product Photos (max 5 files, 2 MB each, JPG/PNG/WEBP)
                </label>
                <input
                  type="file"
                  multiple
                  accept=".jpg,.jpeg,.png,.webp"
                  onChange={handleFileChange}
                  className="block w-full text-xs text-ivory/70 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:bg-saffron/20 file:text-saffron hover:file:bg-saffron/30"
                />
                {previewUrls.length > 0 && (
                  <div className="flex gap-2 mt-3 flex-wrap">
                    {previewUrls.map((src, i) => (
                      <img
                        key={i}
                        src={src}
                        alt="Preview"
                        className="w-16 h-16 rounded-lg object-cover border border-white/20"
                      />
                    ))}
                  </div>
                )}
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button type="button" onClick={() => setShowModal(false)} className="btn-outline text-sm">
                  Cancel
                </button>
                <button type="submit" disabled={savingProduct} className="btn-saffron text-sm">
                  {savingProduct ? 'Saving...' : editingId ? 'Update Craft' : 'Publish Craft'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </motion.div>
  );
}