// Cellular-signal-style difficulty indicator: 3 ascending bars.
// Easy   → 1 bar  (green)
// Medium → 2 bars (amber)
// Hard   → 3 bars (red)
// Anything else (null, "Simple", etc.) is treated as Easy.

const DifficultyBars = ({ level, size = 'sm' }) => {
  const lv = String(level || '').toLowerCase();
  const filled = lv === 'hard' ? 3 : lv === 'medium' ? 2 : 1;

  const colorClass =
    filled === 3 ? 'bg-[#F05A4A]'
    : filled === 2 ? 'bg-[#F59E0B]'
    : 'bg-[#4CAF50]';

  const heightClasses = size === 'lg'
    ? ['h-2', 'h-3', 'h-4']
    : ['h-1.5', 'h-2.5', 'h-3.5'];
  const widthClass = size === 'lg' ? 'w-1.5' : 'w-1';

  return (
    <span
      className="inline-flex items-end gap-0.5"
      role="img"
      aria-label={`Difficulty: ${level || 'Easy'}`}
    >
      {[0, 1, 2].map(i => (
        <span
          key={i}
          className={`${widthClass} ${heightClasses[i]} rounded-sm ${i < filled ? colorClass : 'bg-gray-300'}`}
        />
      ))}
    </span>
  );
};

export default DifficultyBars;
