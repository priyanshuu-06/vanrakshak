/**
 * Vanrakshak Logo — African Elephant
 * Elephants are the most poached animal: 1 killed every 15 minutes.
 * Hand-crafted SVG, royalty-free.
 */
export default function TigerLogo({ className = "w-10 h-10" }) {
  return (
    <svg
      viewBox="0 0 80 80"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      {/* Body */}
      <ellipse cx="46" cy="52" rx="26" ry="20" fill="#4ade80" />

      {/* Head */}
      <ellipse cx="22" cy="42" rx="16" ry="15" fill="#4ade80" />

      {/* Ear — large flap */}
      <ellipse cx="10" cy="38" rx="10" ry="13" fill="#86efac" />
      <ellipse cx="11" cy="38" rx="7" ry="10" fill="#4ade80" />

      {/* Trunk */}
      <path
        d="M14 50 Q6 58 10 66 Q12 72 18 70 Q22 68 20 62 Q18 56 22 52"
        stroke="#166534"
        strokeWidth="5"
        fill="none"
        strokeLinecap="round"
      />

      {/* Trunk tip */}
      <ellipse cx="14" cy="67" rx="4" ry="3" fill="#166534" />

      {/* Tusk */}
      <path
        d="M18 50 Q10 54 8 62"
        stroke="#fef9c3"
        strokeWidth="3"
        fill="none"
        strokeLinecap="round"
      />

      {/* Eye */}
      <circle cx="26" cy="36" r="3" fill="#166534" />
      <circle cx="26" cy="36" r="1.5" fill="#052e16" />
      <circle cx="27" cy="35" r="0.7" fill="white" />

      {/* Legs */}
      <rect x="26" y="66" width="8" height="12" rx="4" fill="#22c55e" />
      <rect x="38" y="66" width="8" height="12" rx="4" fill="#22c55e" />
      <rect x="50" y="66" width="8" height="12" rx="4" fill="#22c55e" />
      <rect x="62" y="64" width="8" height="12" rx="4" fill="#22c55e" />

      {/* Tail */}
      <path
        d="M72 48 Q78 44 76 52 Q74 56 72 54"
        stroke="#166534"
        strokeWidth="2.5"
        fill="none"
        strokeLinecap="round"
      />

      {/* Back hump */}
      <ellipse cx="58" cy="34" rx="12" ry="8" fill="#4ade80" />

      {/* Wrinkle lines */}
      <path d="M30 44 Q34 42 38 44" stroke="#166534" strokeWidth="1" fill="none" strokeLinecap="round" />
      <path d="M28 48 Q33 46 37 48" stroke="#166534" strokeWidth="1" fill="none" strokeLinecap="round" />
    </svg>
  );
}
