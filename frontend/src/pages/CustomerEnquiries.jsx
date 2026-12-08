import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { MessageSquare, Clock, CheckCircle2 } from 'lucide-react';
import api from '../api/axios';
import { formatPrice, getImageUrl, statusConfig } from '../utils/helpers';

export default function CustomerEnquiries() {
  const [enquiries, setEnquiries] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/enquiries/my')
      .then((res) => setEnquiries(res.data.data || []))
      .finally(() => setLoading(false));
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12"
    >
      <div className="mb-8">
        <p className="text-xs uppercase tracking-[0.25em] text-peacock">Customer Portal</p>
        <h1 className="font-serif text-3xl sm:text-4xl font-bold text-ivory mt-1">My Enquiries</h1>
      </div>

      {loading ? (
        <div className="space-y-4">
          {[1, 2].map((i) => (
            <div key={i} className="glass-card h-36 animate-pulse" />
          ))}
        </div>
      ) : enquiries.length === 0 ? (
        <div className="glass-card p-12 text-center">
          <MessageSquare className="w-10 h-10 text-saffron/60 mx-auto mb-3" />
          <p className="font-serif text-xl text-ivory">No enquiries sent yet</p>
          <p className="text-sm text-ivory/60 mt-1">Browse handicrafts and message makers directly.</p>
          <Link to="/products" className="btn-saffron inline-block mt-5 text-sm">
            Explore Crafts
          </Link>
        </div>
      ) : (
        <div className="space-y-5">
          {enquiries.map((enq) => (
            <div key={enq._id} className="glass-card p-5 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <img
                    src={getImageUrl(enq.product?.images?.[0])}
                    alt={enq.product?.name}
                    className="w-16 h-16 rounded-xl object-cover border border-white/15 shrink-0"
                  />
                  <div>
                    <Link
                      to={`/products/${enq.product?._id}`}
                      className="font-serif text-lg font-semibold text-ivory hover:text-saffron transition"
                    >
                      {enq.product?.name || 'Product removed'}
                    </Link>
                    <p className="text-xs text-ivory/60 mt-0.5">
                      Artisan: <span className="text-ivory/85">{enq.artisan?.name}</span> •{' '}
                      <span className="text-saffron font-medium">
                        {formatPrice(enq.product?.price)}
                      </span>
                    </p>
                  </div>
                </div>

                <span
                  className={`self-start sm:self-center text-xs px-3 py-1 rounded-full border uppercase tracking-wider font-medium ${
                    statusConfig[enq.status] || statusConfig.pending
                  }`}
                >
                  {enq.status}
                </span>
              </div>

              <div className="bg-white/[0.03] border border-white/10 rounded-xl p-4">
                <p className="text-xs text-ivory/50 mb-1 flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5" /> Your Message •{' '}
                  {new Date(enq.createdAt).toLocaleDateString('en-IN', {
                    day: 'numeric',
                    month: 'short',
                    year: 'numeric',
                  })}
                </p>
                <p className="text-sm text-ivory/85">{enq.message}</p>
              </div>

              {enq.response && (
                <div className="bg-peacock/10 border border-peacock/30 rounded-xl p-4">
                  <p className="text-xs text-peacock font-semibold mb-1 flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Artisan&apos;s Reply
                    {enq.respondedAt &&
                      ` • ${new Date(enq.respondedAt).toLocaleDateString('en-IN', {
                        day: 'numeric',
                        month: 'short',
                      })}`}
                  </p>
                  <p className="text-sm text-ivory">{enq.response}</p>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </motion.div>
  );
}