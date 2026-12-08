import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { availabilityConfig, formatPrice, getImageUrl } from '../utils/helpers';

export default function ProductCard({ product, index = 0 }) {
  const badge = availabilityConfig[product.availability] || availabilityConfig.in_stock;
  const coverImage = getImageUrl(product.images?.[0]);
  const artisanAvatar = product.artisanProfile?.profilePhoto
    ? getImageUrl(product.artisanProfile.profilePhoto)
    : null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.45, delay: Math.min(index * 0.06, 0.3) }}
      whileHover={{ y: -6 }}
      className="glass-card glass-card-hover overflow-hidden group flex flex-col"
    >
      <Link to={`/products/${product._id}`} className="relative block h-60 overflow-hidden bg-midnightLight">
        <img
          src={coverImage}
          alt={product.name}
          loading="lazy"
          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-midnight/85 via-transparent to-transparent" />
        <span
          className={`absolute top-3 right-3 text-xs font-medium px-2.5 py-1 rounded-full border backdrop-blur-md ${badge.classes}`}
        >
          {badge.label}
        </span>
        {product.category && (
          <span className="absolute bottom-3 left-3 text-xs bg-midnight/80 border border-white/15 px-2.5 py-1 rounded-full text-ivory/90 backdrop-blur-sm">
            {product.category.icon} {product.category.name}
          </span>
        )}
      </Link>

      <div className="p-5 flex-1 flex flex-col justify-between gap-4">
        <div>
          <Link
            to={`/products/${product._id}`}
            className="font-serif text-lg font-semibold text-ivory group-hover:text-saffron transition-colors line-clamp-1"
          >
            {product.name}
          </Link>
          <p className="text-sm text-ivory/65 line-clamp-2 mt-1.5 leading-relaxed">
            {product.description}
          </p>
        </div>

        <div className="flex items-center justify-between pt-3 border-t border-white/10">
          <div className="flex items-center gap-2 min-w-0">
            {artisanAvatar ? (
              <img
                src={artisanAvatar}
                alt={product.artisan?.name}
                className="w-7 h-7 rounded-full object-cover border border-saffron/40 shrink-0"
              />
            ) : (
              <div className="w-7 h-7 rounded-full bg-saffron/20 border border-saffron/40 flex items-center justify-center text-xs font-bold text-saffron shrink-0">
                {product.artisan?.name?.charAt(0) || 'A'}
              </div>
            )}
            <span className="text-xs text-ivory/75 truncate">
              {product.artisan?.name || 'Local Artisan'}
            </span>
          </div>

          <span className="font-serif text-lg font-bold text-saffron shrink-0">
            {formatPrice(product.price)}
          </span>
        </div>
      </div>
    </motion.div>
  );
}