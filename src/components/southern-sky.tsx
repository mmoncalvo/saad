// Cielo austral: Cruz del Sur, Alfa y Beta Centauro (los "punteros") y el Saco de Carbón.
// Respaldo del hero (ver hero-svg.tsx); el hero actual usa una foto real.

type Star = { x: number; y: number; r: number; o: number };

// Generador pseudoaleatorio con semilla fija para que servidor y cliente dibujen lo mismo.
function seededStars(count: number, seed: number): Star[] {
  let s = seed;
  const rand = () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
  return Array.from({ length: count }, () => ({
    x: Math.round(rand() * 1200),
    y: Math.round(rand() * 700),
    r: +(0.4 + rand() * 1.1).toFixed(2),
    o: +(0.25 + rand() * 0.6).toFixed(2),
  }));
}

const background = seededStars(260, 1987);

// Posiciones aproximadas, con la Cruz "parada" como se ve al sur.
const crux = [
  { name: "Gácrux (γ Cru)", x: 830, y: 170, r: 5.5, color: "#ffd2a6" },
  { name: "Mimosa (β Cru)", x: 720, y: 330, r: 6, color: "#cfe0ff" },
  { name: "Ácrux (α Cru)", x: 860, y: 490, r: 6.5, color: "#dfe9ff" },
  { name: "δ Cru", x: 960, y: 300, r: 4, color: "#e4ecff" },
  { name: "ε Cru", x: 905, y: 395, r: 2.6, color: "#ffe6c7" },
];

const pointers = [
  { name: "Hadar (β Cen)", x: 520, y: 420, r: 6.5, color: "#d6e4ff" },
  { name: "Rigil Kentaurus (α Cen)", x: 380, y: 470, r: 7.5, color: "#fff1d6" },
];

export function SouthernSky({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 1200 700"
      preserveAspectRatio="xMidYMid slice"
      className={className}
      role="img"
      aria-labelledby="southern-sky-title"
    >
      <title id="southern-sky-title">
        Cielo austral con la Cruz del Sur, Alfa y Beta Centauro y el Saco de Carbón
      </title>
      <defs>
        <linearGradient id="sky-bg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#050816" />
          <stop offset="70%" stopColor="#0b1430" />
          <stop offset="100%" stopColor="#16213f" />
        </linearGradient>
        <linearGradient id="milky-way" x1="0" y1="1" x2="1" y2="0">
          <stop offset="0%" stopColor="#9fb4ff" stopOpacity="0" />
          <stop offset="45%" stopColor="#c9d4ff" stopOpacity="0.18" />
          <stop offset="60%" stopColor="#e8ddff" stopOpacity="0.14" />
          <stop offset="100%" stopColor="#9fb4ff" stopOpacity="0" />
        </linearGradient>
        <filter id="blur-lg" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="40" />
        </filter>
        <filter id="blur-sm" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="18" />
        </filter>
        <radialGradient id="star-glow">
          <stop offset="0%" stopColor="#fff" stopOpacity="0.9" />
          <stop offset="100%" stopColor="#fff" stopOpacity="0" />
        </radialGradient>
      </defs>

      <rect width="1200" height="700" fill="url(#sky-bg)" />

      {/* Vía Láctea atravesando Centauro y la Cruz */}
      <path
        d="M-100 760 C 300 560, 600 480, 1300 -60 L 1300 160 C 700 600, 400 700, -100 900 Z"
        fill="url(#milky-way)"
        filter="url(#blur-lg)"
      />

      {/* Saco de Carbón: nebulosa oscura junto a Ácrux y Mimosa */}
      <ellipse cx="770" cy="470" rx="85" ry="65" fill="#03050d" opacity="0.85" filter="url(#blur-sm)" />

      <g fill="#fff">
        {background.map((s, i) => (
          <circle key={i} cx={s.x} cy={s.y} r={s.r} opacity={s.o} />
        ))}
      </g>

      {[...crux, ...pointers].map((s) => (
        <g key={s.name}>
          <circle cx={s.x} cy={s.y} r={s.r * 4} fill="url(#star-glow)" opacity="0.35" />
          <circle cx={s.x} cy={s.y} r={s.r} fill={s.color}>
            <title>{s.name}</title>
          </circle>
        </g>
      ))}
    </svg>
  );
}
