"use client";
import { useEffect, useRef, useState } from "react";
import data from "@/lib/forecast.json";

// What the project's own code gives back for its sample data: trained without the last 14 days, tested on them,
// then trained on everything and asked for the next 30. Thousands of Egyptian pounds per day.
type Day = { date: Date; real?: number; guess?: number; low?: number; high?: number };
const DAY = 864e5;
const today = data.past.length - 1;
const firstTest = data.past.length - data.test.length;
const days: Day[] = Array.from({ length: data.past.length + data.next.length }, (_, i) => {
  const [guess, low, high] = i > today ? data.next[i - today - 1] : i >= firstTest ? data.test[i - firstTest] : [];
  return { date: new Date(Date.parse(data.start) + i * DAY), real: data.past[i], guess, low, high };
});
const TOP = 1200;
const short = (d: Date) => d.toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "UTC" });
const money = (k: number) => `${k}K`;
const mark = (k: number) => (k ? (k < 1000 ? `${k}K` : `${k / 1000}M`) : "0");
const path = (points: number[][]) => points.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`).join("");

/** The drawing is laid out in real pixels, so its words stay readable at every size. */
function useSize() {
  const ref = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ w: 1200, h: 640 });
  useEffect(() => {
    const el = ref.current!;
    const ro = new ResizeObserver(([e]) => setSize({ w: Math.max(120, Math.round(e.contentRect.width)), h: Math.max(90, Math.round(e.contentRect.height)) }));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return [ref, size] as const;
}

function Tip({ day, x, w }: { day: Day; x: number; w: number }) {
  return (
    <div className="chart-tip" style={{ left: x, translate: x > w * 0.7 ? "calc(-100% - 14px) 0" : "14px 0" }}>
      <b>{short(day.date)}</b>
      {day.real !== undefined && (
        <span>
          <i className="is-real" /> Received <em>{money(day.real)}</em>
        </span>
      )}
      {day.guess !== undefined && (
        <span>
          <i className="is-guess" /> Forecast <em>{money(day.guess)}</em>
        </span>
      )}
      {day.low !== undefined && (
        <span>
          <i className="is-range" /> Range{" "}
          <em>
            {day.low} to {money(day.high!)}
          </em>
        </span>
      )}
    </div>
  );
}

const Legend = () => (
  <p className="chart-legend">
    <span>
      <i className="is-real" /> Received
    </span>
    <span>
      <i className="is-guess" /> Forecast
    </span>
    <span>
      <i className="is-range" /> 95% range
    </span>
  </p>
);

/** The last 60 days, the test on the final 14 of them, and the next 30 days. */
export function ForecastChart({ live = false }: { live?: boolean }) {
  const [ref, { w, h }] = useSize();
  const [over, setOver] = useState<number | null>(null);
  const small = w < 520;
  // Narrow pictures leave out the oldest days instead of squeezing all of them in.
  const from = small ? 30 : 0;
  const pad = { l: small ? 40 : 56, r: small ? 10 : 24, t: small ? 14 : 34, b: 28 };
  const x = (i: number) => pad.l + ((i - from) / (days.length - 1 - from)) * (w - pad.l - pad.r);
  const y = (v: number) => h - pad.b - (v / TOP) * (h - pad.t - pad.b);
  const at = days.map((d, i) => ({ ...d, i })).slice(from);
  const real = at.filter((d) => d.real !== undefined);
  const guess = at.filter((d) => d.guess !== undefined);
  const line = path(real.map((d) => [x(d.i), y(d.real!)]));
  const band = path([...guess.map((d) => [x(d.i), y(d.high!)]), ...guess.toReversed().map((d) => [x(d.i), y(d.low!)])]) + "Z";
  const move = (e: React.PointerEvent) => {
    const box = e.currentTarget.getBoundingClientRect();
    const i = Math.round(((((e.clientX - box.left) / box.width) * w - pad.l) / (w - pad.l - pad.r)) * (days.length - 1 - from)) + from;
    setOver(i >= from && i < days.length ? i : null);
  };

  return (
    <div className="chart">
      <div className="chart-head">
        <p>
          Donations per day <span>Sample data, Egyptian pounds</span>
        </p>
        <Legend />
      </div>
      <div className="chart-plot" ref={ref} onPointerMove={live ? move : undefined} onPointerLeave={live ? () => setOver(null) : undefined}>
        <svg viewBox={`0 0 ${w} ${h}`} role="img" aria-label="Donations per day for the last 60 days of sample data, with the forecast and its range for the 14 test days and the next 30 days">
          {(small || h < 300 ? [0, 600, 1200] : [0, 300, 600, 900, 1200]).map((v) => (
            <g key={v}>
              <line className="chart-grid" x1={pad.l} x2={w - pad.r} y1={y(v)} y2={y(v)} />
              <text x={pad.l - 10} y={y(v) + 4} textAnchor="end">
                {mark(v)}
              </text>
            </g>
          ))}
          {at
            .filter((d) => (days.length - 1 - d.i) % (small ? 20 : 10) === (small ? 8 : 6))
            .map((d) => (
              <text key={d.i} x={x(d.i)} y={h - 6} textAnchor="middle">
                {short(d.date)}
              </text>
            ))}
          <g className="chart-future">
            <path className="chart-band" d={band} />
            <path className="chart-edge" d={path(guess.map((d) => [x(d.i), y(d.high!)]))} />
            <path className="chart-edge" d={path(guess.map((d) => [x(d.i), y(d.low!)]))} />
          </g>
          <path className="chart-wash" d={`${line}L${x(today)} ${y(0)}L${x(from)} ${y(0)}Z`} />
          <path className="chart-real" d={line} pathLength={1} />
          <path className="chart-guess" d={path(guess.map((d) => [x(d.i), y(d.guess!)]))} pathLength={1} />
          <line className="chart-now" x1={x(today)} x2={x(today)} y1={pad.t - 12} y2={y(0)} />
          <circle className="chart-dot" cx={x(today)} cy={y(data.past[today])} r={5} />
          {!small && h > 220 && (
            <g className="chart-notes">
              <text x={x(firstTest)} y={pad.t - 14}>
                14 test days
              </text>
              <text x={x(today) + 12} y={pad.t - 14}>
                Next 30 days
              </text>
              <line x1={x(firstTest)} x2={x(firstTest)} y1={pad.t - 12} y2={y(0)} />
            </g>
          )}
          {over !== null && (
            <g>
              <line className="chart-cross" x1={x(over)} x2={x(over)} y1={pad.t - 12} y2={y(0)} />
              {days[over].guess !== undefined && <circle className="chart-dot is-guess" cx={x(over)} cy={y(days[over].guess!)} r={5} />}
              {days[over].real !== undefined && <circle className="chart-dot" cx={x(over)} cy={y(days[over].real!)} r={5} />}
            </g>
          )}
        </svg>
        {over !== null && <Tip day={days[over]} x={x(over)} w={w} />}
      </div>
    </div>
  );
}

/** Each test day on its own: the range that was promised and what really came in. */
export function ForecastTest() {
  const [ref, { w, h }] = useSize();
  const [over, setOver] = useState<number | null>(null);
  const test = days.slice(firstTest, today + 1);
  const inside = test.filter((d) => d.real! >= d.low! && d.real! <= d.high!).length;
  const pad = { l: w < 520 ? 40 : 56, r: 10, t: 12, b: 28 };
  const slot = (w - pad.l - pad.r) / test.length;
  const x = (i: number) => pad.l + slot * (i + 0.5);
  const y = (v: number) => h - pad.b - (v / TOP) * (h - pad.t - pad.b);
  const bar = Math.min(24, slot * 0.46);

  return (
    <section className="case-test section" aria-labelledby="test-title">
      <h2 id="test-title" className="display" data-split>
        {inside} of {test.length} days <em>inside the range</em>
      </h2>
      <div className="case-test-chart" data-reveal>
        <div className="chart-head">
          <p>
            The model had never seen these days <span>Sample data, Egyptian pounds</span>
          </p>
          <Legend />
        </div>
        <div className="chart-plot" ref={ref} onPointerLeave={() => setOver(null)}>
          <svg viewBox={`0 0 ${w} ${h}`} role="img" aria-label="For each of the 14 test days: the forecast range, the forecast and the amount received">
            {[0, 300, 600, 900, 1200].map((v) => (
              <g key={v}>
                <line className="chart-grid" x1={pad.l} x2={w - pad.r} y1={y(v)} y2={y(v)} />
                <text x={pad.l - 10} y={y(v) + 4} textAnchor="end">
                  {mark(v)}
                </text>
              </g>
            ))}
            {test.map((d, i) => (
              <g key={i} onPointerEnter={() => setOver(i)}>
                <rect className="chart-hit" x={x(i) - slot / 2} y={0} width={slot} height={h} />
                <rect className={over === i ? "chart-range is-over" : "chart-range"} x={x(i) - bar / 2} width={bar} y={y(d.high!)} height={y(d.low!) - y(d.high!)} rx={4} />
                <line className="chart-guess is-tick" x1={x(i) - bar / 2} x2={x(i) + bar / 2} y1={y(d.guess!)} y2={y(d.guess!)} />
                <circle className="chart-dot" cx={x(i)} cy={y(d.real!)} r={5} />
                {(slot > 52 || i % (slot > 30 ? 2 : 4) === 0) && (
                  <text x={x(i)} y={h - 6} textAnchor="middle">
                    {short(d.date)}
                  </text>
                )}
              </g>
            ))}
          </svg>
          {over !== null && <Tip day={test[over]} x={x(over)} w={w} />}
        </div>
        <details>
          <summary>See the numbers</summary>
          <table>
            <thead>
              <tr>
                <th scope="col">Day</th>
                <th scope="col">Received</th>
                <th scope="col">Forecast</th>
                <th scope="col">Range</th>
              </tr>
            </thead>
            <tbody>
              {test.map((d) => (
                <tr key={+d.date}>
                  <th scope="row">{short(d.date)}</th>
                  <td>{money(d.real!)}</td>
                  <td>{money(d.guess!)}</td>
                  <td>
                    {d.low} to {money(d.high!)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </details>
      </div>
    </section>
  );
}
