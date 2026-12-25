import { useState } from 'react';
import { Star } from 'lucide-react';

/**
 * Accessible 1–5 star rating picker with 44×44px touch targets,
 * animated staggered spring pop, and gentle press feedback.
 */
export default function StarPicker({ value, onChange, disabled = false }) {
  const [hoverValue, setHoverValue] = useState(0);
  const [pulseId, setPulseId] = useState(0);
  const active = hoverValue || value;

  const handleSelect = (star) => {
    onChange(star);
    setPulseId((n) => n + 1);
  };

  return (
    <div
      role="radiogroup"
      aria-label="Star rating"
      onMouseLeave={() => setHoverValue(0)}
      className="inline-flex items-center gap-1"
    >
      {[1, 2, 3, 4, 5].map((star) => {
        const filled = star <= active;
        const selected = star <= value;
        return (
          <button
            key={star}
            type="button"
            role="radio"
            aria-checked={value === star}
            aria-label={`${star} star${star === 1 ? '' : 's'}`}
            disabled={disabled}
            onMouseEnter={() => setHoverValue(star)}
            onClick={() => handleSelect(star)}
            className={`tap-press flex h-11 w-11 cursor-pointer items-center justify-center rounded-full transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#4F46E5] disabled:cursor-not-allowed disabled:opacity-50 ${
              filled
                ? 'bg-amber-400/12 dark:bg-amber-300/10'
                : 'hover:bg-indigo-50 dark:hover:bg-slate-800'
            }`}
          >
            <Star
              key={selected ? `${star}-${pulseId}` : `${star}-idle`}
              style={selected && pulseId > 0 ? { animationDelay: `${(star - 1) * 35}ms` } : undefined}
              className={`h-6 w-6 transition-transform duration-150 ${
                filled
                  ? `fill-amber-400 text-amber-500 dark:fill-amber-300 dark:text-amber-300 ${
                      selected && pulseId > 0 ? 'animate-star-pop' : 'scale-105'
                    }`
                  : 'text-slate-300 dark:text-slate-600'
              }`}
            />
          </button>
        );
      })}
      {value > 0 && (
        <span
          key={value}
          className="animate-success-pop ml-2 rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-semibold text-[#3730A3] dark:bg-indigo-500/20 dark:text-sky-200"
        >
          {value} / 5
        </span>
      )}
    </div>
  );
}
