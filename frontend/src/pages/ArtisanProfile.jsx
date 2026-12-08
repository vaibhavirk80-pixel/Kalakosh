import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { MapPin, Award, Globe, ArrowLeft } from 'lucide-react';
import api from '../api/axios';
import ProductCard from '../components/ProductCard';
import { getImageUrl } from '../utils/helpers';

export default function ArtisanProfile() {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get(`/artisans/${id}`)
      .then((res) => setData(res.data.data))
      .catch(() => setData(null))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16">
        <div className="glass-card h-64 animate-pulse" />
      </div>
    );
  }

  if (!data) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center">
        <h2 className="font-serif text-2xl">Artisan Studio Not Found</h2>
        <Link to="/artisans" className="btn-saffron inline-block mt-4">
          Browse Artisans
        </Link>
      </div>
    );
  }

  const { profile, products } = data;

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <Link to="/artisans" className="inline-flex items-center gap-2 text-sm text-ivory/70 hover:text-saffron mb-6">
        <ArrowLeft className="w-4 h-4" /> All Makers
      </Link>

      <div className="glass-card p-6 sm:p-8 mb-12 flex flex-col md:flex-row gap-8 items-start">
        <img
          src={getImageUrl(profile.profilePhoto)}
          alt={profile.user?.name}
          className="w-36 h-36 rounded-3xl object-cover border-2 border-saffron/50 shadow-glow shrink-0"
        />
        <div className="space-y-3 flex-1">
          <p className="text-xs uppercase tracking-[0.2em] text-saffron">{profile.craftSpecialty}</p>
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-ivory">{profile.user?.name}</h1>
          <div className="flex flex-wrap gap-4 text-sm text-ivory/70">
            <span className="flex items-center gap-1.5">
              <MapPin className="w-4 h-4 text-peacock" /> {profile.location}
            </span>
            <span className="flex items-center gap-1.5">
              <Award className="w-4 h-4 text-saffron" /> {profile.experienceYears} years of mastery
            </span>
            {profile.socialLinks?.website && (
              <a
                href={profile.socialLinks.website}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-1.5 text-peacock hover:underline"
              >
                <Globe className="w-4 h-4" /> Website
              </a>
            )}
          </div>
          <p className="text-ivory/80 leading-relaxed pt-2 max-w-3xl">{profile.bio}</p>
        </div>
      </div>

      <h2 className="font-serif text-2xl font-bold text-ivory mb-6">
        Handicrafts by {profile.user?.name} ({products.length})
      </h2>
      {products.length === 0 ? (
        <div className="glass-card p-10 text-center text-ivory/60">
          This artisan has not listed any products yet.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {products.map((prod, idx) => (
            <ProductCard
              key={prod._id}
              product={{ ...prod, artisanProfile: profile }}
              index={idx}
            />
          ))}
        </div>
      )}
    </motion.div>
  );
}