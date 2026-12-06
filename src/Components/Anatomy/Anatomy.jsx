import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Layers, Eye, RotateCw, RefreshCcw, MousePointerClick } from "lucide-react";
import { EV_PARTS } from "../../data/anatomyData";
import { buildEvScene } from "./buildEvScene";

const Anatomy = () => {
  const containerRef = useRef(null);
  const sceneRef = useRef(null);
  const [selectedId, setSelectedId] = useState(null);
  const [explode, setExplode] = useState(0);
  const [isXray, setIsXray] = useState(true);
  const [isAutoRotate, setIsAutoRotate] = useState(true);

  useEffect(() => {
    const api = buildEvScene(containerRef.current, { onSelect: setSelectedId });
    sceneRef.current = api;
    return () => {
      api.dispose();
      sceneRef.current = null;
    };
  }, []);

  const handleSelectPart = (id) => setSelectedId(sceneRef.current.select(id));

  const handleExplode = (e) => {
    const v = Number(e.target.value);
    setExplode(v);
    sceneRef.current.setExplode(v);
  };

  const handleToggleXray = () => {
    sceneRef.current.setXray(!isXray);
    setIsXray(!isXray);
  };

  const handleToggleRotate = () => {
    sceneRef.current.setAutoRotate(!isAutoRotate);
    setIsAutoRotate(!isAutoRotate);
  };

  const handleReset = () => {
    sceneRef.current.resetView();
    sceneRef.current.setExplode(0);
    setSelectedId(null);
    setExplode(0);
  };

  const selected = EV_PARTS.find((p) => p.id === selectedId);
  const btn =
    "flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-slate-200 backdrop-blur transition hover:border-cyan-300/50 hover:bg-white/10";

  return (
    <section className="mx-auto max-w-[1400px] px-5 pb-20 pt-32">
      <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
        <span className="badge-tag badge-cyan">Interactive 3D</span>
        <h1 className="mt-3 font-[Outfit] text-4xl font-bold md:text-5xl">
          Inside the <span className="bg-gradient-to-r from-cyan-300 to-blue-500 bg-clip-text text-transparent">electric platform</span>
        </h1>
        <p className="mt-3 max-w-2xl text-slate-400">
          Drag to orbit, scroll to zoom, click any component to inspect it. Use the slider to explode the car and see every system.
        </p>
      </motion.div>

      <div className="grid gap-6 lg:grid-cols-[1fr_380px]">
        <div className="glass-panel relative h-[520px] overflow-hidden lg:h-[680px]">
          <div ref={containerRef} className="absolute inset-0" />

          <div className="absolute left-4 top-4 flex flex-wrap gap-2">
            <button type="button" className={btn} onClick={handleToggleXray}>
              <Eye size={16} /> {isXray ? "X-ray on" : "X-ray off"}
            </button>
            <button type="button" className={btn} onClick={handleToggleRotate}>
              <RotateCw size={16} /> {isAutoRotate ? "Auto-rotate" : "Paused"}
            </button>
            <button type="button" className={btn} onClick={handleReset}>
              <RefreshCcw size={16} /> Reset
            </button>
          </div>

          <div className="absolute inset-x-4 bottom-4 flex items-center gap-4 rounded-2xl border border-white/10 bg-black/40 px-5 py-3 backdrop-blur">
            <Layers size={18} className="text-cyan-300" />
            <span className="w-24 text-sm text-slate-300">Exploded view</span>
            <input
              type="range"
              min="0"
              max="1"
              step="0.01"
              value={explode}
              onChange={handleExplode}
              className="h-1 flex-1 cursor-pointer accent-cyan-300"
              aria-label="Exploded view amount"
            />
            <span className="w-10 text-right text-sm tabular-nums text-slate-400">{Math.round(explode * 100)}%</span>
          </div>
        </div>

        <aside className="flex flex-col gap-4">
          <div className="glass-panel min-h-[250px] p-6">
            <AnimatePresence mode="wait">
              {selected ? (
                <motion.div key={selected.id} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
                  <span className="text-xs font-semibold uppercase tracking-widest" style={{ color: selected.color }}>
                    {selected.system}
                  </span>
                  <h2 className="mt-1 font-[Outfit] text-2xl font-semibold">{selected.name}</h2>
                  <p className="mt-3 text-sm leading-relaxed text-slate-400">{selected.desc}</p>
                  <dl className="mt-4 grid grid-cols-2 gap-3">
                    {selected.specs.map(([k, v]) => (
                      <div key={k} className="rounded-xl border border-white/10 bg-white/5 px-3 py-2">
                        <dt className="text-[11px] uppercase tracking-wider text-slate-500">{k}</dt>
                        <dd className="text-sm font-medium">{v}</dd>
                      </div>
                    ))}
                  </dl>
                </motion.div>
              ) : (
                <motion.div key="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex h-full flex-col items-center justify-center gap-3 py-8 text-center text-slate-400">
                  <MousePointerClick size={32} className="text-cyan-300" />
                  <p className="text-sm">Select a component in the 3D view or from the list below.</p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <div className="glass-panel grid grid-cols-1 gap-1 p-3">
            {EV_PARTS.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => handleSelectPart(p.id)}
                className={`flex items-center gap-3 rounded-xl px-3 py-2 text-left text-sm transition ${
                  p.id === selectedId ? "bg-white/10 text-white" : "text-slate-400 hover:bg-white/5 hover:text-slate-200"
                }`}
              >
                <span className="h-2.5 w-2.5 rounded-full" style={{ background: p.color, boxShadow: `0 0 10px ${p.color}` }} />
                <span className="flex-1">{p.name}</span>
                <span className="text-[11px] uppercase tracking-wider text-slate-500">{p.system}</span>
              </button>
            ))}
          </div>
        </aside>
      </div>
    </section>
  );
};

export default Anatomy;
