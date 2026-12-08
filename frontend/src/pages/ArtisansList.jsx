import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { MapPin, Award, Package } from 'lucide-react';
import api from '../api/axios';
import { getImageUrl } from '../utils/helpers';

export default function ArtisansList() {
  const [artisans, setArtisans] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/artisans')
      .then((res) => setArtisans(res.data.data || []))
      .finally(() => setLoading(false));
  }, []);

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="mb-10 max-w-2xl">
        <p className="text-xs uppercase tracking-[0.25em] text-peacock">Master Craftspeople</p>
        <h1 className="font-serif text-4xl font-bold text-ivory mt-1">Meet the Makers</h1>
        <p className="text-ivory/65 mt-2 text-sm">
          Discover the stories, regions, and studios behind KalaKosh&apos;s authentic handmade goods.
        </p>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[1, 2, 3].map((i) => (
            <div key={i} className="glass-card h-72 animate-pulse" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {artisans.map((art, i) => (
            <motion.div
              key={art._id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.08 }}
              className="glass-card glass-card-hover p-6 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center gap-4 mb-4">
                  <img
                    src={getImageUrl(art.profilePhoto)}
                    alt={art.user?.name}
                    className="w-20 h-20 rounded-2xl object-cover border border-saffron/40"
                  />
                  <div>
                    <h2 className="font-serif text-xl font-bold text-ivory">{art.user?.name}</h2>
                    <p className="text-xs text-saffron font-medium mt-0.5">{art.craftSpecialty}</p>
                    <p className="text-xs text-ivory/60 flex items-center gap-1 mt-1">
                      <MapPin className="w-3.5 h-3.5 text-peacock" /> {art.location}
                    </p>
                  </div>
                </div>
                <p className="text-sm text-ivory/75 leading-relaxed line-clamp-4">{art.bio}</p>
              </div>

              <div className="mt-6 pt-4 border-t border-white/10 flex items-center justify-between text-xs text-ivory/70">
                <div className="flex gap-4">
                  <span className="flex items-center gap-1">
                    <Award className="w-3.5 h-3.5 text-saffron" /> {art.experienceYears} yrs
                  </span>
                  <span className="flex items-center gap-1">
                    <Package className="w-3.5 h-3.5 text-peacock" /> {art.productCount} crafts
                  </span>
                </div>
                <Link to={`/artisans/${art.user?._id}`} className="text-saffron font-semibold hover:underline">
                  View Studio →
                </Link>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </motion.div>
  );
}