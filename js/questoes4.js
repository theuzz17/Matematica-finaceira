/* =========================================================
   MUNDO 4 — FÁBRICA DOS GRÁFICOS
   Matemática financeira lida em gráficos: colunas, linhas, setores,
   pictogramas, tabelas de frequência, média, gráficos enganosos,
   orçamento, pesquisa e juros. Algumas questões pedem para o estudante
   MONTAR o gráfico (tipo 'montar'): ele arrasta as colunas, os pontos
   ou as fatias até os valores certos (ver graficos.js).
   ========================================================= */

const reais = v => 'R$ ' + num(v);
const graus = v => num(v) + '°';
const DIAS_SEM = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex'];
const DIAS_NOME = ['segunda', 'terça', 'quarta', 'quinta', 'sexta'];
const MESES_6 = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun'];
const MESES_NOME = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho'];
const soma = v => v.reduce((s, x) => s + x, 0);
const FMT_UNIDADE = { reais, pc: v => num(v) + '%', num };

// Escala "redonda" do eixo: no máximo 6 marcas.
function escalaEixo(max, marcas = 6) {
  for (const p of [1, 2, 5, 10, 20, 25, 50, 100, 200, 250, 500, 1000, 2000, 2500, 5000, 10000, 20000, 25000, 50000, 100000]) {
    if (Math.ceil(max / p) <= marcas) return { passo: p, max: Math.max(p, Math.ceil(max / p) * p) };
  }
  const p = 10 ** Math.ceil(Math.log10(max / marcas));
  return { passo: p, max: Math.ceil(max / p) * p };
}
// n valores diferentes entre si.
function diferentes(n, gerar) { for (;;) { const v = Array.from({ length: n }, gerar); if (new Set(v).size === n) return v; } }

/* ---------------- DESENHOS DOS GRÁFICOS ---------------- */
const legendaSeries = series => `<ul class="graf-legenda graf-legenda-lado">${series.map((s, k) => `<li><i style="background:${CORES_GRAF[k]}"></i>${s.nome}</li>`).join('')}</ul>`;

function marcasEixo(min, max, passo, Y, x0, x1, fmt) {
  let s = '';
  for (let v = min; v <= max + 1e-9; v += passo) {
    const y = Y(v).toFixed(1);
    s += `<line x1="${x0}" x2="${x1}" y1="${y}" y2="${y}" class="g-grade"/><text x="${x0 - 6}" y="${(+y + 4).toFixed(1)}" class="g-eixo-rot">${fmt(v)}</text>`;
  }
  return s;
}
const colunaPath = (x, y, larg, yBase) => {
  const r = Math.max(0, Math.min(4, yBase - y, larg / 2));
  return `M${x.toFixed(1)} ${yBase} V${(y + r).toFixed(1)} Q${x.toFixed(1)} ${y.toFixed(1)} ${(x + r).toFixed(1)} ${y.toFixed(1)} H${(x + larg - r).toFixed(1)} Q${(x + larg).toFixed(1)} ${y.toFixed(1)} ${(x + larg).toFixed(1)} ${(y + r).toFixed(1)} V${yBase}Z`;
};

/* Colunas com eixo e escala. o.min > 0 corta o eixo (usado nas questões de gráfico enganoso).
   o.valores = false esconde os números em cima das colunas. o.linha = { v, r } desenha uma linha tracejada. */
function grafEixo(titulo, itens, o = {}) {
  const fmt = o.fmt || num, fmtEixo = o.fmtEixo || num, W = 320, H = 214, x0 = 46, x1 = W - 8, yTopo = 24, yBase = 176;
  const min = o.min || 0;
  const { passo, max } = o.max ? { passo: o.passo, max: o.max } : escalaEixo(Math.max(...itens.map(i => i.v)));
  const Y = v => yBase - (yBase - yTopo) * (v - min) / (max - min);
  const band = (x1 - x0) / itens.length, larg = Math.min(42, band * 0.6);
  const barras = itens.map((it, k) => {
    const x = x0 + band * k + (band - larg) / 2, y = Y(Math.max(min, it.v));
    return `<path d="${colunaPath(x, y, larg, yBase)}" fill="${it.cor || COR_SERIE}"><title>${it.r}: ${fmt(it.v)}</title></path>
      ${o.valores === false ? '' : `<text x="${(x + larg / 2).toFixed(1)}" y="${(y - 6).toFixed(1)}" class="g-valor">${fmt(it.v)}</text>`}
      <text x="${(x + larg / 2).toFixed(1)}" y="${yBase + 18}" class="g-cat">${it.r}</text>`;
  }).join('');
  const linha = o.linha ? `<line x1="${x0}" x2="${x1}" y1="${Y(o.linha.v).toFixed(1)}" y2="${Y(o.linha.v).toFixed(1)}" class="g-media"/>
    <text x="${x1}" y="${(Y(o.linha.v) - 5).toFixed(1)}" class="g-media-rot">${o.linha.r}</text>` : '';
  return `<figure class="graf">${tituloGraf(titulo)}<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Gráfico de colunas">${marcasEixo(min, max, passo, Y, x0, x1, fmtEixo)}${barras}${linha}
    <line x1="${x0}" x2="${x1}" y1="${yBase}" y2="${yBase}" class="g-eixo"/><line x1="${x0}" x2="${x0}" y1="${yTopo - 8}" y2="${yBase}" class="g-eixo"/></svg></figure>`;
}

/* Linhas com eixo começando no zero (ou em o.min). Uma ou duas séries (com legenda). */
function grafLinhaEixo(titulo, cats, series, o = {}) {
  const fmt = o.fmt || num, fmtEixo = o.fmtEixo || num, W = 320, H = 214, x0 = 46, x1 = W - 16, yTopo = 24, yBase = 176;
  const min = o.min || 0;
  const { passo, max } = o.max ? { passo: o.passo, max: o.max } : escalaEixo(Math.max(...series.flatMap(s => s.vs)));
  const X = k => x0 + 14 + (x1 - x0 - 28) * k / (cats.length - 1);
  const Y = v => yBase - (yBase - yTopo) * (v - min) / (max - min);
  const linhas = series.map((s, j) => {
    const cor = CORES_GRAF[j], pts = s.vs.map((v, k) => `${X(k).toFixed(1)},${Y(v).toFixed(1)}`).join(' ');
    const marcas = s.vs.map((v, k) => {
      const outro = series[1 - j]?.vs[k], embaixo = series.length > 1 && outro !== undefined && v < outro;
      return `<circle cx="${X(k).toFixed(1)}" cy="${Y(v).toFixed(1)}" r="4.5" fill="${cor}" stroke="#fff" stroke-width="2"><title>${s.nome ? s.nome + ' · ' : ''}${cats[k]}: ${fmt(v)}</title></circle>
        ${o.valores === false ? '' : `<text x="${X(k).toFixed(1)}" y="${(Y(v) + (embaixo ? 19 : -10)).toFixed(1)}" class="g-valor g-valor-p">${fmt(v)}</text>`}`;
    }).join('');
    return `<polyline points="${pts}" fill="none" stroke="${cor}" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>${marcas}`;
  }).join('');
  const rotulos = cats.map((c, k) => `<text x="${X(k).toFixed(1)}" y="${yBase + 18}" class="g-cat">${c}</text>`).join('');
  return `<figure class="graf">${tituloGraf(titulo)}<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Gráfico de linhas">${marcasEixo(min, max, passo, Y, x0, x1, fmtEixo)}
    <line x1="${x0}" x2="${x1}" y1="${yBase}" y2="${yBase}" class="g-eixo"/><line x1="${x0}" x2="${x0}" y1="${yTopo - 8}" y2="${yBase}" class="g-eixo"/>${linhas}${rotulos}</svg>
    ${series.length > 1 ? legendaSeries(series) : ''}</figure>`;
}

/* Colunas duplas: duas séries lado a lado em cada categoria (por exemplo, 8º A e 8º B). */
function grafDuplas(titulo, cats, series, o = {}) {
  const fmt = o.fmt || num, W = 320, H = 214, x0 = 40, x1 = W - 8, yTopo = 24, yBase = 176;
  const { passo, max } = escalaEixo(Math.max(...series.flatMap(s => s.vs)));
  const Y = v => yBase - (yBase - yTopo) * v / max;
  const band = (x1 - x0) / cats.length, larg = Math.min(22, band * 0.34);
  const barras = cats.map((c, k) => series.map((s, j) => {
    const x = x0 + band * k + band / 2 - larg - 1 + j * (larg + 2), y = Y(s.vs[k]);
    return `<path d="${colunaPath(x, y, larg, yBase)}" fill="${CORES_GRAF[j]}"><title>${s.nome} · ${c}: ${fmt(s.vs[k])}</title></path>
      <text x="${(x + larg / 2).toFixed(1)}" y="${(y - 5).toFixed(1)}" class="g-valor g-valor-p">${fmt(s.vs[k])}</text>`;
  }).join('') + `<text x="${(x0 + band * k + band / 2).toFixed(1)}" y="${yBase + 18}" class="g-cat">${c}</text>`).join('');
  return `<figure class="graf">${tituloGraf(titulo)}<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Gráfico de colunas duplas">${marcasEixo(0, max, passo, Y, x0, x1, num)}${barras}
    <line x1="${x0}" x2="${x1}" y1="${yBase}" y2="${yBase}" class="g-eixo"/></svg>${legendaSeries(series)}</figure>`;
}

/* Pictograma: cada ícone vale "valor". Meio ícone vale a metade. */
function iconesPicto(n, icone) {
  const cheios = Math.floor(n + 1e-9), parte = n - cheios;
  return `<span class="pi-ic">${icone}</span><wbr>`.repeat(cheios) + (parte > 0.01 ? `<span class="pi-ic pi-parte" style="--p:${parte.toFixed(2)}"><span>${icone}</span></span>` : '');
}
function grafPicto(titulo, linhas, icone, valor, o = {}) {
  const fmt = o.fmt || num;
  const legenda = o.legenda === undefined ? `Cada ${icone} = ${fmt(valor)}${o.meio === false ? '' : ` · meio ${icone} = ${fmt(valor / 2)}`}` : o.legenda;
  return `<figure class="graf graf-picto">${tituloGraf(titulo)}<table class="picto"><tbody>${linhas.map(l => `
    <tr><th scope="row">${l.r}</th><td class="pi-icones" aria-label="${fmt(l.v)}">${iconesPicto(l.v / valor, icone)}</td>${o.valores ? `<td class="pi-valor">${fmt(l.v)}</td>` : ''}</tr>`).join('')}</tbody></table>
    ${legenda ? `<p class="pi-legenda">${legenda}</p>` : ''}</figure>`;
}

/* Contagem com tracinhos: grupos de 5 (4 em pé e 1 atravessado). */
function tracinhos(n) {
  let s = '', x = 1;
  for (let g = 0; g < Math.floor(n / 5); g++) {
    for (let i = 0; i < 4; i++) s += `<line x1="${x + 2 + i * 4}" y1="2" x2="${x + 2 + i * 4}" y2="16"/>`;
    s += `<line x1="${x}" y1="14" x2="${x + 16}" y2="4"/>`;
    x += 22;
  }
  for (let i = 0; i < n % 5; i++) s += `<line x1="${x + 2 + i * 4}" y1="2" x2="${x + 2 + i * 4}" y2="16"/>`;
  const w = x + (n % 5) * 4 + 3;
  return `<svg class="tracinhos" viewBox="0 0 ${w} 18" width="${w}" height="18" role="img" aria-label="${n} tracinhos"><g stroke="#334155" stroke-width="2" stroke-linecap="round">${s}</g></svg>`;
}

/* ---------------- QUESTÕES DE MONTAR GRÁFICO ----------------
   spec: { grafico: 'colunas' | 'linhas' | 'setores' | 'picto', titulo, cats, alvo, inicio, fixos,
           passo (de quanto em quanto o valor anda), max, unidade: 'reais' | 'pc' | 'num', icone } */
function desenharMontagem(s, vs, titulo = s.titulo) {
  const fmt = FMT_UNIDADE[s.unidade] || num;
  if (s.grafico === 'setores') return grafSetores(titulo, s.cats.map((r, k) => ({ r, v: vs[k] })));
  if (s.grafico === 'picto') return grafPicto(titulo, s.cats.map((r, k) => ({ r, v: vs[k] })), s.icone, s.passo, { fmt, valores: true, meio: false });
  if (s.grafico === 'linhas') return grafLinhaEixo(titulo, s.cats, [{ nome: '', vs }], { fmt, max: s.max, passo: s.passoEixo });
  return grafEixo(titulo, s.cats.map((r, k) => ({ r, v: vs[k] })), { fmt, max: s.max, passo: s.passoEixo });
}

function QM(tema, nivel, texto, spec, explicacao, visual = '') {
  const s = { unidade: 'num', inicio: spec.alvo.map(() => 0), fixos: spec.alvo.map(() => false), ...spec };
  if (s.grafico === 'setores') { s.max = 100; s.unidade = 'pc'; }
  else if (s.grafico === 'picto') s.max = s.max || 10 * s.passo;
  else { const e = escalaEixo(s.max || Math.max(...s.alvo)); s.max = e.max; s.passoEixo = e.passo; }
  s.inicio = s.inicio.map((v, k) => (s.fixos[k] ? s.alvo[k] : v));
  return { tema, nivel, texto, explicacao, tipo: 'montar', montar: s, visual, gabarito: desenharMontagem(s, s.alvo, `${s.titulo} (gráfico certo)`) };
}

/* ---------------- CENÁRIOS ---------------- */
const CTX_SEMANA = [
  { t: 'Vendas da cantina da escola', o: 'quanto a cantina vendeu', e: '🥪' },
  { t: 'Vendas da barraca de tapioca', o: 'quanto a barraca de tapioca vendeu', e: '🫓' },
  { t: 'Arrecadação da rifa do 8º ano', o: 'quanto a turma arrecadou com a rifa', e: '🎟️' },
  { t: 'Vendas de picolé na praia', o: 'quanto o picolezeiro vendeu', e: '🍦' },
  { t: 'Vendas do carrinho de pipoca', o: 'quanto o pipoqueiro vendeu', e: '🍿' },
];
const CTX_TABELA = [
  { t: 'Lanches vendidos na cantina', cats: ['Suco', 'Coxinha', 'Bolo', 'Pipoca', 'Tapioca'], col: ['Lanche', 'Unidades'] },
  { t: 'Picolés vendidos por sabor', cats: ['Coco', 'Manga', 'Caju', 'Uva', 'Limão'], col: ['Sabor', 'Picolés'] },
  { t: 'Cadernos vendidos na papelaria', cats: ['Azul', 'Rosa', 'Preto', 'Verde', 'Roxo'], col: ['Cor', 'Cadernos'] },
  { t: 'Ingressos vendidos para a festa', cats: ['6º ano', '7º ano', '8º A', '8º B', '9º ano'], col: ['Turma', 'Ingressos'] },
];
const NOMES_LOJA = ['Tucano', 'Arara', 'Ipê', 'Caju', 'Jacarandá', 'Sabiá'];
const CTX_ORC = [
  { t: nome => `Orçamento da família de ${nome}`, cats: ['Moradia', 'Comida', 'Transporte', 'Lazer', 'Poupança'], renda: 'a renda da família', R: [1000, 1500, 2000, 2500, 3000] },
  { t: nome => `Como ${nome} usa a mesada`, cats: ['Lanche', 'Recarga', 'Jogos', 'Passeios', 'Poupança'], renda: 'a mesada', R: [100, 200, 300, 400] },
];

/* ---------------- FASE · GALPÃO DAS COLUNAS ---------------- */
const G_COLUNAS = [
  () => {
    const c = R.pick(CTX_SEMANA), vs = diferentes(5, () => 10 * R.int(2, 12)), k = R.int(0, 4);
    return QV(grafEixo(`${c.t} (R$)`, DIAS_SEM.map((r, i) => ({ r, v: vs[i] }))), 'Gráficos de colunas', 'facil',
      `${c.e} O gráfico de colunas mostra ${c.o} em cada dia da semana. Qual foi o valor da ${DIAS_NOME[k]}?`,
      vs[k], vs.filter((_, i) => i !== k), brl,
      `Procure a coluna da ${DIAS_NOME[k]} (${DIAS_SEM[k]}) e leia o número em cima dela: ${brl(vs[k])}.`);
  },
  () => {
    const c = R.pick(CTX_SEMANA), vs = diferentes(5, () => 20 * R.int(1, 6)), k = R.int(0, 4);
    return QV(grafEixo(`${c.t} (R$)`, DIAS_SEM.map((r, i) => ({ r, v: vs[i] })), { valores: false, max: 120, passo: 20 }), 'Gráficos de colunas', 'medio',
      `📏 Este gráfico não tem os números em cima das colunas: use a escala do eixo vertical (à esquerda). Qual foi o valor da ${DIAS_NOME[k]}?`,
      vs[k], [vs[k] + 10, vs[k] - 10, vs[(k + 1) % 5], vs[k] / 2], brl,
      `Siga o topo da coluna da ${DIAS_NOME[k]} até o eixo da esquerda: ela termina na linha do ${vs[k]}. O eixo vai de 20 em 20.`);
  },
  () => {
    const c = R.pick(CTX_SEMANA), vs = diferentes(5, () => 10 * R.int(2, 12));
    const mx = Math.max(...vs), mn = Math.min(...vs), d = mx - mn;
    return QV(grafEixo(`${c.t} (R$)`, DIAS_SEM.map((r, i) => ({ r, v: vs[i] }))), 'Gráficos de colunas', 'medio',
      `${c.e} Quanto o dia de MAIOR valor teve a mais que o dia de MENOR valor?`,
      d, [mx, mx + mn, d + 10, d - 10], brl,
      `Maior: ${DIAS_NOME[vs.indexOf(mx)]}, ${brl(mx)}. Menor: ${DIAS_NOME[vs.indexOf(mn)]}, ${brl(mn)}. Diferença: ${brl(mx)} − ${brl(mn)} = ${brl(d)}.`);
  },
  () => {
    const c = R.pick(CTX_SEMANA), vs = diferentes(5, () => 10 * R.int(2, 12)), t = soma(vs);
    return QV(grafEixo(`${c.t} (R$)`, DIAS_SEM.map((r, i) => ({ r, v: vs[i] }))), 'Gráficos de colunas', 'medio',
      `🧮 Quanto foi o total da semana inteira (de segunda a sexta)?`,
      t, [t - vs[0], t + 10, Math.max(...vs) * 5, t - 20], brl,
      `Somamos todas as colunas: ${vs.map(brl).join(' + ')} = ${brl(t)}.`);
  },
  () => {
    const c = R.pick(CTX_SEMANA), T = R.pick([200, 400, 500]), ps = porcentagens(5), vs = ps.map(p => p * T / 100), k = R.int(0, 4);
    return QV(grafEixo(`${c.t} (R$)`, DIAS_SEM.map((r, i) => ({ r, v: vs[i] }))), 'Gráficos de colunas', 'dificil',
      `${c.e} O total da semana foi ${brl(T)}. Que porcentagem desse total foi o valor da ${DIAS_NOME[k]}?`,
      ps[k], [vs[k], ps[k] + 5, ps[k] * 2, 100 - ps[k]], pc,
      `Parte ÷ todo × 100: ${brl(vs[k])} ÷ ${brl(T)} = ${num(vs[k] / T)}. × 100 = ${pc(ps[k])}.`);
  },
  () => {
    const c = R.pick(CTX_SEMANA);
    let vs, k, base, p;
    do {
      base = R.pick([40, 50, 80, 100, 120]); p = R.pick([10, 20, 25, 50, 75]); k = R.int(0, 3);
      vs = Array.from({ length: 5 }, () => 10 * R.int(2, 14));
      vs[k] = base; vs[k + 1] = base * (1 + p / 100);
    } while ((base * p) % 100 || new Set(vs).size < 5 || vs[k + 1] > 200);
    return QV(grafEixo(`${c.t} (R$)`, DIAS_SEM.map((r, i) => ({ r, v: vs[i] }))), 'Gráficos de colunas', 'dificil',
      `📈 Da ${DIAS_NOME[k]} para a ${DIAS_NOME[k + 1]}, o valor aumentou quantos por cento?`,
      p, [vs[k + 1] - base, p * 2, 100 + p, p / 2], pc,
      `Aumento: ${brl(vs[k + 1])} − ${brl(base)} = ${brl(vs[k + 1] - base)}. Em porcentagem do valor de antes: ${brl(vs[k + 1] - base)} ÷ ${brl(base)} × 100 = ${pc(p)}.`);
  },
  () => {
    const c = R.pick(CTX_TABELA), cats = R.shuffle(c.cats).slice(0, 4), alvo = diferentes(4, () => 10 * R.int(1, 9));
    return QM('Montar gráficos', 'medio',
      `🛠️ Monte o gráfico de colunas com os dados da tabela. Arraste o topo de cada coluna (ou use − e +) até o valor certo.`,
      { grafico: 'colunas', titulo: c.t, cats, alvo, passo: 10, max: 100 },
      `Cada coluna precisa ficar da altura do valor da tabela: ${cats.map((r, i) => `${r} = ${alvo[i]}`).join(', ')}.`,
      tabelaHTML(c.t, c.col, cats.map((r, i) => [r, String(alvo[i])])));
  },
  () => {
    const nome = R.pick(NOMES), a = R.pick([20, 40]), ter = 2 * a, qua = ter - 10 * R.int(1, 3), extra = 10 * R.int(1, 3), qui = a / 2 + extra;
    const alvo = [a, ter, qua, qui];
    return QM('Montar gráficos', 'dificil',
      `🧠 ${nome} anotou o gasto com lanche: na segunda, ${brl(a)}; na terça, o dobro da segunda; na quarta, ${brl(ter - qua)} a menos que na terça; na quinta, a metade da segunda mais ${brl(extra)}. Monte o gráfico de colunas.`,
      { grafico: 'colunas', titulo: `Gastos de ${nome} com lanche (R$)`, cats: DIAS_SEM.slice(0, 4), alvo, passo: 10, max: 100, unidade: 'reais' },
      `Seg: ${brl(a)}. Ter: 2 × ${brl(a)} = ${brl(ter)}. Qua: ${brl(ter)} − ${brl(ter - qua)} = ${brl(qua)}. Qui: ${brl(a)} ÷ 2 + ${brl(extra)} = ${brl(qui)}.`);
  },
  () => {
    const lojas = R.shuffle(NOMES_LOJA).slice(0, 4), vs = diferentes(4, () => 5 * R.int(2, 16)), k = vs.indexOf(Math.max(...vs));
    return QV(grafBarras('Celulares vendidos em novembro', lojas.map((r, i) => ({ r, v: vs[i] })), num), 'Gráficos de colunas', 'facil',
      '📱 No gráfico de barras, qual loja vendeu MAIS celulares?',
      `Loja ${lojas[k]}`, lojas.filter((_, i) => i !== k).map(l => `Loja ${l}`), txt,
      `A barra mais comprida é a da Loja ${lojas[k]}, com ${vs[k]} celulares. No gráfico de barras, quanto maior a barra, maior o valor.`);
  },
];

/* ---------------- FASE · ESTEIRA DAS LINHAS ---------------- */
const CTX_MESES = [
  { t: nome => `Saldo do cofrinho de ${nome} (R$)`, o: 'o saldo do cofrinho', e: '🐷' },
  { t: () => 'Preço do botijão de gás (R$)', o: 'o preço do botijão de gás', e: '🔥' },
  { t: nome => `Conta de luz da casa de ${nome} (R$)`, o: 'a conta de luz', e: '💡' },
  { t: () => 'Preço da cesta básica (R$)', o: 'o preço da cesta básica', e: '🛒' },
];
const linhaSimples = (c, nome, vs, o = {}) => grafLinhaEixo(c.t(nome), MESES_6.slice(0, vs.length), [{ nome: '', vs }], o);

const G_LINHAS = [
  () => {
    const c = R.pick(CTX_MESES), nome = R.pick(NOMES), tipo = R.pick(['sobe', 'desce', 'sobedesce']);
    const passos = diferentes(5, () => 10 * R.int(1, 6));
    let v = tipo === 'desce' ? 60 + soma(passos) : 40;
    const vs = [v];
    passos.forEach((p, k) => { v += tipo === 'sobe' || (tipo === 'sobedesce' && k < 2) ? p : -p; vs.push(v); });
    if (vs.some(x => x <= 0)) return G_LINHAS[0]();
    const RESP = { sobe: 'Aumentou todos os meses', desce: 'Diminuiu todos os meses', sobedesce: 'Aumentou até março e depois diminuiu' };
    return QV(linhaSimples(c, nome, vs, { fmt: num }), 'Gráficos de linhas', 'facil',
      `${c.e} O gráfico de linhas mostra ${c.o} de janeiro a junho. O que aconteceu com esse valor?`,
      RESP[tipo], [...Object.values(RESP).filter(r => r !== RESP[tipo]), 'Ficou sempre igual'], txt,
      `${EXPLICA_GRAF.linhas} Quando a linha sobe da esquerda para a direita, o valor aumentou; quando desce, diminuiu.`);
  },
  () => {
    const c = R.pick(CTX_MESES), nome = R.pick(NOMES), vs = diferentes(6, () => 10 * R.int(3, 15)), k = R.int(0, 5);
    return QV(linhaSimples(c, nome, vs), 'Gráficos de linhas', 'facil',
      `${c.e} Pelo gráfico, quanto era ${c.o} em ${MESES_NOME[k]}?`,
      vs[k], vs.filter((_, i) => i !== k), brl,
      `Procure o ponto acima de "${MESES_6[k]}" e leia o número: ${brl(vs[k])}.`);
  },
  () => {
    const c = R.pick(CTX_MESES), nome = R.pick(NOMES), inc = diferentes(5, () => 10 * R.int(1, 6));
    const vs = [50]; inc.forEach(d => vs.push(vs[vs.length - 1] + d));
    const k = inc.indexOf(Math.max(...inc)), par = j => `De ${MESES_NOME[j]} para ${MESES_NOME[j + 1]}`;
    return QV(linhaSimples(c, nome, vs), 'Gráficos de linhas', 'medio',
      `📈 Em que mudança de mês ${c.o} teve o MAIOR aumento?`,
      par(k), [0, 1, 2, 3, 4].filter(j => j !== k).map(par), txt,
      `O maior aumento é o trecho mais inclinado da linha: ${par(k).toLowerCase()} subiu ${brl(inc[k])} (de ${brl(vs[k])} para ${brl(vs[k + 1])}).`);
  },
  () => {
    const c = R.pick(CTX_MESES), nome = R.pick(NOMES);
    let vs, caiu;
    do { vs = diferentes(6, () => 10 * R.int(3, 14)); caiu = vs.filter((v, k) => k && v < vs[k - 1]).length; } while (caiu < 1 || caiu > 4);
    return QV(linhaSimples(c, nome, vs), 'Gráficos de linhas', 'medio',
      `📉 Em quantos meses ${c.o} DIMINUIU em relação ao mês anterior?`,
      caiu, [5 - caiu, caiu + 1, caiu - 1, 6], unid('mês', 'meses'),
      `Olhe cada trecho da linha: ela desce ${caiu} ${caiu === 1 ? 'vez' : 'vezes'} (${vs.map((v, k) => (k && v < vs[k - 1] ? `${MESES_6[k - 1]}→${MESES_6[k]}` : null)).filter(Boolean).join(', ')}). Em cada uma, o valor diminuiu.`);
  },
  () => {
    const c = R.pick(CTX_MESES), nome = R.pick(NOMES);
    let v0, p;
    do { v0 = R.pick([50, 80, 100, 120, 150, 200]); p = R.pick([10, 20, 25, 30, 40, 50]); } while ((v0 * p) % 100);
    const vf = v0 * (1 + p / 100), meio = [1, 2, 3, 4].map(() => 10 * Math.round((v0 + Math.random() * (vf - v0)) / 10));
    const vs = [v0, ...meio, vf];
    return QV(linhaSimples(c, nome, vs), 'Gráficos de linhas', 'dificil',
      `📈 De janeiro a junho, ${c.o} aumentou quantos por cento?`,
      p, [vf - v0, p / 2, p + 10, 100 + p], pc,
      `Janeiro: ${brl(v0)}. Junho: ${brl(vf)}. Aumento: ${brl(vf - v0)}. ${brl(vf - v0)} ÷ ${brl(v0)} × 100 = ${pc(p)}.`);
  },
  () => {
    const nome = R.pick(NOMES), v0 = 10 * R.int(2, 6), d = R.pick([10, 15, 20, 25]);
    const vs = [0, 1, 2, 3, 4].map(k => v0 + d * k), jun = v0 + 5 * d;
    return QV(linhaSimples(CTX_MESES[0], nome, vs), 'Gráficos de linhas', 'dificil',
      `🔮 ${nome} guarda sempre a mesma quantia por mês. Se continuar assim, quanto terá no cofrinho em junho?`,
      jun, [jun + d, vs[4], jun - 5, vs[4] * 2], brl,
      `Todo mês o saldo sobe ${brl(d)} (${brl(vs[1])} − ${brl(vs[0])}). Em maio tem ${brl(vs[4])}, então em junho: ${brl(vs[4])} + ${brl(d)} = ${brl(jun)}.`);
  },
  () => {
    const nome = R.pick(NOMES), s0 = R.pick([10, 20, 30]), d = R.pick([10, 20]), alvo = [0, 1, 2, 3, 4].map(k => s0 + d * k);
    return QM('Montar gráficos', 'medio',
      `🐷 ${nome} começou janeiro com ${brl(s0)} no cofrinho e guarda ${brl(d)} todo mês. Monte o gráfico de linhas do saldo: arraste cada ponto (ou use − e +) até o valor certo.`,
      { grafico: 'linhas', titulo: `Saldo do cofrinho de ${nome} (R$)`, cats: MESES_6.slice(0, 5), alvo, inicio: alvo.map(() => s0), fixos: [true, false, false, false, false], passo: 10, max: alvo[4] + 10, unidade: 'reais' },
      `Cada mês soma ${brl(d)}: ${alvo.map((v, k) => `${MESES_6[k]} ${brl(v)}`).join(', ')}. A linha sobe sempre a mesma altura porque o depósito é igual todo mês.`);
  },
  () => {
    const nome = R.pick(NOMES), b = R.pick([100, 150, 200]), fev = b * 1.2, corte = 10 * R.int(2, 5), mar = fev - corte, mai = b + 10 * R.int(1, 4);
    const alvo = [b, fev, mar, b, mai];
    return QM('Montar gráficos', 'dificil',
      `💡 A conta de luz da casa de ${nome} foi de ${brl(b)} em janeiro. Em fevereiro subiu 20%. Em março caiu ${brl(corte)}. Em abril voltou ao valor de janeiro, e em maio foi ${brl(mai - b)} mais cara que em janeiro. Monte o gráfico de linhas.`,
      { grafico: 'linhas', titulo: `Conta de luz da casa de ${nome} (R$)`, cats: MESES_6.slice(0, 5), alvo, inicio: alvo.map(() => b), fixos: [true, false, false, false, false], passo: 10, max: Math.max(...alvo) + 20, unidade: 'reais' },
      `Fev: 20% de ${brl(b)} = ${brl(b * 0.2)}, então ${brl(b)} + ${brl(b * 0.2)} = ${brl(fev)}. Mar: ${brl(fev)} − ${brl(corte)} = ${brl(mar)}. Abr: ${brl(b)}. Mai: ${brl(b)} + ${brl(mai - b)} = ${brl(mai)}.`);
  },
];

/* ---------------- FASE · RODA DOS SETORES ---------------- */
function orcamento(n) {
  const c = R.pick(CTX_ORC), nome = R.pick(NOMES), cats = [c.cats[0], c.cats[1], c.cats[3], c.cats[4]].slice(4 - n), ps = porcentagens(n);
  return { c, nome, titulo: c.t(nome), cats, ps, itens: cats.map((r, k) => ({ r, v: ps[k] })), R: R.pick(c.R) };
}

const G_SETORES = [
  () => {
    const o = orcamento(4), k = o.ps.indexOf(Math.max(...o.ps));
    return QV(grafSetores(o.titulo, o.itens), 'Gráficos de setores', 'facil',
      `🍕 No gráfico de setores, qual parte do orçamento é a MAIOR?`,
      o.cats[k], o.cats.filter((_, i) => i !== k), txt,
      `A maior fatia é ${o.cats[k]}, com ${o.ps[k]}%. ${EXPLICA_GRAF.setores}`);
  },
  () => {
    const o = orcamento(4), k = R.int(0, 3), v = o.R * o.ps[k] / 100;
    return QV(grafSetores(o.titulo, o.itens), 'Gráficos de setores', 'medio',
      `💵 ${o.c.renda[0].toUpperCase() + o.c.renda.slice(1)} é de ${brl(o.R)} por mês. Quantos reais vão para "${o.cats[k]}"?`,
      v, [o.ps[k], o.R - v, v * 2, o.R * o.ps[(k + 1) % 4] / 100], brl,
      `${o.ps[k]}% de ${brl(o.R)} = ${o.ps[k]}/100 × ${brl(o.R)} = ${brl(v)}.`);
  },
  () => {
    const o = orcamento(4), k = R.int(0, 3), outras = 100 - o.ps[k];
    return QV(grafSetores(o.titulo, o.itens.map((it, j) => ({ ...it, oculto: j === k }))), 'Gráficos de setores', 'medio',
      `🧩 A porcentagem de "${o.cats[k]}" apagou. Qual é ela?`,
      o.ps[k], [outras, o.ps[k] + 5, o.ps[k] + 10, Math.abs(o.ps[k] - 5)], fmtPc,
      `As fatias de um gráfico de setores somam 100%. As outras somam ${outras}%, então: 100% − ${outras}% = ${o.ps[k]}%.`);
  },
  () => {
    const o = orcamento(4), k = R.int(0, 3), g = 3.6 * o.ps[k];
    return QV(grafSetores(o.titulo, o.itens), 'Gráficos de setores', 'dificil',
      `📐 O círculo inteiro tem 360°. Quantos graus tem a fatia de "${o.cats[k]}"?`,
      g, [o.ps[k], g + 18, 360 - g, o.ps[k] * 3], graus,
      `100% do círculo = 360°, então 1% = 3,6°. ${o.ps[k]}% × 3,6° = ${graus(g)}.`);
  },
  () => {
    const o = orcamento(4), k = R.int(0, 3), v = o.R * o.ps[k] / 100;
    return Q('Gráficos de setores', 'dificil',
      `🧮 ${o.c.renda[0].toUpperCase() + o.c.renda.slice(1)} é de ${brl(o.R)} e ${brl(v)} vão para "${o.cats[k]}". No gráfico de setores, de quantos por cento deve ser essa fatia?`,
      o.ps[k], [v / 10, o.ps[k] + 5, 100 - o.ps[k], o.ps[k] * 2], pc,
      `Parte ÷ todo × 100: ${brl(v)} ÷ ${brl(o.R)} = ${num(v / o.R)}. × 100 = ${pc(o.ps[k])}.`);
  },
  () => {
    const o = orcamento(4);
    return QM('Montar gráficos', 'medio',
      '🍕 Monte o gráfico de setores com as porcentagens da tabela. Use − e + em cada fatia. Lembre: a pizza inteira tem 100%.',
      { grafico: 'setores', titulo: o.titulo, cats: o.cats, alvo: o.ps, passo: 5 },
      `Cada fatia recebe a porcentagem da tabela: ${o.cats.map((r, i) => `${r} ${o.ps[i]}%`).join(', ')}. Juntas, somam 100%.`,
      tabelaHTML(o.titulo, ['Parte', 'Porcentagem'], o.cats.map((r, i) => [r, o.ps[i] + '%'])));
  },
  () => {
    const o = orcamento(4), vs = o.ps.map(p => o.R * p / 100);
    return QM('Montar gráficos', 'dificil',
      `🧠 ${o.c.renda[0].toUpperCase() + o.c.renda.slice(1)} é de ${brl(o.R)}. A tabela mostra quanto vai para cada parte, em reais. Calcule as porcentagens e monte o gráfico de setores.`,
      { grafico: 'setores', titulo: o.titulo, cats: o.cats, alvo: o.ps, passo: 5 },
      `Para cada parte: valor ÷ ${brl(o.R)} × 100. ${o.cats.map((r, i) => `${r}: ${brl(vs[i])} → ${o.ps[i]}%`).join('; ')}.`,
      tabelaHTML(`${o.titulo} (R$)`, ['Parte', 'Valor'], o.cats.map((r, i) => [r, brl(vs[i])])));
  },
  () => {
    const o = orcamento(4), [a, b] = R.shuffle([0, 1, 2, 3]).slice(0, 2), s = o.ps[a] + o.ps[b];
    return QV(grafSetores(o.titulo, o.itens), 'Gráficos de setores', 'medio',
      `➕ Juntas, as fatias "${o.cats[a]}" e "${o.cats[b]}" ocupam que porcentagem do gráfico?`,
      s, [100 - s, Math.max(o.ps[a], o.ps[b]), s + 10, Math.abs(o.ps[a] - o.ps[b])], fmtPc,
      `É só somar: ${o.ps[a]}% + ${o.ps[b]}% = ${s}%.`);
  },
  () => {
    const o = orcamento(4), k = o.cats.length - 1, n = R.pick([3, 6, 12]), mes = o.R * o.ps[k] / 100;
    return QV(grafSetores(o.titulo, o.itens), 'Gráficos de setores', 'dificil',
      `🐷 ${o.c.renda[0].toUpperCase() + o.c.renda.slice(1)} é de ${brl(o.R)} por mês, e a fatia "Poupança" é guardada. Quanto será guardado em ${n} meses?`,
      mes * n, [mes, o.ps[k] * n, mes * (n - 1), o.R * n], brl,
      `Por mês: ${o.ps[k]}% de ${brl(o.R)} = ${brl(mes)}. Em ${n} meses: ${n} × ${brl(mes)} = ${brl(mes * n)}.`);
  },
];

/* ---------------- FASE · TEAR DOS PICTOGRAMAS ---------------- */
const CTX_PICTO = [
  { t: 'Quanto cada amigo guardou no cofrinho', icone: '🪙', fmt: brl, cats: () => R.shuffle(NOMES).slice(0, 4), valores: [5, 10, 20],
    q: c => `Quanto ${c} guardou`, mais: (a, b) => `Quanto ${a} guardou a mais que ${b}` },
  { t: 'Picolés vendidos por sabor', icone: '🍦', fmt: unid('picolé', 'picolés'), cats: () => R.shuffle(['Coco', 'Manga', 'Caju', 'Uva', 'Limão']).slice(0, 4), valores: [2, 10, 20],
    q: c => `Quantos picolés de ${c.toLowerCase()} foram vendidos`, mais: (a, b) => `Quantos picolés de ${a.toLowerCase()} foram vendidos a mais que de ${b.toLowerCase()}` },
  { t: 'Livros doados por turma', icone: '📚', fmt: unid('livro', 'livros'), cats: () => ['6º ano', '7º ano', '8º A', '8º B'], valores: [2, 4, 10],
    q: c => `Quantos livros o ${c} doou`, mais: (a, b) => `Quantos livros o ${a} doou a mais que o ${b}` },
];
function picto(meio = false) {
  const c = R.pick(CTX_PICTO), k = R.pick(c.valores.filter(v => !meio || v % 2 === 0)), cats = c.cats();
  const n = diferentes(4, () => R.int(1, 8) + (meio && Math.random() < 0.5 ? 0.5 : 0));
  return { c, k, cats, n, vs: n.map(x => x * k), linhas: cats.map((r, i) => ({ r, v: n[i] * k })) };
}

const G_PICTO = [
  () => {
    const p = picto(), i = R.int(0, 3);
    return QV(grafPicto(p.c.t, p.linhas, p.c.icone, p.k, { fmt: p.c.fmt, meio: false }), 'Pictogramas', 'facil',
      `${p.c.icone} No pictograma, cada ${p.c.icone} vale ${p.c.fmt(p.k)}. ${p.c.q(p.cats[i])}?`,
      p.vs[i], [p.n[i], p.vs[i] + p.k, p.vs[(i + 1) % 4], p.vs[i] - p.k], p.c.fmt,
      `${p.cats[i]} tem ${p.n[i]} ${p.c.icone}. ${p.n[i]} × ${p.c.fmt(p.k)} = ${p.c.fmt(p.vs[i])}.`);
  },
  () => {
    let p; do { p = picto(true); } while (p.n.every(Number.isInteger));
    const i = p.n.findIndex(x => !Number.isInteger(x));
    return QV(grafPicto(p.c.t, p.linhas, p.c.icone, p.k, { fmt: p.c.fmt }), 'Pictogramas', 'medio',
      `${p.c.icone} Cada ${p.c.icone} vale ${p.c.fmt(p.k)}, e meio ${p.c.icone} vale a metade. ${p.c.q(p.cats[i])}?`,
      p.vs[i], [Math.ceil(p.n[i]) * p.k, Math.floor(p.n[i]) * p.k, p.vs[i] + p.k / 2 * 3], p.c.fmt,
      `${p.cats[i]} tem ${Math.floor(p.n[i])} ${p.c.icone} inteiros e meio: ${Math.floor(p.n[i])} × ${p.c.fmt(p.k)} + ${p.c.fmt(p.k / 2)} = ${p.c.fmt(p.vs[i])}.`);
  },
  () => {
    const p = picto(), [a, b] = R.shuffle([0, 1, 2, 3]).slice(0, 2), mx = p.vs[a] > p.vs[b] ? a : b, mn = mx === a ? b : a, d = p.vs[mx] - p.vs[mn];
    return QV(grafPicto(p.c.t, p.linhas, p.c.icone, p.k, { fmt: p.c.fmt, meio: false }), 'Pictogramas', 'medio',
      `${p.c.icone} Cada ${p.c.icone} vale ${p.c.fmt(p.k)}. ${p.c.mais(p.cats[mx], p.cats[mn])}?`,
      d, [p.n[mx] - p.n[mn], p.vs[mx], d + p.k, p.vs[mx] + p.vs[mn]], p.c.fmt,
      `${p.cats[mx]}: ${p.n[mx]} × ${p.c.fmt(p.k)} = ${p.c.fmt(p.vs[mx])}. ${p.cats[mn]}: ${p.n[mn]} × ${p.c.fmt(p.k)} = ${p.c.fmt(p.vs[mn])}. Diferença: ${p.c.fmt(d)}.`);
  },
  () => {
    const p = picto(true), t = soma(p.vs), ic = soma(p.n);
    return QV(grafPicto(p.c.t, p.linhas, p.c.icone, p.k, { fmt: p.c.fmt }), 'Pictogramas', 'dificil',
      `🧮 Cada ${p.c.icone} vale ${p.c.fmt(p.k)}. Qual é o total do pictograma inteiro?`,
      t, [ic, t + p.k, t - p.k, Math.max(...p.vs) * 4], p.c.fmt,
      `Contando todos os ícones: ${num(ic)} ${p.c.icone}. ${num(ic)} × ${p.c.fmt(p.k)} = ${p.c.fmt(t)}.`);
  },
  () => {
    const nome = R.pick(NOMES), k = R.pick([5, 15, 20, 25, 50]), n = R.int(3, 8), v = n * k;
    return QV(grafPicto(`Quanto ${nome} guardou por mês`, [{ r: 'Jan', v: k * R.int(1, 6) }, { r: 'Fev', v }, { r: 'Mar', v: k * R.int(1, 6) }], '🪙', k, { legenda: 'Cada 🪙 = ?' }), 'Pictogramas', 'medio',
      `🔎 A legenda do pictograma sumiu! Em fevereiro ${nome} guardou ${brl(v)}. Quanto vale cada 🪙?`,
      k, [v / (n + 1), v, k * 2, n], brl,
      `Fevereiro tem ${n} 🪙 e vale ${brl(v)}. Cada 🪙 vale ${brl(v)} ÷ ${n} = ${brl(k)}.`);
  },
  () => {
    const c = CTX_PICTO[0], k = R.pick([5, 10, 20]), cats = c.cats(), n = diferentes(4, () => R.int(1, 8)), alvo = n.map(x => x * k);
    return QM('Montar gráficos', 'medio',
      `🪙 Monte o pictograma: cada 🪙 vale ${brl(k)}. Toque nos espaços de cada linha para colocar a quantidade certa de moedas.`,
      { grafico: 'picto', titulo: c.t, cats, alvo, passo: k, unidade: 'reais', icone: '🪙' },
      `Divida cada valor por ${brl(k)}: ${cats.map((r, i) => `${r} ${brl(alvo[i])} ÷ ${num(k)} = ${n[i]} 🪙`).join('; ')}.`,
      tabelaHTML(c.t, ['Nome', 'Guardou'], cats.map((r, i) => [r, brl(alvo[i])])));
  },
  () => {
    const [a, b, c, d] = R.shuffle(NOMES).slice(0, 4), x = R.pick([20, 40]), y = 2 * x, z = y - 10 * R.int(1, 2), w = x / 2 + 10 * R.int(1, 3);
    const alvo = [x, y, z, w];
    return QM('Montar gráficos', 'dificil',
      `🧠 Cada 🪙 vale R$ 10. ${a} guardou ${brl(x)}. ${b} guardou o dobro de ${a}. ${c} guardou ${brl(y - z)} a menos que ${b}. ${d} guardou a metade de ${a} mais ${brl(w - x / 2)}. Monte o pictograma.`,
      { grafico: 'picto', titulo: 'Quanto cada amigo guardou no cofrinho', cats: [a, b, c, d], alvo, passo: 10, unidade: 'reais', icone: '🪙' },
      `${a}: ${brl(x)} = ${x / 10} 🪙. ${b}: 2 × ${brl(x)} = ${brl(y)} = ${y / 10} 🪙. ${c}: ${brl(y)} − ${brl(y - z)} = ${brl(z)} = ${z / 10} 🪙. ${d}: ${brl(x / 2)} + ${brl(w - x / 2)} = ${brl(w)} = ${w / 10} 🪙.`);
  },
  () => {
    let vs;
    do { vs = diferentes(4, () => 20 * R.int(1, 8)); } while (Math.max(...vs) <= 80 || vs.every(v => v % 40 === 0) || vs.every(v => v % 25 === 0));
    const ok = k => vs.every(v => v % k === 0 && v / k <= 8);
    const ops = [10, 20, 25, 40].filter(k => ok(k));
    if (ops.length !== 1) return G_PICTO[7]();
    const cats = DIAS_SEM.slice(0, 4);
    return QV(tabelaHTML('Picolés vendidos na semana', ['Dia', 'Picolés'], cats.map((r, i) => [r, String(vs[i])])), 'Pictogramas', 'dificil',
      '🍦 Você vai fazer um pictograma desta tabela. Cada linha pode ter no MÁXIMO 8 ícones, e nenhum pedaço de ícone. Quanto cada 🍦 deve valer?',
      `${ops[0]} picolés`, [10, 20, 25, 40].filter(k => k !== ops[0]).map(k => `${k} picolés`), txt,
      `Com ${ops[0]} picolés por ícone: ${vs.map(v => `${v} ÷ ${ops[0]} = ${v / ops[0]}`).join(', ')}. Todas as linhas ficam com ícones inteiros e no máximo 8. Com 10, o maior valor (${Math.max(...vs)}) passaria de 8 ícones.`);
  },
];

/* ---------------- FASE · OFICINA DAS TABELAS (frequências) ---------------- */
const PESQUISAS = [
  { t: 'Forma de pagamento preferida', cats: ['Pix', 'Dinheiro', 'Cartão', 'Boleto'], e: ['📲', '💵', '💳', '🧾'] },
  { t: 'Onde a turma mais compra lanche', cats: ['Cantina', 'Bodega', 'Feira', 'Padaria'], e: ['🥪', '🏪', '🧺', '🍞'] },
  { t: 'O que a turma faria com R$ 50', cats: ['Guardar', 'Roupa', 'Jogo', 'Lanche'], e: ['🐷', '👕', '🎮', '🍔'] },
  { t: 'App mais usado pela turma', cats: ['Vídeos', 'Mensagens', 'Jogos', 'Músicas'], e: ['🎬', '💬', '🎮', '🎵'] },
];
function pesquisa(N) {
  const p = R.pick(PESQUISAS), f = quantidades(4, N);
  return { ...p, f, N, tabela: tabelaHTML(`${p.t} (${N} estudantes)`, ['Resposta', 'Frequência'], p.cats.map((r, i) => [r, String(f[i])])) };
}

const G_FREQUENCIA = [
  () => {
    const p = pesquisa(R.pick([20, 25, 30])), i = R.int(0, 3);
    return QV(p.tabela, 'Tabelas e frequências', 'facil',
      `📋 A tabela de frequência mostra as respostas de uma pesquisa. Quantos estudantes responderam "${p.cats[i]}"?`,
      p.f[i], p.f.filter((_, j) => j !== i).concat(p.N), num,
      `A frequência é quantas vezes cada resposta apareceu. Na linha "${p.cats[i]}" está ${p.f[i]}.`);
  },
  () => {
    const p = pesquisa(R.int(18, 40));
    return QV(p.tabela.replace(` (${p.N} estudantes)`, ''), 'Tabelas e frequências', 'medio',
      '👥 Quantos estudantes participaram desta pesquisa? (Cada estudante deu uma resposta.)',
      p.N, [p.N - p.f[0], Math.max(...p.f), 4, p.N + 4], num,
      `O total de participantes é a soma das frequências: ${p.f.join(' + ')} = ${p.N}.`);
  },
  () => {
    const p = pesquisa(R.pick([20, 25, 50])), i = R.int(0, 3), fr = p.f[i] / p.N * 100;
    return QV(p.tabela, 'Tabelas e frequências', 'medio',
      `📊 Qual é a frequência relativa (em porcentagem) da resposta "${p.cats[i]}"?`,
      fr, [p.f[i], 100 - fr, fr / 2, fr + 10], pc,
      `Frequência relativa = frequência ÷ total × 100 = ${p.f[i]} ÷ ${p.N} × 100 = ${pc(fr)}.`);
  },
  () => {
    const p = pesquisa(R.pick([25, 30, 35, 40])), i = R.int(0, 3);
    const tabela = tabelaHTML(`${p.t} (${p.N} estudantes)`, ['Resposta', 'Frequência'], p.cats.map((r, j) => [r, j === i ? '?' : String(p.f[j])]));
    return QV(tabela, 'Tabelas e frequências', 'dificil',
      `🧩 ${p.N} estudantes responderam à pesquisa, mas uma frequência apagou. Qual é a frequência de "${p.cats[i]}"?`,
      p.f[i], [p.N - p.f[i], p.f[i] + 2, p.f[i] - 1, soma(p.f) - p.f[(i + 1) % 4]], num,
      `As frequências somam ${p.N}. As outras somam ${p.N - p.f[i]}. Então: ${p.N} − ${p.N - p.f[i]} = ${p.f[i]}.`);
  },
  () => {
    const p = R.pick(PESQUISAS), N = R.int(12, 16), f = quantidades(4, N);
    const lista = R.shuffle(p.cats.flatMap((c, i) => Array(f[i]).fill(`${p.e[i]} ${c}`)));
    const visual = `<figure class="graf">${tituloGraf(`Respostas da pesquisa: ${p.t.toLowerCase()}`)}<p class="lista-respostas">${lista.map(r => `<span>${r}</span>`).join('')}</p></figure>`;
    return QM('Montar gráficos', 'medio',
      '🗂️ Conte quantas vezes cada resposta aparece e monte o gráfico de colunas da pesquisa.',
      { grafico: 'colunas', titulo: p.t, cats: p.cats, alvo: f, passo: 1, max: Math.max(...f) + 1 },
      `Contando: ${p.cats.map((c, i) => `${c} = ${f[i]}`).join(', ')}. Total: ${N} respostas. Dica: risque cada resposta já contada para não contar duas vezes.`,
      visual);
  },
  () => {
    const N = R.pick([20, 25, 40, 50]), f = quantidades(4, N), classes = ['R$ 0 a R$ 9', 'R$ 10 a R$ 19', 'R$ 20 a R$ 29', 'R$ 30 ou mais'];
    const ans = (f[2] + f[3]) / N * 100;
    return QV(tabelaHTML(`Gasto semanal com lanche (${N} estudantes)`, ['Gasto', 'Estudantes'], classes.map((c, i) => [c, String(f[i])])), 'Tabelas e frequências', 'dificil',
      '💸 A tabela agrupa os gastos em faixas (classes). Que porcentagem dos estudantes gasta R$ 20 ou mais por semana?',
      ans, [f[2] + f[3], 100 - ans, f[3] / N * 100, f[2] / N * 100], pc,
      `R$ 20 ou mais = as duas últimas faixas: ${f[2]} + ${f[3]} = ${f[2] + f[3]} estudantes. ${f[2] + f[3]} ÷ ${N} × 100 = ${pc(ans)}.`);
  },
  () => {
    const casos = [
      { s: 'mostrar como a família divide a renda do mês (partes de um todo)', c: 'Gráfico de setores (pizza)' },
      { s: 'mostrar como o preço do gás mudou mês a mês durante o ano', c: 'Gráfico de linhas' },
      { s: 'comparar quanto 4 lojas diferentes cobram pelo mesmo tênis', c: 'Gráfico de colunas' },
      { s: 'mostrar a porcentagem de estudantes que preferem cada forma de pagamento (somando 100%)', c: 'Gráfico de setores (pizza)' },
      { s: 'mostrar o saldo da poupança crescendo ao longo de 12 meses', c: 'Gráfico de linhas' },
      { s: 'comparar quantos ingressos cada turma vendeu para a festa', c: 'Gráfico de colunas' },
    ];
    const caso = R.pick(casos), todos = ['Gráfico de setores (pizza)', 'Gráfico de linhas', 'Gráfico de colunas', 'Pictograma sem legenda'];
    const porque = { 'Gráfico de setores (pizza)': 'O de setores mostra partes de um todo (as fatias somam 100%).', 'Gráfico de linhas': 'O de linhas mostra como um valor muda ao longo do tempo.', 'Gráfico de colunas': 'O de colunas é ótimo para comparar valores de categorias diferentes.' };
    return Q('Tabelas e frequências', 'medio',
      `🤔 Qual é o gráfico mais adequado para ${caso.s}?`,
      caso.c, todos.filter(t => t !== caso.c), txt,
      `${porque[caso.c]} Escolher o gráfico certo deixa a informação fácil de entender.`);
  },
  () => {
    const p = R.pick(PESQUISAS), a = quantidades(3, R.pick([20, 25])), b = quantidades(3, R.pick([20, 25])), cats = p.cats.slice(0, 3), i = R.int(0, 2);
    const tA = soma(a), tB = soma(b), ans = (a[i] + b[i]) / (tA + tB) * 100;
    if (!Number.isInteger(ans * 10)) return G_FREQUENCIA[7]();
    return QV(tabelaHTML(`${p.t} (número de estudantes)`, ['', '8º A', '8º B'], cats.map((c, j) => [c, String(a[j]), String(b[j])]).concat([['Total', String(tA), String(tB)]])), 'Tabelas e frequências', 'dificil',
      `📋 Juntando as duas turmas, que porcentagem de TODOS os estudantes respondeu "${cats[i]}"?`,
      ans, [a[i] + b[i], a[i] / tA * 100, b[i] / tB * 100, ans + 10], pc,
      `"${cats[i]}": ${a[i]} + ${b[i]} = ${a[i] + b[i]} estudantes. Total: ${tA} + ${tB} = ${tA + tB}. ${a[i] + b[i]} ÷ ${tA + tB} × 100 = ${pc(ans)}.`);
  },
];

/* ---------------- FASE · BALANÇA DA MÉDIA ---------------- */
const G_MEDIA_GRAF = [
  () => {
    const sabores = R.shuffle(['Coco', 'Manga', 'Caju', 'Uva', 'Limão']).slice(0, 4), f = diferentes(4, () => R.int(2, 12)), k = f.indexOf(Math.max(...f));
    return QV(grafEixo('Sabor de picolé preferido (estudantes)', sabores.map((r, i) => ({ r, v: f[i] }))), 'Média, moda e mediana', 'facil',
      '🍦 Qual é a MODA desta pesquisa?',
      sabores[k], sabores.filter((_, i) => i !== k), txt,
      `A moda é a resposta que aparece mais vezes: ${sabores[k]}, com ${f[k]} votos. No gráfico, é a coluna mais alta.`);
  },
  () => {
    const nome = R.pick(NOMES);
    let vs; do { vs = diferentes(5, () => 5 * R.int(1, 12)); } while (soma(vs) % 5);
    const m = soma(vs) / 5;
    return QV(grafEixo(`Gastos de ${nome} na semana (R$)`, DIAS_SEM.map((r, i) => ({ r, v: vs[i] }))), 'Média, moda e mediana', 'medio',
      `⚖️ Qual foi o gasto MÉDIO por dia de ${nome} nesta semana?`,
      m, [soma(vs), Math.max(...vs), [...vs].sort((a, b) => a - b)[2], m + 5], brl,
      `Média = soma ÷ quantidade. ${vs.map(num).join(' + ')} = ${num(soma(vs))}. ${brl(soma(vs))} ÷ 5 = ${brl(m)}.`);
  },
  () => {
    const nome = R.pick(NOMES), vs = diferentes(5, () => 5 * R.int(1, 14)), ord = [...vs].sort((a, b) => a - b), med = ord[2];
    if (med === vs[2]) return G_MEDIA_GRAF[2]();
    return QV(grafEixo(`Gastos de ${nome} na semana (R$)`, DIAS_SEM.map((r, i) => ({ r, v: vs[i] }))), 'Média, moda e mediana', 'medio',
      `📏 Qual é a MEDIANA dos gastos da semana?`,
      med, [vs[2], soma(vs) / 5, ord[1], ord[3]], brl,
      `Coloque em ordem: ${ord.map(num).join(', ')}. A mediana é o valor do meio: ${brl(med)}. Cuidado: não é a coluna do meio do gráfico (quarta), porque o gráfico não está em ordem.`);
  },
  () => {
    const p = R.pick(CTX_SEMANA);
    let vs; do { vs = diferentes(6, () => 10 * R.int(1, 15)); } while ([...vs].sort((a, b) => a - b).slice(2, 4).reduce((s, x) => s + x) % 2 === 1);
    const ord = [...vs].sort((a, b) => a - b), med = (ord[2] + ord[3]) / 2;
    const dias = [...DIAS_SEM, 'Sáb'];
    return QV(grafEixo(`${p.t} (R$)`, dias.map((r, i) => ({ r, v: vs[i] }))), 'Média, moda e mediana', 'dificil',
      '📏 Agora são 6 dias. Qual é a MEDIANA dos valores?',
      med, [ord[2], ord[3], soma(vs) / 6, (vs[2] + vs[3]) / 2], brl,
      `Em ordem: ${ord.map(num).join(', ')}. Com 6 valores há dois no meio: ${ord[2]} e ${ord[3]}. Mediana = (${ord[2]} + ${ord[3]}) ÷ 2 = ${brl(med)}.`);
  },
  () => {
    const nome = R.pick(NOMES), M = 5 * R.int(4, 10);
    let vs, x;
    do { vs = Array.from({ length: 4 }, () => 5 * R.int(2, 16)); x = 5 * M - soma(vs); } while (x < 5 || x > 100);
    return QV(grafEixo(`Gastos de ${nome} de segunda a quinta (R$)`, DIAS_SEM.slice(0, 4).map((r, i) => ({ r, v: vs[i] }))), 'Média, moda e mediana', 'dificil',
      `🎯 ${nome} quer que a média dos 5 dias (de segunda a sexta) seja ${brl(M)}. Quanto pode gastar na sexta?`,
      x, [M, x + 5, 4 * M - soma(vs) > 0 ? 4 * M - soma(vs) : x + 10, soma(vs) / 4], brl,
      `Média ${brl(M)} em 5 dias = total de 5 × ${brl(M)} = ${brl(5 * M)}. Já gastou ${brl(soma(vs))}. Sexta: ${brl(5 * M)} − ${brl(soma(vs))} = ${brl(x)}.`);
  },
  () => {
    const nome = R.pick(NOMES);
    let vs, m, acima;
    do { vs = diferentes(5, () => 5 * R.int(2, 14)); m = soma(vs) / 5; acima = vs.filter(v => v > m).length; } while (!Number.isInteger(m) || vs.includes(m) || acima < 1 || acima > 4);
    return QV(grafEixo(`Gastos de ${nome} na semana (R$)`, DIAS_SEM.map((r, i) => ({ r, v: vs[i] })), { linha: { v: m, r: 'média' } }), 'Média, moda e mediana', 'medio',
      `📊 A linha tracejada mostra a média da semana (${brl(m)}). Em quantos dias o gasto ficou ACIMA da média?`,
      acima, [5 - acima, acima + 1, acima - 1, 5], unid('dia', 'dias'),
      `É só contar as colunas que passam da linha tracejada: ${DIAS_SEM.filter((_, i) => vs[i] > m).join(', ')}. São ${acima}.`);
  },
  () => {
    const nome = R.pick(NOMES), M = 10 * R.int(3, 6);
    let vs, x;
    do { vs = Array.from({ length: 3 }, () => 10 * R.int(1, 9)); x = 4 * M - soma(vs); } while (x < 10 || x > 90);
    const alvo = [...vs, x];
    return QM('Montar gráficos', 'dificil',
      `🎯 ${nome} quer que a média de gastos de segunda a quinta seja ${brl(M)}. Os três primeiros dias já estão no gráfico. Monte a coluna de quinta.`,
      { grafico: 'colunas', titulo: `Gastos de ${nome} (R$)`, cats: DIAS_SEM.slice(0, 4), alvo, fixos: [true, true, true, false], passo: 10, max: 100, unidade: 'reais' },
      `Média ${brl(M)} em 4 dias = total ${brl(4 * M)}. Seg + Ter + Qua = ${brl(soma(vs))}. Quinta: ${brl(4 * M)} − ${brl(soma(vs))} = ${brl(x)}.`);
  },
  () => {
    const sal = [1500, 1600, 1700, 1800], alto = R.pick([12000, 15000, 20000]);
    const m = (soma(sal) + alto) / 5;
    return Q('Média, moda e mediana', 'medio',
      `👔 Numa lojinha, 4 funcionários ganham ${sal.map(brl).join(', ')}, e o dono ganha ${brl(alto)}. A média dá ${brl(m)}. Qual medida mostra melhor quanto ganha um funcionário "típico"?`,
      'A mediana, porque o salário do dono puxa a média para cima', ['A média, porque usa todos os valores', 'A moda, porque todos ganham igual', 'O maior salário, porque é o mais importante'], txt,
      `A mediana (${brl(sal[3])}) é o valor do meio e não é puxada por um valor muito alto. A média (${brl(m)}) ficou maior que o salário de quase todos!`);
  },
];

/* ---------------- FASE · ESPELHO DOS GRÁFICOS ENGANOSOS ---------------- */
const G_ENGANOSOS = [
  () => {
    const a = 100, d = R.pick([2, 4, 5]), b = a + d, base = a - d;
    return QV(grafEixo('Preço do tênis em duas lojas (R$)', [{ r: 'Loja A', v: a }, { r: 'Loja B', v: b }], { min: base, max: b, passo: d, fmt: reais }), 'Gráficos enganosos', 'medio',
      `🪞 No gráfico, a coluna da Loja B parece ter o dobro da altura da Loja A. Mas, de verdade, quantos por cento a Loja B é mais cara?`,
      d, [100, 200, 2 * d, 50], pc,
      `A Loja B custa ${brl(b)} e a Loja A ${brl(a)}: só ${brl(d)} a mais, ou seja, ${d}% de ${brl(a)}. O eixo começa em ${base}, e não no zero: por isso a diferença parece enorme.`);
  },
  () => {
    const v = diferentes(3, () => R.int(91, 99));
    return QV(grafEixo('Satisfação dos clientes (%)', ['Loja X', 'Loja Y', 'Loja Z'].map((r, i) => ({ r, v: v[i] })), { min: 90, max: 100, passo: 2, fmt: fmtPc }), 'Gráficos enganosos', 'facil',
      '🪞 Por que este gráfico pode enganar quem lê?',
      'O eixo vertical não começa no zero, e as diferenças parecem maiores', ['As colunas estão com a mesma cor', 'O gráfico tem poucas lojas', 'Os valores estão em porcentagem'], txt,
      `O eixo começa em 90%. Os valores (${v.join('%, ')}%) são muito parecidos, mas as colunas parecem muito diferentes. Num gráfico de colunas honesto, o eixo começa no zero.`);
  },
  () => {
    const c = cenario(4), vs = porcentagens(4), k = R.int(0, 3), mais = R.pick([10, 15, 20]);
    vs[k] += mais;
    return QV(grafSetores(c.titulo, c.cats.map((r, i) => ({ r, v: vs[i] }))), 'Gráficos enganosos', 'medio',
      '🪞 Tem algo errado neste gráfico de setores. O quê?',
      `As fatias somam ${100 + mais}%, e não 100%`, ['A maior fatia deveria ser azul', 'Um gráfico de setores não pode ter 4 fatias', 'As porcentagens deveriam estar em reais'], txt,
      `Somando: ${vs.join('% + ')}% = ${100 + mais}%. Num gráfico de setores, as fatias são partes de um todo e precisam somar exatamente 100%.`);
  },
  () => {
    const v0 = R.pick([50, 80, 100, 200]), p = R.pick([2, 4, 5]), vf = v0 * (1 + p / 100);
    const vs = [0, 1, 2, 3, 4].map(k => r2(v0 + (vf - v0) * k / 4));
    const passo = (vf - v0) / 4;
    return QV(grafLinhaEixo('Preço do quilo da carne (R$)', MESES_6.slice(0, 5), [{ nome: '', vs }], { min: v0, max: vf, passo, fmt: v => num(v), fmtEixo: v => num(v) }), 'Gráficos enganosos', 'dificil',
      `🪞 Uma reportagem mostrou este gráfico com o título "PREÇO DISPAROU!". De janeiro a maio, de quantos por cento foi o aumento de verdade?`,
      p, [100, vf - v0, p * 10, 50], pc,
      `De ${brl(v0)} para ${brl(vf)}: aumento de ${brl(vf - v0)}. ${brl(vf - v0)} ÷ ${brl(v0)} × 100 = ${p}%. A linha parece subir muito porque o eixo começa em ${num(v0)} e não no zero.`);
  },
  () => Q('Gráficos enganosos', 'medio',
    '✅ O que um gráfico honesto precisa ter para ninguém ser enganado?',
    'Título, valores ou escala nos eixos e a fonte dos dados', ['Muitas cores e desenhos', 'Só as colunas, sem números', 'O eixo começando no maior valor'], txt,
    'Um gráfico honesto diz do que se trata (título), mostra a escala (de onde vêm os números) e conta quem fez a pesquisa (fonte). Desconfie de gráfico sem escala!'),
  () => {
    const a = 10 * R.int(6, 8), b = a + 10, c2 = a + 20;
    const alvo = R.shuffle([a, b, c2]), cats = ['Loja A', 'Loja B', 'Loja C'];
    return QM('Montar gráficos', 'medio',
      '🪞 Este gráfico engana porque o eixo começa em 50. Refaça do jeito certo: monte as colunas com o eixo começando no zero.',
      { grafico: 'colunas', titulo: 'Preço do fone de ouvido (R$)', cats, alvo, passo: 10, max: 120, unidade: 'reais' },
      `Os preços são ${cats.map((r, i) => `${r} ${brl(alvo[i])}`).join(', ')}. Com o eixo no zero, as colunas ficam parecidas, porque os preços são parecidos!`,
      grafEixo('Preço do fone de ouvido (R$)', cats.map((r, i) => ({ r, v: alvo[i] })), { min: 50, max: 100, passo: 10, fmt: reais }));
  },
  () => {
    const base = 90, a = base + R.pick([2, 3, 4, 5]), k = R.pick([2, 3, 4]), b = base + (a - base) * k;
    if (b > 100) return G_ENGANOSOS[6]();
    return QV(grafEixo('Vendas de picolé (unidades)', [{ r: 'Março', v: a }, { r: 'Abril', v: b }], { min: base, max: 100, passo: 2 }), 'Gráficos enganosos', 'dificil',
      `🪞 No gráfico, a coluna de abril parece quantas vezes MAIS ALTA que a de março? (Meça a altura desde a base do eixo, que começa em ${base}.)`,
      `${k} vezes, mas de verdade abril vendeu só ${b - a} picolés a mais`, [`${k} vezes, e abril vendeu mesmo ${k} vezes mais`, `1 vez, as colunas são iguais`, `${b - a} vezes, e abril vendeu ${b - a} vezes mais`], txt,
      `Acima da base ${base}: março tem ${a - base} e abril ${b - base} de altura, ${k} vezes mais. Mas as vendas foram ${a} e ${b}: diferença de só ${b - a} picolés (${num((b - a) / a * 100)}%).`);
  },
  () => {
    const vs = [100, 110, 120, 200].map(v => v + 10 * R.int(0, 3));
    return QV(grafLinhaEixo('Saldo da poupança (R$)', ['Jan', 'Fev', 'Jun', 'Dez'], [{ nome: '', vs }]), 'Gráficos enganosos', 'medio',
      '🪞 Olhe os meses no eixo de baixo. O que deixa este gráfico confuso?',
      'Os meses pulam (fev → jun → dez), mas aparecem com o mesmo espaço', ['O saldo não pode aumentar', 'Faltam cores na linha', 'Gráfico de linhas não serve para dinheiro'], txt,
      'De fevereiro a junho são 4 meses, e de junho a dezembro são 6, mas os pontos estão igualmente espaçados. Assim parece que o saldo deu um salto no fim, quando na verdade levou mais tempo.');
  },
];

/* ---------------- FASE · ATELIÊ DO ORÇAMENTO ---------------- */
const G_ORC_GRAF = [
  () => {
    const fr = [{ t: 'metade', p: 50 }, { t: 'um quarto', p: 25 }, { t: 'um quinto', p: 20 }, { t: 'um décimo', p: 10 }];
    let esc, resto;
    do { esc = R.shuffle(fr).slice(0, 3); resto = 100 - soma(esc.map(f => f.p)); } while (resto < 5);
    const cats = ['Moradia e comida', 'Transporte', 'Lazer', 'Poupança'], ordem = R.shuffle(esc);
    const alvo = [...ordem.map(f => f.p), resto], nome = R.pick(NOMES);
    return QM('Montar gráficos', 'medio',
      `🍕 A família de ${nome} usa ${ordem[0].t} da renda com moradia e comida, ${ordem[1].t} com transporte, ${ordem[2].t} com lazer e o resto vai para a poupança. Monte o gráfico de setores em porcentagem.`,
      { grafico: 'setores', titulo: `Orçamento da família de ${nome}`, cats, alvo, passo: 5 },
      `${ordem.map((f, i) => `${cats[i]}: ${f.t} = ${f.p}%`).join('; ')}. Poupança: 100% − ${100 - resto}% = ${resto}%.`);
  },
  () => {
    const Rd = R.pick([1000, 2000]), ps = R.shuffle([40, 20, 10, 30]), cats = ['Comida', 'Contas', 'Lazer', 'Poupança'], alvo = ps.map(p => Rd * p / 100), nome = R.pick(NOMES);
    return QM('Montar gráficos', 'dificil',
      `🧠 A renda da família de ${nome} é ${brl(Rd)}. ${cats.map((c, i) => `${c}: ${ps[i]}%`).join('; ')}. Calcule quanto é cada parte EM REAIS e monte o gráfico de colunas.`,
      { grafico: 'colunas', titulo: `Orçamento da família de ${nome} (R$)`, cats, alvo, passo: Rd / 20, max: Rd / 2, unidade: 'reais' },
      `${cats.map((c, i) => `${c}: ${ps[i]}% de ${brl(Rd)} = ${brl(alvo[i])}`).join('; ')}.`);
  },
  () => {
    const o = orcamento(4), k = 3, v = o.R * o.ps[k] / 100;
    return QV(grafSetores(o.titulo, o.itens), 'Orçamento em gráficos', 'medio',
      `🐷 ${o.c.renda[0].toUpperCase() + o.c.renda.slice(1)} é de ${brl(o.R)}. Quanto vai para a poupança por mês?`,
      v, [o.ps[k], o.R - v, v * 2, o.R * o.ps[0] / 100], brl,
      `Poupança: ${o.ps[k]}% de ${brl(o.R)} = ${brl(v)}.`);
  },
  () => {
    let o; do { o = orcamento(4); } while (o.ps[2] % 10);
    const nova = o.ps[3] + o.ps[2] / 2;
    return QV(grafSetores(o.titulo, o.itens), 'Orçamento em gráficos', 'dificil',
      `✂️ Se cortar METADE da fatia "${o.cats[2]}" e colocar esse pedaço na poupança, a fatia da poupança passa a ser de quantos por cento?`,
      nova, [o.ps[3] + o.ps[2], o.ps[2] / 2, nova + 5, o.ps[3] * 2], fmtPc,
      `Metade de ${o.ps[2]}% = ${o.ps[2] / 2}%. Poupança: ${o.ps[3]}% + ${o.ps[2] / 2}% = ${nova}%.`);
  },
  () => {
    const Rd = R.pick([1000, 1500, 2000, 2500, 3000]), qual = R.pick([['necessidades (contas, comida, moradia)', 50], ['desejos (lazer, passeios, compras)', 30], ['poupança e futuro', 20]]);
    const v = Rd * qual[1] / 100;
    return QV(grafSetores('Regra 50-30-20', [{ r: 'Necessidades', v: 50 }, { r: 'Desejos', v: 30 }, { r: 'Poupança', v: 20 }]), 'Orçamento em gráficos', 'medio',
      `📒 A regra 50-30-20 sugere dividir a renda assim. Com renda de ${brl(Rd)}, quanto deve ir para ${qual[0]}?`,
      v, [qual[1], Rd - v, Rd * (qual[1] === 50 ? 30 : 50) / 100, v / 2], brl,
      `${qual[1]}% de ${brl(Rd)} = ${brl(v)}. A regra 50-30-20 é um jeito simples de planejar o orçamento.`);
  },
  () => {
    const nome = R.pick(NOMES), cats = ['Comida', 'Luz', 'Água', 'Internet'], vs = diferentes(4, () => 50 * R.int(1, 12)), k = vs.indexOf(Math.max(...vs));
    return QV(grafEixo(`Gastos da família de ${nome} (R$)`, cats.map((r, i) => ({ r, v: vs[i] }))), 'Orçamento em gráficos', 'facil',
      '📊 Qual foi o MAIOR gasto da família no mês?',
      cats[k], cats.filter((_, i) => i !== k), txt,
      `A coluna mais alta é ${cats[k]}, com ${brl(vs[k])}. Olhar o maior gasto ajuda a saber onde dá para economizar.`);
  },
  () => {
    const nome = R.pick(NOMES), Rd = R.pick([1500, 2000]);
    let vs; do { vs = diferentes(5, () => Rd + 100 * R.int(-4, 4)); } while (!vs.some(v => v > Rd) || vs.includes(Rd));
    const mx = Math.max(...vs), falta = mx - Rd;
    return QV(grafEixo(`Gastos da família de ${nome} (R$)`, MESES_6.slice(0, 5).map((r, i) => ({ r, v: vs[i] })), { linha: { v: Rd, r: 'renda' } }), 'Orçamento em gráficos', 'dificil',
      `⚠️ A linha tracejada é a renda da família (${brl(Rd)}). No mês em que a família MAIS gastou, quanto faltou para pagar tudo?`,
      falta, [mx, Rd, falta + 100, soma(vs.filter(v => v > Rd)) - Rd], brl,
      `O maior gasto foi ${brl(mx)} (${MESES_NOME[vs.indexOf(mx)]}). Faltou ${brl(mx)} − ${brl(Rd)} = ${brl(falta)}. Gastar mais do que ganha leva a dívidas!`);
  },
  () => {
    const nome = R.pick(NOMES), Rd = R.pick([1200, 1500, 1800, 2000]), cats = ['Comida', 'Contas', 'Transporte', 'Lazer'];
    let vs; do { vs = diferentes(4, () => 50 * R.int(2, 10)); } while (soma(vs) >= Rd);
    const sobra = Rd - soma(vs);
    return QV(grafEixo(`Gastos de ${nome} no mês (R$)`, cats.map((r, i) => ({ r, v: vs[i] }))), 'Orçamento em gráficos', 'medio',
      `💰 ${nome} ganha ${brl(Rd)} por mês. Depois de pagar todos os gastos do gráfico, quanto sobra?`,
      sobra, [soma(vs), Rd - Math.max(...vs), sobra + 50, sobra - 50], brl,
      `Gastos: ${vs.map(num).join(' + ')} = ${brl(soma(vs))}. Sobra: ${brl(Rd)} − ${brl(soma(vs))} = ${brl(sobra)}.`);
  },
];

/* ---------------- FASE · PESQUISA DA TURMA ---------------- */
const G_PESQUISA = [
  () => {
    const N = R.pick([20, 25, 30, 40]), tema = R.pick(['forma de pagamento preferida', 'quanto gastam de lanche por semana', 'se têm conta em banco']);
    return Q('Pesquisa estatística', 'facil',
      `🔍 Para saber ${tema} dos estudantes do 8º ano de Rio Tinto, uma turma entrevistou ${N} estudantes do 8º ano da escola. Quem é a AMOSTRA dessa pesquisa?`,
      `Os ${N} estudantes entrevistados`, ['Todos os estudantes do Brasil', `A pergunta sobre ${tema}`, 'Os professores da escola'], txt,
      `A população é o grupo todo que queremos estudar (estudantes do 8º ano de Rio Tinto). A amostra é a parte que foi entrevistada: os ${N} estudantes.`);
  },
  () => {
    const p = R.pick(PESQUISAS), cats = p.cats.slice(0, 3);
    let a, b, dif; do { a = diferentes(3, () => R.int(2, 12)); b = diferentes(3, () => R.int(2, 12)); dif = cats.map((_, i) => Math.abs(a[i] - b[i])); } while (new Set(dif).size < 3);
    const k = dif.indexOf(Math.max(...dif));
    return QV(grafDuplas(p.t, cats, [{ nome: '8º A', vs: a }, { nome: '8º B', vs: b }]), 'Pesquisa estatística', 'medio',
      '👥 Em qual resposta a diferença entre o 8º A e o 8º B é MAIOR?',
      cats[k], [...cats.filter((_, i) => i !== k), 'É igual em todas'], txt,
      `Diferenças: ${cats.map((c, i) => `${c} ${Math.abs(a[i] - b[i])}`).join(', ')}. A maior é em ${cats[k]}. No gráfico de colunas duplas, é onde as duas colunas estão mais longe uma da outra.`);
  },
  () => {
    const p = R.pick(PESQUISAS), cats = p.cats.slice(0, 3), N = R.pick([20, 25]), b = quantidades(3, N), a = quantidades(3, R.pick([20, 25])), i = R.int(0, 2), ans = b[i] / N * 100;
    return QV(grafDuplas(p.t, cats, [{ nome: '8º A', vs: a }, { nome: '8º B', vs: b }]), 'Pesquisa estatística', 'dificil',
      `🧮 Todos os ${N} estudantes do 8º B responderam. Que porcentagem do 8º B escolheu "${cats[i]}"?`,
      ans, [b[i], a[i] / soma(a) * 100, 100 - ans, ans / 2], pc,
      `8º B, "${cats[i]}": ${b[i]} estudantes de ${N}. ${b[i]} ÷ ${N} × 100 = ${pc(ans)}.`);
  },
  () => {
    const p = R.pick(PESQUISAS), f = quantidades(4, R.int(14, 22));
    return QM('Montar gráficos', 'medio',
      '✏️ A turma contou os votos com tracinhos (cada grupo riscado vale 5). Monte o gráfico de colunas da pesquisa.',
      { grafico: 'colunas', titulo: p.t, cats: p.cats, alvo: f, passo: 1, max: Math.max(...f) + 1 },
      `Contando os tracinhos: ${p.cats.map((c, i) => `${c} = ${f[i]}`).join(', ')}. Cada grupo de 4 tracinhos em pé com um riscado vale 5.`,
      tabelaHTML(`${p.t} (contagem)`, ['Resposta', 'Votos'], p.cats.map((c, i) => [c, tracinhos(f[i])])));
  },
  () => {
    const n = R.pick([20, 40, 50]), p = R.pick([10, 20, 30, 40, 60]), N = R.pick([200, 300, 400, 500]), est = N * p / 100;
    return Q('Pesquisa estatística', 'dificil',
      `🏫 Numa amostra de ${n} estudantes da escola, ${p}% disseram que já fizeram uma compra pela internet. A escola tem ${N} estudantes. Pela amostra, quantos estudantes da escola devem já ter comprado pela internet?`,
      est, [n * p / 100, p, N - est, est / 2], num,
      `Se a amostra representa bem a escola, a porcentagem é parecida: ${p}% de ${N} = ${num(est)} estudantes (uma estimativa).`);
  },
  () => {
    const certa = 'Qual forma de pagamento você usa mais?';
    return Q('Pesquisa estatística', 'medio',
      '📝 Qual destas perguntas é a MELHOR para uma pesquisa, sem influenciar a resposta?',
      certa, ['Você não acha que o Pix é o melhor jeito de pagar?', 'O cartão é perigoso, você usa mesmo assim?', 'Só gente atrasada paga em dinheiro, né?'], txt,
      'Uma boa pergunta de pesquisa é neutra: não dá a opinião de quem pergunta nem empurra uma resposta. As outras perguntas "puxam" o entrevistado para um lado.');
  },
  () => {
    const p = R.pick(PESQUISAS), cats = p.cats.slice(0, 3), a = diferentes(3, () => R.int(2, 12)), b = diferentes(3, () => R.int(2, 12)), i = R.int(0, 2);
    return QV(grafDuplas(p.t, cats, [{ nome: '8º A', vs: a }, { nome: '8º B', vs: b }]), 'Pesquisa estatística', 'medio',
      `➕ Juntando as duas turmas, quantos estudantes responderam "${cats[i]}"?`,
      a[i] + b[i], [a[i], b[i], Math.abs(a[i] - b[i]), soma(a)], num,
      `8º A: ${a[i]}. 8º B: ${b[i]}. Juntos: ${a[i]} + ${b[i]} = ${a[i] + b[i]}. A legenda mostra qual cor é de cada turma.`);
  },
  () => {
    const N = 30, A = R.pick([20, 30, 40, 50]) * N / 100, B = R.pick([10, 6, 5]), C = N - A - B;
    const fr = { 10: '1/3', 6: '1/5', 5: '1/6' }[B];
    return Q('Pesquisa estatística', 'dificil',
      `🗳️ Na eleição do representante do 8º ano, votaram ${N} estudantes. ${A / N * 100}% votaram na Ana, ${fr} votou no Caio e o resto votou na Bia. Quantos votos a Bia teve?`,
      C, [A, B, N - A, N - B], num,
      `Ana: ${A / N * 100}% de ${N} = ${A}. Caio: ${fr} de ${N} = ${B}. Bia: ${N} − ${A} − ${B} = ${C} votos.`);
  },
];

/* ---------------- FASE · PAINEL DOS INVESTIMENTOS ---------------- */
function aplicacoes() {
  const P = R.pick([100, 200, 500, 1000]), i = R.pick([10, 20]), n = 5;
  const simples = Array.from({ length: n + 1 }, (_, k) => r2(P * (1 + i / 100 * k)));
  const compostos = Array.from({ length: n + 1 }, (_, k) => r2(P * (1 + i / 100) ** k));
  return { P, i, simples, compostos, meses: ['Início', '1º', '2º', '3º', '4º', '5º'] };
}

const G_INVEST = [
  () => {
    const a = aplicacoes(), compostaEhA = Math.random() < 0.5;
    const series = compostaEhA ? [{ nome: 'Aplicação A', vs: a.compostos }, { nome: 'Aplicação B', vs: a.simples }] : [{ nome: 'Aplicação A', vs: a.simples }, { nome: 'Aplicação B', vs: a.compostos }];
    const certa = compostaEhA ? 'A' : 'B', outra = compostaEhA ? 'B' : 'A';
    return QV(grafLinhaEixo(`${brl(a.P)} aplicados a ${a.i}% ao mês`, a.meses, series, { valores: false }), 'Juros em gráficos', 'medio',
      '📈 Uma aplicação rende juros simples e a outra, juros compostos. Qual linha é a dos juros COMPOSTOS?',
      `Aplicação ${certa}, porque cresce cada vez mais rápido`, [`Aplicação ${outra}, porque cresce sempre igual`, `Aplicação ${certa}, porque cresce sempre igual`, 'As duas crescem do mesmo jeito'], txt,
      'Nos juros simples, o rendimento é sempre o mesmo (linha reta). Nos compostos, os juros rendem sobre os juros: a linha vai ficando cada vez mais inclinada.');
  },
  () => {
    const P = R.pick([100, 200, 1000]), i = R.pick([10, 20]), vs = [0, 1, 2].map(k => r2(P * (1 + i / 100) ** k)), ans = r2(P * (1 + i / 100) ** 3);
    return QV(grafLinhaEixo(`Aplicação de ${brl(P)} com juros compostos (R$)`, ['Início', '1º mês', '2º mês'], [{ nome: '', vs }], { max: escalaEixo(ans).max, passo: escalaEixo(ans).passo }), 'Juros em gráficos', 'dificil',
      `💰 A aplicação rende ${i}% ao mês com juros compostos. Quanto terá no fim do 3º mês?`,
      ans, [r2(vs[2] + (vs[1] - vs[0])), r2(P * (1 + 3 * i / 100)), r2(vs[2] * 1.05), r2(vs[2] + vs[2] * i / 50)], brl,
      `Juros compostos: a cada mês, ${i}% sobre o valor do mês anterior. ${brl(vs[2])} + ${i}% de ${brl(vs[2])} = ${brl(vs[2])} + ${brl(r2(vs[2] * i / 100))} = ${brl(ans)}.`);
  },
  () => {
    let v0, p; do { v0 = R.pick([400, 500, 600, 800]); p = R.pick([5, 10, 15, 20, 25]); } while ((v0 * p) % 100);
    const vf = v0 * (1 + p / 100), vs = [v0, ...[1, 2, 3].map(() => 10 * Math.round((v0 + Math.random() * (vf - v0)) / 10)), vf];
    return QV(grafLinhaEixo('Preço da cesta básica (R$)', MESES_6.slice(0, 5), [{ nome: '', vs }]), 'Juros em gráficos', 'medio',
      '🎈 A inflação faz os preços subirem. De janeiro a maio, de quantos por cento subiu a cesta básica?',
      p, [vf - v0, p * 2, 100 + p, p + 5], pc,
      `De ${brl(v0)} para ${brl(vf)}: aumento de ${brl(vf - v0)}. ${brl(vf - v0)} ÷ ${brl(v0)} × 100 = ${p}%. Com o mesmo dinheiro, dá para comprar menos coisas.`);
  },
  () => {
    const P = R.pick([100, 200, 300]), i = R.pick([10, 20]), j = P * i / 100, alvo = [0, 1, 2, 3, 4].map(k => P + j * k);
    return QM('Montar gráficos', 'dificil',
      `📈 ${R.pick(NOMES)} aplicou ${brl(P)} a juros SIMPLES de ${i}% ao mês. Monte o gráfico de linhas do montante (o total) do início até o 4º mês.`,
      { grafico: 'linhas', titulo: `Montante da aplicação de ${brl(P)} (R$)`, cats: ['Início', '1º', '2º', '3º', '4º'], alvo, inicio: alvo.map(() => P), fixos: [true, false, false, false, false], passo: j, max: alvo[4] + j, unidade: 'reais' },
      `Juros simples: todo mês rende ${i}% de ${brl(P)} = ${brl(j)}. Montantes: ${alvo.map(brl).join(', ')}. A linha fica reta, porque sobe sempre igual.`);
  },
  () => {
    const v = R.pick([600, 800, 1000, 1200]), p3 = v * (1 + R.pick([0, 5]) / 100), p10 = v * (1 + R.pick([20, 25, 30]) / 100), juros = p10 - v;
    return QV(grafEixo('Total pago pelo celular (R$)', [{ r: 'À vista', v }, { r: '3 vezes', v: p3 }, { r: '10 vezes', v: p10 }]), 'Juros em gráficos', 'medio',
      `💳 O gráfico mostra o total pago pelo mesmo celular em cada plano. Quanto se paga de JUROS no plano de 10 vezes?`,
      juros, [p10, p10 / 10, p3 - v + 10, juros / 2], brl,
      `Juros = total pago − preço à vista = ${brl(p10)} − ${brl(v)} = ${brl(juros)}.`);
  },
  () => {
    const d0 = R.pick([100, 200, 400]), vs = [0, 1, 2, 3, 4, 5].map(k => Math.round(d0 * 1.15 ** k)), limite = d0 * R.pick([1.5, 1.8]);
    const k = vs.findIndex(v => v > limite);
    return QV(grafLinhaEixo('Dívida do cartão no rotativo (R$)', ['Início', '1º', '2º', '3º', '4º', '5º'], [{ nome: '', vs }]), 'Juros em gráficos', 'dificil',
      `⚠️ ${R.pick(NOMES)} não pagou a fatura de ${brl(d0)} e a dívida cresce 15% ao mês. Em que mês a dívida passa de ${brl(limite)} pela primeira vez?`,
      `No ${k}º mês`, [1, 2, 3, 4, 5].filter(m => m !== k).slice(0, 3).map(m => `No ${m}º mês`), txt,
      `Pelos pontos do gráfico: ${vs.map((v, m) => `${m ? m + 'º' : 'início'} ${brl(v)}`).join(', ')}. O primeiro valor acima de ${brl(limite)} é ${brl(vs[k])}, no ${k}º mês. Dívida no rotativo cresce muito rápido!`);
  },
  () => {
    const a = aplicacoes(), quem = Math.random() < 0.5;
    const series = quem ? [{ nome: 'Poupança', vs: a.simples }, { nome: 'Investimento', vs: a.compostos }] : [{ nome: 'Investimento', vs: a.compostos }, { nome: 'Poupança', vs: a.simples }];
    return QV(grafLinhaEixo(`${brl(a.P)} guardados em dois lugares (R$)`, a.meses, series, { valores: false }), 'Juros em gráficos', 'facil',
      '🏁 Qual opção terminou o 5º mês com MAIS dinheiro?',
      'Investimento', ['Poupança', 'As duas terminaram iguais', 'Nenhuma rendeu nada'], txt,
      `No 5º mês, a linha do Investimento (${brl(a.compostos[5])}) está acima da linha da Poupança (${brl(a.simples[5])}). A legenda mostra a cor de cada uma.`);
  },
  () => {
    const a = aplicacoes(), r = r2(a.compostos[5] - a.P);
    return QV(grafLinhaEixo(`Aplicação de ${brl(a.P)} (R$)`, a.meses, [{ nome: '', vs: a.compostos }]), 'Juros em gráficos', 'medio',
      '💹 Quanto a aplicação RENDEU do início até o 5º mês?',
      r, [a.compostos[5], r2(a.simples[5] - a.P), r2(a.compostos[5] - a.compostos[4]), r2(a.P * a.i / 100)], brl,
      `Rendimento = valor final − valor inicial = ${brl(a.compostos[5])} − ${brl(a.P)} = ${brl(r)}.`);
  },
];
