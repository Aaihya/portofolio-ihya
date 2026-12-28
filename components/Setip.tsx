/* Setip, si penghapus. Makin jauh halaman di-scroll, makin pendek badannya (--aus: 0 sampai 1). */
export default function Setip({ className = "" }: { className?: string }) {
  return (
    <svg className={`setip ${className}`} viewBox="0 0 130 214" aria-hidden="true">
      <g fill="none" stroke="#23294a" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round">
        <g className="kaki kaki-a"><path d="M48 164v28" /><path d="M36 201q0-12 14-12 8 0 7 12z" fill="#3a4166" /></g>
        <g className="kaki kaki-b"><path d="M82 164v28" /><path d="M75 201q0-12 14-12 8 0 7 12z" fill="#3a4166" /></g>
        <g className="tangan tangan-a"><path d="M27 126Q8 132 11 152" /><circle cx="11" cy="156" r="6" fill="#f7a3b5" /></g>
        <g className="kepala">
          <path d="M30 128V30Q31 11 50 9L88 14Q101 17 101 34V128z" fill="#f7a3b5" />
          <path d="M39 32Q40 20 52 19" stroke="#ffd9e1" />
          <path d="M91 24l5 9M84 21l3 4" strokeWidth="3" />
          <g className="mata">
            <ellipse cx="54" cy="56" rx="12" ry="14" fill="#fff" strokeWidth="4" /><ellipse cx="80" cy="56" rx="12" ry="14" fill="#fff" strokeWidth="4" />
            <g className="pupil"><circle cx="56" cy="58" r="5" fill="#23294a" stroke="none" /><circle cx="82" cy="58" r="5" fill="#23294a" stroke="none" /></g>
          </g>
          <path className="mata-tidur" d="M44 57q10 8 20 0M70 57q10 8 20 0" strokeWidth="4" />
          <path d="M60 79q8 7 16 0" strokeWidth="4" />
        </g>
        <path d="M24 108L107 105 108 165 25 167z" fill="#2f9e6e" />
        <path d="M25 124L107 121V138L25 141z" fill="#fff" />
        <path d="M34 152l16-1M58 151l10-1" stroke="#23724f" strokeWidth="4" />
        <g className="tangan tangan-b"><path d="M106 126Q125 122 121 98" /><circle cx="121" cy="93" r="6" fill="#f7a3b5" /></g>
      </g>
    </svg>
  );
}
