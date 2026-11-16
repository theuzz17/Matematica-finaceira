/* =========================================================
   DIAMANTES, CÂMBIO, BAÚS, OFENSIVA E MISSÕES DO DIA
   Como as moedas, os diamantes são calculados a partir do que está
   salvo (recordes das fases, ofensiva, missões cumpridas e o que foi
   gasto). Nada é guardado como "saldo": trocar de aparelho nunca
   faz ninguém perder diamante.
   Gastos com diamantes e baús ficam em aluno.transacoes (um registro
   por movimento, com id). Itens ganhos em baú entram em aluno.compras.
   ========================================================= */

const ICONE_DIAMANTE = '<span class="ic-diamante" aria-hidden="true">💎</span>';
const CAMBIO = { diamantes: 10, moedas: 15 };   // 10 💎 viram 15 moedas
const PRECO_PROTETOR = 150, MAX_PROTETORES = 2;
const PREMIO_ARTISTA = 30;                    // primeiro gráfico salvo no Ateliê
const INICIO_MISSOES = '2026-11-16';          // missões contam a partir do dia em que foram lançadas
const NOVIDADES_VERSAO = '2026-11-mundo5';

const gerarId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
// Um registro por id (se dois aparelhos juntarem a mesma transação, vale uma vez).
function transacoesDe(a) {
  const vistos = new Set();
  return (Array.isArray(a?.transacoes) ? a.transacoes : [])
    .filter(t => t && t.id && t.tipo && t.data && !vistos.has(t.id) && vistos.add(t.id));
}
const transacoesSalvas = () => (Array.isArray(aluno.transacoes) ? aluno.transacoes : []);
function registrarTransacao(t) {
  const reg = { id: gerarId(), data: new Date().toISOString(), ...t };
  aluno.transacoes = [...transacoesSalvas(), reg];
  return reg;
}
const precoDiamantes = it => (it.moeda === 'diamantes' ? it.preco : 0);

/* ---------------- METAS DE OFENSIVA ---------------- */
const METAS_OFENSIVA = [
  { dias: 3, diamantes: 15 },
  { dias: 5, diamantes: 25 },
  { dias: 7, diamantes: 40, bau: 'prata' },
  { dias: 10, diamantes: 60 },
  { dias: 14, diamantes: 80, bau: 'ouro' },
  { dias: 21, diamantes: 120 },
  { dias: 30, diamantes: 200, bau: 'diamante' },
  { dias: 45, diamantes: 300 },
  { dias: 60, diamantes: 400, bau: 'diamante' },
  { dias: 100, diamantes: 1000, bau: 'diamante' },
];
const metasAlcancadas = a => { const r = ofensiva(a).recorde; return METAS_OFENSIVA.filter(m => r >= m.dias); };
const proximaMeta = a => { const r = ofensiva(a).recorde; return METAS_OFENSIVA.find(m => r < m.dias) || null; };
const NIVEIS_FOGO = [
  { min: 0, classe: 'fogo-0', nome: 'Apagado' }, { min: 1, classe: 'fogo-1', nome: 'Faísca' }, { min: 3, classe: 'fogo-2', nome: 'Chama' },
  { min: 7, classe: 'fogo-3', nome: 'Fogo azul' }, { min: 14, classe: 'fogo-4', nome: 'Fogo roxo' }, { min: 30, classe: 'fogo-5', nome: 'Fogo dourado' },
  { min: 60, classe: 'fogo-6', nome: 'Fogo arco-íris' },
];
const nivelFogo = dias => [...NIVEIS_FOGO].reverse().find(n => dias >= n.min);

/* ---------------- MISSÕES DO DIA ---------------- */
const TEMAS_GRAFICO = new Set(['Gráficos e tabelas', 'Gráficos de colunas', 'Gráficos de linhas', 'Gráficos de setores', 'Pictogramas', 'Tabelas e frequências', 'Gráficos enganosos', 'Orçamento em gráficos', 'Pesquisa estatística', 'Juros em gráficos', 'Montar gráficos']);
const MISSOES = [
  { id: 'fases2', grupo: 'fases', icone: '🗺️', texto: 'Conclua 2 fases', meta: 2, premio: 15, medir: d => d.concluidas },
  { id: 'fases3', grupo: 'fases', icone: '🧭', texto: 'Conclua 3 fases', meta: 3, premio: 25, medir: d => d.concluidas },
  { id: 'acertos10', grupo: 'acertos', icone: '✅', texto: 'Acerte 10 questões', meta: 10, premio: 15, medir: d => d.acertos },
  { id: 'acertos20', grupo: 'acertos', icone: '🎯', texto: 'Acerte 20 questões', meta: 20, premio: 25, medir: d => d.acertos },
  { id: 'dificeis3', grupo: 'dificeis', icone: '🧠', texto: 'Acerte 3 questões difíceis', meta: 3, premio: 20, medir: d => d.dificeis },
  { id: 'perfeita', grupo: 'estrelas', icone: '⭐', texto: 'Ganhe 3 estrelas em uma fase', meta: 1, premio: 20, medir: d => d.perfeitas },
  { id: 'estrelas6', grupo: 'estrelas', icone: '🌟', texto: 'Junte 6 estrelas nas fases de hoje', meta: 6, premio: 20, medir: d => d.estrelas },
  { id: 'sequencia5', grupo: 'sequencia', icone: '🔥', texto: 'Acerte 5 questões seguidas numa fase', meta: 5, premio: 20, medir: d => d.maiorSeq },
  { id: 'treino', grupo: 'treino', icone: '🔁', texto: 'Jogue de novo uma fase que você já concluiu', meta: 1, premio: 10, medir: d => d.treinos },
  { id: 'nova', grupo: 'treino', icone: '✨', texto: 'Ganhe uma estrela nova em alguma fase', meta: 1, premio: 20, medir: d => d.novas },
  { id: 'graficos3', grupo: 'graficos', icone: '📊', texto: 'Acerte 3 questões de gráfico', meta: 3, premio: 20, medir: d => d.graficos },
];
const BONUS_MISSOES = 20;

// Sorteio fixo por dia: todo mundo tem as mesmas 3 missões no mesmo dia (de grupos diferentes).
function missoesDoDia(chave) {
  let h = 2166136261;
  for (const c of chave) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  const aleat = () => { h = Math.imul(h ^ (h >>> 15), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); return ((h ^= h >>> 16) >>> 0) / 4294967296; };
  const pool = [...MISSOES], escolha = [];
  while (escolha.length < 3 && pool.length) {
    const m = pool.splice(Math.floor(aleat() * pool.length), 1)[0];
    if (!escolha.some(e => e.grupo === m.grupo)) escolha.push(m);
  }
  return escolha;
}

// O que o estudante fez em cada dia (só a partir do lançamento das missões).
function estatisticasPorDia(a) {
  const tent = (a.tentativas || []).filter(t => t && t.data).slice().sort((x, y) => String(x.data).localeCompare(String(y.data)));
  const melhor = {}, dias = {};
  tent.forEach(t => {
    const k = chaveDia(new Date(t.data)), est = estrelasDaTentativa(t), antes = melhor[t.faseId] || 0;
    melhor[t.faseId] = Math.max(antes, est);
    if (k < INICIO_MISSOES) return;
    const d = dias[k] ||= { concluidas: 0, acertos: 0, dificeis: 0, perfeitas: 0, estrelas: 0, maiorSeq: 0, treinos: 0, novas: 0, graficos: 0 };
    const resp = Array.isArray(t.respostas) ? t.respostas : [];
    let seq = 0;
    resp.forEach(r => {
      seq = r.acertou ? seq + 1 : 0;
      d.maiorSeq = Math.max(d.maiorSeq, seq);
      if (r.acertou && r.nivel === 'dificil') d.dificeis++;
      if (r.acertou && TEMAS_GRAFICO.has(r.tema)) d.graficos++;
    });
    d.acertos += +t.acertos || 0;
    d.estrelas += est;
    if (est > 0) d.concluidas++;
    if (est === 3) d.perfeitas++;
    if (antes > 0) d.treinos++;
    if (est > antes) d.novas++;
  });
  return dias;
}

function statusMissoes(a, chave = chaveDia(new Date())) {
  const d = estatisticasPorDia(a)[chave] || {};
  const lista = missoesDoDia(chave).map(m => {
    const feito = Math.min(m.meta, m.medir(d) || 0);
    return { ...m, feito, ok: feito >= m.meta };
  });
  return { lista, todas: lista.every(m => m.ok), feitas: lista.filter(m => m.ok).length };
}

function diamantesDeMissoes(a) {
  const por = estatisticasPorDia(a), out = [];
  Object.keys(por).sort().forEach(k => {
    const ms = missoesDoDia(k).filter(m => (m.medir(por[k]) || 0) >= m.meta);
    ms.forEach(m => out.push({ data: k + 'T23:59:00', texto: `Missão: ${m.texto}`, valor: m.premio }));
    if (ms.length === 3) out.push({ data: k + 'T23:59:01', texto: 'Bônus: as 3 missões do dia', valor: BONUS_MISSOES });
  });
  return out;
}

/* ---------------- EXTRATO DE DIAMANTES ---------------- */
function calcularDiamantes(a) {
  const movs = [];
  const recordes = totalPontos(a);
  if (recordes) movs.push({ data: '', texto: 'Pontos dos seus recordes nas fases', valor: recordes, fixo: true });
  metasAlcancadas(a).forEach(m => movs.push({ data: '', texto: `Meta de ofensiva: ${m.dias} dias seguidos`, valor: m.diamantes, fixo: true }));
  movs.push(...diamantesDeMissoes(a));
  if ((a.conquistas || []).includes('artista')) movs.push({ data: '', texto: 'Primeiro gráfico salvo no Ateliê', valor: PREMIO_ARTISTA, fixo: true });
  if ((a.fases?.f46?.estrelas || 0) > 0) movs.push({ data: '', texto: 'Roda de Conversa concluída', valor: PREMIO_PESQUISA, fixo: true });
  comprasDe(a).forEach(c => { if (+c.diamantes > 0) movs.push({ data: c.data, texto: `Compra: ${ITEM_POR_ID[c.item].nome}`, valor: -c.diamantes }); });
  transacoesDe(a).forEach(t => {
    if (t.tipo === 'cambio') movs.push({ data: t.data, texto: `Câmbio: ${t.diamantes} 💎 → ${t.moedas} moedas`, valor: -(+t.diamantes || 0) });
    if (t.tipo === 'protetor') movs.push({ data: t.data, texto: 'Protetor de ofensiva', valor: -(+t.diamantes || 0) });
    if (t.tipo === 'bau' && +t.diamantes > 0) movs.push({ data: t.data, texto: `${BAU_POR_ID[t.bau]?.nome || 'Baú'}`, valor: -t.diamantes });
    if (t.tipo === 'bau' && +t.premioDiamantes > 0) movs.push({ data: t.data, texto: `Prêmio do ${BAU_POR_ID[t.bau]?.nome || 'baú'}`, valor: +t.premioDiamantes });
  });
  const ganho = movs.filter(m => m.valor > 0).reduce((s, m) => s + m.valor, 0);
  const gasto = -movs.filter(m => m.valor < 0).reduce((s, m) => s + m.valor, 0);
  return { ganho, gasto, saldo: Math.max(0, ganho - gasto), movs };
}
const saldoDiamantes = a => calcularDiamantes(a).saldo;

/* ---------------- BAÚS ---------------- */
const BAUS = [
  { id: 'madeira', nome: 'Baú de Madeira', moeda: 'moedas', preco: 100, cor: '#a16207', cor2: '#fde68a', chances: { comum: 75, raro: 22, epico: 3 }, troco: 40 },
  { id: 'prata', nome: 'Baú de Prata', moeda: 'moedas', preco: 220, cor: '#64748b', cor2: '#e2e8f0', chances: { comum: 35, raro: 45, epico: 17, lendario: 3 }, troco: 80 },
  { id: 'ouro', nome: 'Baú de Ouro', moeda: 'moedas', preco: 400, cor: '#ca8a04', cor2: '#fef08a', chances: { raro: 35, epico: 45, lendario: 20 }, troco: 150 },
  { id: 'diamante', nome: 'Baú de Diamante', moeda: 'diamantes', preco: 500, cor: '#0891b2', cor2: '#a5f3fc', chances: { epico: 45, lendario: 40, mitico: 15 }, troco: 200 },
];
const BAU_POR_ID = Object.fromEntries(BAUS.map(b => [b.id, b]));
const ORDEM_RARIDADE = ['comum', 'raro', 'epico', 'lendario', 'mitico'];

// Itens que o baú ainda pode dar: sem requisito, que o estudante não tem, da raridade do baú.
// Itens de diamante só saem no Baú de Diamante.
const itensDoBau = (a, b) => ITENS_LOJA.filter(i => !i.req && !temItem(a, i.id) && b.chances[i.raridade] && (i.moeda !== 'diamantes' || b.moeda === 'diamantes'));
function chancesAgora(a, b) {
  const pool = itensDoBau(a, b), raras = ORDEM_RARIDADE.filter(r => b.chances[r] && pool.some(i => i.raridade === r));
  const total = raras.reduce((s, r) => s + b.chances[r], 0);
  return raras.map(r => ({ raridade: r, pct: b.chances[r] / total * 100, qtd: pool.filter(i => i.raridade === r).length }));
}
function sortearDoBau(a, b) {
  const ch = chancesAgora(a, b);
  if (!ch.length) return null;
  let x = Math.random() * 100, rar = ch[ch.length - 1].raridade;
  for (const c of ch) { if (x < c.pct) { rar = c.raridade; break; } x -= c.pct; }
  return R.pick(itensDoBau(a, b).filter(i => i.raridade === rar));
}
const podePagarBau = (a, b) => (b.moeda === 'diamantes' ? saldoDiamantes(a) : saldoMoedas(a)) >= b.preco;
// Baús ganhos nas metas de ofensiva e ainda não abertos.
const bausDePremio = a => metasAlcancadas(a).filter(m => m.bau && !transacoesDe(a).some(t => t.tipo === 'bau' && t.origem === `ofensiva-${m.dias}`));

function bauSVG(b, classe = '') {
  return `<svg viewBox="0 0 120 104" class="bau-svg ${classe}" aria-hidden="true">
    <circle cx="60" cy="46" r="34" class="bau-luz" fill="${b.cor2}"/>
    <ellipse cx="60" cy="96" rx="46" ry="6" fill="rgba(0,0,0,.15)"/>
    <rect x="14" y="46" width="92" height="46" rx="6" fill="${b.cor}" stroke="rgba(0,0,0,.28)" stroke-width="2"/>
    <rect x="16" y="48" width="88" height="7" fill="rgba(0,0,0,.14)"/>
    <rect x="24" y="46" width="10" height="46" fill="${b.cor2}" opacity=".85"/><rect x="86" y="46" width="10" height="46" fill="${b.cor2}" opacity=".85"/>
    <g class="bau-tampa">
      <path d="M14 48 V36 Q14 14 60 14 Q106 14 106 36 V48 Z" fill="${b.cor}" stroke="rgba(0,0,0,.28)" stroke-width="2"/>
      <path d="M24 48 V32 Q24 21 34 18 V48Z M86 48 V18 Q96 21 96 32 V48Z" fill="${b.cor2}" opacity=".85"/>
      <path d="M22 30 Q30 20 48 18" stroke="rgba(255,255,255,.45)" stroke-width="3" fill="none" stroke-linecap="round"/>
    </g>
    <rect x="51" y="40" width="18" height="20" rx="4" fill="${b.cor2}" stroke="rgba(0,0,0,.32)" stroke-width="1.6"/>
    <circle cx="60" cy="48" r="2.6" fill="rgba(0,0,0,.5)"/><rect x="58.8" y="49" width="2.4" height="6" rx="1" fill="rgba(0,0,0,.5)"/>
  </svg>`;
}

const precoBauHTML = b => (b.moeda === 'diamantes' ? `<span class="preco preco-d">${ICONE_DIAMANTE}${b.preco}</span>` : precoHTML(b.preco));

function htmlAbaBaus() {
  const premio = bausDePremio(aluno);
  return `
    ${premio.length ? `<div class="bau-premios"><h3 class="loja-secao">🎁 Baús que você ganhou <small>prêmio das metas de ofensiva</small></h3>
      ${premio.map(m => `<button class="bau-premio-card" data-abrir-premio="${m.dias}">${bauSVG(BAU_POR_ID[m.bau], 'pula')}<span><b>${BAU_POR_ID[m.bau].nome}</b><small>Ofensiva de ${m.dias} dias</small></span><span class="btn btn-primario">Abrir</span></button>`).join('')}</div>` : ''}
    <h3 class="loja-secao">🎁 Baús da sorte <small>cada baú dá um item que você ainda não tem</small></h3>
    <div class="grade-baus">${BAUS.map(b => {
      const ch = chancesAgora(aluno, b), vazio = !ch.length, pode = !vazio && podePagarBau(aluno, b);
      return `<div class="bau-card" style="--bau:${b.cor};--bau2:${b.cor2}">
        ${bauSVG(b)}<b>${b.nome}</b>${precoBauHTML(b)}
        ${vazio ? '<small class="bau-vazio">Você já ganhou todos os itens deste baú! 🎉</small>' : `
        <table class="bau-chances"><caption>Chance de sair</caption><tbody>${ch.map(c => `<tr><th scope="row"><i style="background:${RARIDADES[c.raridade].cor}"></i>${RARIDADES[c.raridade].nome}</th><td>${num(r2(c.pct))}%</td></tr>`).join('')}</tbody></table>
        <small class="bau-faltam">${ch.reduce((s, c) => s + c.qtd, 0)} itens para ganhar</small>`}
        <button class="btn ${pode ? 'btn-primario' : 'btn-secundario'}" data-comprar-bau="${b.id}" ${pode ? '' : 'disabled'}>${vazio ? 'Completo' : pode ? 'Comprar e abrir' : `Faltam ${b.preco - (b.moeda === 'diamantes' ? saldoDiamantes(aluno) : saldoMoedas(aluno))}`}</button>
      </div>`;
    }).join('')}</div>
    <details class="extrato"><summary>🎲 Como funcionam as chances?</summary>
      <p class="dica">A chance é uma <b>probabilidade</b>: num Baú de Madeira, 75% quer dizer que, a cada 100 baús, mais ou menos 75 dão um item comum. As chances somam 100%. Quando você já tem todos os itens de uma raridade, ela sai da conta e as outras chances aumentam.</p>
      <p class="dica">💭 Baú é sorte: você pode ganhar um item que não queria. Se você quer muito um item, às vezes é melhor comprar direto. Pense antes de gastar!</p>
    </details>`;
}

function htmlAbaDiamantes(p, ext, vis) {
  const ext2 = calcularDiamantes(aluno), of = ofensiva(aluno), itens = ITENS_LOJA.filter(i => abaDoItem(i) === 'diamante');
  const maxTroca = Math.floor(ext2.saldo / CAMBIO.diamantes) * CAMBIO.diamantes;
  const qtd = Math.min(Math.max(CAMBIO.diamantes, qtdCambio), Math.max(CAMBIO.diamantes, maxTroca));
  return `
    <div class="cambio-card">
      <h3>💱 Casa de Câmbio</h3>
      <p class="cambio-cotacao"><b>${CAMBIO.diamantes} 💎</b> = <b>${CAMBIO.moedas} ${ICONE_MOEDA}</b> <small>(1 💎 = ${num(CAMBIO.moedas / CAMBIO.diamantes)} moeda)</small></p>
      ${maxTroca ? `
      <div class="cambio-controle">
        <button type="button" class="mt-bt" data-cambio="-1" aria-label="Menos diamantes" ${qtd <= CAMBIO.diamantes ? 'disabled' : ''}>−</button>
        <output><b>${qtd} 💎</b> → <b>${qtd / CAMBIO.diamantes * CAMBIO.moedas}</b> ${ICONE_MOEDA}</output>
        <button type="button" class="mt-bt" data-cambio="1" aria-label="Mais diamantes" ${qtd >= maxTroca ? 'disabled' : ''}>+</button>
      </div>
      <div class="cambio-atalhos">${[50, 100, 500].filter(v => v <= maxTroca).map(v => `<button type="button" class="at-chip" data-cambio-valor="${v}">${v} 💎</button>`).join('')}<button type="button" class="at-chip" data-cambio-valor="${maxTroca}">Tudo (${maxTroca} 💎)</button></div>
      <p class="dica">Conta: ${qtd} ÷ ${CAMBIO.diamantes} = ${qtd / CAMBIO.diamantes} grupos de ${CAMBIO.diamantes} 💎. ${qtd / CAMBIO.diamantes} × ${CAMBIO.moedas} = ${qtd / CAMBIO.diamantes * CAMBIO.moedas} moedas.</p>
      <button type="button" class="btn btn-primario btn-grande" data-acao="cambiar" data-qtd="${qtd}">Trocar ${qtd} 💎 por ${qtd / CAMBIO.diamantes * CAMBIO.moedas} moedas</button>`
      : `<p class="dica">Você precisa de pelo menos ${CAMBIO.diamantes} 💎 para trocar.</p>`}
    </div>
    <div class="protetor-card">
      <span class="protetor-ic" aria-hidden="true">🧊</span>
      <div><b>Protetor de ofensiva</b><small>Se você esquecer de jogar um dia, o protetor segura a sua ofensiva. Você pode ter até ${MAX_PROTETORES}. Tem agora: <b>${of.estoque}</b>.</small></div>
      <button type="button" class="btn ${of.estoque < MAX_PROTETORES && ext2.saldo >= PRECO_PROTETOR ? 'btn-primario' : 'btn-secundario'}" data-acao="protetor" ${of.estoque < MAX_PROTETORES && ext2.saldo >= PRECO_PROTETOR ? '' : 'disabled'}>${of.estoque >= MAX_PROTETORES ? 'Cheio' : `${ICONE_DIAMANTE}${PRECO_PROTETOR}`}</button>
    </div>
    <h3 class="loja-secao">💎 Itens de diamante <small>só aqui, raros e brilhantes</small></h3>
    <div class="grade-itens">${itens.map(i => cartaoItem(i, ext, vis, p)).join('')}</div>
    <p class="dica">💡 O Baú de Diamante (na prateleira Baús) também pode dar estes itens.</p>
    ${extratoDiamantesHTML(ext2)}`;
}
let qtdCambio = 50;

function extratoDiamantesHTML(ext) {
  const quando = d => { if (!d) return ''; const x = new Date(d); return isNaN(x) ? '' : x.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' }); };
  const movs = [...ext.movs].sort((x, y) => String(y.data).localeCompare(String(x.data))).slice(0, 20);
  return `<details class="extrato"><summary>📜 Meu extrato de diamantes</summary>
    <div class="res-numeros extrato-nums">
      <div><b>${ext.ganho}</b><small>ganhei</small></div><div><b>${ext.gasto}</b><small>gastei</small></div><div><b>${ext.saldo}</b><small>tenho</small></div>
    </div>
    <ul class="extrato-lista">${movs.map(m => `<li><small>${quando(m.data)}</small><span>${esc(m.texto)}</span><b class="${m.valor < 0 ? 'neg' : 'pos'}">${m.valor < 0 ? '−' : '+'}${Math.abs(m.valor)}</b></li>`).join('')}</ul>
  </details>
  <details class="extrato"><summary>💎 Como ganhar diamantes</summary><ul class="regras-moedas">
    <li>Cada ponto do seu recorde numa fase vale <b>1 💎</b> (bater o recorde dá mais)</li>
    <li>Missões do dia: <b>+10 a +25 💎</b> cada, e <b>+${BONUS_MISSOES} 💎</b> se cumprir as 3</li>
    <li>Metas de ofensiva (3, 5, 7, 10, 14... dias seguidos): <b>+15 a +1000 💎</b></li>
    <li>Primeiro gráfico salvo no Ateliê: <b>+${PREMIO_ARTISTA} 💎</b></li>
  </ul></details>`;
}

/* ---------------- AÇÕES: CÂMBIO, PROTETOR E BAÚS ---------------- */
function confirmarCambio(qtd) {
  qtd = Math.floor(qtd / CAMBIO.diamantes) * CAMBIO.diamantes;
  if (qtd < CAMBIO.diamantes || saldoDiamantes(aluno) < qtd) { renderLoja(); return; }
  const moedas = qtd / CAMBIO.diamantes * CAMBIO.moedas;
  abrirModal(`<div class="compra">
    <h2>💱 Trocar diamantes por moedas?</h2>
    <div class="kit-comparacao">
      <div><small>Você dá</small><b>${qtd} 💎</b></div>
      <div><small>Cotação</small><b>${CAMBIO.diamantes} → ${CAMBIO.moedas}</b></div>
      <div class="kit-eco"><small>Você recebe</small><b>${moedas}</b></div>
    </div>
    <p class="dica-consciente">💭 O câmbio não tem volta: moedas não viram diamantes de novo. Troque só o que você precisa!</p>
    <button class="btn btn-primario btn-grande" id="btn-confirmar-cambio">Trocar agora</button>
    <button class="btn btn-texto" onclick="fecharModal()">Agora não</button></div>`);
  $('#btn-confirmar-cambio').onclick = () => {
    if (saldoDiamantes(aluno) < qtd) { fecharModal(); renderLoja(); return; }
    registrarTransacao({ tipo: 'cambio', diamantes: qtd, moedas });
    salvarAluno(); fecharModal();
    toast(`💱 Pronto! +${moedas} moedas na sua carteira.`);
    darConquista('cambio');
    renderLoja();
  };
}

function comprarProtetor() {
  const of = ofensiva(aluno);
  if (of.estoque >= MAX_PROTETORES || saldoDiamantes(aluno) < PRECO_PROTETOR) { renderLoja(); return; }
  if (!confirm(`Comprar um protetor de ofensiva por ${PRECO_PROTETOR} diamantes?`)) return;
  registrarTransacao({ tipo: 'protetor', diamantes: PRECO_PROTETOR });
  salvarAluno();
  toast('🧊 Protetor guardado! Se você esquecer um dia, sua ofensiva continua.');
  renderLoja();
}

function comprarBau(id) {
  const b = BAU_POR_ID[id];
  if (!b || !chancesAgora(aluno, b).length || !podePagarBau(aluno, b)) { renderLoja(); return; }
  const saldo = b.moeda === 'diamantes' ? saldoDiamantes(aluno) : saldoMoedas(aluno);
  abrirModal(`<div class="compra">
    <h2>🎁 Abrir o ${b.nome}?</h2>
    <div class="bau-confirmar">${bauSVG(b, 'pula')}</div>
    <div class="res-numeros">
      <div><b>${saldo}</b><small>você tem</small></div>
      <div><b>−${b.preco}</b><small>${b.moeda === 'diamantes' ? 'diamantes' : 'moedas'}</small></div>
      <div><b>${saldo - b.preco}</b><small>vai sobrar</small></div>
    </div>
    <p class="dica-consciente">💭 ${R.pick(['Baú é sorte: o item é surpresa!', 'Você vai ganhar um item que ainda não tem, mas não dá para escolher qual.', 'Comprar baú é como uma aposta: pense se vale a pena para você.'])}</p>
    <button class="btn btn-primario btn-grande" id="btn-abrir-bau">Abrir o baú!</button>
    <button class="btn btn-texto" onclick="fecharModal()">Agora não</button></div>`);
  $('#btn-abrir-bau').onclick = () => {
    if (!podePagarBau(aluno, b)) { fecharModal(); renderLoja(); return; }
    abrirBau(b, b.moeda === 'diamantes' ? { diamantes: b.preco } : { moedas: b.preco });
  };
}

function abrirBauDePremio(dias) {
  const m = bausDePremio(aluno).find(x => x.dias === +dias);
  if (m) abrirBau(BAU_POR_ID[m.bau], { origem: `ofensiva-${m.dias}` });
}

// Sorteia, guarda e mostra a animação do baú abrindo.
function abrirBau(b, pagamento) {
  Som.preparar();
  const item = sortearDoBau(aluno, b), reg = registrarTransacao({ tipo: 'bau', bau: b.id, ...pagamento, item: item?.id || null, premioDiamantes: item ? 0 : b.troco });
  if (item) aluno.compras = [...comprasSalvas(), { item: item.id, preco: 0, data: reg.data, bau: reg.id }];
  salvarAluno();
  const rar = item ? RARIDADES[item.raridade] : null, p = personagem();
  abrirModal(`<div class="bau-abrindo" style="--rar:${rar?.cor || '#0891b2'}">
    <div class="bau-palco">${bauSVG(b, 'tremendo')}<div class="bau-raios" aria-hidden="true"></div></div>
    <div class="bau-resultado" hidden>
      ${item ? `<span class="prov-raridade" style="--rar:${rar.cor}">${rar.nome}</span>
        <span class="compra-avatar bau-item" style="--moldura:${molduraDe(aluno)}">${avatarSVG(p, 'bau', { ...visualDe(aluno), [item.slot]: item.id })}</span>
        <h2>${esc(item.nome)}</h2><p>O item novo já está na sua coleção!</p>
        <button class="btn btn-primario btn-grande" id="bau-vestir">Vestir agora</button>`
      : `<span class="bau-troco">💎</span><h2>+${b.troco} diamantes</h2><p>Você já tem todos os itens que este baú pode dar, então ganhou diamantes!</p>`}
      <button class="btn btn-texto" id="bau-ok">Continuar</button>
    </div></div>`);
  const fim = () => { fecharModal(); renderLoja(); darConquista('bau'); };
  setTimeout(() => {
    const palco = document.querySelector('.bau-palco .bau-svg'); if (!palco) return;
    palco.classList.remove('tremendo'); palco.classList.add('aberto');
    Som.premio();
  }, 1300);
  setTimeout(() => {
    const res = document.querySelector('.bau-resultado'); if (!res) return;
    res.hidden = false;
    document.querySelector('.bau-abrindo')?.classList.add('revelado');
    confete();
    $('#bau-ok').onclick = fim;
    if ($('#bau-vestir')) $('#bau-vestir').onclick = () => { aluno.visual = { ...visualDe(aluno), [item.slot]: item.id }; salvarAluno(); conferirConquistasVisual(); fim(); };
  }, 1900);
}

/* ---------------- OFENSIVA: JANELA ---------------- */
function calendarioOfensiva(a) {
  const of = ofensiva(a), jogados = new Set((a.tentativas || []).map(t => chaveDia(new Date(t.data)))), prot = new Set(of.protegidos);
  const hoje = new Date(), hojeK = chaveDia(hoje), fimK = chaveDia(somarDias(inicioSemana(hoje), 6));
  let html = DIAS_CURTOS.map(d => `<b>${d[0]}</b>`).join('');
  for (let d = inicioSemana(somarDias(hoje, -27)); chaveDia(d) <= fimK; d = somarDias(d, 1)) {
    const k = chaveDia(d), futuro = k > hojeK;
    const cl = futuro ? 'futuro' : jogados.has(k) ? 'jogou' : prot.has(k) ? 'protegido' : 'faltou';
    html += `<span class="cal-dia ${cl} ${k === hojeK ? 'hoje' : ''}" title="${d.toLocaleDateString('pt-BR')}">${cl === 'jogou' ? '🔥' : cl === 'protegido' ? '🧊' : d.getDate()}</span>`;
  }
  return `<div class="cal-ofensiva">${html}</div>`;
}

function abrirOfensiva() {
  const of = ofensiva(aluno), fogo = nivelFogo(of.dias), prox = proximaMeta(aluno);
  abrirModal(`<div class="ofensiva-janela">
    <div class="of-topo ${fogo.classe}"><span class="of-fogo fogo-ic">🔥</span><b>${of.dias}</b><small>${of.dias === 1 ? 'dia seguido' : 'dias seguidos'} · ${fogo.nome}</small></div>
    <p class="of-status">${of.hoje ? '✅ Você já jogou hoje. O fogo está aceso!' : of.dias ? `⏰ Jogue uma fase hoje para não perder sua ofensiva de ${of.dias} ${of.dias === 1 ? 'dia' : 'dias'}!` : '🔥 Jogue uma fase hoje para acender o fogo!'}</p>
    <div class="res-numeros">
      <div><b>${of.recorde}</b><small>seu recorde</small></div>
      <div><b>🧊 ${of.estoque}</b><small>protetores</small></div>
      <div><b>${prox ? prox.dias - of.recorde : '✓'}</b><small>${prox ? `dias para a meta de ${prox.dias}` : 'todas as metas!'}</small></div>
    </div>
    ${calendarioOfensiva(aluno)}
    <p class="dica">🔥 dia jogado · 🧊 dia salvo pelo protetor</p>
    <h3 class="perfil-secao">🎯 Metas de ofensiva</h3>
    <ul class="metas-ofensiva">${METAS_OFENSIVA.map(m => {
      const ok = of.recorde >= m.dias, pct = Math.min(100, of.recorde / m.dias * 100);
      return `<li class="${ok ? 'ok' : ''}"><span class="mo-dias">${ok ? '✅' : '🔥'} ${m.dias} dias</span>
        <span class="mo-premio">+${m.diamantes} 💎${m.bau ? ` + ${BAU_POR_ID[m.bau].nome}` : ''}</span>
        ${ok ? '' : `<span class="barra"><i style="width:${pct.toFixed(0)}%"></i></span>`}</li>`;
    }).join('')}</ul>
    <p class="dica">As metas contam pelo seu recorde de dias seguidos. Os prêmios entram sozinhos: os diamantes na sua carteira e os baús na prateleira Baús da lojinha.</p>
    <button class="btn btn-secundario btn-grande" id="of-protetor">🧊 Comprar protetor na Loja de Diamantes</button>
    <button class="btn btn-texto" onclick="fecharModal()">Fechar</button></div>`);
  $('#of-protetor').onclick = () => { fecharModal(); abrirLoja('diamante'); };
}

/* ---------------- MISSÕES: JANELA E CARTÃO ---------------- */
function tempoAteMeiaNoite() {
  const ms = somarDias(new Date(new Date().setHours(0, 0, 0, 0)), 1) - Date.now();
  const h = Math.floor(ms / 36e5), m = Math.ceil(ms % 36e5 / 6e4);
  return h ? `${h} h ${m} min` : `${m} min`;
}
function cartaoMissoes() {
  const st = statusMissoes(aluno);
  return `<button class="meta-card missoes-card ${st.todas ? 'completo' : ''}" id="btn-missoes">
    <span class="meta-emoji">📅</span>
    <span class="meta-info"><b>Missões do dia</b><small>${st.todas ? 'Todas cumpridas! Volte amanhã.' : `${st.feitas} de 3 · termina em ${tempoAteMeiaNoite()}`}</small>
      <span class="barra"><i style="width:${st.feitas / 3 * 100}%"></i></span></span>
    <span class="meta-pct">💎</span></button>`;
}
function abrirMissoes() {
  const st = statusMissoes(aluno);
  abrirModal(`<h2>📅 Missões do dia</h2>
    <p>Cumpra as missões até a meia-noite para ganhar diamantes. Amanhã tem missões novas! <small>(termina em ${tempoAteMeiaNoite()})</small></p>
    <ul class="lista-missoes">${st.lista.map(m => `<li class="${m.ok ? 'ok' : ''}">
      <span class="lm-ic">${m.ok ? '✅' : m.icone}</span>
      <span class="lm-info"><b>${m.texto}</b><span class="barra"><i style="width:${m.feito / m.meta * 100}%"></i></span><small>${m.feito} de ${m.meta}</small></span>
      <span class="lm-premio">+${m.premio} 💎</span></li>`).join('')}
      <li class="${st.todas ? 'ok' : ''}"><span class="lm-ic">${st.todas ? '🏆' : '🎁'}</span><span class="lm-info"><b>Bônus: cumpra as 3 missões</b></span><span class="lm-premio">+${BONUS_MISSOES} 💎</span></li>
    </ul>
    <button class="btn btn-primario btn-grande" onclick="fecharModal()">Bora jogar!</button>`);
}

/* ---------------- NOVIDADES ---------------- */
const NOVIDADES = [
  ['🗓️', 'Temporada 2 das patentes', 'As patentes recomeçaram: todo mundo voltou para o Bronze, e agora cada patente pede mais XP. Seu XP total, seu nível e a sua patente da Temporada 1 ficam guardados.'],
  ['🎓', 'Mundo 5: Farol da Formatura', 'A conclusão da trilha: a Prova do Farol (avaliação final), a Roda de Conversa, cinco revisões e a Formatura. Aberto para todo mundo!'],
  ['💬', 'Roda de Conversa', 'Conte com as suas palavras o que aprendeu, se a tecnologia ajudou e o que motivou você. Ajuda a pesquisa da professora e vale +50 💎.'],
  ['🏭', 'Mundo 4: Fábrica dos Gráficos', '11 fases novas sobre gráficos de colunas, linhas, pizza e pictogramas, gráficos enganosos, orçamento, pesquisa da turma e juros. Abre para quem já concluiu o Mundo 1!'],
  ['🛠️', 'Agora você monta os gráficos', 'Em algumas questões você arrasta as colunas e os pontos, ajusta as fatias da pizza ou coloca os ícones do pictograma.'],
  ['🎨', 'Ateliê de Gráficos', 'Crie gráficos com os seus próprios dados (mesada, gastos, pesquisas) e guarde na sua coleção. O primeiro vale +30 💎!'],
  ['💎', 'Loja de Diamantes', 'Seus diamantes agora podem ser gastos em itens exclusivos e no protetor de ofensiva.'],
  ['💱', 'Casa de Câmbio', `Troque ${CAMBIO.diamantes} 💎 por ${CAMBIO.moedas} moedas.`],
  ['🎁', 'Baús da sorte', 'Compre baús de madeira, prata, ouro ou diamante e ganhe itens surpresa, alguns que só saem no baú.'],
  ['🔥', 'Metas de ofensiva', 'Jogue vários dias seguidos e ganhe diamantes e baús em 3, 5, 7, 10, 14, 21, 30... dias. O fogo muda de cor!'],
  ['📅', 'Missões do dia', 'Todo dia, 3 missões novas que dão diamantes.'],
  ['🛍️', 'Mais de 40 itens novos', 'Chapéus, óculos, capas, fundos, efeitos e 2 kits de herói: Analista dos Dados e Fênix da Ofensiva.'],
  ['🎖️', 'Patentes novas', 'Depois do Diamante agora vêm Mestre, Grão-Mestre e Lendário.'],
  ['🎓', 'Itens de formatura', 'Quem conclui a Formatura libera a beca e a faixa de formando na lojinha.'],
];
function abrirNovidades() {
  aluno.novidadesVistas = NOVIDADES_VERSAO;
  salvarAluno();
  abrirModal(`<div class="novidades">
    <h2>🆕 Novidades na trilha!</h2>
    <ul class="lista-novidades">${NOVIDADES.map(([i, t, d]) => `<li><span aria-hidden="true">${i}</span><div><b>${t}</b><small>${esc(d)}</small></div></li>`).join('')}</ul>
    <button class="btn btn-primario btn-grande" id="nov-mundo4">Ir para o Mundo 5 🎓</button>
    <button class="btn btn-texto" onclick="fecharModal()">Fechar</button></div>`);
  $('#nov-mundo4').onclick = () => { fecharModal(); abrirTrilha({ focoMundo: 5 }); };
}
const novidadesPendentes = () => aluno && aluno.novidadesVistas !== NOVIDADES_VERSAO;

/* ---------------- COMEMORAÇÃO DAS METAS DE OFENSIVA ---------------- */
const ofensivaVista = () => (Number.isInteger(aluno.ofensivaVista) ? aluno.ofensivaVista : 0);
const metasParaCelebrar = () => metasAlcancadas(aluno).filter(m => m.dias > ofensivaVista());
function celebrarOfensiva(metas) {
  const maior = metas[metas.length - 1], dias = metas.reduce((s, m) => s + m.diamantes, 0), baus = metas.filter(m => m.bau);
  aluno.ofensivaVista = maior.dias;
  salvarAluno();
  const fogo = nivelFogo(maior.dias);
  abrirComemoracao({
    cor: '#ea580c',
    sub: '🔥 Meta de ofensiva!',
    palco: `<span class="cel-mundo-icone cel-fogo ${fogo.classe}"><span class="fogo-ic">🔥</span></span>`,
    titulo: `${maior.dias} dias seguidos!`,
    nome: `+${dias} 💎${baus.length ? ` e ${baus.length === 1 ? baus.map(m => BAU_POR_ID[m.bau].nome).join('') : `${baus.length} baús`}` : ''}`,
    texto: metas.length > 1 ? `Você já tinha jogado ${ofensiva(aluno).recorde} dias seguidos e ganhou os prêmios de ${metas.length} metas de uma vez!` : (proximaMeta(aluno) ? `Próxima meta: ${proximaMeta(aluno).dias} dias. Não deixe o fogo apagar!` : 'Você bateu todas as metas de ofensiva! 🏆'),
    botao: baus.length ? 'Abrir meu baú 🎁' : 'Ver minha ofensiva 🔥',
    aoIr: () => (baus.length ? abrirLoja('bau') : abrirOfensiva()),
  });
}

/* ---------------- CONQUISTAS NOVAS ---------------- */
function conferirConquistasExtras() {
  if (!aluno) return;
  const of = ofensiva(aluno);
  if (of.recorde >= 7) darConquista('ofensiva7');
  if (of.recorde >= 30) darConquista('ofensiva30');
  if (comprasDe(aluno).length >= 30) darConquista('colecao30');
  if (transacoesDe(aluno).some(t => t.tipo === 'bau')) darConquista('bau');
  if (statusMissoes(aluno).todas) darConquista('missoes');
  if (MUNDOS[3] && mundoCompleto(aluno, MUNDOS[3])) darConquista('mundo4');
  if (MUNDOS[4] && mundoCompleto(aluno, MUNDOS[4])) darConquista('formatura');
  if (pesquisaEnviada(aluno)) darConquista('voz');
}
