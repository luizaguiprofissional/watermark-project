/* global React */
const { useState, useEffect, useRef, useMemo, useCallback } = React;

// ─────────────────────────────────────────────────────────
// ICONS (inline SVG)
// ─────────────────────────────────────────────────────────
const Icon = {
  Logo: ({ size = 18 }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <path d="M5 5h7a3 3 0 0 1 3 3v0a3 3 0 0 1-3 3H5V5z" fill="currentColor" opacity="0.9"/>
      <path d="M5 13h9a3 3 0 0 1 3 3v0a3 3 0 0 1-3 3H5v-6z" fill="currentColor" opacity="0.65"/>
      <circle cx="18.5" cy="5.5" r="1.5" fill="currentColor"/>
    </svg>
  ),
  Plus: ({ size = 16 }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
      <path d="M12 5v14M5 12h14"/>
    </svg>
  ),
  Play: ({ size = 14 }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor">
      <path d="M7 4.5v15a1 1 0 0 0 1.5.87l13-7.5a1 1 0 0 0 0-1.74l-13-7.5A1 1 0 0 0 7 4.5z"/>
    </svg>
  ),
  Pause: ({ size = 14 }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor">
      <rect x="6" y="4.5" width="4" height="15" rx="1"/>
      <rect x="14" y="4.5" width="4" height="15" rx="1"/>
    </svg>
  ),
  Stop: ({ size = 12 }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor">
      <rect x="5" y="5" width="14" height="14" rx="2"/>
    </svg>
  ),
  Upload: ({ size = 22 }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 16V4M7 9l5-5 5 5M5 20h14"/>
    </svg>
  ),
  Folder: ({ size = 16 }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7z"/>
    </svg>
  ),
  Image: ({ size = 22 }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="4" width="18" height="16" rx="2"/>
      <circle cx="9" cy="10" r="2"/>
      <path d="m21 16-5-5L5 20"/>
    </svg>
  ),
  Sun: ({ size = 16 }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="4"/>
      <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"/>
    </svg>
  ),
  Moon: ({ size = 16 }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>
    </svg>
  ),
  Trash: ({ size = 14 }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 6h18M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M6 6l1 14a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-14M10 11v6M14 11v6"/>
    </svg>
  ),
  X: ({ size = 14 }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
      <path d="M18 6 6 18M6 6l12 12"/>
    </svg>
  ),
  Check: ({ size = 14 }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
      <path d="M5 12l5 5 9-11"/>
    </svg>
  ),
  Sparkles: ({ size = 18 }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 3l1.5 4.5L18 9l-4.5 1.5L12 15l-1.5-4.5L6 9l4.5-1.5L12 3zM19 14l.8 2.2L22 17l-2.2.8L19 20l-.8-2.2L16 17l2.2-.8L19 14zM5 15l.6 1.6L7 17l-1.4.4L5 19l-.6-1.6L3 17l1.4-.4L5 15z"/>
    </svg>
  ),
  Video: ({ size = 36 }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
      <rect x="2" y="6" width="14" height="12" rx="2"/>
      <path d="m16 10 6-3v10l-6-3"/>
    </svg>
  ),
  AudioOff: ({ size = 14 }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M11 5 6 9H2v6h4l5 4V5zM22 9l-6 6M16 9l6 6"/>
    </svg>
  ),
  Settings: ({ size = 16 }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="3"/>
      <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33h0a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51h0a1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>
    </svg>
  ),
  Cpu: ({ size = 16 }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <rect x="4" y="4" width="16" height="16" rx="2"/>
      <rect x="9" y="9" width="6" height="6"/>
      <path d="M9 1v3M15 1v3M9 20v3M15 20v3M20 9h3M20 15h3M1 9h3M1 15h3"/>
    </svg>
  ),
  Frame: ({ size = 16 }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <path d="M22 3H2v18h20V3zM2 8h20M2 16h20M8 3v18M16 3v18"/>
    </svg>
  ),
  Reset: ({ size = 14 }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 12a9 9 0 1 0 3-6.7L3 8M3 3v5h5"/>
    </svg>
  ),
};

// ─────────────────────────────────────────────────────────
// SAMPLE DATA — fake videos library
// ─────────────────────────────────────────────────────────
const SAMPLE_POOL = [
  { name: "reel_01_skating_downtown.mp4", duration: "0:47", size: "82.4 MB", hue: 218 },
  { name: "promo_summer_v3_final.mov",    duration: "1:12", size: "143.7 MB", hue: 200 },
  { name: "interview_director_cut.mp4",   duration: "3:25", size: "412.0 MB", hue: 232 },
  { name: "studio_session_take2.mkv",     duration: "2:08", size: "291.1 MB", hue: 245 },
  { name: "drone_coastline_4k.mp4",       duration: "1:34", size: "684.2 MB", hue: 195 },
  { name: "product_walkthrough_v2.mp4",   duration: "0:58", size: "112.6 MB", hue: 210 },
  { name: "tutorial_ep07_export.mov",     duration: "5:11", size: "523.8 MB", hue: 224 },
  { name: "behind_scenes_clip_b.mp4",     duration: "1:45", size: "201.5 MB", hue: 252 },
  { name: "client_review_draft.avi",      duration: "2:30", size: "367.2 MB", hue: 188 },
  { name: "ad_spot_15s_v4.mp4",           duration: "0:15", size: "28.9 MB",  hue: 214 },
  { name: "concert_aftermovie.mp4",       duration: "4:02", size: "892.0 MB", hue: 240 },
  { name: "trailer_teaser_v1.mp4",        duration: "0:32", size: "67.3 MB",  hue: 220 },
  { name: "raw_footage_lobby.mov",        duration: "1:58", size: "245.0 MB", hue: 205 },
  { name: "social_short_vertical.mp4",    duration: "0:28", size: "44.1 MB",  hue: 230 },
  { name: "event_recap_oct.mp4",          duration: "2:15", size: "318.7 MB", hue: 198 },
  { name: "podcast_video_seg.mkv",        duration: "8:47", size: "1.2 GB",   hue: 248 },
];

// ─────────────────────────────────────────────────────────
// THUMBNAIL — generated blue gradient with simulated frame
// ─────────────────────────────────────────────────────────
function Thumb({ hue, seed = 1 }) {
  const h2 = (hue + 30) % 360;
  const blobs = useMemo(() => {
    const r = (s) => {
      let x = Math.sin(s * 9999) * 10000;
      return x - Math.floor(x);
    };
    return [0, 1, 2].map((i) => ({
      x: r(seed * 13 + i) * 100,
      y: r(seed * 17 + i * 7) * 100,
      s: 40 + r(seed * 23 + i * 11) * 50,
      h: hue + (r(seed * 29 + i * 3) - 0.5) * 40,
    }));
  }, [seed, hue]);

  return (
    <div className="gradient-fill" style={{
      background: `linear-gradient(135deg, hsl(${hue} 75% 25%), hsl(${h2} 80% 40%))`,
    }}>
      <svg viewBox="0 0 100 56" preserveAspectRatio="none" style={{ width: "100%", height: "100%", display: "block", opacity: 0.85 }}>
        <defs>
          {blobs.map((b, i) => (
            <radialGradient key={i} id={`g${seed}-${i}`} cx="50%" cy="50%">
              <stop offset="0%" stopColor={`hsla(${b.h}, 90%, 70%, 0.7)`} />
              <stop offset="100%" stopColor={`hsla(${b.h}, 90%, 30%, 0)`} />
            </radialGradient>
          ))}
        </defs>
        {blobs.map((b, i) => (
          <circle key={i} cx={b.x} cy={b.y * 0.56} r={b.s} fill={`url(#g${seed}-${i})`} />
        ))}
        {/* horizon line */}
        <line x1="0" y1="38" x2="100" y2="38" stroke="rgba(255,255,255,0.18)" strokeWidth="0.3" />
        {/* faux subject */}
        <rect x="40" y="22" width="20" height="18" rx="2" fill="rgba(255,255,255,0.08)" stroke="rgba(255,255,255,0.2)" strokeWidth="0.2" />
      </svg>
    </div>
  );
}

// ─────────────────────────────────────────────────────────
// VIDEO CARD
// ─────────────────────────────────────────────────────────
function VideoCard({ v, onRemove }) {
  const outName = useMemo(() => {
    const dot = v.name.lastIndexOf(".");
    const base = dot > 0 ? v.name.slice(0, dot) : v.name;
    return `${base}_wm.mp4`;
  }, [v.name]);

  return (
    <div className={`card ${v.status}`}>
      <div className="card-thumb">
        <Thumb hue={v.hue} seed={v.id} />
        <div className="scan" />
        <div className="wm-overlay">WM</div>
        <div className="duration">{v.duration}</div>
        {v.status === "queued" && (
          <button className="card-x" onClick={() => onRemove(v.id)} aria-label="Remove">
            <Icon.X size={12} />
          </button>
        )}
      </div>
      <div className="card-body">
        <div className="card-name" title={v.status === "done" ? outName : v.name}>
          {v.status === "done" ? outName : v.name}
        </div>
        <div className="card-row">
          <span className={`badge ${v.status}`}>
            <span className="dot" />
            {v.status === "queued"     && "Em fila"}
            {v.status === "processing" && `${Math.round(v.progress)}%`}
            {v.status === "done"       && "Concluído"}
            {v.status === "error"      && "Erro"}
          </span>
          <span className="size">{v.size}</span>
        </div>
        <div className={`progress ${v.status === "processing" && v.progress < 5 ? "indeterminate" : ""}`}>
          <div
            className={`bar ${v.status === "processing" ? "shimmer" : ""}`}
            style={{
              width: v.status === "done" ? "100%" :
                     v.status === "processing" ? `${Math.max(v.progress, 4)}%` :
                     v.status === "error" ? "100%" : "0%",
              background: v.status === "error" ? "var(--err)" : undefined,
            }}
          />
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────
// ADD VIDEOS MODAL
// ─────────────────────────────────────────────────────────
function AddVideosModal({ open, onClose, onAdd, existingIds }) {
  const [picked, setPicked] = useState(new Set());

  useEffect(() => {
    if (open) setPicked(new Set());
  }, [open]);

  if (!open) return null;

  const available = SAMPLE_POOL.map((s, i) => ({ ...s, _key: i }));
  const toggle = (key) => {
    const next = new Set(picked);
    next.has(key) ? next.delete(key) : next.add(key);
    setPicked(next);
  };
  const selectAll = () => {
    if (picked.size === available.length) setPicked(new Set());
    else setPicked(new Set(available.map((a) => a._key)));
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-head">
          <h3>Selecionar vídeos</h3>
          <button className="btn ghost icon" onClick={onClose}><Icon.X /></button>
        </div>
        <div className="modal-list">
          {available.map((v) => {
            const checked = picked.has(v._key);
            return (
              <div key={v._key} className={`picker-row ${checked ? "checked" : ""}`} onClick={() => toggle(v._key)}>
                <div className="picker-check">{checked && <Icon.Check size={12} />}</div>
                <div className="picker-thumb" style={{
                  background: `linear-gradient(135deg, hsl(${v.hue} 75% 35%), hsl(${(v.hue+30)%360} 75% 55%))`,
                }} />
                <div className="picker-meta">
                  <div className="n">{v.name}</div>
                  <div className="s">{v.duration} · {v.size}</div>
                </div>
              </div>
            );
          })}
        </div>
        <div className="modal-foot">
          <span className="info">{picked.size} de {available.length} selecionados</span>
          <div style={{ display: "flex", gap: 8 }}>
            <button className="btn ghost" onClick={selectAll}>
              {picked.size === available.length ? "Limpar" : "Selecionar todos"}
            </button>
            <button
              className="btn primary"
              disabled={picked.size === 0}
              onClick={() => {
                const items = Array.from(picked).map((k) => available.find((a) => a._key === k));
                onAdd(items);
                onClose();
              }}
            >
              Adicionar {picked.size > 0 && `(${picked.size})`}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────
// SIDEBAR
// ─────────────────────────────────────────────────────────
function Sidebar({ state, setState }) {
  const { wmFile, outputPath, workers, wmSize, videos } = state;

  const stats = useMemo(() => {
    const total = videos.length;
    const done = videos.filter((v) => v.status === "done").length;
    const queued = videos.filter((v) => v.status === "queued").length;
    const processing = videos.filter((v) => v.status === "processing").length;
    return { total, done, queued, processing };
  }, [videos]);

  return (
    <aside className="sidebar">
      {/* Watermark */}
      <div>
        <div className="section-label"><span className="dot" />Marca d'água</div>
        {wmFile ? (
          <div className="dropzone has-file" onClick={() => setState((s) => ({ ...s, wmFile: null }))}>
            <div className="wm-preview">
              <div className="swatch">PNG</div>
              <div className="meta">
                <div className="name">{wmFile.name}</div>
                <div className="info">{wmFile.size} · transparente</div>
              </div>
            </div>
          </div>
        ) : (
          <div
            className="dropzone"
            onClick={() => setState((s) => ({
              ...s,
              wmFile: { name: "logo_brand_2024.png", size: "48×48 · 12 KB" },
            }))}
          >
            <div className="dz-icon"><Icon.Image size={20} /></div>
            <div className="dz-title">Arraste seu PNG aqui</div>
            <div className="dz-sub">fundo transparente · clique para selecionar</div>
          </div>
        )}
      </div>

      {/* Output folder */}
      <div>
        <div className="section-label"><span className="dot" />Pasta de saída</div>
        <div className="path-pick" onClick={() => setState((s) => ({
          ...s,
          outputPath: s.outputPath === "~/Movies/processed"
            ? "~/Desktop/wm_output"
            : "~/Movies/processed",
        }))}>
          <div className="ico"><Icon.Folder size={14} /></div>
          <div className="path-text">{outputPath}</div>
        </div>
      </div>

      {/* Workers slider */}
      <div>
        <div className="section-label"><span className="dot" />Configuração</div>
        <div className="slider-row">
          <span className="slider-label">Workers paralelos</span>
          <span className="slider-value">{workers}</span>
        </div>
        <input
          type="range" min="1" max="8" step="1"
          value={workers}
          className="slider"
          onChange={(e) => setState((s) => ({ ...s, workers: +e.target.value }))}
        />
        <div className="tick-row">
          <span>1</span><span>2</span><span>3</span><span>4</span><span>5</span><span>6</span><span>7</span><span>8</span>
        </div>
      </div>

      {/* WM size slider */}
      <div>
        <div className="slider-row">
          <span className="slider-label">Tamanho da marca</span>
          <span className="slider-value">{wmSize}%</span>
        </div>
        <input
          type="range" min="10" max="40" step="1"
          value={wmSize}
          className="slider"
          onChange={(e) => setState((s) => ({ ...s, wmSize: +e.target.value }))}
        />
        <div className="tick-row">
          <span>10%</span><span>20%</span><span>30%</span><span>40%</span>
        </div>
      </div>

      {/* Live stats */}
      <div>
        <div className="section-label"><span className="dot" />Status da fila</div>
        <div className="stat-grid">
          <div className="stat"><div className="v">{stats.total}</div><div className="l">Total</div></div>
          <div className="stat"><div className="v" style={{ color: "var(--accent)" }}>{stats.processing}</div><div className="l">Processando</div></div>
          <div className="stat"><div className="v" style={{ color: "var(--ok)" }}>{stats.done}</div><div className="l">Concluídos</div></div>
          <div className="stat"><div className="v">{stats.queued}</div><div className="l">Aguardando</div></div>
        </div>
      </div>

      {/* Codec card */}
      <div style={{ marginTop: "auto" }}>
        <div className="section-label"><span className="dot" />Codec ativo</div>
        <div style={{
          background: "var(--bg-sunken)",
          border: "1px solid var(--line)",
          borderRadius: "var(--radius-sm)",
          padding: "10px 12px",
          fontFamily: "'Geist Mono', monospace",
          fontSize: 10.5,
          lineHeight: 1.55,
          color: "var(--ink-3)",
        }}>
          <span style={{ color: "var(--accent)" }}>libx264</span>
          <span style={{ opacity: 0.5 }}> · </span>
          <span>yuv420p</span>
          <span style={{ opacity: 0.5 }}> · </span>
          <span>crf 18</span>
          <br/>
          <span style={{ color: "var(--err)" }}>-an</span>
          <span style={{ opacity: 0.5 }}> · </span>
          <span>+faststart</span>
        </div>
      </div>
    </aside>
  );
}

// Export to global scope for other scripts
Object.assign(window, { Icon, SAMPLE_POOL, Thumb, VideoCard, AddVideosModal, Sidebar });
