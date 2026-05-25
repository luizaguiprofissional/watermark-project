import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';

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
  Eye: ({ size = 14 }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
      <circle cx="12" cy="12" r="3"/>
    </svg>
  ),
  EyeOff: ({ size = 14 }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
      <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/>
      <line x1="1" y1="1" x2="23" y2="23"/>
    </svg>
  ),
  Video: ({ size = 24 }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <rect x="2" y="4" width="20" height="16" rx="2.5" />
      <path d="M10 8l6 4-6 4V8z" />
    </svg>
  ),
};

function formatSize(bytes) {
  if (!bytes) return '...';
  return (bytes / 1024 / 1024).toFixed(1) + ' MB';
}

function getHue(id) {
  let hash = 0;
  for (let i = 0; i < id.length; i++) hash = id.charCodeAt(i) + ((hash << 5) - hash);
  return Math.abs(hash % 360);
}

// ─────────────────────────────────────────────────────────
// VIDEO CARD
// ─────────────────────────────────────────────────────────
function VideoCard({ v, onRemove }) {
  const pct = Math.min(100, Math.max(0, Math.round(v.progress * 100)));
  const hue = getHue(v.id);
  const hue2 = (hue + 30) % 360;

  const badgeMap = {
    waiting:    'Em fila',
    processing: `${pct}%`,
    done:       'Concluído',
    error:      'Erro',
    skipped:    'Ignorado',
  };
  const badgeText = badgeMap[v.status] || badgeMap.waiting;

  const thumbStyle = v.has_thumb
    ? { backgroundImage: `url('/thumbnail/${v.id}')`, backgroundSize: 'cover', backgroundPosition: 'center' }
    : { background: `linear-gradient(135deg, hsl(${hue} 75% 25%), hsl(${hue2} 80% 40%))` };

  const barWidth = v.status === 'done' || v.status === 'error' ? '100%' : `${Math.max(pct, 4)}%`;
  const isIndet = (v.status === 'processing' && pct < 5);

  return (
    <div className={`card ${v.status}`}>
      <div className="card-thumb" style={thumbStyle}>
        <div className="scan" />
        <div className="wm-overlay">WM</div>
        <div className="duration">{v.name.split('.').pop().toUpperCase()}</div>
        {(v.status === 'waiting' || v.status === 'error' || v.status === 'done') && (
          <button className="card-x" onClick={() => onRemove(v.id)} aria-label="Remover">
            <Icon.X size={12} />
          </button>
        )}
      </div>
      <div className="card-body">
        <div className="card-name" title={v.name}>{v.name}</div>
        <div className="card-row">
          <span className={`badge ${v.status}`}>
            <span className="dot" />
            {badgeText}
          </span>
          <span className="size">{formatSize(v.size_bytes)}</span>
        </div>
        <div className={`progress ${isIndet ? "indeterminate" : ""}`}>
          <div
            className={`bar ${v.status === 'processing' ? 'shimmer' : ''}`}
            style={{ width: barWidth, background: v.status === 'error' ? 'var(--err)' : undefined }}
          />
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────
// SIDEBAR
// ─────────────────────────────────────────────────────────
function Sidebar({ state, actions }) {
  const { wmReady, wmFilename, outputDir, workers, wmScale, wmOpacity, stats } = state;

  return (
    <aside className="sidebar">
      {/* Watermark */}
      <div>
        <div className="section-label"><span className="dot" />Marca d'água</div>
        <div 
          className={`dropzone ${wmReady ? 'has-file' : ''}`} 
          onClick={wmReady ? actions.clearWatermark : actions.openWmPicker}
          onDragOver={(e) => { e.preventDefault(); e.currentTarget.classList.add('dragover'); }}
          onDragLeave={(e) => e.currentTarget.classList.remove('dragover')}
          onDrop={(e) => {
            e.preventDefault();
            e.currentTarget.classList.remove('dragover');
            if (e.dataTransfer.files[0]) actions.uploadWatermark(e.dataTransfer.files[0]);
          }}
        >
          {wmReady ? (
            <div className="wm-preview" style={{ display: 'flex' }}>
              <div className="swatch">PNG</div>
              <div className="meta">
                <div className="name">{wmFilename}</div>
                <div className="info">Pronto (clique para remover)</div>
              </div>
            </div>
          ) : (
            <>
              <div className="dz-icon"><Icon.Image size={20} /></div>
              <div className="dz-title">Selecionar PNG</div>
              <div className="dz-sub">fundo transparente</div>
            </>
          )}
        </div>
        <input 
          type="file" 
          accept=".png" 
          style={{ display: 'none' }} 
          ref={actions.wmInputRef}
          onChange={(e) => {
            if (e.target.files[0]) {
              actions.uploadWatermark(e.target.files[0]);
              e.target.value = '';
            }
          }}
        />
      </div>

      {/* Output folder */}
      <div>
        <div className="section-label"><span className="dot" />Pasta de saída</div>
        <div className="path-pick" onClick={actions.openFinder} title="Abrir no Finder">
          <div className="ico"><Icon.Folder size={14} /></div>
          <div className="path-text">
            {outputDir ? '…/' + outputDir.replace(/\\/g, '/').split('/').filter(Boolean).slice(-2).join('/') : 'Carregando...'}
          </div>
        </div>
        <input 
          type="text" 
          placeholder="Colar caminho..." 
          value={outputDir}
          onChange={(e) => actions.setOutputDir(e.target.value)}
          style={{ width: '100%', marginTop: 8, padding: 8, background: 'var(--bg-sunken)', border: '1px solid var(--line)', borderRadius: 'var(--radius-sm)', color: 'var(--ink)', fontFamily: 'monospace', fontSize: 11 }}
        />
      </div>

      {/* Workers */}
      <div>
        <div className="section-label"><span className="dot" />Configuração</div>
        <div className="slider-row">
          <span className="slider-label">Workers paralelos</span>
          <span className="slider-value">{workers}</span>
        </div>
        <input
          type="range" min="1" max="8" step="1"
          value={workers} className="slider"
          onChange={(e) => actions.setWorkers(+e.target.value)}
        />
        <div className="tick-row">
          <span>1</span><span>2</span><span>3</span><span>4</span><span>5</span><span>6</span><span>7</span><span>8</span>
        </div>
      </div>

      {/* Scale */}
      <div>
        <div className="slider-row">
          <span className="slider-label">Tamanho da marca</span>
          <span className="slider-value">{wmScale}%</span>
        </div>
        <input
          type="range" min="10" max="40" step="5"
          value={wmScale} className="slider"
          onChange={(e) => actions.setWmScale(+e.target.value)}
        />
        <div className="tick-row">
          <span>10%</span><span>20%</span><span>30%</span><span>40%</span>
        </div>
      </div>

      {/* Opacity */}
      <div>
        <div className="slider-row">
          <span className="slider-label">Opacidade</span>
          <span className="slider-value">{wmOpacity}%</span>
        </div>
        <input
          type="range" min="10" max="100" step="5"
          value={wmOpacity} className="slider"
          onChange={(e) => actions.setWmOpacity(+e.target.value)}
        />
        <div className="tick-row">
          <span>10%</span><span>50%</span><span>100%</span>
        </div>
      </div>

      {/* Codec active */}
      <div style={{ marginTop: "auto" }}>
        <div className="section-label"><span className="dot" />Codec ativo</div>
        <div style={{ background: "var(--bg-sunken)", border: "1px solid var(--line)", borderRadius: "var(--radius-sm)", padding: "10px 12px", fontFamily: "'Geist Mono', monospace", fontSize: 10.5, lineHeight: 1.55, color: "var(--ink-3)" }}>
          <span style={{ color: "var(--accent)" }}>libx264</span><span style={{ opacity: 0.5 }}> · </span><span>yuv420p</span><span style={{ opacity: 0.5 }}> · </span><span>crf 18</span><br/>
          <span style={{ color: "var(--err)" }}>-an</span><span style={{ opacity: 0.5 }}> · </span><span>+faststart</span>
        </div>
      </div>
    </aside>
  );
}

// ─────────────────────────────────────────────────────────
// MAIN APP
// ─────────────────────────────────────────────────────────
export default function App() {
  const [theme, setTheme] = useState(() => localStorage.getItem('theme') || (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'));
  const [jobs, setJobs] = useState({});
  const [wmReady, setWmReady] = useState(false);
  const [wmFilename, setWmFilename] = useState('');
  const [wmOverlaySrc, setWmOverlaySrc] = useState(null);
  const [outputDir, setOutputDir] = useState('');
  const [workers, setWorkers] = useState(4);
  const [wmScale, setWmScale] = useState(20);
  const [wmOpacity, setWmOpacity] = useState(100);
  const [isProcessing, setIsProcessing] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [toasts, setToasts] = useState([]);
  
  const videoInputRef = useRef(null);
  const wmInputRef = useRef(null);
  const previewVideoRef = useRef(null);

  // Theme effect
  useEffect(() => {
    if (theme === 'dark') document.documentElement.setAttribute('data-theme', 'dark');
    else document.documentElement.removeAttribute('data-theme');
    localStorage.setItem('theme', theme);
  }, [theme]);

  // Initial load
  useEffect(() => {
    fetch('/output-dir').then(r => r.json()).then(d => setOutputDir(d.path || '')).catch(() => setOutputDir('Downloads/WatermarkPro'));
    fetch('/jobs').then(r => r.json()).then(data => {
      const j = {};
      if (data.jobs) {
        data.jobs.forEach(job => j[job.id] = job);
        setIsProcessing(data.jobs.some(job => job.status === 'processing'));
      }
      setJobs(j);
    });

    const ws = new WebSocket(`ws://${location.host}/ws`);
    ws.onmessage = (e) => {
      const msg = JSON.parse(e.data);
      if (msg.type === 'update') {
        setJobs(prev => ({ ...prev, [msg.job.id]: msg.job }));
      } else if (msg.type === 'complete') {
        setIsProcessing(false);
      } else if (msg.type === 'thumbnail') {
        setJobs(prev => {
          if (!prev[msg.id]) return prev;
          return { ...prev, [msg.id]: { ...prev[msg.id], has_thumb: true } };
        });
      }
    };
    return () => ws.close();
  }, []);

  const addToast = (msg, type = 'info') => {
    const id = Date.now();
    setToasts(t => [...t, { id, msg, type }]);
    setTimeout(() => setToasts(t => t.filter(x => x.id !== id)), 4000);
  };

  const uploadVideos = async (files) => {
    const fd = new FormData();
    for (let f of files) fd.append('files', f);
    try {
      const res = await fetch('/upload/videos', { method: 'POST', body: fd });
      if (!res.ok) throw new Error('Falha no upload');
      const data = await res.json();
      const newJobs = { ...jobs };
      data.jobs.forEach(j => newJobs[j.id] = j);
      setJobs(newJobs);
      
      // Load first video for preview
      if (files.length > 0 && previewVideoRef.current) {
        previewVideoRef.current.src = URL.createObjectURL(files[0]);
        previewVideoRef.current.load();
        previewVideoRef.current.play().catch(() => {});
      }
      addToast(`${data.jobs.length} vídeo(s) adicionado(s).`);
    } catch {
      addToast('Erro no upload de vídeos', 'error');
    }
  };

  const uploadWatermark = async (file) => {
    const fd = new FormData();
    fd.append('file', file);
    try {
      const res = await fetch('/upload/watermark', { method: 'POST', body: fd });
      if (!res.ok) throw new Error('Apenas imagens PNG são aceitas');
      setWmReady(true);
      setWmFilename(file.name);
      setWmOverlaySrc(URL.createObjectURL(file));
      addToast('Marca d\'água carregada!');
    } catch {
      addToast('Erro no upload do PNG', 'error');
    }
  };

  const clearWatermark = async () => {
    await fetch('/watermark', { method: 'DELETE' });
    setWmReady(false);
    setWmOverlaySrc(null);
    addToast('Marca d\'água removida');
  };

  const startProcessing = async () => {
    if (Object.keys(jobs).length === 0) return addToast('Adicione vídeos.', 'warning');
    if (!wmReady) return addToast('Selecione uma marca d\'água.', 'warning');

    const fd = new FormData();
    fd.append('output_dir', outputDir);
    fd.append('workers', workers);
    fd.append('wm_scale', wmScale);
    fd.append('wm_opacity', wmOpacity);

    try {
      const res = await fetch('/process', { method: 'POST', body: fd });
      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.detail || 'Erro ao iniciar');
      }
      setIsProcessing(true);
      addToast('Processamento iniciado!', 'info');
    } catch (err) {
      addToast(err.message || 'Erro ao iniciar', 'error');
    }
  };

  const cancelProcessing = async () => {
    await fetch('/cancel', { method: 'POST' });
    setIsProcessing(false);
    addToast('Processamento cancelado.', 'warning');
  };

  const removeJob = async (id) => {
    await fetch(`/jobs/${id}`, { method: 'DELETE' });
    setJobs(prev => { 
      const n = { ...prev }; 
      delete n[id]; 
      if (Object.keys(n).length === 0 && previewVideoRef.current) {
        previewVideoRef.current.removeAttribute('src');
        previewVideoRef.current.load();
      }
      return n; 
    });
  };

  const clearAllJobs = async () => {
    if (!confirm('Remover todos?')) return;
    await fetch('/jobs/clear-all', { method: 'POST' });
    setJobs({});
    if (previewVideoRef.current) {
      previewVideoRef.current.removeAttribute('src');
      previewVideoRef.current.load();
    }
  };

  const clearCompleted = async () => {
    await fetch('/jobs/clear-completed', { method: 'POST' });
    setJobs(prev => {
      const n = {};
      Object.values(prev).filter(j => j.status !== 'done' && j.status !== 'error').forEach(j => n[j.id] = j);
      if (Object.keys(n).length === 0 && previewVideoRef.current) {
        previewVideoRef.current.removeAttribute('src');
        previewVideoRef.current.load();
      }
      return n;
    });
  };

  const openFinder = async () => {
    await fetch('/open-output', { method: 'POST' });
    addToast('Pasta aberta no Finder!');
  };

  const jobsList = Object.values(jobs);
  const stats = {
    total: jobsList.length,
    processing: jobsList.filter(j => j.status === 'processing').length,
    done: jobsList.filter(j => j.status === 'done').length,
    queued: jobsList.filter(j => j.status === 'waiting').length,
  };

  let globalPct = 0;
  if (stats.total > 0) {
    const sum = jobsList.reduce((acc, j) => {
      if (j.status === 'done') return acc + 100;
      if (j.status === 'processing') return acc + (j.progress * 100);
      return acc;
    }, 0);
    globalPct = sum / stats.total;
  }

  const hasDone = jobsList.some(j => j.status === 'done' || j.status === 'error');

  return (
    <>
      <div className="app-bg"></div>
      <div className="grain"></div>
      
      <div className="app"
        onDragOver={e => e.preventDefault()}
        onDrop={e => {
          e.preventDefault();
          const files = Array.from(e.dataTransfer.files).filter(f => ['mp4','mov','avi','mkv','m4v','wmv','flv','webm'].some(ext => f.name.toLowerCase().endsWith('.'+ext)));
          if (files.length) uploadVideos(files);
        }}
      >
        <header className="topbar">
          <div className="brand">
            <div className="brand-mark"><Icon.Logo size={18} /></div>
            <div className="brand-name">Watermark <span className="pro">PRO</span></div>
            <div className="brand-sub">Batch Processor</div>
          </div>
          <div className="topbar-actions">
            <button className="btn ghost icon" onClick={() => setTheme(t => t === 'dark' ? 'light' : 'dark')} title="Alternar Tema">
              {theme === 'dark' ? <Icon.Moon /> : <Icon.Sun />}
            </button>
            {stats.total > 0 && (
              <button className="btn" style={{ color: 'var(--err)' }} onClick={clearAllJobs}>
                <Icon.Trash /> Limpar Fila
              </button>
            )}
            <button className="btn primary" onClick={() => videoInputRef.current.click()}>
              <Icon.Plus /> Adicionar
            </button>
            <input type="file" ref={videoInputRef} accept="video/*,.mp4,.mov,.avi,.mkv,.m4v,.wmv,.flv,.webm" multiple style={{ display: 'none' }} onChange={e => { if (e.target.files.length) uploadVideos(Array.from(e.target.files)); e.target.value=''; }} />
          </div>
        </header>

        <Sidebar 
          state={{ wmReady, wmFilename, outputDir, workers, wmScale, wmOpacity, stats }}
          actions={{ setOutputDir, setWorkers, setWmScale, setWmOpacity, uploadWatermark, clearWatermark, openFinder, openWmPicker: () => wmInputRef.current.click(), wmInputRef }}
        />

        <main className="main">
          <div className="main-head">
            <h1>Fila de Processamento <span className="count">{stats.total} vídeos</span></h1>
            <div className="actions">
              {hasDone && <button className="btn ghost" onClick={clearCompleted}>Limpar Concluídos</button>}
              <button className={`btn ${isProcessing ? 'danger-ghost' : 'primary'}`} onClick={isProcessing ? cancelProcessing : startProcessing}>
                {isProcessing ? <><Icon.Stop /> Cancelar</> : <><Icon.Play /> Iniciar</>}
              </button>
            </div>
          </div>

          <section style={{ marginBottom: 24 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
              <div className="section-label" style={{ margin: 0 }}><span className="dot" />Monitor de Preview</div>
              <button className="btn ghost icon" onClick={() => setShowPreview(!showPreview)} style={{ opacity: showPreview ? 1 : 0.5 }}>
                {showPreview ? <Icon.EyeOff /> : <Icon.Eye />}
              </button>
            </div>
            <div style={{ transition: 'max-height 0.4s ease', overflow: 'hidden', maxHeight: showPreview ? 300 : 0 }}>
              <div style={{ width: '100%', background: '#000', borderRadius: 'var(--radius)', overflow: 'hidden', display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 180 }}>
                <div style={{ position: 'relative', display: 'inline-flex' }}>
                  <video ref={previewVideoRef} muted loop playsInline style={{ maxHeight: 240, maxWidth: '100%' }} />
                  {wmOverlaySrc && (
                    <img src={wmOverlaySrc} style={{ position: 'absolute', bottom: 8, right: 8, width: `${wmScale}%`, opacity: wmOpacity / 100, pointerEvents: 'none' }} alt="" />
                  )}
                </div>
              </div>
            </div>
          </section>

          {stats.total === 0 ? (
            <div className="empty">
              <div className="empty-illustration"><Icon.Video /></div>
              <h2>Nenhum vídeo na fila</h2>
              <p>Arraste vídeos para cá ou clique em Adicionar para começar.</p>
              <button className="btn" onClick={() => videoInputRef.current.click()}>Adicionar Vídeos</button>
            </div>
          ) : (
            <div className="grid">
              {jobsList.map(v => <VideoCard key={v.id} v={v} onRemove={removeJob} />)}
            </div>
          )}
        </main>

        <footer className="footer">
          <div className="global-progress">
            <div className="gp-text">
              Progresso Global <strong>{Math.round(globalPct)}%</strong>
              <span className="eta">{isProcessing ? 'Processando...' : 'Aguardando'}</span>
            </div>
            <div className="progress gp-bar">
              <div className="bar" style={{ width: `${globalPct}%` }} />
            </div>
          </div>
          <div className="stat-grid" style={{ display: 'flex', gap: 16 }}>
            <div className="stat" style={{ display: 'flex', gap: 8, padding: '6px 12px' }}><div className="v">{stats.total}</div><div className="l">Total</div></div>
            <div className="stat" style={{ display: 'flex', gap: 8, padding: '6px 12px' }}><div className="v" style={{ color: 'var(--accent)' }}>{stats.processing}</div><div className="l">Proc.</div></div>
            <div className="stat" style={{ display: 'flex', gap: 8, padding: '6px 12px' }}><div className="v" style={{ color: 'var(--ok)' }}>{stats.done}</div><div className="l">Pronto</div></div>
          </div>
        </footer>
      </div>

      <div style={{ position: 'fixed', bottom: 20, right: 20, zIndex: 999, display: 'flex', flexDirection: 'column', gap: 8 }}>
        {toasts.map(t => (
          <div key={t.id} style={{ background: 'var(--bg-elev)', color: 'var(--ink)', padding: '12px 20px', borderRadius: 'var(--radius)', border: '1px solid var(--line)', boxShadow: 'var(--shadow)', fontSize: 13, fontWeight: 500 }}>
            {t.msg}
          </div>
        ))}
      </div>
    </>
  );
}
