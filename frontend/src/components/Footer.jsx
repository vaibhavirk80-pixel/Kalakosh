import { Link } from 'react-router-dom';
import { Flame } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="border-t border-white/10 bg-midnightLight/60 mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 grid grid-cols-1 md:grid-cols-4 gap-8">
        <div className="md:col-span-2">
          <div className="flex items-center gap-2.5 mb-3">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-saffron to-terracotta flex items-center justify-center">
              <Flame className="w-4 h-4 text-midnight" />
            </div>
            <span className="font-serif text-xl font-bold text-ivory">KalaKosh</span>
          </div>
          <p className="text-sm text-ivory/65 max-w-md leading-relaxed">
            Illuminating the artistry of local makers across India. Every handcrafted piece carries
            generations of heritage, patience, and human warmth.
          </p>
        </div>

        <div>
          <h4 className="font-serif text-base font-semibold text-saffron mb-3">Discover</h4>
          <ul className="space-y-2 text-sm text-ivory/70">
            <li><Link to="/products" className="hover:text-saffron transition">All Handicrafts</Link></li>
            <li><Link to="/artisans" className="hover:text-saffron transition">Meet the Artisans</Link></li>
            <li><Link to="/register" className="hover:text-saffron transition">Become a Seller</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="font-serif text-base font-semibold text-peacock mb-3">Craft Promise</h4>
          <p className="text-sm text-ivory/65 leading-relaxed">
            Direct artisan-to-patron enquiries. Zero middlemen. 100% authentic handmade heritage.
          </p>
        </div>
      </div>
      <div className="border-t border-white/5 py-5 text-center text-xs text-ivory/45">
        © {new Date().getFullYear()} KalaKosh — Midnight Bazaar. Crafted with reverence for local artisans.
      </div>
    </footer>
  );
}