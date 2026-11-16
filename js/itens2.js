/* =========================================================
   ITENS NOVOS DA LOJINHA
   loja: 'bau'       → só sai nos baús (não dá para comprar direto)
   moeda: 'diamantes' → compra com diamantes, na Loja de Diamantes
   Os desenhos usam o mesmo sistema de coordenadas dos itens de loja.js.
   ========================================================= */

RARIDADES.mitico = { nome: 'Mítico', cor: '#e11d48' };

const diamanteSVG = (x, y, s, cor = '#67e8f9', borda = '#0e7490') => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-4 -2 L-2 -4.5 H2 L4 -2 L0 4.5 Z" fill="${cor}" stroke="${borda}" stroke-width=".8" stroke-linejoin="round"/><path d="M-4 -2 H4 M-2 -4.5 L0 -2 L2 -4.5 M0 -2 V4.5" stroke="${borda}" stroke-width=".5" fill="none"/></g>`;
const flocoSVG = (x, y, r, cor = '#fff') => `<g stroke="${cor}" stroke-width="1.1" stroke-linecap="round">${[0, 60, 120].map(g => `<path d="M${(x - r * Math.cos(g * Math.PI / 180)).toFixed(2)} ${(y - r * Math.sin(g * Math.PI / 180)).toFixed(2)} L${(x + r * Math.cos(g * Math.PI / 180)).toFixed(2)} ${(y + r * Math.sin(g * Math.PI / 180)).toFixed(2)}"/>`).join('')}</g>`;
const chamaSVG = (x, y, s, cor, miolo) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 0 C-6 0 -8 -6 -5 -11 C-4 -7 -2 -7 -2 -9 C-2 -14 1 -17 2 -20 C4 -15 8 -11 6 -5 C8 -6 8 -8 8 -9 C10 -5 7 0 0 0Z" fill="${cor}"/><path d="M0 0 C-3 0 -4 -3 -2.5 -6 C-1.5 -4 0 -5 0 -7 C2 -5 4 -3 3 -1 C2.5 0 1.5 0 0 0Z" fill="${miolo}"/></g>`;
const raioSVG = (x, y, s) => `<path d="M${x} ${y} l${-4 * s} ${9 * s} h${4 * s} l${-3 * s} ${8 * s} l${8 * s} ${-11 * s} h${-4 * s} l${3 * s} ${-6 * s}Z" fill="#facc15" stroke="#a16207" stroke-width=".7" stroke-linejoin="round"/>`;
const fogosSVG = (x, y, r, cor) => `<g stroke="${cor}" stroke-width="1.3" stroke-linecap="round">${Array.from({ length: 8 }, (_, k) => { const a = k * Math.PI / 4; return `<path d="M${(x + r * 0.35 * Math.cos(a)).toFixed(1)} ${(y + r * 0.35 * Math.sin(a)).toFixed(1)} L${(x + r * Math.cos(a)).toFixed(1)} ${(y + r * Math.sin(a)).toFixed(1)}"/>`; }).join('')}</g><circle cx="${x}" cy="${y}" r="1.3" fill="${cor}"/>`;
const setaSobeSVG = (x, y, s, cor = '#16a34a') => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-6 6 L-1 0 L2 3 L7 -3" stroke="${cor}" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M3.5 -4 L8 -4.5 L7.5 0" stroke="${cor}" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g>`;
const barrinhasSVG = (x, y, s, cores = ['#60a5fa', '#fbbf24', '#34d399']) => `<g transform="translate(${x} ${y}) scale(${s})">${[4, 7, 10].map((h, k) => `<rect x="${-5 + k * 3.6}" y="${-h}" width="2.8" height="${h}" rx=".6" fill="${cores[k]}"/>`).join('')}</g>`;
const estrelaCadenteSVG = (x, y, s) => `<path d="M${x} ${y} l${-14 * s} ${8 * s}" stroke="#fde68a" stroke-width="${1.6 * s}" stroke-linecap="round" opacity=".8"/>${estrelaSVG(x, y, 3.4 * s, '#fde047', 'stroke="#ca8a04" stroke-width=".5"')}`;
const arcoPontos = (n, x0, x1, yb, curva) => Array.from({ length: n }, (_, k) => { const t = (k + 0.5) / n; return [x0 + (x1 - x0) * t, yb + curva * 4 * t * (1 - t)]; });

const ITENS_NOVOS = [
  // ---------- CHAPÉUS ----------
  { id: 'gorro-natal', slot: 'cabeca', nome: 'Gorro de Natal', preco: 70, raridade: 'comum', alto: 28, svg: `
    <path d="M-16 -2 C-15 -18 -2 -26 10 -27 C18 -27 23 -22 22 -17 C17 -20 13 -19 11 -14 C9 -9 13 -4 16 -2 Z" fill="#dc2626"/>
    <path d="M-10 -12 C-6 -19 0 -22 6 -23" stroke="#f87171" stroke-width="1.6" fill="none" stroke-linecap="round"/>
    <rect x="-18" y="-5" width="36" height="7" rx="3.5" fill="#fff" stroke="#e2e8f0" stroke-width="1"/>
    <circle cx="22" cy="-17" r="4.5" fill="#fff" stroke="#e2e8f0" stroke-width="1"/>` },
  { id: 'boina', slot: 'cabeca', nome: 'Boina de artista', preco: 60, raridade: 'comum', alto: 14, svg: `
    <ellipse cx="-2" cy="-6" rx="20" ry="7.5" fill="#7c3aed" transform="rotate(-8)"/>
    <path d="M-15 -1 Q0 -4 15 -1" stroke="#5b21b6" stroke-width="3" fill="none" stroke-linecap="round"/>
    <path d="M-3 -13 l1 -3.5" stroke="#5b21b6" stroke-width="2.4" stroke-linecap="round"/>
    <g><circle cx="8" cy="-8" r="1.6" fill="#fbbf24"/><circle cx="12" cy="-6" r="1.4" fill="#f472b6"/><circle cx="9.5" cy="-4" r="1.2" fill="#34d399"/></g>` },
  { id: 'chapeu-praia', slot: 'cabeca', nome: 'Chapéu de praia', preco: 110, raridade: 'raro', alto: 17, svg: `
    <ellipse cx="0" cy="-2" rx="30" ry="6.5" fill="#fde68a" stroke="#d97706" stroke-width="1"/>
    <path d="M-14 -3 Q-14 -17 0 -17 Q14 -17 14 -3 Z" fill="#fcd34d" stroke="#d97706" stroke-width="1"/>
    <path d="M-14 -7.5 Q0 -4.5 14 -7.5 V-4 Q0 -1 -14 -4Z" fill="#0ea5e9"/>
    <path d="M-24 -1 h3 M-14 2.5 h3 M12 2.5 h3 M21 -1 h3" stroke="#d97706" stroke-width="1" stroke-linecap="round"/>
    ${florSVG(9, -6.5, '#f472b6')}` },
  { id: 'capacete-fabrica', slot: 'cabeca', nome: 'Capacete de ouro da Fábrica', preco: 450, raridade: 'lendario', alto: 20, req: { mundo: 4 }, svg: `
    <path d="M-17 0 Q-17 -19 0 -19 Q17 -19 17 0 Z" fill="#facc15" stroke="#a16207" stroke-width="1.3"/>
    <rect x="-3.2" y="-19" width="6.4" height="17" rx="1.5" fill="#fde047" stroke="#a16207" stroke-width=".8"/>
    <rect x="-21" y="-2.5" width="42" height="4.5" rx="2" fill="#eab308" stroke="#a16207" stroke-width="1"/>
    <path d="M-12 -13 Q-14 -8 -14 -4" stroke="#fef9c3" stroke-width="1.6" fill="none" stroke-linecap="round"/>
    ${barrinhasSVG(10, -6, 0.7, ['#a16207', '#a16207', '#a16207'])}` },
  { id: 'coroa-fogo', slot: 'cabeca', nome: 'Coroa de fogo', preco: 300, raridade: 'epico', alto: 26, req: { ofensiva: 14 }, svg: `
    <path d="M-15 0 C-18 -8 -12 -12 -12 -18 C-8 -14 -7 -12 -6 -9 C-6 -16 -2 -21 0 -26 C2 -20 6 -16 6 -9 C7 -12 8 -14 12 -18 C12 -12 18 -8 15 0 Z" fill="#f97316"/>
    <path d="M-10 0 C-12 -6 -8 -8 -7 -12 C-5 -9 -4 -7 -3 -5 C-3 -10 -1 -14 0 -18 C1 -14 3 -10 3 -5 C4 -7 5 -9 7 -12 C8 -8 12 -6 10 0 Z" fill="#fde047"/>
    <rect x="-15" y="-3.5" width="30" height="4.5" rx="1.5" fill="#dc2626" stroke="#991b1b" stroke-width=".8"/>
    <circle cx="0" cy="-1.2" r="1.6" fill="#fde047"/>` },
  { id: 'chapeu-mago', slot: 'cabeca', nome: 'Chapéu de mago', preco: 280, raridade: 'epico', loja: 'bau', alto: 36, svg: `
    <path d="M-15 0 L-2 -33 Q2 -37 4 -31 L15 0 Z" fill="#4c1d95"/>
    <path d="M-8 -16 L-1 -33" stroke="#6d28d9" stroke-width="2.4" stroke-linecap="round"/>
    <ellipse cx="0" cy="0" rx="22" ry="4.5" fill="#5b21b6"/>
    ${estrelaSVG(-3, -13, 3.6, '#fde047')}${estrelaSVG(6, -5, 2.4, '#fde047')}
    <circle cx="2" cy="-22" r="2.6" fill="#fde047"/><circle cx="3.3" cy="-22.8" r="2.2" fill="#4c1d95"/>` },
  { id: 'orelhas-coelho', slot: 'cabeca', nome: 'Orelhas de coelho', preco: 70, raridade: 'comum', loja: 'bau', alto: 31, svg: `
    ${[1, -1].map(l => `<g transform="scale(${l} 1)"><path d="M-9 -2 C-16 -14 -15 -30 -9 -30 C-3 -30 -3 -14 -4 -2 Z" fill="#fff" stroke="#cbd5e1" stroke-width="1.2"/>
      <path d="M-8.4 -5 C-12.4 -14 -12 -26 -9 -26 C-6.4 -26 -6.4 -14 -6.2 -5 Z" fill="#fbcfe8"/></g>`).join('')}
    <path d="M-13 0 Q0 -6 13 0" stroke="#f472b6" stroke-width="3" fill="none" stroke-linecap="round"/>` },
  { id: 'fone', slot: 'cabeca', nome: 'Fone de ouvido', preco: 140, raridade: 'raro', loja: 'bau', alto: 13, svg: `
    <path d="M-19 5 Q-19 -12 0 -12 Q19 -12 19 5" stroke="#0f172a" stroke-width="3.6" fill="none" stroke-linecap="round"/>
    <path d="M-12 -9 Q0 -14 12 -9" stroke="#475569" stroke-width="1.2" fill="none"/>
    ${[1, -1].map(l => `<g transform="scale(${l} 1)"><rect x="-25" y="0" width="9" height="13" rx="4" fill="#ef4444" stroke="#991b1b" stroke-width="1"/><rect x="-23" y="3" width="2.5" height="7" rx="1" fill="#fca5a5"/></g>`).join('')}` },
  { id: 'chapeu-pirata', slot: 'cabeca', nome: 'Chapéu de pirata', preco: 260, raridade: 'epico', loja: 'bau', alto: 21, svg: `
    <path d="M-26 0 Q-21 -6 -14 -14 Q0 -24 14 -14 Q21 -6 26 0 Q0 -6 -26 0 Z" fill="#1f2937" stroke="#0f172a" stroke-width="1"/>
    <path d="M-24 -1.2 Q0 -7.5 24 -1.2" stroke="#fbbf24" stroke-width="1.4" fill="none"/>
    <circle cx="0" cy="-13" r="3.8" fill="#f8fafc"/><rect x="-2.2" y="-10.4" width="4.4" height="2.6" rx=".8" fill="#f8fafc"/>
    <circle cx="-1.4" cy="-13.4" r=".9" fill="#1f2937"/><circle cx="1.4" cy="-13.4" r=".9" fill="#1f2937"/>
    <path d="M-5 -7 L5 -4 M5 -7 L-5 -4" stroke="#f8fafc" stroke-width="1.3" stroke-linecap="round"/>` },
  { id: 'coroa-louros', slot: 'cabeca', nome: 'Coroa de louros', preco: 420, raridade: 'lendario', loja: 'bau', alto: 9, svg: `
    <path d="M-19 3 Q-15 -8 0 -9 Q15 -8 19 3" stroke="#a16207" stroke-width="1.6" fill="none"/>
    ${arcoPontos(7, -18, -2, 2, -10).map(([x, y], k) => `<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="3.4" ry="1.6" fill="${k % 2 ? '#facc15' : '#eab308'}" stroke="#a16207" stroke-width=".4" transform="rotate(${-40 + k * 6} ${x.toFixed(1)} ${y.toFixed(1)})"/>`).join('')}
    ${arcoPontos(7, 2, 18, 2, -10).map(([x, y], k) => `<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="3.4" ry="1.6" fill="${k % 2 ? '#eab308' : '#facc15'}" stroke="#a16207" stroke-width=".4" transform="rotate(${4 + k * 6} ${x.toFixed(1)} ${y.toFixed(1)})"/>`).join('')}
    <circle cx="0" cy="-9" r="2" fill="#dc2626"/>` },
  { id: 'aureola', slot: 'cabeca', nome: 'Auréola dourada', preco: 450, raridade: 'lendario', moeda: 'diamantes', aba: 'diamante', alto: 15, svg: `
    <ellipse cx="0" cy="-10" rx="16" ry="4.5" fill="none" stroke="#fde68a" stroke-width="5" opacity=".45"/>
    <ellipse cx="0" cy="-10" rx="15" ry="4" fill="none" stroke="#facc15" stroke-width="3"/>
    <ellipse cx="0" cy="-10" rx="15" ry="4" fill="none" stroke="#fef9c3" stroke-width="1"/>
    ${brilhoSVG(-17, -15, 3, '#fde047')}${brilhoSVG(16, -6, 2.4, '#fff')}` },
  { id: 'coroa-diamante', slot: 'cabeca', nome: 'Coroa de diamante', preco: 900, raridade: 'mitico', moeda: 'diamantes', aba: 'diamante', alto: 25, svg: `
    <path d="M-16 0 L-16 -13 L-9 -7 L-4 -18 L0 -10 L4 -18 L9 -7 L16 -13 L16 0 Z" fill="#e0f2fe" stroke="#0891b2" stroke-width="1.3" stroke-linejoin="round"/>
    <rect x="-16" y="-4.5" width="32" height="5" rx="1" fill="#bae6fd" stroke="#0891b2" stroke-width="1"/>
    ${diamanteSVG(0, -21, 0.95, '#22d3ee')}${diamanteSVG(-9, -2, 0.45, '#f0abfc', '#a21caf')}${diamanteSVG(0, -2, 0.5, '#67e8f9')}${diamanteSVG(9, -2, 0.45, '#f0abfc', '#a21caf')}
    ${brilhoSVG(-13, -17, 2.6, '#fff')}${brilhoSVG(13, -19, 2, '#fff')}` },

  // ---------- ÓCULOS ----------
  { id: 'oculos-3d', slot: 'olhos', nome: 'Óculos 3D', preco: 60, raridade: 'comum', svg: `
    <g stroke="#334155" stroke-width="4" fill="none"><rect x="-21" y="-6" width="16" height="12" rx="2"/><rect x="5" y="-6" width="16" height="12" rx="2"/><path d="M-5 -2 H5 M-21 -4 L-26 -5 M21 -4 L26 -5"/></g>
    <rect x="-21" y="-6" width="16" height="12" rx="2" fill="rgba(239,68,68,.78)" stroke="#f8fafc" stroke-width="2.2"/>
    <rect x="5" y="-6" width="16" height="12" rx="2" fill="rgba(59,130,246,.78)" stroke="#f8fafc" stroke-width="2.2"/>
    <path d="M-5 -2 H5 M-21 -4 L-26 -5 M21 -4 L26 -5" stroke="#f8fafc" stroke-width="2.2"/>` },
  { id: 'visor-gamer', slot: 'olhos', nome: 'Visor gamer', preco: 240, raridade: 'epico', svg: `
    <path d="M-25 -2 L-29 -4 M25 -2 L29 -4" stroke="#4c1d95" stroke-width="3" stroke-linecap="round"/>
    <rect x="-25" y="-8" width="50" height="15" rx="7" fill="rgba(34,211,238,.55)" stroke="#7c3aed" stroke-width="2.4"/>
    <path d="M-18 -2 H18" stroke="#ecfeff" stroke-width="1.4" stroke-dasharray="3 2"/>
    <path d="M-19 -5 L-12 -5" stroke="#fff" stroke-width="1.6" stroke-linecap="round" opacity=".8"/>
    <circle cx="20" cy="-4" r="1.4" fill="#f0abfc"/>` },
  { id: 'monoculo', slot: 'olhos', nome: 'Monóculo chique', preco: 140, raridade: 'raro', loja: 'bau', svg: `
    <circle cx="13" cy="0" r="8" fill="rgba(255,255,255,.25)" stroke="#ca8a04" stroke-width="2.4"/>
    <path d="M9 -4 Q11 -6 14 -6" stroke="#fff" stroke-width="1.3" fill="none"/>
    <path d="M20 5 Q25 14 18 23" stroke="#ca8a04" stroke-width="1" fill="none"/>` },
  { id: 'oculos-nerd', slot: 'olhos', nome: 'Óculos de nerd', preco: 60, raridade: 'comum', loja: 'bau', svg: `
    <g fill="rgba(255,255,255,.18)" stroke="#111827" stroke-width="3.4" stroke-linejoin="round"><rect x="-21" y="-7" width="16" height="13" rx="2.5"/><rect x="5" y="-7" width="16" height="13" rx="2.5"/></g>
    <path d="M-5 -2 H5 M-21 -4 L-26 -5.5 M21 -4 L26 -5.5" stroke="#111827" stroke-width="3"/>
    <rect x="-2.5" y="-4.5" width="5" height="5" rx="1" fill="#fff" stroke="#cbd5e1" stroke-width=".8"/>
    <path d="M-18 -3.5 L-14 -3.5" stroke="#fff" stroke-width="1.4" stroke-linecap="round"/>` },
  { id: 'aviador', slot: 'olhos', nome: 'Óculos aviador dourado', preco: 260, raridade: 'epico', loja: 'bau', svg: `
    ${[1, -1].map(l => `<path transform="scale(${l} 1)" d="M-22 -5 Q-13 -7.5 -4.5 -5 Q-3.5 4 -11.5 7 Q-21 6.5 -22 -5Z" fill="rgba(30,41,59,.86)" stroke="#d97706" stroke-width="1.6"/>`).join('')}
    <path d="M-4.5 -5 Q0 -7 4.5 -5 M-4.5 -2.5 Q0 -4 4.5 -2.5" stroke="#d97706" stroke-width="1.3" fill="none"/>
    <path d="M-22 -4.5 L-27 -6 M22 -4.5 L27 -6" stroke="#d97706" stroke-width="1.6" stroke-linecap="round"/>
    <path d="M-18 -3 L-12 -3.5 M7 -3.5 L12 -3.8" stroke="#fde68a" stroke-width="1.3" stroke-linecap="round" opacity=".7"/>` },
  { id: 'oculos-cristal', slot: 'olhos', nome: 'Óculos de cristal', preco: 500, raridade: 'lendario', moeda: 'diamantes', aba: 'diamante', svg: `
    ${[1, -1].map(l => `<path transform="scale(${l} 1)" d="M-13 -9 L-4.5 0 L-13 9 L-21.5 0 Z" fill="rgba(103,232,249,.6)" stroke="#0891b2" stroke-width="1.8" stroke-linejoin="round"/>`).join('')}
    <path d="M-4.5 0 H4.5 M-21.5 0 L-26 -2 M21.5 0 L26 -2" stroke="#0891b2" stroke-width="1.8" stroke-linecap="round"/>
    <path d="M-15 -4 L-12 -6" stroke="#fff" stroke-width="1.4" stroke-linecap="round"/>
    ${brilhoSVG(-22, -8, 2.6, '#fff')}${brilhoSVG(22, 7, 2.2, '#fff')}` },

  // ---------- ROUPAS (PESCOÇO) ----------
  { id: 'cachecol-natal', slot: 'pescoco', nome: 'Cachecol de Natal', preco: 70, raridade: 'comum', svg: `
    <path d="M-18 -5 Q0 3 18 -5 L18 1.5 Q0 9.5 -18 1.5 Z" fill="#dc2626"/>
    <path d="M-8 2 L-1 1 L0 16 L-7 17 Z" fill="#b91c1c"/>
    <path d="M-12 -2 V4.5 M-2 0 V6.8 M8 -1 V5.5" stroke="#16a34a" stroke-width="2.6"/>
    <path d="M-7.6 8 L-.6 7.2 M-7.3 12.5 L-.3 11.7" stroke="#fff" stroke-width="1.8"/>
    <path d="M-6.5 17 v3 M-4.5 16.8 v3 M-2.5 16.5 v3" stroke="#b91c1c" stroke-width="1.1" stroke-linecap="round"/>` },
  { id: 'colar-perolas', slot: 'pescoco', nome: 'Colar de pérolas', preco: 130, raridade: 'raro', svg: `
    ${arcoPontos(9, -16, 16, -4, 10).map(([x, y]) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="2.3" fill="#fff7ed" stroke="#d6c2ad" stroke-width=".7"/><circle cx="${(x - 0.7).toFixed(1)}" cy="${(y - 0.7).toFixed(1)}" r=".6" fill="#fff"/>`).join('')}` },
  { id: 'gravata-cifrao', slot: 'pescoco', nome: 'Gravata do investidor', preco: 220, raridade: 'epico', svg: `
    <path d="M-9 -5 L-3 -3 L-5.5 2.5 Z M9 -5 L3 -3 L5.5 2.5 Z" fill="#fff" stroke="#cbd5e1" stroke-width=".9" stroke-linejoin="round"/>
    <path d="M-3.5 -3.5 L3.5 -3.5 L2.6 1.2 L-2.6 1.2 Z" fill="#14532d"/>
    <path d="M-2.6 1.2 L2.6 1.2 L5.5 15 L0 19.5 L-5.5 15 Z" fill="#16a34a"/>
    <circle cx="0" cy="10.5" r="3.6" fill="#fbbf24" stroke="#b45309" stroke-width=".8"/>
    <path d="M1.2 8.6 Q-1.6 8 -1.4 9.8 Q-1.2 10.8 0 10.7 Q1.4 10.8 1.4 12 Q1.2 13.4 -1.3 12.6 M0 7.6 V13.6" stroke="#92400e" stroke-width=".8" fill="none" stroke-linecap="round"/>` },
  { id: 'medalha-prata', slot: 'pescoco', nome: 'Medalha de prata', preco: 150, raridade: 'raro', loja: 'bau', svg: `
    <path d="M-10 -6 L-2.5 7 L2.5 7 L10 -6 L5 -6 L0 2.5 L-5 -6 Z" fill="#dc2626" stroke="#991b1b" stroke-width=".8" stroke-linejoin="round"/>
    <circle cx="0" cy="11" r="6.8" fill="#e2e8f0" stroke="#64748b" stroke-width="1.3"/>
    <circle cx="0" cy="11" r="4.8" fill="none" stroke="#f8fafc" stroke-width=".9"/>
    ${estrelaSVG(0, 11.2, 3.4, '#94a3b8')}` },
  { id: 'colar-havaiano', slot: 'pescoco', nome: 'Colar de flores', preco: 80, raridade: 'comum', loja: 'bau', svg: `
    ${arcoPontos(6, -17, 17, -5, 13).map(([x, y], k) => florSVG(+x.toFixed(1), +y.toFixed(1), ['#f472b6', '#facc15', '#fb923c', '#a78bfa'][k % 4])).join('')}` },
  { id: 'colar-diamante', slot: 'pescoco', nome: 'Colar de diamante', preco: 600, raridade: 'lendario', moeda: 'diamantes', aba: 'diamante', svg: `
    <path d="M-16 -5 Q0 8 16 -5" stroke="#cbd5e1" stroke-width="1.3" fill="none"/>
    ${arcoPontos(6, -14, 14, -4, 8).map(([x, y]) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="1.1" fill="#e2e8f0"/>`).join('')}
    ${diamanteSVG(0, 7.5, 1.35, '#22d3ee')}${brilhoSVG(6, 3, 2.2, '#fff')}` },

  // ---------- CAPAS ----------
  { id: 'capa-azul', slot: 'capa', nome: 'Capa azul', preco: 80, raridade: 'comum', svg: capaSVG('#2563eb', '#93c5fd') },
  { id: 'capa-noite', slot: 'capa', nome: 'Capa estrelada', preco: 160, raridade: 'raro',
    svg: capaSVG('#1e1b4b', '#a5b4fc', `${estrelaSVG(-38, 40, 2.6, '#fde68a')}${estrelaSVG(36, 34, 2.2, '#fde68a')}${estrelaSVG(-28, 50, 1.6, '#fff')}${estrelaSVG(30, 50, 1.8, '#fff')}`) },
  { id: 'capa-arcoiris', slot: 'capa', nome: 'Capa arco-íris', preco: 450, raridade: 'lendario', loja: 'bau',
    svg: capaSVG('#8b5cf6', '#fde047', ['#ef4444', '#f97316', '#facc15', '#22c55e', '#3b82f6'].map((c, k) => `<path d="M${-46 + k * 2} ${50 - k * 8} Q0 ${44 - k * 8} ${46 - k * 2} ${50 - k * 8}" stroke="${c}" stroke-width="4" fill="none" stroke-linecap="round"/>`).join('')) },
  { id: 'capa-cristal', slot: 'capa', nome: 'Capa de cristal', preco: 1000, raridade: 'mitico', moeda: 'diamantes', aba: 'diamante',
    svg: capaSVG('#0e7490', '#67e8f9', `${diamanteSVG(-38, 42, 1.1)}${diamanteSVG(38, 42, 1.1)}${diamanteSVG(-30, 28, 0.8, '#f0abfc', '#a21caf')}${diamanteSVG(30, 28, 0.8, '#f0abfc', '#a21caf')}${brilhoSVG(-42, 30, 2.6, '#fff')}${brilhoSVG(42, 52, 2.6, '#fff')}`) },

  // ---------- FUNDOS ----------
  { id: 'por-do-sol', slot: 'fundo', nome: 'Pôr do sol no rio', preco: 90, raridade: 'comum', svg: `
    <circle cx="50" cy="50" r="50" fill="#fdba74"/>
    <path d="M0 0 H100 V34 Q50 28 0 34Z" fill="#fb7185" opacity=".45"/>
    <circle cx="50" cy="64" r="19" fill="#fde047"/>
    <path d="M0 64 H100 V100 H0Z" fill="#0e7490"/>
    <path d="M30 70 H70 M37 76 H63 M43 82 H57" stroke="#fde047" stroke-width="2" stroke-linecap="round" opacity=".8"/>
    <path d="M16 26 q3 -3 6 0 q3 -3 6 0 M74 20 q2.4 -2.4 4.8 0 q2.4 -2.4 4.8 0" stroke="#7c2d12" stroke-width="1.2" fill="none" stroke-linecap="round"/>` },
  { id: 'lousa', slot: 'fundo', nome: 'Lousa dos gráficos', preco: 100, raridade: 'comum', svg: `
    <circle cx="50" cy="50" r="50" fill="#14532d"/>
    <path d="M12 84 H90 M12 84 V16" stroke="#ecfdf5" stroke-width="1.6" stroke-linecap="round" opacity=".85"/>
    <g opacity=".9"><rect x="16" y="64" width="7" height="20" fill="#fde68a"/><rect x="26" y="52" width="7" height="32" fill="#93c5fd"/><rect x="70" y="58" width="7" height="26" fill="#fca5a5"/><rect x="80" y="44" width="7" height="40" fill="#86efac"/></g>
    <polyline points="16,40 28,34 40,28 60,24 74,18 88,12" fill="none" stroke="#fef9c3" stroke-width="1.6" stroke-linejoin="round" stroke-dasharray="3 2"/>
    <path d="M84 10 L89 11.5 L87 16" stroke="#fef9c3" stroke-width="1.6" fill="none" stroke-linecap="round"/>` },
  { id: 'fabrica', slot: 'fundo', nome: 'Fábrica de Rio Tinto', preco: 150, raridade: 'raro', req: { fase: 'f37' }, svg: `
    <circle cx="50" cy="50" r="50" fill="#e0f2fe"/>
    <g fill="#fff" opacity=".95"><circle cx="20" cy="16" r="6"/><circle cx="27" cy="11" r="5"/><circle cx="80" cy="12" r="5"/><circle cx="86" cy="8" r="4"/></g>
    <rect x="15" y="22" width="9" height="44" fill="#9a3412"/><rect x="76" y="18" width="9" height="48" fill="#9a3412"/>
    <path d="M14 26 H25 M75 22 H86" stroke="#7c2d12" stroke-width="2"/>
    <path d="M0 68 L0 60 L16 52 L16 60 L32 52 L32 60 L48 52 L48 60 L64 52 L64 60 L80 52 L80 60 L100 52 V68Z" fill="#b45309"/>
    <rect x="0" y="66" width="100" height="34" fill="#c2410c"/>
    <g fill="#fde68a">${[8, 22, 36, 58, 72, 86].map(x => `<rect x="${x}" y="72" width="7" height="7" rx="1"/><rect x="${x}" y="84" width="7" height="7" rx="1"/>`).join('')}</g>` },
  { id: 'natal-neve', slot: 'fundo', nome: 'Natal na neve', preco: 140, raridade: 'raro', svg: `
    <circle cx="50" cy="50" r="50" fill="#1e3a8a"/>
    <g fill="#fff">${[[12, 20, 1.3], [26, 10, 1], [40, 22, .9], [62, 8, 1.2], [78, 24, 1], [90, 40, 1.2], [8, 44, 1], [70, 40, .8], [30, 36, .8]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join('')}</g>
    <path d="M0 78 Q30 70 60 76 T100 74 V100 H0Z" fill="#f8fafc"/>
    <path d="M14 76 L20 56 L26 76Z M17 66 L20 58 L23 66Z" fill="#15803d"/><path d="M80 76 L86 52 L92 76Z" fill="#166534"/>
    ${estrelaSVG(86, 51, 2.6, '#fde047')}${estrelaSVG(20, 55, 2, '#fde047')}
    <g fill="#ef4444"><circle cx="19" cy="68" r="1"/><circle cx="88" cy="66" r="1"/><circle cx="84" cy="71" r="1"/></g>` },
  { id: 'vulcao', slot: 'fundo', nome: 'Vulcão em chamas', preco: 320, raridade: 'epico', req: { ofensiva: 30 }, svg: `
    <circle cx="50" cy="50" r="50" fill="#450a0a"/>
    <circle cx="20" cy="22" r="14" fill="#7f1d1d" opacity=".6"/><circle cx="80" cy="18" r="10" fill="#7f1d1d" opacity=".6"/>
    <path d="M0 100 L26 52 Q50 44 74 52 L100 100Z" fill="#292524"/>
    <path d="M36 50 Q50 44 64 50 L58 64 Q54 58 52 70 Q48 60 44 68 Z" fill="#f97316"/>
    <path d="M44 48 Q40 30 46 18 Q50 30 52 22 Q56 34 56 48Z" fill="#fb923c" opacity=".9"/>
    <circle cx="30" cy="30" r="1.6" fill="#fbbf24"/><circle cx="68" cy="28" r="1.4" fill="#fbbf24"/><circle cx="60" cy="14" r="1.2" fill="#fde047"/>` },
  { id: 'cidade-noite', slot: 'fundo', nome: 'Cidade à noite', preco: 260, raridade: 'epico', loja: 'bau', svg: `
    <circle cx="50" cy="50" r="50" fill="#0f172a"/>
    <circle cx="78" cy="20" r="7" fill="#fef9c3"/>
    ${ceuEstrelado([[14, 18, .9], [30, 10, .8], [50, 14, .9], [62, 26, .7], [90, 34, .8]])}
    <g fill="#1e293b"><rect x="2" y="50" width="16" height="50"/><rect x="18" y="38" width="14" height="62"/><rect x="68" y="44" width="14" height="56"/><rect x="82" y="56" width="18" height="44"/></g>
    <g fill="#fbbf24">${[[5, 56], [11, 64], [5, 72], [21, 44], [27, 52], [21, 62], [71, 50], [77, 60], [71, 70], [85, 62], [93, 70]].map(([x, y]) => `<rect x="${x}" y="${y}" width="3" height="4"/>`).join('')}</g>` },
  { id: 'campo', slot: 'fundo', nome: 'Campo de futebol', preco: 150, raridade: 'raro', loja: 'bau', svg: `
    <circle cx="50" cy="50" r="50" fill="#22c55e"/>
    ${[0, 1, 2, 3, 4].map(k => `<rect x="0" y="${k * 20 + 10}" width="100" height="10" fill="#16a34a"/>`).join('')}
    <circle cx="50" cy="60" r="16" fill="none" stroke="#f0fdf4" stroke-width="1.6"/>
    <path d="M0 60 H100" stroke="#f0fdf4" stroke-width="1.6"/>
    <path d="M38 6 V18 H62 V6" fill="none" stroke="#f8fafc" stroke-width="2"/>` },
  { id: 'aurora', slot: 'fundo', nome: 'Aurora no céu', preco: 600, raridade: 'lendario', moeda: 'diamantes', aba: 'diamante', svg: `
    <circle cx="50" cy="50" r="50" fill="#0b1026"/>
    <path d="M0 34 Q25 14 50 30 T100 22 V44 Q75 36 50 48 T0 50Z" fill="#34d399" opacity=".45"/>
    <path d="M0 22 Q30 6 60 20 T100 12 V26 Q70 18 50 32 T0 34Z" fill="#22d3ee" opacity=".35"/>
    <path d="M0 46 Q35 34 60 44 T100 40 V52 Q70 48 50 56 T0 58Z" fill="#a78bfa" opacity=".3"/>
    ${ceuEstrelado([[12, 12, .9], [36, 8, .8], [82, 8, 1], [92, 30, .8], [20, 60, .7]])}
    <path d="M0 100 L0 76 L18 64 L32 74 L50 60 L68 74 L84 62 L100 72 V100Z" fill="#111827"/>` },
  { id: 'caverna', slot: 'fundo', nome: 'Caverna de cristais', preco: 800, raridade: 'mitico', moeda: 'diamantes', aba: 'diamante', svg: `
    <circle cx="50" cy="50" r="50" fill="#2e1065"/>
    <circle cx="50" cy="40" r="34" fill="#6d28d9" opacity=".35"/>
    <path d="M0 0 H100 V14 L90 20 L80 12 L70 22 L60 10 L50 18 L40 8 L30 20 L20 12 L10 22 L0 14Z" fill="#1e1b4b"/>
    <g stroke="#0e7490" stroke-width=".8" stroke-linejoin="round">
      <path d="M4 100 L8 64 L14 58 L18 66 L20 100Z" fill="#67e8f9"/><path d="M16 100 L22 74 L28 70 L30 100Z" fill="#f0abfc"/>
      <path d="M80 100 L84 70 L90 62 L94 72 L96 100Z" fill="#67e8f9"/><path d="M70 100 L74 80 L78 76 L82 100Z" fill="#a5f3fc"/></g>
    ${brilhoSVG(12, 60, 3, '#fff')}${brilhoSVG(88, 64, 3, '#fff')}${brilhoSVG(26, 30, 2.4, '#f0abfc')}${brilhoSVG(76, 32, 2.4, '#67e8f9')}` },

  // ---------- EFEITOS ----------
  { id: 'neve', slot: 'efeito', nome: 'Flocos de neve', preco: 70, raridade: 'comum', svg: `
    ${[[14, 26, 4], [84, 22, 3.4], [10, 58, 3], [88, 56, 4.2], [22, 84, 3], [78, 86, 3.4], [50, 8, 3]].map(([x, y, r]) => flocoSVG(x, y, r, '#e0f2fe') + flocoSVG(x, y, r * 0.6, '#fff')).join('')}` },
  { id: 'setas', slot: 'efeito', nome: 'Gráfico subindo', preco: 120, raridade: 'raro', svg: `
    ${setaSobeSVG(15, 30, 1.2)}${setaSobeSVG(84, 24, 1)}${barrinhasSVG(14, 72, 1.2)}${barrinhasSVG(86, 70, 1)}${setaSobeSVG(50, 8, .8)}` },
  { id: 'chama-azul', slot: 'efeito', nome: 'Chamas azuis', preco: 220, raridade: 'epico', req: { ofensiva: 10 }, svg: `
    ${chamaSVG(12, 92, 1.1, '#3b82f6', '#bfdbfe')}${chamaSVG(88, 92, 1.2, '#2563eb', '#bfdbfe')}${chamaSVG(8, 62, .8, '#60a5fa', '#e0f2fe')}${chamaSVG(92, 60, .85, '#60a5fa', '#e0f2fe')}${chamaSVG(22, 98, .7, '#1d4ed8', '#93c5fd')}${chamaSVG(78, 99, .7, '#1d4ed8', '#93c5fd')}` },
  { id: 'fogos', slot: 'efeito', nome: 'Fogos de artifício', preco: 260, raridade: 'epico', loja: 'bau', svg: `
    ${fogosSVG(16, 24, 9, '#f472b6')}${fogosSVG(84, 20, 8, '#facc15')}${fogosSVG(12, 70, 6, '#60a5fa')}${fogosSVG(88, 66, 7, '#34d399')}` },
  { id: 'folhas', slot: 'efeito', nome: 'Folhas ao vento', preco: 70, raridade: 'comum', loja: 'bau', svg: `
    ${folhaSVG(14, 34, -50, '#4ade80')}${folhaSVG(86, 28, 40, '#22c55e')}${folhaSVG(12, 74, -110, '#86efac')}${folhaSVG(88, 76, 120, '#4ade80')}${folhaSVG(50, 12, 80, '#bbf7d0')}` },
  { id: 'raios', slot: 'efeito', nome: 'Raios', preco: 150, raridade: 'raro', loja: 'bau', svg: `
    ${raioSVG(18, 16, 1.2)}${raioSVG(86, 22, 1)}${raioSVG(14, 62, .9)}${raioSVG(90, 64, 1.1)}` },
  { id: 'estrelas-cadentes', slot: 'efeito', nome: 'Estrelas cadentes', preco: 420, raridade: 'lendario', loja: 'bau', svg: `
    ${estrelaCadenteSVG(26, 14, 1)}${estrelaCadenteSVG(92, 30, .9)}${estrelaCadenteSVG(22, 66, .8)}${estrelaCadenteSVG(94, 74, 1)}` },
  { id: 'chuva-diamantes', slot: 'efeito', nome: 'Chuva de diamantes', preco: 700, raridade: 'lendario', moeda: 'diamantes', aba: 'diamante', svg: `
    ${[[16, 28, 1.4], [84, 24, 1.2], [12, 62, 1], [88, 64, 1.5], [50, 8, 1], [24, 84, 1], [78, 88, 1.1]].map(([x, y, s], k) => diamanteSVG(x, y, s, k % 2 ? '#f0abfc' : '#67e8f9', k % 2 ? '#a21caf' : '#0e7490')).join('')}
    ${brilhoSVG(30, 18, 2.4, '#fff')}${brilhoSVG(70, 14, 2, '#fff')}` },

  // ---------- FORMATURA (Mundo 5) ----------
  { id: 'beca', slot: 'capa', nome: 'Beca de formatura', preco: 300, raridade: 'lendario', req: { fase: 'f52' },
    svg: capaSVG('#111827', '#facc15', '<path d="M-12 0 L0 16 L12 0" fill="none" stroke="#facc15" stroke-width="3"/><path d="M-6 0 L0 9 L6 0" fill="#7c3aed"/>') },
  { id: 'faixa-formando', slot: 'pescoco', nome: 'Faixa de formando', preco: 200, raridade: 'epico', req: { fase: 'f52' }, svg: `
    <path d="M-17 -6 Q0 6 17 -6 L17 -1 Q0 11 -17 -1 Z" fill="#7c3aed"/>
    <path d="M-17 -4 Q0 8 17 -4" stroke="#facc15" stroke-width="1.2" fill="none"/>
    <rect x="-5" y="2" width="10" height="13" rx="1.5" fill="#fef3c7" stroke="#b45309" stroke-width=".8" transform="rotate(-8)"/>
    <path d="M-3 6 h6 M-3 9 h6 M-3 12 h4" stroke="#b45309" stroke-width=".8" transform="rotate(-8)"/>
    <circle cx="2" cy="15" r="2.2" fill="#dc2626" transform="rotate(-8)"/>` },

  // ---------- HERÓIS ----------
  // Analista dos Dados (Mundo 4)
  { id: 'capa-dados', slot: 'capa', aba: 'heroi', nome: 'Capa do Analista', preco: 140, raridade: 'epico', req: { fase: 'f34' },
    svg: capaSVG('#1d4ed8', '#fbbf24', `${barrinhasSVG(-38, 50, 1.5, ['#fde68a', '#fbbf24', '#f59e0b'])}${barrinhasSVG(38, 50, 1.5, ['#fde68a', '#fbbf24', '#f59e0b'])}${setaSobeSVG(-32, 30, 1, '#fde68a')}${setaSobeSVG(32, 30, 1, '#fde68a')}`) },
  { id: 'emblema-dados', slot: 'pescoco', aba: 'heroi', nome: 'Emblema do Gráfico', preco: 90, raridade: 'epico', req: { fase: 'f34' }, svg: `
    <circle r="9.5" fill="#1e3a8a" stroke="#172554" stroke-width="1.2"/>
    ${barrinhasSVG(0.3, 5, 1, ['#60a5fa', '#fbbf24', '#34d399'])}
    <path d="M-6 0 L-2 -3 L1 -1 L6 -6" stroke="#f472b6" stroke-width="1.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>` },
  { id: 'mascara-dados', slot: 'olhos', aba: 'heroi', nome: 'Máscara do Analista', preco: 100, raridade: 'epico', req: { fase: 'f34' },
    svg: mascaraSVG('#2563eb', '#1e3a8a', '<path d="M18 -12 L22 -16 L25 -13 L30 -19" stroke="#fbbf24" stroke-width="1.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>') },

  // Fênix da Ofensiva
  { id: 'capa-fenix', slot: 'capa', aba: 'heroi', nome: 'Capa da Fênix', preco: 140, raridade: 'epico', req: { ofensiva: 7 },
    svg: capaSVG('#ea580c', '#fde047', `${chamaSVG(-40, 56, 1, '#facc15', '#fff7ed')}${chamaSVG(40, 56, 1, '#facc15', '#fff7ed')}${chamaSVG(-24, 57, .8, '#fde047', '#fff')}${chamaSVG(24, 57, .8, '#fde047', '#fff')}${chamaSVG(0, 58, .9, '#facc15', '#fff7ed')}`) },
  { id: 'emblema-fenix', slot: 'pescoco', aba: 'heroi', nome: 'Emblema da Chama', preco: 90, raridade: 'epico', req: { ofensiva: 7 }, svg: `
    <circle r="9.5" fill="#7c2d12" stroke="#431407" stroke-width="1.2"/>${chamaSVG(0, 6.5, .62, '#f97316', '#fde047')}` },
  { id: 'mascara-fenix', slot: 'olhos', aba: 'heroi', nome: 'Máscara da Fênix', preco: 100, raridade: 'epico', req: { ofensiva: 7 },
    svg: mascaraSVG('#f97316', '#9a3412', `${chamaSVG(-14, -8, .45, '#facc15', '#fff7ed')}${chamaSVG(14, -8, .45, '#facc15', '#fff7ed')}`) },
];

ITENS_NOVOS.forEach(i => { ITENS_LOJA.push(i); ITEM_POR_ID[i.id] = i; });

KITS.push(
  { id: 'kit-dados', nome: 'Analista dos Dados', desc: 'Lê qualquer gráfico e nunca cai em gráfico enganoso!', pecas: ['capa-dados', 'emblema-dados', 'mascara-dados'] },
  { id: 'kit-fenix', nome: 'Fênix da Ofensiva', desc: 'Joga todo dia e mantém o fogo sempre aceso.', pecas: ['capa-fenix', 'emblema-fenix', 'mascara-fenix'] },
);
KITS.forEach(k => { KIT_POR_ID[k.id] = k; });
