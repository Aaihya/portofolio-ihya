"use client";

import { useEffect, useRef } from "react";

type Jendela = Window & { mulaiSetip?: (el: HTMLElement) => () => void };

/** Memasang permainan dari public/permainan.js. Berkasnya sama dengan yang dipakai tanpa internet. */
export default function Permainan() {
  const wadah = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let berhenti: (() => void) | undefined, mati = false;
    const pasang = () => { if (!mati && wadah.current) berhenti = (window as Jendela).mulaiSetip?.(wadah.current); };
    if ((window as Jendela).mulaiSetip) pasang();
    else { const s = document.createElement("script"); s.src = "/permainan.js"; s.onload = pasang; document.head.append(s); }
    return () => { mati = true; berhenti?.(); };
  }, []);
  return <div id="gim" ref={wadah} />;
}
