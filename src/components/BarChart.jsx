export function BarChart({ data, height = 90 }) {
  return (
    <svg viewBox={`0 0 ${data.length * 10} ${height}`} width="100%" height={height} preserveAspectRatio="none">
      {data.map((d, i) => {
        const barHeight = Math.max(3, (d.pct / 100) * (height - 4));
        const color = d.pct === 100 ? 'var(--white)' : d.pct > 0 ? 'var(--gray-1)' : 'var(--gray-3)';
        return (
          <rect
            key={d.key}
            x={i * 10 + 2}
            y={height - barHeight}
            width={6}
            height={barHeight}
            rx={3}
            fill={color}
          />
        );
      })}
    </svg>
  );
}
