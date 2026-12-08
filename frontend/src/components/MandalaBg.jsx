export default function MandalaBg() {
  return (
    <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden opacity-[0.045]">
      <svg
        viewBox="0 0 800 800"
        className="absolute -top-40 -right-40 w-[720px] h-[720px] text-saffron animate-[spin_120s_linear_infinite]"
        fill="none"
        stroke="currentColor"
        strokeWidth="0.9"
      >
        <circle cx="400" cy="400" r="360" strokeDasharray="6 6" />
        <circle cx="400" cy="400" r="280" />
        <circle cx="400" cy="400" r="190" strokeDasharray="3 5" />
        <circle cx="400" cy="400" r="95" />
        {Array.from({ length: 16 }).map((_, idx) => {
          const angle = idx * 22.5;
          return (
            <g key={idx} transform={`rotate(${angle} 400 400)`}>
              <path d="M400 40 C430 140 430 260 400 360 C370 260 370 140 400 40 Z" />
              <circle cx="400" cy="90" r="8" />
            </g>
          );
        })}
      </svg>
      <svg
        viewBox="0 0 800 800"
        className="absolute -bottom-56 -left-44 w-[650px] h-[650px] text-peacock"
        fill="none"
        stroke="currentColor"
        strokeWidth="0.8"
      >
        <circle cx="400" cy="400" r="340" strokeDasharray="4 8" />
        <circle cx="400" cy="400" r="220" />
        {Array.from({ length: 12 }).map((_, idx) => (
          <g key={idx} transform={`rotate(${idx * 30} 400 400)`}>
            <polygon points="400,70 435,200 400,320 365,200" />
          </g>
        ))}
      </svg>
    </div>
  );
}