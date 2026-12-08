export default function SkeletonCard() {
  return (
    <div className="glass-card overflow-hidden animate-pulse">
      <div className="h-56 bg-white/10" />
      <div className="p-5 space-y-3">
        <div className="h-4 w-24 bg-white/10 rounded" />
        <div className="h-5 w-3/4 bg-white/15 rounded" />
        <div className="h-4 w-1/2 bg-white/10 rounded" />
        <div className="flex justify-between pt-2">
          <div className="h-6 w-20 bg-saffron/20 rounded" />
          <div className="h-6 w-24 bg-white/10 rounded-full" />
        </div>
      </div>
    </div>
  );
}