/* Potret 2D Ihya, digambar ulang dari foto profilnya. Matanya melirik ke arah kursor. */
const T = "#23294a", K = "#d39b72", KG = "#b97e57", R = "#20233a", B = "#2f4a8f", BG = "#24397399";

export default function Potret() {
  return (
    <svg className="potret" viewBox="0 0 320 380" role="img" aria-label="Ilustrasi Ihya berkacamata, memakai kemeja biru tua, dan melipat tangan">
      <defs>
        <pattern id="arsir-potret" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(42)"><path d="M0 0V9" stroke={T} strokeWidth="2" opacity=".3" /></pattern>
        <clipPath id="bingkai-potret"><rect width="320" height="380" rx="8" /></clipPath>
      </defs>
      <g clipPath="url(#bingkai-potret)" strokeLinecap="round" strokeLinejoin="round">
        <rect width="320" height="380" fill="#a9d8f2" />
        <circle cx="160" cy="150" r="126" fill="#ffd04a" />
        <path d="M0 262Q40 226 84 250T170 244T256 246T320 236V380H0z" fill="#7fcf6f" />
        <g stroke={T} strokeWidth="4" fill="none">
          {/* badan */}
          <path d="M108 226Q58 236 44 262Q26 312 24 392H296Q294 312 276 262Q262 236 212 226z" fill={B} />
          <path d="M44 262Q28 312 26 392H70Q66 330 74 288z" fill={BG} stroke="none" />
          <path d="M134 196V232Q160 262 186 232V196z" fill={K} />
          <path d="M136 208Q160 230 184 208V222Q160 242 136 222z" fill={KG} stroke="none" />
          <path d="M132 218L110 230L136 268L160 246z" fill={B} /><path d="M188 218L210 230L184 268L160 246z" fill={B} />
          <path d="M160 248V392" /><path d="M167 272h.1M167 300h.1" strokeWidth="6" />
          {/* saku dan nama */}
          <path d="M84 286h54v14l-27 9-27-9zM184 286h54v14l-27 9-27-9z" /><path d="M84 300v30M138 300v30M184 300v30M238 300v30" strokeWidth="3" />
          <rect x="84" y="268" width="50" height="13" rx="2" fill="#fff" strokeWidth="2.500" /><rect x="186" y="268" width="50" height="13" rx="2" fill="#fff" strokeWidth="2.500" />
          <text x="109" y="278.500" fontSize="11" fontWeight="800" textAnchor="middle" fill={T} stroke="none">IHYA</text>
          <text x="211" y="278.500" fontSize="11" fontWeight="800" textAnchor="middle" fill={T} stroke="none">UPI</text>
          {/* tangan terlipat */}
          <path d="M36 300Q24 338 40 366Q56 384 96 372L176 348L168 318L92 334L84 296z" fill={B} />
          <path d="M150 326L212 314Q232 312 236 324Q238 336 222 340L160 354z" fill={K} /><path d="M206 318l18 0M210 326l17 1M208 334l13 1" strokeWidth="2.500" />
          <path d="M284 300Q298 340 282 368Q266 386 226 376L128 372L132 342L228 344L238 296z" fill={B} />
          <path d="M150 342L98 340Q80 340 78 354Q78 368 94 371L148 373z" fill={K} /><path d="M92 347l17 0M88 355l19 0M91 363l17 0" strokeWidth="2.500" />
          <path d="M150 341l-4 33M174 317l5 32" strokeWidth="5" />
          <path d="M228 344Q262 350 282 368Q266 386 226 376z" fill="url(#arsir-potret)" stroke="none" />
          {/* kepala */}
          <path d="M104 132Q90 126 90 144Q92 164 108 162z" fill={K} /><path d="M216 132Q230 126 230 144Q228 164 212 162z" fill={K} />
          <path d="M104 100Q101 170 122 196Q142 220 160 220Q178 220 198 196Q219 170 216 100Q190 66 160 66Q130 66 104 100z" fill={K} />
          <path d="M198 196Q219 170 216 112Q206 172 180 202Q172 214 160 220Q178 220 198 196z" fill={KG} stroke="none" opacity=".7" />
          {/* rambut */}
          <path d="M101 136Q88 96 98 70Q110 38 146 32Q160 22 184 32Q216 40 223 74Q230 104 219 136Q217 118 212 106Q210 116 206 122Q202 106 194 98Q194 108 188 116Q184 98 170 84Q160 76 154 70Q150 88 138 100Q136 112 130 118Q128 108 128 102Q122 114 114 120Q114 112 114 108Q104 118 101 136z" fill={R} />
          <path d="M154 70Q152 56 160 46M146 74Q132 80 124 94M140 58Q122 64 112 84M166 74Q184 80 194 92M172 54Q196 60 208 84" stroke="#5a628c" strokeWidth="3" />
          {/* wajah */}
          <path d="M116 122Q128 114 144 120M176 120Q192 114 204 122" stroke={R} strokeWidth="6" />
          <g className="mata-potret">
            <ellipse cx="132" cy="141" rx="11" ry="7.500" fill="#fff" stroke="none" /><ellipse cx="188" cy="141" rx="11" ry="7.500" fill="#fff" stroke="none" />
            <g className="pupil" fill={R} stroke="none"><circle cx="132" cy="141" r="6" /><circle cx="188" cy="141" r="6" /><circle cx="134" cy="139" r="1.800" fill="#fff" /><circle cx="190" cy="139" r="1.800" fill="#fff" /></g>
            <path d="M120 137Q131 129 144 137M176 137Q189 129 200 137" stroke={R} strokeWidth="4" />
          </g>
          <circle cx="132" cy="141" r="22" stroke="#6b4a35" strokeWidth="4" /><circle cx="188" cy="141" r="22" stroke="#6b4a35" strokeWidth="4" /><path d="M154 138Q160 133 166 138M110 138l-12-3M210 138l12-3" stroke="#6b4a35" strokeWidth="4" />
          <path d="M120 131l8-7M176 131l8-7" stroke="#fff" strokeWidth="3" opacity=".8" />
          <path d="M160 148Q154 166 153 170Q160 177 168 171" strokeWidth="3.500" />
          <path d="M143 188Q160 200 178 187" strokeWidth="4" /><path d="M152 203Q160 206 168 203" strokeWidth="2.500" opacity=".5" />
        </g>
      </g>
    </svg>
  );
}
