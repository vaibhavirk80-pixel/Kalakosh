const API_ORIGIN = import.meta.env.VITE_API_ORIGIN || 'http://localhost:5000';

export const getImageUrl = (path) => {
  if (!path) {
    return 'https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?auto=format&fit=crop&w=800&q=80';
  }
  if (path.startsWith('http://') || path.startsWith('https://')) return path;
  return `${API_ORIGIN}${path.startsWith('/') ? '' : '/'}${path}`;
};

export const formatPrice = (amount) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(Number(amount) || 0);

export const availabilityConfig = {
  in_stock: {
    label: 'In Stock',
    classes: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40',
  },
  made_to_order: {
    label: 'Made to Order',
    classes: 'bg-amber-500/20 text-amber-300 border-amber-500/40',
  },
  out_of_stock: {
    label: 'Out of Stock',
    classes: 'bg-rose-500/20 text-rose-300 border-rose-500/40',
  },
};

export const statusConfig = {
  pending: 'bg-amber-500/20 text-amber-300 border-amber-500/40',
  responded: 'bg-peacock/20 text-peacock border-peacock/40',
  closed: 'bg-white/10 text-ivory/60 border-white/20',
};