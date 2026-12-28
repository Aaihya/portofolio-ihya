/* Setip, si penghapus. Makin jauh halaman di-scroll, makin pendek badannya (--aus: 0 sampai 1).
   Gerak tangan, kaki, dan matanya diatur di lib/setip.ts, emosinya di lib/emosi.ts. */
export default function Setip({ className = "" }: { className?: string }) {
  return (
    <svg className={`setip ${className}`} viewBox="0 0 130 214" aria-hidden="true">
      <g fill="none" stroke="#23294a" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round">
        <g data-g="utuh">
        <g data-g="kaki-a"><path d="M48 150v42" /><path d="M37 201q0-12 13-12 9 0 9 12z" fill="#3a4166" /></g>
        <g data-g="kaki-b"><path d="M82 150v42" /><path d="M71 201q0-12 13-12 9 0 9 12z" fill="#3a4166" /></g>
        <g data-g="badan">
          <g data-g="tangan-a"><path d="M30 126Q11 132 13 154" /><circle cx="13" cy="157" r="6.500" fill="#f7a3b5" /></g>
          <g className="kepala">
            <path d="M30 126V30Q31 11 50 9L88 14Q101 17 101 34V126z" fill="#f7a3b5" />
            <path d="M39 32Q40 20 52 19" stroke="#ffd9e1" />
            <path d="M91 24l5 9M84 21l3 4" strokeWidth="3" />
          </g>
          <g className="muka">
            <g className="mata">
              <ellipse cx="54" cy="56" rx="12" ry="14" fill="#fff" strokeWidth="4" /><ellipse cx="80" cy="56" rx="12" ry="14" fill="#fff" strokeWidth="4" />
              <g data-g="pupil"><circle cx="54" cy="57" r="5" fill="#23294a" stroke="none" /><circle cx="80" cy="57" r="5" fill="#23294a" stroke="none" /></g>
            </g>
            <path className="mata-tidur" d="M44 57q10 8 20 0M70 57q10 8 20 0" strokeWidth="4" />
            <path className="mulut" d="M60 79q8 7 16 0" strokeWidth="4" />
            <g data-g="ekspresi" />
          </g>
          <path d="M24 108L107 105 108 165 25 167z" fill="#2f9e6e" />
          <path d="M25 124L107 121V138L25 141z" fill="#fff" />
          <path d="M34 152l16-1M58 151l10-1" stroke="#23724f" strokeWidth="4" />
          <g data-g="tangan-b"><path d="M103 126Q122 132 120 154" /><circle cx="120" cy="157" r="6.500" fill="#f7a3b5" /></g>
        </g>
        </g>
      </g>
    </svg>
  );
}
