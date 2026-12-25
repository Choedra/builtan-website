"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import s from "./admin.module.css";

const WEEKS = 12;
const HEIGHT = 200;
const PAD = { top: 12, right: 8, bottom: 28, left: 28 };

const startOfWeek = (d: Date) => {
  const x = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  x.setDate(x.getDate() - ((x.getDay() + 6) % 7)); // Monday
  return x;
};
const short = new Intl.DateTimeFormat("en-AU", { day: "numeric", month: "short" });

/** Client sign-ups per week for the last 12 weeks, from each client's account creation date. */
export function SignupsChart({ dates }: { dates: string[] }) {
  const wrap = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(640);
  const [hover, setHover] = useState<number | null>(null);

  const weeks = useMemo(() => {
    const thisWeek = startOfWeek(new Date());
    const list = Array.from({ length: WEEKS }, (_, i) => {
      const start = new Date(thisWeek);
      start.setDate(start.getDate() - (WEEKS - 1 - i) * 7);
      return { start, count: 0 };
    });
    for (const iso of dates) {
      const week = startOfWeek(new Date(iso)).getTime();
      const slot = list.find((w) => w.start.getTime() === week);
      if (slot) slot.count += 1;
    }
    return list;
  }, [dates]);

  const total = weeks.reduce((n, w) => n + w.count, 0);

  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => setWidth(Math.max(280, Math.round(entry.contentRect.width))));
    ro.observe(el);
    return () => ro.disconnect();
  }, [total]);
  const max = Math.max(4, ...weeks.map((w) => w.count));
  const top = Math.ceil(max / 2) * 2; // even, so the middle gridline is a whole number
  const ticks = [0, top / 2, top];

  const innerW = width - PAD.left - PAD.right;
  const innerH = HEIGHT - PAD.top - PAD.bottom;
  const slot = innerW / WEEKS;
  const barW = Math.min(28, slot * 0.6);
  const y = (v: number) => PAD.top + innerH - (v / top) * innerH;

  if (total === 0) {
    return <p className={s.cardEmpty}>No client sign-ups in the last 12 weeks. New accounts from the website will show here.</p>;
  }

  return (
    <div ref={wrap} className={s.chartWrap}>
      <svg className={s.chart} width={width} height={HEIGHT} viewBox={`0 0 ${width} ${HEIGHT}`} role="img" aria-label={`Client sign-ups per week. ${total} in the last 12 weeks.`}>
        {ticks.map((t) => (
          <g key={t}>
            <line className={s.chartGrid} x1={PAD.left} x2={width - PAD.right} y1={y(t)} y2={y(t)} />
            <text className={s.chartAxis} x={PAD.left - 8} y={y(t)} dy="0.32em" textAnchor="end">
              {t}
            </text>
          </g>
        ))}
        {weeks.map((w, i) => {
          const x = PAD.left + slot * i + (slot - barW) / 2;
          const h = Math.max(w.count > 0 ? 2 : 0, innerH - (y(w.count) - PAD.top));
          return (
            <g key={w.start.toISOString()} onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(null)}>
              <rect className={s.chartHit} x={PAD.left + slot * i} y={PAD.top} width={slot} height={innerH} />
              <rect className={`${s.chartBar} ${hover === i ? s.chartBarActive : ""}`} x={x} y={PAD.top + innerH - h} width={barW} height={h} rx={3} />
              {(WEEKS - 1 - i) % (width > 560 ? 2 : 3) === 0 && (
                <text className={s.chartAxis} x={PAD.left + slot * i + slot / 2} y={HEIGHT - 8} textAnchor="middle">
                  {short.format(w.start)}
                </text>
              )}
            </g>
          );
        })}
      </svg>
      {hover !== null && (
        <div className={s.chartTip} style={{ left: PAD.left + slot * hover + slot / 2, top: y(weeks[hover].count) }} role="status">
          Week of {short.format(weeks[hover].start)}: <strong>{weeks[hover].count}</strong> {weeks[hover].count === 1 ? "sign-up" : "sign-ups"}
        </div>
      )}
      <table className="visually-hidden">
        <caption>Client sign-ups per week</caption>
        <thead>
          <tr>
            <th scope="col">Week starting</th>
            <th scope="col">Sign-ups</th>
          </tr>
        </thead>
        <tbody>
          {weeks.map((w) => (
            <tr key={w.start.toISOString()}>
              <td>{short.format(w.start)}</td>
              <td>{w.count}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
