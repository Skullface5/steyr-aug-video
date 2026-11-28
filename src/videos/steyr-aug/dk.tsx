import React from "react";
import { AbsoluteFill } from "remotion";
import { T } from "../../styles/dossier/tokens";
import {
  BurnFlash, CountryFocus, FilmLayer, Gate, K, MapBase, MapText, PulseMarker, RouteLine, Roll,
  Stamp, TypeLabel, WPrint, WorldCam, WorldDesk, useSec,
} from "../../styles/dossier/kit";
import MAP_EUROPE from "../../../public/steyr-aug/map_eu.json";
import MAP_WORLD from "../../../public/steyr-aug/map_world.json";
const MAPS: Record<string, unknown> = { eu: MAP_EUROPE, world: MAP_WORLD };

type Tape = { text: string; t: number; x: number; y: number; size: number; color?: string };
type DateCard = { label: string; year: string; t: number; x: number; y: number; size: number; sub?: string };
type Lab = { text: string; dt: number; dx: number; dy: number; size: number; color?: string };
type Prn = { src: string; aspect: number; w: number; t: number; r: number; pos: [number, number]; labels: Lab[] };
type Sta = { text: string; t: number; x: number; y: number; rot: number; size: number };
type Mkp = { x: number; y: number; t: number; label?: string; dx?: number; dy?: number };
type Focus = { name: string; rgb: string; t: number };
export type Chap = {
  start: number; end: number; world: [number, number]; cam: K[];
  prints: Prn[]; stamps: Sta[]; tapes?: Tape[]; dates?: DateCard[];
  map: null | { mapKey?: string; x: number; y: number; s: number; marks: Mkp[];
    markR?: number; labelSize?: number; focus?: Focus[];
    route: { d: string; t: number; dur: number }; texts: { x: number; y: number; text: string; size: number }[] };
};

const T0 = (p: Prn) => Math.max(0, p.t - 0.55);

const keysFor = (p: Prn): K[] => {
  const t0 = T0(p);
  return [{ t: t0, x: p.pos[0], y: p.pos[1], s: 1, r: p.r },
          { t: t0 + 0.2, x: p.pos[0], y: p.pos[1], s: 1, r: p.r }];
};

const DateView: React.FC<{ d: DateCard }> = ({ d }) => {
  const { s } = useSec();
  if (s < d.t) return null;
  const Y = parseInt(d.year, 10);
  const FY = Y >= 1900 ? Math.max(1900, Y - 40) : 0;
  const grow = Math.min(1, Math.max(0, (s - d.t) / 0.6));
  return (
    <div style={{ position: "absolute", left: d.x, top: d.y, transform: "translate(-50%,-50%)", textAlign: "center" }}>
      <div style={{ fontFamily: T.font.mono, fontWeight: 700, fontSize: d.size * 0.28, letterSpacing: "0.22em",
        color: T.color.inkSoft }}>{d.label}</div>
      <div style={{ display: "flex", alignItems: "center", gap: 26, margin: "14px 0 18px" }}>
        <div style={{ height: 3, width: 90 * grow, background: T.color.ink }} />
        <div style={{ fontFamily: T.font.serif, fontWeight: 700, fontSize: d.size, color: T.color.title, lineHeight: 1 }}>
          <Roll from={FY} to={Y} t={d.t} t2={d.t + 0.8} />
        </div>
        <div style={{ height: 3, width: 90 * grow, background: T.color.ink }} />
      </div>
      {d.sub ? <div style={{ fontFamily: T.font.mono, fontWeight: 700, fontSize: d.size * 0.26,
        letterSpacing: "0.18em", color: T.color.red }}>{d.sub}</div> : null}
    </div>
  );
};

const PrintView: React.FC<{ p: Prn }> = ({ p }) => (
  <WPrint src={"steyr-aug/" + p.src} aspect={p.aspect} w={p.w} keys={keysFor(p)} t0={T0(p)} from={[0, -80, 7]}>
    {p.labels.map((lb, i) => {
      const red = lb.color === "red";
      const style: React.CSSProperties = red
        ? { left: lb.dx, top: lb.dy, background: T.color.red, color: "#f6eee0" }
        : { left: lb.dx, top: lb.dy };
      return <TypeLabel key={i} text={lb.text} t={p.t + lb.dt} cps={22} size={lb.size} style={style} />;
    })}
  </WPrint>
);

const MapView: React.FC<{ m: NonNullable<Chap["map"]> }> = ({ m }) => {
  const { s } = useSec();
  return (
  <MapBase
    map={MAPS[m.mapKey || "eu"] as never}
    x={m.x} y={m.y} s={m.s} grid={1}
    land={() => "rgba(178,158,116,0.55)"}
    svg={
      <>
        {(m.focus ?? []).map((f, i) => {
          const shapes = (MAPS[m.mapKey || "eu"] as { shapes: Record<string, string> }).shapes;
          const d = shapes[f.name];
          return d ? <CountryFocus key={"f" + i} d={d} t={f.t} rgb={f.rgb} id={"g" + i} /> : null;
        })}
        <RouteLine d={m.route.d} t={m.route.t} dur={m.route.dur} width={26} />
        {m.marks.map((mk, i) => <PulseMarker key={"m" + i} x={mk.x} y={mk.y} t={mk.t} r={m.markR ?? 30} />)}
        {m.texts.map((tx, i) => <MapText key={"t" + i} x={tx.x} y={tx.y} text={tx.text} size={tx.size} />)}
      </>
    }
  >
    {m.marks.map((mk, i) =>
      mk.label && s >= mk.t ? (
        <div key={"l" + i} style={{
          position: "absolute", left: mk.x + (mk.dx ?? 44), top: mk.y + (mk.dy ?? -40),
          fontFamily: T.font.mono, fontWeight: 700, fontSize: m.labelSize ?? 34,
          color: "rgba(32,24,16,0.92)", whiteSpace: "nowrap",
        }}>{mk.label}</div>
      ) : null,
    )}
  </MapBase>
  );
};

export const ChapterView: React.FC<{ ch: Chap }> = ({ ch }) => (
  <AbsoluteFill style={{ background: T.color.desk }}>
    <Gate>
      <WorldCam keys={ch.cam}>
        <div style={{ filter: "brightness(1.35) saturate(1.05)" }}>
          <WorldDesk w={ch.world[0]} h={ch.world[1]} />
        </div>
        {(ch.dates ?? []).map((d, i) => <DateView key={"d" + i} d={d} />)}
        {(ch.tapes ?? []).map((tp, i) => {
          const red = tp.color === "red";
          const style: React.CSSProperties = red
            ? { left: tp.x, top: tp.y, background: T.color.red, color: "#f6eee0" }
            : { left: tp.x, top: tp.y };
          return <TypeLabel key={"tp" + i} text={tp.text} t={tp.t} cps={18} size={tp.size} style={style} />;
        })}
        {ch.map ? <MapView m={ch.map} /> : null}
        {ch.prints ? ch.prints.map((p, i) => <PrintView key={i} p={p} />) : null}
        {ch.stamps ? ch.stamps.map((st, i) => (
          <Stamp key={i} text={st.text} t={st.t} x={st.x} y={st.y} rot={st.rot} size={st.size} />
        )) : null}
      </WorldCam>
    </Gate>
    <AbsoluteFill style={{
      background: "radial-gradient(ellipse 62% 56% at 46% 44%, rgba(255,214,150,0.07), rgba(255,186,116,0.025) 58%, rgba(0,0,0,0) 100%)",
      mixBlendMode: "screen", pointerEvents: "none",
    }} />
    <BurnFlash t={0} dur={0.4} />
    <FilmLayer vignette={0.82} />
  </AbsoluteFill>
);
