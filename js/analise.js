/* =========================================================
   PAINEL — ANÁLISE DA PESQUISA (TCC)
   Junta três fontes de dados de cada estudante:
   1) o desempenho dentro do jogo (começo × fim, por competência);
   2) a Prova do Farol (avaliação final, 12 competências);
   3) a Roda de Conversa (questionário: antes × agora, escalas Likert,
      escolhas e respostas abertas).
   Calcula estatísticas descritivas e testes não paramétricos
   (Wilcoxon pareado, Spearman, alfa de Cronbach, ganho de Hake),
   gera um resumo em texto e exporta planilhas para o TCC.
   ========================================================= */

/* ---------------- ESTATÍSTICA ---------------- */
const Est = (() => {
  const soma = v => v.reduce((s, x) => s + x, 0);
  const media = v => (v.length ? soma(v) / v.length : NaN);
  const mediana = v => { if (!v.length) return NaN; const o = [...v].sort((a, b) => a - b), m = o.length >> 1; return o.length % 2 ? o[m] : (o[m - 1] + o[m]) / 2; };
  const variancia = v => { if (v.length < 2) return NaN; const m = media(v); return soma(v.map(x => (x - m) ** 2)) / (v.length - 1); };
  const dp = v => Math.sqrt(variancia(v));
  // Postos com empates (média dos postos).
  function postos(v) {
    const idx = v.map((x, i) => [x, i]).sort((a, b) => a[0] - b[0]), r = new Array(v.length);
    for (let i = 0; i < idx.length;) {
      let j = i; while (j + 1 < idx.length && idx[j + 1][0] === idx[i][0]) j++;
      const p = (i + j) / 2 + 1;
      for (let k = i; k <= j; k++) r[idx[k][1]] = p;
      i = j + 1;
    }
    return r;
  }
  function erf(x) {
    const s = Math.sign(x); x = Math.abs(x);
    const t = 1 / (1 + 0.3275911 * x);
    return s * (1 - ((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x));
  }
  const normal = z => 0.5 * (1 + erf(z / Math.SQRT2));
  function lnGama(z) {
    const c = [0.99999999999980993, 676.5203681218851, -1259.1392167224028, 771.32342877765313, -176.61502916214059, 12.507343278686905, -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7];
    if (z < 0.5) return Math.log(Math.PI / Math.sin(Math.PI * z)) - lnGama(1 - z);
    z -= 1; let x = c[0];
    for (let i = 1; i < 9; i++) x += c[i] / (z + i);
    const t = z + 7.5;
    return 0.5 * Math.log(2 * Math.PI) + (z + 0.5) * Math.log(t) - t + Math.log(x);
  }
  function betacf(a, b, x) {
    const MIN = 1e-300; let qab = a + b, qap = a + 1, qam = a - 1, c = 1, d = 1 - qab * x / qap;
    if (Math.abs(d) < MIN) d = MIN; d = 1 / d; let h = d;
    for (let m = 1; m <= 300; m++) {
      const m2 = 2 * m;
      let aa = m * (b - m) * x / ((qam + m2) * (a + m2));
      d = 1 + aa * d; if (Math.abs(d) < MIN) d = MIN; c = 1 + aa / c; if (Math.abs(c) < MIN) c = MIN; d = 1 / d; h *= d * c;
      aa = -(a + m) * (qab + m) * x / ((a + m2) * (qap + m2));
      d = 1 + aa * d; if (Math.abs(d) < MIN) d = MIN; c = 1 + aa / c; if (Math.abs(c) < MIN) c = MIN; d = 1 / d;
      const del = d * c; h *= del;
      if (Math.abs(del - 1) < 3e-14) break;
    }
    return h;
  }
  function betaInc(a, b, x) {
    if (x <= 0) return 0; if (x >= 1) return 1;
    const bt = Math.exp(lnGama(a + b) - lnGama(a) - lnGama(b) + a * Math.log(x) + b * Math.log(1 - x));
    return x < (a + 1) / (a + b + 2) ? bt * betacf(a, b, x) / a : 1 - bt * betacf(b, a, 1 - x) / b;
  }
  const pT = (t, gl) => betaInc(gl / 2, 0.5, gl / (gl + t * t));   // bicaudal

  // Wilcoxon dos postos sinalizados (pareado), aproximação normal com correção de empates e de continuidade.
  function wilcoxon(pares) {
    const d = pares.map(([a, b]) => b - a), nz = d.filter(x => x !== 0), n = nz.length;
    const melhoraram = d.filter(x => x > 0).length, pioraram = d.filter(x => x < 0).length, iguais = d.length - n;
    const base = { nPares: pares.length, n, melhoraram, pioraram, iguais, mediaAntes: media(pares.map(p => p[0])), mediaDepois: media(pares.map(p => p[1])), medianaDif: mediana(d) };
    if (n < 1) return { ...base, z: 0, p: 1, r: 0 };
    const r = postos(nz.map(Math.abs));
    const wMais = soma(nz.map((x, i) => (x > 0 ? r[i] : 0))), wMenos = soma(nz.map((x, i) => (x < 0 ? r[i] : 0)));
    const grupos = {}; nz.forEach(x => { const k = Math.abs(x); grupos[k] = (grupos[k] || 0) + 1; });
    const empate = soma(Object.values(grupos).map(t => (t ** 3 - t) / 48));
    const esperado = n * (n + 1) / 4, varW = n * (n + 1) * (2 * n + 1) / 24 - empate;
    if (varW <= 0) return { ...base, wMais, wMenos, z: 0, p: 1, r: 0 };
    const dif = wMais - esperado, z = (dif - 0.5 * Math.sign(dif)) / Math.sqrt(varW);
    return { ...base, wMais, wMenos, z, p: 2 * (1 - normal(Math.abs(z))), r: Math.abs(z) / Math.sqrt(n) };
  }
  function pearson(x, y) {
    const mx = media(x), my = media(y);
    let sxy = 0, sxx = 0, syy = 0;
    x.forEach((v, i) => { sxy += (v - mx) * (y[i] - my); sxx += (v - mx) ** 2; syy += (y[i] - my) ** 2; });
    return sxx && syy ? sxy / Math.sqrt(sxx * syy) : NaN;
  }
  function spearman(x, y) {
    const n = x.length;
    if (n < 3) return { n, rho: NaN, p: NaN };
    const rho = pearson(postos(x), postos(y));
    if (!isFinite(rho)) return { n, rho: NaN, p: NaN };
    if (Math.abs(rho) >= 1) return { n, rho, p: 0 };
    const t = rho * Math.sqrt((n - 2) / (1 - rho * rho));
    return { n, rho, p: pT(t, n - 2) };
  }
  // Alfa de Cronbach: linhas = respondentes (só casos completos), colunas = itens.
  function cronbach(linhas) {
    const n = linhas.length, k = linhas[0]?.length || 0;
    if (n < 3 || k < 2) return NaN;
    const vItens = Array.from({ length: k }, (_, j) => variancia(linhas.map(l => l[j])));
    const vTotal = variancia(linhas.map(soma));
    return vTotal ? k / (k - 1) * (1 - soma(vItens) / vTotal) : NaN;
  }
  const hake = (pre, pos) => (pre < 100 ? (pos - pre) / (100 - pre) : NaN);
  return { soma, media, mediana, dp, postos, wilcoxon, spearman, cronbach, hake, normal };
})();

/* ---------------- FORMATAÇÃO E INTERPRETAÇÃO ---------------- */
const f1 = v => (isFinite(v) ? num(Math.round(v * 10) / 10) : '–');
const f2 = v => (isFinite(v) ? (Math.round(v * 100) / 100).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : '–');
const fp = p => (!isFinite(p) ? '–' : p < 0.001 ? '< 0,001' : f2(p).replace(/^0,00$/, '< 0,01'));
const pTxt = p => { const v = fp(p); return v.startsWith('<') ? `p ${v}` : `p = ${v}`; };   // "p = 0,03" ou "p < 0,001"
const fpc = v => (isFinite(v) ? `${f1(v)}%` : '–');
const signif = p => isFinite(p) && p < 0.05;
const textoEfeito = r => (!isFinite(r) ? '' : r >= 0.5 ? 'efeito grande' : r >= 0.3 ? 'efeito médio' : r >= 0.1 ? 'efeito pequeno' : 'efeito desprezível');
const textoAlfa = a => (!isFinite(a) ? 'sem dados suficientes' : a >= 0.9 ? 'excelente' : a >= 0.8 ? 'boa' : a >= 0.7 ? 'aceitável' : a >= 0.6 ? 'questionável' : 'baixa');
const textoRho = r => { if (!isFinite(r)) return 'sem dados'; const a = Math.abs(r); return `${a >= 0.7 ? 'forte' : a >= 0.4 ? 'moderada' : a >= 0.2 ? 'fraca' : 'muito fraca'} ${r >= 0 ? 'positiva' : 'negativa'}`; };
const pct = (a, b) => (b ? a / b * 100 : NaN);

/* ---------------- DADOS DE CADA ESTUDANTE ---------------- */
function perfilPesquisa(a) {
  const tent = (a.tentativas || []).filter(t => t && t.data).slice().sort((x, y) => String(x.data).localeCompare(String(y.data)));
  const avals = tent.filter(t => t.faseId === FASE_AVALIACAO && Array.isArray(t.respostas) && t.respostas.length);
  const aval = avals[0] || null;   // a PRIMEIRA tentativa é a medida da pesquisa
  const jogo = tent.filter(t => t.faseId !== FASE_AVALIACAO);
  const resp = jogo.flatMap(t => (Array.isArray(t.respostas) ? t.respostas : []));
  const taxa = rs => (rs.length ? rs.filter(r => r.acertou).length / rs.length * 100 : NaN);
  const comp = {};
  COMPETENCIAS.forEach(c => {
    const rs = resp.filter(r => COMPETENCIA_DO_TEMA[r.tema] === c.id);
    const ini = rs.slice(0, 5), fim = rs.length > 5 ? rs.slice(Math.max(5, rs.length - 5)) : [];
    const ra = aval ? aval.respostas.find(r => r.competencia === c.id) : null;
    comp[c.id] = { n: rs.length, inicio: taxa(ini), fim: taxa(fim), aval: ra ? (ra.acertou ? 100 : 0) : NaN };
  });
  const p = pesquisaDe(a), r = p?.respostas || {};
  const mediaBloco = id => { const b = BLOCOS_LIKERT.find(x => x.id === id); const vs = b.itens.map(i => r[i.id]).filter(Number.isFinite); return vs.length === b.itens.length ? Est.media(vs) : NaN; };
  const antes = TOPICOS_SABER.map(t => r[`${t.id}_antes`]), agora = TOPICOS_SABER.map(t => r[`${t.id}_agora`]);
  const completo = antes.every(Number.isFinite) && agora.every(Number.isFinite);
  return {
    a, p, r, participa: p?.participa === true, enviou: !!p?.enviadoEm, recusou: p?.participa === false,
    aval, notaAval: aval ? aval.acertos / aval.total * 100 : NaN, tentativasAval: avals.length,
    comp, nResp: resp.length,
    inicioGeral: taxa(resp.slice(0, 15)), fimGeral: resp.length >= 30 ? taxa(resp.slice(-15)) : NaN, acertoJogo: taxa(resp),
    inicioComp: Est.media(COMPETENCIAS.map(c => comp[c.id].inicio).filter(isFinite)),
    xp: xpTotal(a), fases: fasesConcluidas(a), dias: new Set(tent.map(t => chaveDia(new Date(t.data)))).size,
    blocos: Object.fromEntries(BLOCOS_LIKERT.map(b => [b.id, mediaBloco(b.id)])),
    saberAntes: completo ? Est.media(antes) : NaN, saberAgora: completo ? Est.media(agora) : NaN,
    preenchidas: Object.keys(r).length,
  };
}

/* ---------------- ESTADO DA SEÇÃO NO PAINEL ---------------- */
let abaAnalise = 'resumo', soParticipantes = true, anonimizar = false, perguntaAberta = 'O1', buscaAberta = '';
let codigosPesquisa = new Map();
function montarCodigos() {
  codigosPesquisa = new Map();
  const todos = Object.values(painelDados.alunos).sort((x, y) => nomeTurma(x.turma).localeCompare(nomeTurma(y.turma)) || x.nome.localeCompare(y.nome, 'pt-BR'));
  const cont = {};
  todos.forEach(a => {
    const t = turmaOficial(a.turma), pre = t ? t.slice(-1).toUpperCase() : 'X';
    cont[pre] = (cont[pre] || 0) + 1;
    codigosPesquisa.set(a.id, `${pre}${String(cont[pre]).padStart(2, '0')}`);
  });
}
const codigoDe = a => codigosPesquisa.get(a.id) || '?';
const quemE = a => (anonimizar ? `Estudante ${codigoDe(a)}` : `${esc(a.nome)} <small class="an-cod">${codigoDe(a)}</small>`);

function analisarTurma() {
  montarCodigos();
  const todos = alunosFiltrados().map(perfilPesquisa);
  const base = soParticipantes ? todos.filter(x => x.participa) : todos;
  const responderam = base.filter(x => x.enviou && x.participa);
  return { todos, base, responderam };
}

/* ---------------- GRÁFICOS (HTML/SVG simples) ---------------- */
const COR_ANTES = '#eb6834', COR_DEPOIS = '#2a78d6';
const CORES_LIKERT = ['#c0392b', '#f0a3ae', '#e7e5e0', '#9cc3ef', '#2a78d6'];
function barraH(rotulo, v, extra = '', max = 100) {
  return `<div class="an-barra"><span class="an-rot">${rotulo}</span><span class="an-trilho"><i style="width:${isFinite(v) ? Math.max(0.5, v / max * 100) : 0}%"></i></span><b>${extra || (isFinite(v) ? fpc(v) : '–')}</b></div>`;
}
// Haltere: ponto de antes, ponto de depois e a linha entre eles (escala 0–max).
function haltere(rotulo, antes, depois, max, fmt, extra = '') {
  const pos = v => `${(v / max * 100).toFixed(1)}%`;
  const ok = isFinite(antes) && isFinite(depois);
  return `<div class="an-haltere"><span class="an-rot">${rotulo}</span>
    <span class="an-hal-trilho">${ok ? `<i class="an-hal-linha ${depois >= antes ? 'sobe' : 'desce'}" style="left:${pos(Math.min(antes, depois))};width:${(Math.abs(depois - antes) / max * 100).toFixed(1)}%"></i>
      <i class="an-ponto antes" style="left:${pos(antes)}" title="Antes: ${fmt(antes)}"></i><i class="an-ponto depois" style="left:${pos(depois)}" title="Depois: ${fmt(depois)}"></i>` : ''}</span>
    <span class="an-hal-val"><span style="color:${COR_ANTES}">${fmt(antes)}</span> → <b style="color:${COR_DEPOIS}">${fmt(depois)}</b>${extra}</span></div>`;
}
const legendaAntesDepois = (a = 'Antes', d = 'Depois') => `<div class="an-legenda"><span><i style="background:${COR_ANTES}"></i>${a}</span><span><i style="background:${COR_DEPOIS}"></i>${d}</span></div>`;
function likertDivergente(texto, contagem) {
  const n = Est.soma(contagem);
  if (!n) return `<div class="an-likert"><span class="an-rot">${texto}</span><span class="vazio">sem respostas</span></div>`;
  const ps = contagem.map(c => c / n * 100), concorda = ps[3] + ps[4];
  const media = Est.soma(contagem.map((c, i) => c * (i + 1))) / n;
  return `<div class="an-likert"><span class="an-rot">${texto}</span>
    <span class="an-lk-barra" role="img" aria-label="${ESCALA_ACORDO.map((e, i) => `${e.t}: ${f1(ps[i])}%`).join(', ')}">${ps.map((p, i) => (p ? `<i style="width:${p}%;background:${CORES_LIKERT[i]};color:${i === 0 || i === 4 ? '#fff' : '#0f172a'}" title="${ESCALA_ACORDO[i].t}: ${contagem[i]} (${f1(p)}%)">${p >= 9 ? `${Math.round(p)}%` : ''}</i>` : '')).join('')}</span>
    <span class="an-lk-num"><b>${f1(concorda)}%</b> concordam · média ${f2(media)} · n=${n}</span></div>`;
}
const legendaLikert = () => `<div class="an-legenda">${ESCALA_ACORDO.map((e, i) => `<span><i style="background:${CORES_LIKERT[i]}"></i>${e.t}</span>`).join('')}</div>`;
function dispersao(pts, rotX, rotY, maxY = 100) {
  if (pts.length < 2) return '<p class="vazio">Dados insuficientes para o gráfico.</p>';
  const W = 320, H = 210, x0 = 40, x1 = W - 10, y0 = 14, y1 = 172, maxX = Math.max(...pts.map(p => p.x)) || 1;
  const { passo, max } = escalaEixo(maxX, 5);
  const X = v => x0 + (x1 - x0) * v / max, Y = v => y1 - (y1 - y0) * v / maxY;
  let grade = '';
  for (let v = 0; v <= maxY; v += maxY / 4) grade += `<line x1="${x0}" x2="${x1}" y1="${Y(v)}" y2="${Y(v)}" class="g-grade"/><text x="${x0 - 5}" y="${Y(v) + 4}" class="g-eixo-rot">${num(v)}</text>`;
  for (let v = 0; v <= max; v += passo) grade += `<text x="${X(v)}" y="${y1 + 15}" class="g-cat" style="font-size:10px">${num(v)}</text>`;
  return `<figure class="graf"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${rotX} × ${rotY}">${grade}
    <line x1="${x0}" x2="${x1}" y1="${y1}" y2="${y1}" class="g-eixo"/><line x1="${x0}" x2="${x0}" y1="${y0}" y2="${y1}" class="g-eixo"/>
    ${pts.map(p => `<circle cx="${X(p.x).toFixed(1)}" cy="${Y(p.y).toFixed(1)}" r="5" fill="${COR_DEPOIS}" fill-opacity=".7" stroke="#fff" stroke-width="1.5"><title>${p.t}: ${num(p.x)} · ${f1(p.y)}</title></circle>`).join('')}
    <text x="${(x0 + x1) / 2}" y="${H - 4}" class="g-cat">${rotX}</text></svg><figcaption class="an-eixo-y">↑ ${rotY}</figcaption></figure>`;
}
function histograma(valores, k) {
  const cont = Array.from({ length: k + 1 }, (_, i) => valores.filter(v => v === i).length), mx = Math.max(1, ...cont);
  return `<div class="an-histo" role="img" aria-label="Distribuição de acertos">${cont.map((c, i) => `<div class="an-hcol" title="${i} acertos: ${c} estudantes"><small>${c || ''}</small><i style="height:${c / mx * 100}%"></i><span>${i}</span></div>`).join('')}</div>
    <p class="legenda">Número de estudantes por quantidade de acertos (de 0 a ${k}).</p>`;
}
const tabelaTestes = linhas => `<div class="tabela-rolagem"><table class="an-tabela"><thead><tr><th>Comparação</th><th>n</th><th>Antes</th><th>Depois</th><th>Melhoraram</th><th>z</th><th>p</th><th>r (efeito)</th></tr></thead><tbody>
  ${linhas.map(([nome, w, fmt]) => `<tr><td>${nome}</td><td>${w.nPares}</td><td>${fmt(w.mediaAntes)}</td><td>${fmt(w.mediaDepois)}</td><td>${w.melhoraram} de ${w.nPares}</td><td>${f2(w.z)}</td><td class="${signif(w.p) ? 'an-sig' : ''}">${fp(w.p)}${signif(w.p) ? ' *' : ''}</td><td>${f2(w.r)} ${textoEfeito(w.r) ? `<small>(${textoEfeito(w.r)})</small>` : ''}</td></tr>`).join('')}
  </tbody></table></div><p class="legenda">Teste de Wilcoxon pareado (bicaudal). * diferença estatisticamente significativa (p &lt; 0,05). r = |z| ÷ √n.</p>`;

/* ---------------- CÁLCULOS DO GRUPO ---------------- */
function calcularGrupo(G) {
  const comAval = G.base.filter(x => x.aval);
  const comp = COMPETENCIAS.map(c => {
    const ini = G.base.map(x => x.comp[c.id].inicio).filter(isFinite), fim = G.base.map(x => x.comp[c.id].fim).filter(isFinite);
    const av = comAval.map(x => x.comp[c.id].aval).filter(isFinite);
    const pares = G.base.filter(x => isFinite(x.comp[c.id].inicio) && isFinite(x.comp[c.id].aval)).map(x => [x.comp[c.id].inicio, x.comp[c.id].aval]);
    const preP = Est.media(pares.map(p => p[0])), posP = Est.media(pares.map(p => p[1]));
    return { c, inicio: Est.media(ini), nIni: ini.length, fim: Est.media(fim), aval: Est.media(av), nAval: av.length, pares: pares.length, preP, posP, g: Est.hake(preP, posP) };
  });
  const parGeral = G.base.filter(x => isFinite(x.inicioComp) && x.aval).map(x => [x.inicioComp, x.notaAval]);
  const curva = G.base.filter(x => isFinite(x.inicioGeral) && isFinite(x.fimGeral)).map(x => [x.inicioGeral, x.fimGeral]);
  const resp = G.responderam;
  const saber = TOPICOS_SABER.map(t => {
    const pares = resp.map(x => [x.r[`${t.id}_antes`], x.r[`${t.id}_agora`]]).filter(p => p.every(Number.isFinite));
    return { t, w: Est.wilcoxon(pares) };
  });
  const saberGeral = Est.wilcoxon(resp.filter(x => isFinite(x.saberAntes)).map(x => [x.saberAntes, x.saberAgora]));
  const likert = BLOCOS_LIKERT.map(b => {
    const itens = b.itens.map(i => ({ i, cont: [1, 2, 3, 4, 5].map(v => resp.filter(x => x.r[i.id] === v).length) }));
    const completos = resp.map(x => b.itens.map(i => x.r[i.id])).filter(l => l.every(Number.isFinite));
    const medias = resp.map(x => x.blocos[b.id]).filter(isFinite);
    return { b, itens, alfa: Est.cronbach(completos), nAlfa: completos.length, media: Est.media(medias), concordam: pct(medias.filter(m => m >= 4).length, medias.length) };
  });
  const escolhas = ESCOLHAS.map(e => ({ e, cont: e.opcoes.map(o => ({ o, n: resp.filter(x => (Array.isArray(x.r[e.id]) ? x.r[e.id].includes(o) : x.r[e.id] === o)).length })), n: resp.filter(x => x.r[e.id] !== undefined && (!Array.isArray(x.r[e.id]) || x.r[e.id].length)).length }));
  const nps = resp.map(x => x.r.NPS).filter(Number.isFinite);
  const npsInfo = { n: nps.length, prom: nps.filter(v => v >= 9).length, neut: nps.filter(v => v >= 7 && v <= 8).length, detr: nps.filter(v => v <= 6).length, media: Est.media(nps) };
  npsInfo.valor = nps.length ? (npsInfo.prom - npsInfo.detr) / nps.length * 100 : NaN;
  const cor = (rx, ry, lista) => { const l = lista.filter(x => isFinite(rx(x)) && isFinite(ry(x))); return Est.spearman(l.map(rx), l.map(ry)); };
  const correl = [
    ['XP total × nota na avaliação final', cor(x => x.xp, x => x.notaAval, comAval)],
    ['Fases concluídas × nota na avaliação final', cor(x => x.fases, x => x.notaAval, comAval)],
    ['Dias jogados × nota na avaliação final', cor(x => x.dias, x => x.notaAval, comAval)],
    ['Aprendizagem percebida (média) × nota na avaliação final', cor(x => x.blocos.aprendizagem, x => x.notaAval, resp.filter(x => x.aval))],
    ['Motivação (média) × XP total', cor(x => x.blocos.motivacao, x => x.xp, resp)],
    ['Tecnologia (média) × aprendizagem percebida (média)', cor(x => x.blocos.tecnologia, x => x.blocos.aprendizagem, resp)],
  ];
  const notas = comAval.map(x => x.notaAval);
  return { comAval, comp, wGeral: Est.wilcoxon(parGeral), wCurva: Est.wilcoxon(curva), saber, saberGeral, likert, escolhas, npsInfo, correl, notas };
}

/* ---------------- RESUMO EM TEXTO (para o TCC) ---------------- */
function textoResumo(G, R) {
  const N = G.todos.length, part = G.todos.filter(x => x.participa).length, env = G.responderam.length, rec = G.todos.filter(x => x.recusou).length;
  const p = [];
  p.push(`Público: ${N} estudantes${$('#painel-turma').value ? ` (${$('#painel-turma').selectedOptions[0].text})` : ''}. ${part} (${fpc(pct(part, N))}) aceitaram participar da pesquisa, ${rec} preferiram não participar, e ${env} (${fpc(pct(env, N))}) enviaram o questionário completo.${soParticipantes ? ' As análises abaixo consideram apenas quem aceitou participar.' : ' Atenção: as análises abaixo incluem também quem não aceitou participar.'}`);
  if (R.comAval.length) {
    const ord = R.comp.filter(c => isFinite(c.aval)).sort((a, b) => b.aval - a.aval);
    p.push(`Avaliação final (Prova do Farol, 12 questões, uma por competência): ${R.comAval.length} estudantes fizeram. Acerto médio de ${fpc(Est.media(R.notas))} (mediana ${fpc(Est.mediana(R.notas))}; desvio padrão ${f1(Est.dp(R.notas))} pontos percentuais). Maior domínio: ${ord.slice(0, 2).map(c => `${c.c.nome} (${fpc(c.aval)})`).join(' e ')}. Menor domínio: ${ord.slice(-2).reverse().map(c => `${c.c.nome} (${fpc(c.aval)})`).join(' e ')}.`);
  }
  if (R.wGeral.nPares) {
    const g = Est.hake(R.wGeral.mediaAntes, R.wGeral.mediaDepois);
    p.push(`Começo do jogo × avaliação final (mesmos estudantes, n = ${R.wGeral.nPares}): o acerto médio passou de ${fpc(R.wGeral.mediaAntes)} nas primeiras questões de cada competência para ${fpc(R.wGeral.mediaDepois)} na avaliação final (ganho normalizado de Hake g = ${f2(g)}). Teste de Wilcoxon pareado: z = ${f2(R.wGeral.z)}, ${pTxt(R.wGeral.p)}${signif(R.wGeral.p) ? `, diferença estatisticamente significativa (${textoEfeito(R.wGeral.r)})` : ', sem diferença estatisticamente significativa'}.`);
  }
  if (R.wCurva.nPares) p.push(`Curva de aprendizagem dentro do jogo (n = ${R.wCurva.nPares} estudantes com 30 ou mais respostas): acerto de ${fpc(R.wCurva.mediaAntes)} nas 15 primeiras respostas e ${fpc(R.wCurva.mediaDepois)} nas 15 últimas (Wilcoxon: ${pTxt(R.wCurva.p)}${signif(R.wCurva.p) ? ', significativo' : ''}).`);
  if (R.saberGeral.nPares) {
    const top = R.saber.filter(s => s.w.nPares).sort((a, b) => (b.w.mediaDepois - b.w.mediaAntes) - (a.w.mediaDepois - a.w.mediaAntes))[0];
    p.push(`Autoavaliação retrospectiva (escala de 1 a 5, n = ${R.saberGeral.nPares}): o conhecimento declarado subiu de ${f2(R.saberGeral.mediaAntes)} (antes do jogo) para ${f2(R.saberGeral.mediaDepois)} (agora); ${R.saberGeral.melhoraram} estudantes (${fpc(pct(R.saberGeral.melhoraram, R.saberGeral.nPares))}) relataram avanço (Wilcoxon: ${pTxt(R.saberGeral.p)}). Maior avanço percebido: "${top ? top.t.texto : '–'}".`);
  }
  if (G.responderam.length) {
    const it = id => { const l = R.likert.flatMap(b => b.itens).find(x => x.i.id === id); const n = Est.soma(l.cont); return pct(l.cont[3] + l.cont[4], n); };
    p.push(`Percepções: ${fpc(it('A1'))} concordam que o jogo ajudou a entender matemática financeira; ${fpc(it('A2'))} que aprenderam algo útil para o dia a dia; ${fpc(it('T1'))} que aprender pelo celular/computador ajudou mais do que só o caderno; ${fpc(it('M1'))} que o jogo aumentou a vontade de estudar matemática; ${fpc(it('M5'))} que se divertiram aprendendo.`);
    p.push(`Consistência interna das escalas (alfa de Cronbach): ${R.likert.map(l => `${l.b.nome} α = ${f2(l.alfa)} (${textoAlfa(l.alfa)})`).join('; ')}.`);
    const mot = R.escolhas[0].cont.slice().sort((a, b) => b.n - a.n).slice(0, 3);
    p.push(`O que mais motivou a jogar: ${mot.map(m => `${m.o} (${m.n})`).join(', ')}. Indicação do jogo (NPS, 0 a 10): média ${f1(R.npsInfo.media)}; NPS = ${f1(R.npsInfo.valor)}.`);
  }
  const sig = R.correl.filter(([, c]) => signif(c.p));
  if (sig.length) p.push(`Correlações de Spearman significativas: ${sig.map(([nome, c]) => `${nome} (ρ = ${f2(c.rho)}, ${textoRho(c.rho)}, ${pTxt(c.p)})`).join('; ')}.`);
  p.push('Cuidados na interpretação: não há grupo de controle; a autoavaliação mede percepção e não conhecimento; as questões do começo do jogo e da avaliação final são sorteadas do mesmo banco, mas não são idênticas; com amostras pequenas (n < 10) os testes têm pouco poder estatístico.');
  return p;
}

/* ---------------- RENDERIZAÇÃO ---------------- */
const ABAS_ANALISE = [
  { id: 'resumo', nome: '📋 Resumo' }, { id: 'avaliacao', nome: '📝 Avaliação' }, { id: 'saber', nome: '🔁 Antes × agora' },
  { id: 'opiniao', nome: '💬 Opiniões' }, { id: 'abertas', nome: '✍️ Respostas abertas' }, { id: 'quem', nome: '👥 Quem respondeu' },
];

function renderAnalise() {
  const el = $('#painel-pesquisa'); if (!el) return;
  const G = analisarTurma(), R = calcularGrupo(G);
  el.innerHTML = `<h3>📑 Pesquisa do TCC: análise dos resultados</h3>
    <p class="legenda">Dados da Prova do Farol (avaliação final), da Roda de Conversa (questionário) e do desempenho no jogo. Use o filtro de turma no alto do painel.</p>
    <div class="an-opcoes nao-imprimir">
      <label><input type="checkbox" id="an-so-part" ${soParticipantes ? 'checked' : ''}> Só quem aceitou participar da pesquisa</label>
      <label><input type="checkbox" id="an-anon" ${anonimizar ? 'checked' : ''}> Esconder nomes (usar códigos)</label>
    </div>
    <div class="an-abas nao-imprimir" role="tablist">${ABAS_ANALISE.map(a => `<button type="button" class="an-aba ${a.id === abaAnalise ? 'ativa' : ''}" data-an-aba="${a.id}" role="tab" aria-selected="${a.id === abaAnalise}">${a.nome}</button>`).join('')}</div>
    <div id="an-conteudo">${({ resumo: htmlAnResumo, avaliacao: htmlAnAvaliacao, saber: htmlAnSaber, opiniao: htmlAnOpiniao, abertas: htmlAnAbertas, quem: htmlAnQuem })[abaAnalise](G, R)}</div>
    <div class="botoes-painel nao-imprimir an-export">
      <button type="button" class="btn btn-secundario" data-an="csv">📊 Planilha completa da pesquisa (CSV)</button>
      <button type="button" class="btn btn-secundario" data-an="csv-abertas">✍️ Respostas abertas (CSV)</button>
      <button type="button" class="btn btn-secundario" data-an="dicionario">📖 Dicionário das variáveis (CSV)</button>
      <button type="button" class="btn btn-secundario" data-an="copiar">📋 Copiar o resumo em texto</button>
    </div>`;
  el.onclick = e => {
    const aba = e.target.closest('[data-an-aba]');
    if (aba) { abaAnalise = aba.dataset.anAba; renderAnalise(); return; }
    const ficha = e.target.closest('[data-ficha]');
    if (ficha) { abrirFichaPesquisa(ficha.dataset.ficha); return; }
    const perg = e.target.closest('[data-pergunta]');
    if (perg) { perguntaAberta = perg.dataset.pergunta; renderAnalise(); return; }
    const acao = e.target.closest('[data-an]')?.dataset.an;
    if (acao === 'csv') exportarPesquisa(G);
    if (acao === 'csv-abertas') exportarAbertas(G);
    if (acao === 'dicionario') exportarDicionario();
    if (acao === 'copiar') {
      const txt = textoResumo(G, R).join('\n\n');
      (navigator.clipboard?.writeText(txt) || Promise.reject()).then(() => toast('📋 Resumo copiado. Cole no seu documento.'), () => { prompt('Copie o resumo:', txt); });
    }
  };
  el.onchange = e => {
    if (e.target.id === 'an-so-part') { soParticipantes = e.target.checked; renderAnalise(); }
    if (e.target.id === 'an-anon') { anonimizar = e.target.checked; renderAnalise(); }
  };
  el.oninput = e => {
    if (e.target.id === 'an-busca') {
      buscaAberta = e.target.value;
      const q = normalizar(buscaAberta);
      el.querySelectorAll('.an-resposta').forEach(r => { r.hidden = q && !normalizar(r.textContent).includes(q); });
    }
  };
}

function htmlAnResumo(G, R) {
  const N = G.todos.length, part = G.todos.filter(x => x.participa).length, env = G.responderam.length;
  const aprend = R.likert.find(l => l.b.id === 'aprendizagem');
  return `<div class="tiles an-tiles">
      <div class="tile"><small>Estudantes</small><b>${N}</b></div>
      <div class="tile"><small>Aceitaram participar</small><b>${part}</b><span class="tile-extra">${fpc(pct(part, N))}</span></div>
      <div class="tile"><small>Enviaram o questionário</small><b>${env}</b><span class="tile-extra">${fpc(pct(env, N))}</span></div>
      <div class="tile"><small>Fizeram a avaliação final</small><b>${R.comAval.length}</b><span class="tile-extra">média ${fpc(Est.media(R.notas))}</span></div>
      <div class="tile"><small>Aprendizagem percebida</small><b>${f2(aprend.media)}</b><span class="tile-extra">de 1 a 5 · ${fpc(aprend.concordam)} concordam</span></div>
      <div class="tile"><small>Conhecimento declarado</small><b>${f2(R.saberGeral.mediaAntes)} → ${f2(R.saberGeral.mediaDepois)}</b><span class="tile-extra">antes → agora (1 a 5)</span></div>
    </div>
    <h4 class="an-sub">Principais resultados</h4>
    <div class="an-texto">${textoResumo(G, R).map(t => `<p>${esc(t)}</p>`).join('')}</div>
    <details class="an-metodo"><summary>📐 Como cada número é calculado (para a metodologia do TCC)</summary>
      <ul>
        <li><b>Avaliação final (Prova do Farol):</b> 12 questões de múltipla escolha, uma por competência (${COMPETENCIAS.map(c => c.nome).join(', ')}), sorteadas do banco do jogo, de preferência no nível médio. Vale a <b>primeira</b> tentativa de cada estudante.</li>
        <li><b>Começo do jogo:</b> para cada competência, a porcentagem de acerto nas <b>5 primeiras</b> respostas do estudante sobre aquele assunto, fora da avaliação final. <b>Fim do jogo:</b> as 5 últimas respostas (quando há mais de 5).</li>
        <li><b>Ganho normalizado de Hake:</b> g = (depois − antes) ÷ (100 − antes). Até 0,3 é baixo, de 0,3 a 0,7 é médio e acima de 0,7 é alto.</li>
        <li><b>Curva de aprendizagem:</b> acerto nas 15 primeiras × 15 últimas respostas no jogo (só quem tem 30 respostas ou mais).</li>
        <li><b>Antes × agora:</b> autoavaliação retrospectiva (o estudante marca, no fim, quanto sabia antes e quanto sabe agora, de 1 a 5).</li>
        <li><b>Testes:</b> Wilcoxon dos postos sinalizados (pareado, aproximação normal com correção de empates e de continuidade); tamanho de efeito r = |z| ÷ √n (0,1 pequeno, 0,3 médio, 0,5 grande). Correlação de Spearman (ρ) com teste t. Nível de significância de 5%.</li>
        <li><b>Escalas Likert:</b> 1 = discordo totalmente a 5 = concordo totalmente; % de concordância = respostas 4 e 5. Consistência interna pelo alfa de Cronbach (≥ 0,7 aceitável).</li>
        <li><b>NPS:</b> % de notas 9–10 menos % de notas 0–6.</li>
        <li><b>Ética:</b> o questionário começa com o assentimento do estudante (pode recusar sem prejuízo no jogo). Por padrão, as análises usam só quem aceitou. As planilhas podem sair com códigos no lugar dos nomes.</li>
      </ul></details>`;
}

function htmlAnAvaliacao(G, R) {
  if (!R.comAval.length && !G.base.some(x => x.nResp)) return '<p class="vazio">Ainda não há dados de desempenho para analisar.</p>';
  const notas12 = R.comAval.map(x => x.aval.acertos);
  const pts = R.comAval.map(x => ({ x: x.xp, y: x.notaAval, t: anonimizar ? codigoDe(x.a) : x.a.nome }));
  return `<h4 class="an-sub">Notas na avaliação final <small>${R.comAval.length} estudantes · média ${fpc(Est.media(R.notas))} · mediana ${fpc(Est.mediana(R.notas))} · DP ${f1(Est.dp(R.notas))}</small></h4>
    ${R.comAval.length ? histograma(notas12, 12) : '<p class="vazio">Ninguém fez a avaliação final ainda.</p>'}
    <h4 class="an-sub">Acerto por competência: começo do jogo → avaliação final</h4>
    ${legendaAntesDepois('Começo do jogo (5 primeiras respostas)', 'Avaliação final')}
    <div class="an-halteres">${R.comp.map(c => haltere(c.c.nome, c.inicio, c.aval, 100, fpc, isFinite(c.g) ? ` <small>g = ${f2(c.g)}</small>` : '')).join('')}</div>
    <div class="tabela-rolagem"><table class="an-tabela"><thead><tr><th>Competência</th><th>Começo do jogo</th><th>Fim do jogo</th><th>Avaliação final</th><th>Pares</th><th>Ganho g (pareado)</th></tr></thead><tbody>
      ${R.comp.map(c => `<tr><td>${c.c.id} · ${c.c.nome}</td><td>${fpc(c.inicio)} <small>(n=${c.nIni})</small></td><td>${fpc(c.fim)}</td><td>${fpc(c.aval)} <small>(n=${c.nAval})</small></td><td>${c.pares}</td><td>${f2(c.g)}</td></tr>`).join('')}
    </tbody></table></div>
    <h4 class="an-sub">Testes estatísticos</h4>
    ${tabelaTestes([['Começo do jogo × avaliação final (acerto médio por estudante)', R.wGeral, fpc], ['15 primeiras × 15 últimas respostas no jogo', R.wCurva, fpc]])}
    <h4 class="an-sub">Engajamento × resultado</h4>
    <div class="an-dispersao">${dispersao(pts, 'XP total no jogo', 'Nota na avaliação final (%)')}</div>
      <div class="tabela-rolagem"><table class="an-tabela"><thead><tr><th>Correlação (Spearman)</th><th>n</th><th>ρ</th><th>p</th><th>Leitura</th></tr></thead><tbody>
        ${R.correl.map(([nome, c]) => `<tr><td>${nome}</td><td>${c.n}</td><td>${f2(c.rho)}</td><td class="${signif(c.p) ? 'an-sig' : ''}">${fp(c.p)}${signif(c.p) ? ' *' : ''}</td><td>${textoRho(c.rho)}</td></tr>`).join('')}
      </tbody></table></div>`;
}

function htmlAnSaber(G, R) {
  if (!G.responderam.length) return '<p class="vazio">Ninguém enviou o questionário ainda.</p>';
  return `<p class="legenda">Autoavaliação retrospectiva: no fim do jogo, cada estudante marcou quanto sabia ANTES e quanto sabe AGORA (1 = nada, 5 = muito bem).</p>
    ${legendaAntesDepois('Antes do jogo', 'Agora')}
    <div class="an-halteres">${R.saber.map(s => haltere(s.t.texto, s.w.mediaAntes, s.w.mediaDepois, 5, f2, ` <small>${fpc(pct(s.w.melhoraram, s.w.nPares))} melhoraram</small>`)).join('')}
      ${haltere('<b>Média geral</b>', R.saberGeral.mediaAntes, R.saberGeral.mediaDepois, 5, f2)}</div>
    ${tabelaTestes([...R.saber.map(s => [s.t.texto, s.w, f2]), ['<b>Média dos 9 assuntos</b>', R.saberGeral, f2]])}`;
}

function htmlAnOpiniao(G, R) {
  if (!G.responderam.length) return '<p class="vazio">Ninguém enviou o questionário ainda.</p>';
  const n = R.npsInfo;
  return `${legendaLikert()}
    ${R.likert.map(l => `<h4 class="an-sub">${l.b.icone} ${l.b.nome} <small>média ${f2(l.media)} · α de Cronbach ${f2(l.alfa)} (${textoAlfa(l.alfa)}, n=${l.nAlfa})</small></h4>
      ${l.itens.map(x => likertDivergente(`${x.i.id}. ${x.i.texto}`, x.cont)).join('')}`).join('')}
    ${R.escolhas.map(x => `<h4 class="an-sub">${x.e.texto} <small>n=${x.n}</small></h4>
      ${x.cont.slice().sort((a, b) => (x.e.max ? b.n - a.n : 0)).map(c => barraH(esc(c.o), pct(c.n, x.n), `${c.n} (${fpc(pct(c.n, x.n))})`)).join('')}`).join('')}
    <h4 class="an-sub">Indicaria o jogo para um amigo? (0 a 10) <small>n=${n.n} · média ${f1(n.media)}</small></h4>
    <div class="an-nps"><span style="flex:${n.detr || 0.0001}" class="detr">Detratores (0–6): ${n.detr}</span><span style="flex:${n.neut || 0.0001}" class="neut">Neutros (7–8): ${n.neut}</span><span style="flex:${n.prom || 0.0001}" class="prom">Promotores (9–10): ${n.prom}</span></div>
    <p class="an-nps-valor">NPS = <b>${f1(n.valor)}</b> <small>(de −100 a +100)</small></p>`;
}

/* ---------------- RESPOSTAS ABERTAS ---------------- */
const PARADAS = new Set('a o as os e de da do das dos um uma uns umas que em no na nos nas por para pra pro com sem se nao sim mais mas muito muita muitos muitas como quando onde porque pois ja eu me meu minha meus minhas voce voces ele ela eles elas isso isto esse essa este esta esses essas aquele aquela ao aos à às mesmo tambem so sobre entre ate ter tem tinha ser foi era sao estou esta estava fazer faz fiz ou nem lo la le nada tudo coisa coisas algo alguma algum vai vou ir muito bem mal tipo tava ta né ne aí ai então entao assim quer queria gente gosto acho achei dinheiro jogo aprendi aprender aprendeu aprendemos todo toda todos todas agora sei saber sabia quanto quantos fazem fez pode posso podemos vamos vou vai tenho tem temos quando antes depois sempre nunca mesmo outra outro outras outros cada ainda porque pela pelo pelas pelos alguem nos ela dele dela deles'.split(' '));
const CATEGORIAS_TEXTO = [
  { nome: 'Poupar e guardar dinheiro', termos: ['poup', 'guard', 'econom', 'cofr', 'reserv', 'junt'] },
  { nome: 'Juros', termos: ['juro', 'compost', 'taxa', 'rend'] },
  { nome: 'Orçamento e planejamento', termos: ['planej', 'orcament', 'gast', 'conta', 'meta', 'anot', 'organiz', 'control'] },
  { nome: 'Consumo consciente', termos: ['consum', 'necessidad', 'desej', 'impuls', 'compar', 'pesquis', 'preco', 'pensar antes', 'penso antes'] },
  { nome: 'Golpes e segurança', termos: ['golpe', 'link', 'seguran', 'site', 'senha', 'pix', 'fals', 'desconfi', 'cadeado', 'https', 'mensage', 'fraud'] },
  { nome: 'Porcentagem e descontos', termos: ['porcent', 'desconto', '%', 'promoc', 'aument'] },
  { nome: 'Crédito e dívidas', termos: ['cartao', 'credit', 'divid', 'parcel', 'fatura', 'emprest', 'rotativ'] },
  { nome: 'Gráficos e dados', termos: ['grafic', 'tabela', 'dado', 'pizza', 'coluna'] },
  { nome: 'Tecnologia', termos: ['celular', 'tecnolog', 'internet', 'computador', 'aplicativ', 'digital', 'tela', 'online'] },
  { nome: 'Motivação e diversão', termos: ['divert', 'legal', 'gostei', 'motiv', 'ranking', 'loja', 'bau', 'diamant', 'moeda', 'compet', 'ofensiv', 'premio', 'patente', 'dinamic', 'interessant'] },
  { nome: 'Dificuldades e críticas', termos: ['dific', 'ruim', 'nao gostei', 'chato', 'cansat', 'demor', 'travou', 'bug', 'erro', 'confus', 'nao entendi'] },
];
// Um termo vale quando é o COMEÇO de uma palavra ("rend" pega "rendeu", mas não "aprendi").
// Termos com espaço (ex.: "nao gostei") valem como trecho da frase.
function categorizar(texto) {
  const t = ' ' + normalizar(texto).replace(/[^a-z0-9%]+/g, ' ') + ' ';
  return CATEGORIAS_TEXTO.filter(c => c.termos.some(k => (k === '%' ? t.includes('%') : t.includes(' ' + k)))).map(c => c.nome);
}
function palavrasFrequentes(textos, max = 15) {
  const cont = {}, forma = {};
  textos.forEach(t => {
    const vistas = new Set();
    (t.toLowerCase().match(/[a-zà-ú%]+/g) || []).forEach(w => {
      const k = normalizar(w);
      if (k.length < 3 || PARADAS.has(k) || vistas.has(k)) return;
      vistas.add(k); cont[k] = (cont[k] || 0) + 1; forma[k] ||= w;
    });
  });
  return Object.entries(cont).sort((a, b) => b[1] - a[1]).slice(0, max).map(([k, n]) => ({ w: forma[k], n }));
}

function htmlAnAbertas(G) {
  const resp = G.responderam, o = ABERTAS.find(x => x.id === perguntaAberta) || ABERTAS[0];
  const lista = resp.filter(x => String(x.r[o.id] || '').trim());
  const textos = lista.map(x => x.r[o.id]);
  const cats = CATEGORIAS_TEXTO.map(c => ({ c, n: lista.filter(x => categorizar(x.r[o.id]).includes(c.nome)).length })).filter(x => x.n).sort((a, b) => b.n - a.n);
  const pals = palavrasFrequentes(textos);
  return `<div class="an-perguntas">${ABERTAS.map(x => `<button type="button" class="at-chip ${x.id === o.id ? 'sel' : ''}" data-pergunta="${x.id}">${x.id}</button>`).join('')}</div>
    <h4 class="an-sub">${o.id}. ${o.texto} <small>${lista.length} de ${resp.length} responderam</small></h4>
    ${lista.length ? `<div class="an-duas">
      <div><p class="an-mini">Palavras que mais aparecem <small>(nº de estudantes)</small></p>${pals.map(p => barraH(esc(p.w), p.n, String(p.n), pals[0].n)).join('') || '<p class="vazio">–</p>'}</div>
      <div><p class="an-mini">Temas citados <small>(classificação automática por palavras-chave: confira lendo)</small></p>${cats.map(x => barraH(x.c.nome, pct(x.n, lista.length), `${x.n} (${fpc(pct(x.n, lista.length))})`)).join('') || '<p class="vazio">Nenhum tema reconhecido.</p>'}</div>
    </div>` : ''}
    <input type="search" id="an-busca" class="an-busca nao-imprimir" placeholder="🔎 Buscar nas respostas..." value="${esc(buscaAberta)}">
    <div class="an-respostas">${lista.length ? lista.map(x => {
      const comp = o.competencia ? x.comp[o.competencia].aval : NaN;
      return `<div class="an-resposta"><div class="an-resp-cab"><button type="button" class="pend-nome" data-ficha="${esc(x.a.id)}">${quemE(x.a)}</button>${tagTurma(x.a.turma)}
          ${isFinite(comp) ? `<span class="an-badge ${comp ? 'ok' : 'erro'}">${comp ? '✓ acertou' : '✗ errou'} ${COMPETENCIA_POR_ID[o.competencia].nome} na avaliação</span>` : ''}
          ${categorizar(x.r[o.id]).map(c => `<span class="an-cat">${c}</span>`).join('')}</div>
        <p>${esc(x.r[o.id]).replace(/\n/g, '<br>')}</p></div>`;
    }).join('') : '<p class="vazio">Nenhuma resposta para esta pergunta ainda.</p>'}</div>`;
}

function statusQuestionario(x) {
  if (x.enviou && x.participa) return { t: `✅ Enviado ${new Date(x.p.enviadoEm).toLocaleDateString('pt-BR')}`, o: 0 };
  if (x.recusou) return { t: '🙅 Não quis participar', o: 3 };
  if (x.participa) return { t: `✏️ Respondendo (${x.preenchidas} respostas)`, o: 1 };
  return { t: '⏳ Não começou', o: 2 };
}
function htmlAnQuem(G) {
  const lista = G.todos.slice().sort((x, y) => statusQuestionario(x).o - statusQuestionario(y).o || x.a.nome.localeCompare(y.a.nome, 'pt-BR'));
  return `<p class="legenda">Todos os estudantes do filtro de turma (inclusive quem não aceitou participar). Toque no nome para ver a ficha completa.</p>
    <div class="tabela-rolagem"><table class="an-tabela"><thead><tr><th>Estudante</th><th>Turma</th><th>Questionário</th><th>Avaliação final</th><th>Começo → fim do jogo</th><th>Fases</th><th>Dias jogados</th></tr></thead><tbody>
    ${lista.map(x => `<tr><td><button type="button" class="pend-nome" data-ficha="${esc(x.a.id)}">${quemE(x.a)}</button></td><td>${esc(nomeTurma(x.a.turma))}</td><td>${statusQuestionario(x).t}</td>
      <td>${x.aval ? `${x.aval.acertos}/${x.aval.total} (${fpc(x.notaAval)})${x.tentativasAval > 1 ? ` <small>${x.tentativasAval} tentativas</small>` : ''}` : '–'}</td>
      <td>${fpc(x.inicioGeral)} → ${fpc(x.fimGeral)}</td><td>${x.fases}</td><td>${x.dias}</td></tr>`).join('')}
    </tbody></table></div>`;
}

// Ficha individual: tudo de um estudante numa tela (bom para estudos de caso no TCC).
function abrirFichaPesquisa(id) {
  const a = painelDados.alunos[id]; if (!a) return;
  const x = perfilPesquisa(a), r = x.r;
  abrirModal(`<div class="an-ficha">
    <h2>📄 ${anonimizar ? `Estudante ${codigoDe(a)}` : esc(a.nome)}</h2>
    <p>${tagTurma(a.turma)} · código ${codigoDe(a)} · ${x.fases} fases · ${x.xp} XP · ${x.dias} dias jogados · ${statusQuestionario(x).t}</p>
    <h3 class="perfil-secao">📝 Avaliação final</h3>
    ${x.aval ? `<p>${x.aval.acertos} de ${x.aval.total} (${fpc(x.notaAval)}) em ${new Date(x.aval.data).toLocaleDateString('pt-BR')}</p>
      <ul class="an-ficha-comp">${COMPETENCIAS.map(c => `<li class="${x.comp[c.id].aval ? 'ok' : 'erro'}">${x.comp[c.id].aval ? '✅' : '❌'} ${c.nome} <small>começo do jogo: ${fpc(x.comp[c.id].inicio)}</small></li>`).join('')}</ul>` : '<p class="vazio">Ainda não fez.</p>'}
    ${x.p && (x.participa || !soParticipantes) ? `
      <h3 class="perfil-secao">🔁 Antes × agora</h3>
      <ul class="an-ficha-lista">${TOPICOS_SABER.map(t => `<li>${t.texto}: <b>${r[`${t.id}_antes`] ?? '–'} → ${r[`${t.id}_agora`] ?? '–'}</b></li>`).join('')}</ul>
      <h3 class="perfil-secao">💬 Escalas (1 a 5)</h3>
      <ul class="an-ficha-lista">${ITENS_LIKERT.map(i => `<li>${i.id}. ${i.texto} <b>${r[i.id] ? `${r[i.id]} · ${ESCALA_ACORDO[r[i.id] - 1].t}` : '–'}</b></li>`).join('')}</ul>
      <h3 class="perfil-secao">☑️ Escolhas</h3>
      <ul class="an-ficha-lista">${ESCOLHAS.map(e => `<li>${e.texto} <b>${Array.isArray(r[e.id]) ? r[e.id].map(esc).join(', ') : esc(r[e.id] ?? '–')}</b></li>`).join('')}<li>Indicaria o jogo (0 a 10): <b>${r.NPS ?? '–'}</b></li></ul>
      <h3 class="perfil-secao">✍️ Respostas abertas</h3>
      ${ABERTAS.map(o => `<p class="pq-minha"><b>${o.id}. ${o.texto}</b><br>${r[o.id] ? esc(r[o.id]).replace(/\n/g, '<br>') : '<i>(em branco)</i>'}</p>`).join('')}`
      : `<p class="vazio">${x.recusou ? 'O estudante escolheu não participar da pesquisa.' : 'Sem questionário.'}</p>`}
    <button class="btn btn-texto" onclick="fecharModal()">Fechar</button></div>`);
}

/* ---------------- EXPORTAÇÃO ---------------- */
const colunasPesquisa = () => [
  'codigo', 'nome', 'turma', 'participa', 'questionario_enviado_em', 'fases_concluidas', 'xp_total', 'dias_jogados', 'respostas_no_jogo', 'acerto_no_jogo_pct',
  'acerto_15_primeiras_pct', 'acerto_15_ultimas_pct', 'acerto_comeco_competencias_pct', 'avaliacao_data', 'avaliacao_acertos', 'avaliacao_pct', 'avaliacao_tentativas',
  ...COMPETENCIAS.flatMap(c => [`${c.id}_comeco_pct`, `${c.id}_fim_pct`, `${c.id}_avaliacao`]),
  ...TOPICOS_SABER.flatMap(t => [`${t.id}_antes`, `${t.id}_agora`]),
  ...ITENS_LIKERT.map(i => i.id), ...BLOCOS_LIKERT.map(b => `media_${b.id}`),
  ...ESCOLHAS.map(e => e.id), 'NPS', ...ABERTAS.map(o => o.id),
];
function linhaPesquisa(x) {
  const r = x.r, n = v => (isFinite(v) ? String(Math.round(v * 10) / 10).replace('.', ',') : ''), d = s => (s ? new Date(s).toLocaleString('pt-BR') : '');
  const usa = x.participa || !soParticipantes;
  return [
    codigoDe(x.a), anonimizar ? '' : x.a.nome, nomeTurma(x.a.turma), x.participa ? 'sim' : x.recusou ? 'não' : 'sem resposta', d(x.p?.enviadoEm), x.fases, x.xp, x.dias, x.nResp, n(x.acertoJogo),
    n(x.inicioGeral), n(x.fimGeral), n(x.inicioComp), d(x.aval?.data), x.aval ? x.aval.acertos : '', n(x.notaAval), x.tentativasAval,
    ...COMPETENCIAS.flatMap(c => [n(x.comp[c.id].inicio), n(x.comp[c.id].fim), isFinite(x.comp[c.id].aval) ? (x.comp[c.id].aval ? 1 : 0) : '']),
    ...TOPICOS_SABER.flatMap(t => (usa ? [r[`${t.id}_antes`] ?? '', r[`${t.id}_agora`] ?? ''] : ['', ''])),
    ...ITENS_LIKERT.map(i => (usa ? r[i.id] ?? '' : '')), ...BLOCOS_LIKERT.map(b => (usa ? n(x.blocos[b.id]) : '')),
    ...ESCOLHAS.map(e => (usa ? (Array.isArray(r[e.id]) ? r[e.id].join(' | ') : r[e.id] ?? '') : '')), usa ? r.NPS ?? '' : '',
    ...ABERTAS.map(o => (usa ? r[o.id] ?? '' : '')),
  ];
}
function exportarPesquisa(G) {
  const lista = soParticipantes ? G.todos.filter(x => x.participa) : G.todos;
  baixar(`pesquisa-tcc-${anonimizar ? 'anonima-' : ''}${hoje()}.csv`, csv([colunasPesquisa(), ...lista.map(linhaPesquisa)]), 'text/csv;charset=utf-8');
}
function exportarAbertas(G) {
  const linhas = [['codigo', 'nome', 'turma', 'pergunta', 'enunciado', 'resposta', 'temas_automaticos', 'acertou_competencia_na_avaliacao']];
  G.responderam.forEach(x => ABERTAS.forEach(o => {
    const t = String(x.r[o.id] || '').trim(); if (!t) return;
    const c = o.competencia ? x.comp[o.competencia].aval : NaN;
    linhas.push([codigoDe(x.a), anonimizar ? '' : x.a.nome, nomeTurma(x.a.turma), o.id, o.texto, t, categorizar(t).join(' | '), isFinite(c) ? (c ? 'sim' : 'não') : '']);
  }));
  baixar(`respostas-abertas-${anonimizar ? 'anonimas-' : ''}${hoje()}.csv`, csv(linhas), 'text/csv;charset=utf-8');
}
function exportarDicionario() {
  const l = [['variavel', 'descricao', 'valores']];
  const add = (v, d, val = '') => l.push([v, d, val]);
  add('codigo', 'Código do estudante (letra da turma + número)'); add('participa', 'Aceitou participar da pesquisa', 'sim / não / sem resposta');
  add('acerto_15_primeiras_pct', 'Acerto (%) nas 15 primeiras respostas no jogo'); add('acerto_15_ultimas_pct', 'Acerto (%) nas 15 últimas respostas no jogo (só com 30+ respostas)');
  add('acerto_comeco_competencias_pct', 'Média, entre as competências, do acerto nas 5 primeiras respostas de cada uma');
  add('avaliacao_pct', 'Acerto (%) na primeira tentativa da Prova do Farol (12 questões)');
  COMPETENCIAS.forEach(c => { add(`${c.id}_comeco_pct`, `${c.nome}: acerto nas 5 primeiras respostas do jogo`, '0 a 100'); add(`${c.id}_fim_pct`, `${c.nome}: acerto nas 5 últimas respostas do jogo`, '0 a 100'); add(`${c.id}_avaliacao`, `${c.nome}: acertou a questão da avaliação final`, '1 = sim, 0 = não'); });
  TOPICOS_SABER.forEach(t => { add(`${t.id}_antes`, `Quanto sabia ANTES do jogo: ${t.texto}`, '1 = nada ... 5 = muito bem'); add(`${t.id}_agora`, `Quanto sabe AGORA: ${t.texto}`, '1 = nada ... 5 = muito bem'); });
  BLOCOS_LIKERT.forEach(b => { b.itens.forEach(i => add(i.id, `[${b.nome}] ${i.texto}`, '1 = discordo totalmente ... 5 = concordo totalmente')); add(`media_${b.id}`, `Média do bloco ${b.nome}`, '1 a 5'); });
  ESCOLHAS.forEach(e => add(e.id, e.texto, e.opcoes.join(' | ')));
  add('NPS', 'De 0 a 10, o quanto indicaria o jogo para um amigo', '0 a 10');
  ABERTAS.forEach(o => add(o.id, o.texto, 'texto livre'));
  baixar(`dicionario-variaveis-pesquisa-${hoje()}.csv`, csv(l), 'text/csv;charset=utf-8');
}
