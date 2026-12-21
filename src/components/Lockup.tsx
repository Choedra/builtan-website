import Image from "next/image";
import logo from "../../public/bh-logo.png";
import s from "./Lockup.module.css";

// Cheling's BH logo with the Builtan Home wordmark.
// `compact` fits the narrow dashboard sidebar on one line.
export function Lockup({ tagline = true, compact = false }: { tagline?: boolean; compact?: boolean }) {
  return (
    <span className={`${s.lockup} ${compact ? s.compact : ""}`}>
      <Image src={logo} alt="" className={s.mark} sizes="46px" />
      <span className={s.words}>
        <span className={s.name}>BUILTAN HOME</span>
        <span className={s.sub}>CONSTRUCTION &amp; MAINTENANCE</span>
        {tagline && <span className={s.tagline}>Your one stop home solution</span>}
      </span>
    </span>
  );
}
