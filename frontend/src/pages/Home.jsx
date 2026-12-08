import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Sparkles, MapPin, Award } from 'lucide-react';
import api from '../api/axios';
import ProductCard from '../components/ProductCard';
import SkeletonCard from '../components/SkeletonCard';
import AnimatedCounter from '../components/AnimatedCounter';
import { getImageUrl } from '../utils/helpers';

export default function Home() {
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [artisans, setArtisans] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadHomeData = async () => {
      try {
        const [catRes, prodRes, artRes] = await Promise.all([
          api.get('/categories'),
          api.get('/products?limit=6&sort=newest'),
          api.get('/artisans'),
        ]);
        setCategories(catRes.data.data || []);
        setProducts(prodRes.data.data?.products || []);
        setArtisans((artRes.data.data || []).slice(0, 3));
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    loadHomeData();
  }, []);

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      {/* Hero Section */}
      <section className="relative overflow-hidden pt-16 pb-24 lg:pt-24 lg:pb-32">
        <div className="pointer-events-none absolute top-10 left-1/2 -translate-x-1/2 w-[780px] h-[420px] rounded-full bg-saffron/15 blur-[130px]" />
        <div className="pointer-events-none absolute bottom-0 right-10 w-[400px] h-[300px] rounded-full bg-peacock/10 blur-[110px]" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7 }}
            className="lg:col-span-7 space-y-6"
          >
            <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-saffron/10 border border-saffron/30 text-saffron text-xs font-medium tracking-wide">
              <Sparkles className="w-3.5 h-3.5" /> Lantern-Lit Gallery of Heritage Crafts
            </span>
            <h1 className="font-serif text-4xl sm:text-6xl font-bold leading-[1.12] text-ivory">
              Every piece has a maker.{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-saffron via-amber-300 to-terracotta">
                Meet them.
              </span>
            </h1>
            <p className="text-base sm:text-lg text-ivory/70 max-w-xl leading-relaxed">
              Discover heirloom pottery, handwoven indigo textiles, bronze sculptures, and folk art
              directly from the workshops of India&apos;s master artisans.
            </p>
            <div className="flex flex-wrap gap-4 pt-2">
              <Link to="/products" className="btn-saffron inline-flex items-center gap-2">
                Explore the Bazaar <ArrowRight className="w-4 h-4" />
              </Link>
              <Link to="/artisans" className="btn-outline inline-flex items-center gap-2">
                Meet the Makers
              </Link>
            </div>

            <div className="grid grid-cols-3 gap-6 pt-8 border-t border-white/10 max-w-lg">
              <div>
                <p className="font-serif text-2xl sm:text-3xl font-bold text-saffron">
                  <AnimatedCounter value={products.length > 0 ? 120 : 120} suffix="+" />
                </p>
                <p className="text-xs text-ivory/60 mt-1">Handcrafted Works</p>
              </div>
              <div>
                <p className="font-serif text-2xl sm:text-3xl font-bold text-peacock">
                  <AnimatedCounter value={categories.length || 8} />
                </p>
                <p className="text-xs text-ivory/60 mt-1">Craft Traditions</p>
              </div>
              <div>
                <p className="font-serif text-2xl sm:text-3xl font-bold text-terracotta">
                  <AnimatedCounter value={100} suffix="%" />
                </p>
                <p className="text-xs text-ivory/60 mt-1">Direct to Artisan</p>
              </div>
            </div>
          </motion.div>

          {/* Floating Hero Artworks */}
          <div className="lg:col-span-5 relative h-[420px] hidden sm:block">
            <motion.img
              animate={{ y: [0, -14, 0] }}
              transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
              src="https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?auto=format&fit=crop&w=600&q=80"
              alt="Terracotta Pottery"
              className="absolute top-2 left-4 w-52 h-64 object-cover rounded-2xl border border-saffron/40 shadow-glow"
            />
            <motion.img
              animate={{ y: [0, 16, 0] }}
              transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut', delay: 0.6 }}
              src="https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=600&q=80"
              alt="Handloom Textile"
              className="absolute top-20 right-0 w-48 h-60 object-cover rounded-2xl border border-peacock/40 shadow-tealGlow"
            />
            <motion.img
              animate={{ y: [0, -10, 0] }}
              transition={{ duration: 5.5, repeat: Infinity, ease: 'easeInOut', delay: 1.1 }}
              src="https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?auto=format&fit=crop&w=600&q=80"
              alt="Folk Art Painting"
              className="absolute bottom-0 left-24 w-44 h-44 object-cover rounded-2xl border border-terracotta/50 shadow-2xl"
            />
          </div>
        </div>
      </section>

      {/* Scrollable Category Chips */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-12">
        <div className="flex items-center justify-between mb-5">
          <h2 className="font-serif text-2xl font-semibold text-ivory">Browse by Craft</h2>
          <Link to="/products" className="text-sm text-saffron hover:underline">
            View all →
          </Link>
        </div>
        <div className="flex gap-3 overflow-x-auto no-scrollbar pb-2">
          {categories.map((cat) => (
            <Link
              key={cat._id}
              to={`/products?category=${cat._id}`}
              className="glass-card glass-card-hover shrink-0 px-4 py-2.5 flex items-center gap-2.5 text-sm text-ivory/90"
            >
              <span className="text-lg">{cat.icon}</span>
              <span className="font-medium whitespace-nowrap">{cat.name}</span>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured Products */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-8">
          <div>
            <p className="text-xs uppercase tracking-[0.25em] text-peacock">Curated Collection</p>
            <h2 className="font-serif text-3xl font-bold text-ivory mt-1">Fresh from the Kiln & Loom</h2>
          </div>
          <Link to="/products" className="text-sm text-saffron hover:underline inline-flex items-center gap-1">
            Explore full catalogue <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {loading
            ? Array.from({ length: 6 }).map((_, i) => <SkeletonCard key={i} />)
            : products.map((product, idx) => (
                <ProductCard key={product._id} product={product} index={idx} />
              ))}
        </div>
      </section>

      {/* Meet the Maker */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <p className="text-xs uppercase tracking-[0.25em] text-saffron">The Hands Behind the Craft</p>
          <h2 className="font-serif text-3xl sm:text-4xl font-bold text-ivory mt-2">Meet the Makers</h2>
          <p className="text-sm text-ivory/65 mt-2">
            Every purchase sustains traditional workshops and preserves centuries-old regional techniques.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {artisans.map((art, i) => (
            <motion.div
              key={art._id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="glass-card glass-card-hover p-6 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center gap-4 mb-4">
                  <img
                    src={getImageUrl(art.profilePhoto)}
                    alt={art.user?.name}
                    className="w-16 h-16 rounded-2xl object-cover border border-saffron/40"
                  />
                  <div>
                    <h3 className="font-serif text-xl font-semibold text-ivory">{art.user?.name}</h3>
                    <p className="text-xs text-saffron font-medium">{art.craftSpecialty}</p>
                    <p className="text-xs text-ivory/60 flex items-center gap-1 mt-1">
                      <MapPin className="w-3 h-3 text-peacock" /> {art.location}
                    </p>
                  </div>
                </div>
                <p className="text-sm text-ivory/70 line-clamp-3 leading-relaxed">{art.bio}</p>
              </div>

              <div className="mt-5 pt-4 border-t border-white/10 flex items-center justify-between">
                <span className="text-xs text-ivory/60 flex items-center gap-1.5">
                  <Award className="w-3.5 h-3.5 text-saffron" /> {art.experienceYears} yrs experience
                </span>
                <Link
                  to={`/artisans/${art.user?._id}`}
                  className="text-xs font-semibold text-peacock hover:text-saffron transition"
                >
                  Visit Studio →
                </Link>
              </div>
            </motion.div>
          ))}
        </div>
      </section>
    </motion.div>
  );
}