import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { MapPin, Send, ArrowLeft, Layers, PackageCheck, Tag } from 'lucide-react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { availabilityConfig, formatPrice, getImageUrl } from '../utils/helpers';

export default function ProductDetails() {
  const { id } = useParams();
  const { user } = useAuth();
  const { toast } = useToast();

  const [product, setProduct] = useState(null);
  const [activeImage, setActiveImage] = useState(0);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    api
      .get(`/products/${id}`)
      .then((res) => setProduct(res.data.data))
      .catch(() => toast('Could not load product details.', 'error'))
      .finally(() => setLoading(false));
  }, [id]);

  const handleEnquiry = async (e) => {
    e.preventDefault();
    if (message.trim().length < 10) {
      toast('Please write at least 10 characters in your enquiry.', 'error');
      return;
    }
    setSubmitting(true);
    try {
      await api.post('/enquiries', { product: product._id, message });
      toast('Enquiry sent to the artisan!');
      setMessage('');
    } catch (err) {
      toast(err.response?.data?.message || 'Failed to send enquiry.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-16">
        <div className="glass-card h-96 animate-pulse" />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center">
        <h2 className="font-serif text-2xl">Product not found</h2>
        <Link to="/products" className="btn-saffron inline-block mt-4">
          Back to Catalogue
        </Link>
      </div>
    );
  }

  const images = product.images?.length ? product.images : [''];
  const badge = availabilityConfig[product.availability] || availabilityConfig.in_stock;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10"
    >
      <Link to="/products" className="inline-flex items-center gap-2 text-sm text-ivory/70 hover:text-saffron mb-6">
        <ArrowLeft className="w-4 h-4" /> Back to Explore Crafts
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Image Gallery */}
        <div className="lg:col-span-6 space-y-4">
          <div className="glass-card overflow-hidden h-[420px]">
            <img
              src={getImageUrl(images[activeImage])}
              alt={product.name}
              className="w-full h-full object-cover"
            />
          </div>
          {images.length > 1 && (
            <div className="flex gap-3 overflow-x-auto">
              {images.map((img, i) => (
                <button
                  key={i}
                  onClick={() => setActiveImage(i)}
                  className={`w-20 h-20 rounded-xl overflow-hidden border-2 transition ${
                    activeImage === i ? 'border-saffron' : 'border-white/10 opacity-60 hover:opacity-100'
                  }`}
                >
                  <img src={getImageUrl(img)} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Details & Enquiry */}
        <div className="lg:col-span-6 space-y-6">
          <div>
            <div className="flex flex-wrap items-center gap-3 mb-2">
              {product.category && (
                <span className="text-xs px-3 py-1 rounded-full bg-white/5 border border-white/15 text-ivory/80">
                  {product.category.icon} {product.category.name}
                </span>
              )}
              <span className={`text-xs px-3 py-1 rounded-full border ${badge.classes}`}>
                {badge.label}
              </span>
            </div>
            <h1 className="font-serif text-3xl sm:text-4xl font-bold text-ivory">{product.name}</h1>
            <p className="font-serif text-3xl font-bold text-saffron mt-3">
              {formatPrice(product.price)}
            </p>
          </div>

          <p className="text-ivory/80 leading-relaxed">{product.description}</p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
            {product.materials && (
              <div className="glass-card p-3.5 flex items-start gap-2.5">
                <Layers className="w-4 h-4 text-peacock shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs text-ivory/50">Materials</p>
                  <p className="text-ivory/90">{product.materials}</p>
                </div>
              </div>
            )}
            <div className="glass-card p-3.5 flex items-start gap-2.5">
              <PackageCheck className="w-4 h-4 text-saffron shrink-0 mt-0.5" />
              <div>
                <p className="text-xs text-ivory/50">Available Units</p>
                <p className="text-ivory/90">{product.stockQuantity} pieces</p>
              </div>
            </div>
          </div>

          {product.tags?.length > 0 && (
            <div className="flex flex-wrap items-center gap-2">
              <Tag className="w-3.5 h-3.5 text-ivory/50" />
              {product.tags.map((t) => (
                <span key={t} className="text-xs px-2.5 py-1 rounded-full bg-white/5 text-ivory/70">
                  #{t}
                </span>
              ))}
            </div>
          )}

          {/* Artisan Card */}
          <div className="glass-card p-4 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <img
                src={getImageUrl(product.artisanProfile?.profilePhoto)}
                alt={product.artisan?.name}
                className="w-12 h-12 rounded-xl object-cover border border-saffron/40"
              />
              <div>
                <p className="text-xs text-ivory/50">Handcrafted by</p>
                <p className="font-serif font-semibold text-ivory">{product.artisan?.name}</p>
                {product.artisanProfile?.location && (
                  <p className="text-xs text-peacock flex items-center gap-1">
                    <MapPin className="w-3 h-3" /> {product.artisanProfile.location}
                  </p>
                )}
              </div>
            </div>
            <Link to={`/artisans/${product.artisan?._id}`} className="btn-outline text-xs py-2 px-3">
              View Maker
            </Link>
          </div>

          {/* Enquiry Form */}
          <div className="glass-card p-5 border-saffron/25">
            <h3 className="font-serif text-xl font-semibold text-ivory mb-2">
              Enquire Directly with the Artisan
            </h3>
            {user?.role === 'customer' ? (
              <form onSubmit={handleEnquiry} className="space-y-3">
                <textarea
                  rows={3}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Ask about custom sizing, shipping timeline, bulk orders, or gift wrapping (min 10 chars)..."
                  className="input-dark text-sm"
                  required
                  minLength={10}
                  maxLength={500}
                />
                <button type="submit" disabled={submitting} className="btn-saffron inline-flex items-center gap-2 text-sm">
                  <Send className="w-4 h-4" /> {submitting ? 'Sending...' : 'Send Enquiry'}
                </button>
              </form>
            ) : !user ? (
              <div className="text-sm text-ivory/70">
                Please{' '}
                <Link to="/login" className="text-saffron underline">
                  sign in as a customer
                </Link>{' '}
                to message the artisan directly.
              </div>
            ) : (
              <p className="text-xs text-ivory/60">
                Logged in as <span className="text-saffron uppercase">{user.role}</span>. Only customer accounts can submit product enquiries.
              </p>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
}