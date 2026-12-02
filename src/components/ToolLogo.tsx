import { Hexagon } from 'lucide-react';
import { Icon } from './Icon';

function Starburst({ size }: { size: number }) {
  const rays = Array.from({ length: 12 }, (_, i) => i * 30);
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" aria-hidden>
      <defs>
        <linearGradient id="sb" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ff9a3c" />
          <stop offset="1" stopColor="#f2611d" />
        </linearGradient>
      </defs>
      {rays.map((deg, i) => (
        <rect key={deg} x="46" y={i % 2 ? 10 : 4} width="8" height={i % 2 ? 40 : 46} rx="4" fill="url(#sb)"
          transform={`rotate(${deg} 50 50)`} />
      ))}
    </svg>
  );
}

export function ToolLogo({ toolId, name, icon, size = 44 }: { toolId: string; name: string; icon?: string; size?: number }) {
  if (toolId === 'claude-code') return <Starburst size={size} />;
  if (toolId === 'codex') return <Hexagon size={size} strokeWidth={1.6} color="#1d1d24" />;
  if (icon) {
    return (
      <span className="tool-initial" style={{ width: size, height: size }}>
        <Icon name={icon} size={size * 0.58} color="#fff" />
      </span>
    );
  }
  return (
    <span className="tool-initial" style={{ width: size, height: size, fontSize: size * 0.45 }}>
      {name.slice(0, 1).toUpperCase()}
    </span>
  );
}
