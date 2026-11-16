/* =========================================================
   MONTAR GRÁFICOS
   • Montagem: o estudante monta o gráfico de uma questão arrastando
     as colunas e os pontos (ou com os botões − e +), ajustando as
     fatias da pizza ou tocando nos ícones do pictograma.
   • Ateliê de Gráficos: tela livre em que o estudante cria os
     próprios gráficos com os dados que quiser e guarda até 12.
   ========================================================= */

const Montagem = (() => {
  const W = 320, H = 226, X0 = 46, X1 = W - 8, Y_TOPO = 28, Y_BASE = 182;
  const COR_FIXA = '#94a3b8';

  function criar(el, spec, { aoConferir } = {}) {
    const s = spec, vals = [...s.inicio], fmt = FMT_UNIDADE[s.unidade] || num;
    let travado = false, correcao = null, arrastando = -1;
    const Y = v => Y_BASE - (Y_BASE - Y_TOPO) * v / s.max;
    const ajustar = v => Math.max(0, Math.min(s.max, Math.round(v / s.passo) * s.passo));
    const livre = k => !travado && !s.fixos[k];
    const somaVals = () => vals.reduce((a, b) => a + b, 0);

    /* ---------- desenho ---------- */
    function marcas() {
      let m = '';
      for (let v = 0; v <= s.max + 1e-9; v += s.passoEixo) {
        const y = Y(v).toFixed(1);
        m += `<line x1="${X0}" x2="${X1}" y1="${y}" y2="${y}" class="g-grade"/><text x="${X0 - 6}" y="${(+y + 4).toFixed(1)}" class="g-eixo-rot">${num(v)}</text>`;
      }
      return m + `<line x1="${X0}" x2="${X1}" y1="${Y_BASE}" y2="${Y_BASE}" class="g-eixo"/><line x1="${X0}" x2="${X0}" y1="${Y_TOPO - 10}" y2="${Y_BASE}" class="g-eixo"/>`;
    }
    const marcaCorrecao = (k, x) => (correcao ? `<text x="${x.toFixed(1)}" y="${Y_BASE + 40}" class="mt-certo ${vals[k] === correcao[k] ? 'ok' : 'erro'}">${vals[k] === correcao[k] ? '✓' : '✗'}</text>` : '');
    const rotuloCat = (k, x) => `<text x="${x.toFixed(1)}" y="${Y_BASE + 23}" class="g-cat">${s.fixos[k] ? '🔒 ' : ''}${s.cats[k]}</text>`;

    function svgColunas() {
      const band = (X1 - X0) / s.cats.length, larg = Math.min(44, band * 0.62);
      const corpo = s.cats.map((c, k) => {
        const x = X0 + band * k + (band - larg) / 2, cx = x + larg / 2, y = Y(vals[k]);
        const alvo = correcao && vals[k] !== correcao[k]
          ? `<line x1="${x - 4}" x2="${x + larg + 4}" y1="${Y(correcao[k]).toFixed(1)}" y2="${Y(correcao[k]).toFixed(1)}" class="mt-alvo"/>` : '';
        return `${vals[k] > 0 ? `<path d="${colunaPath(x, y, larg, Y_BASE)}" fill="${s.fixos[k] ? COR_FIXA : COR_SERIE}" class="${arrastando === k ? 'mt-ativa' : ''}"/>` : ''}
          ${alvo}
          ${livre(k) ? `<g class="mt-alca"><circle cx="${cx.toFixed(1)}" cy="${y.toFixed(1)}" r="9"/><path d="M${cx - 4} ${y - 1.5} h8 M${cx - 4} ${y + 1.5} h8"/></g>` : ''}
          <text x="${cx.toFixed(1)}" y="${(y - (livre(k) ? 15 : 7)).toFixed(1)}" class="g-valor">${fmt(vals[k])}</text>
          ${rotuloCat(k, cx)}${marcaCorrecao(k, cx)}`;
      }).join('');
      return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Gráfico de colunas que você está montando">${marcas()}${corpo}</svg>`;
    }

    const xLinha = k => X0 + 18 + (X1 - X0 - 36) * k / (s.cats.length - 1);
    function svgLinhas() {
      const pts = vals.map((v, k) => `${xLinha(k).toFixed(1)},${Y(v).toFixed(1)}`).join(' ');
      const certo = correcao ? `<polyline points="${correcao.map((v, k) => `${xLinha(k).toFixed(1)},${Y(v).toFixed(1)}`).join(' ')}" class="mt-alvo-linha"/>` : '';
      const pontos = vals.map((v, k) => {
        const x = xLinha(k), y = Y(v);
        return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${livre(k) ? 8 : 5}" fill="${s.fixos[k] ? COR_FIXA : COR_SERIE}" stroke="#fff" stroke-width="2.5" class="${livre(k) ? 'mt-ponto' : ''} ${arrastando === k ? 'mt-ativa' : ''}"/>
          <text x="${x.toFixed(1)}" y="${(y - 14).toFixed(1)}" class="g-valor g-valor-p">${fmt(v)}</text>
          ${rotuloCat(k, x)}${marcaCorrecao(k, x)}`;
      }).join('');
      return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Gráfico de linhas que você está montando">${marcas()}${certo}
        <polyline points="${pts}" fill="none" stroke="${COR_SERIE}" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>${pontos}</svg>`;
    }

    function svgSetores() {
      const total = somaVals(), base = Math.max(100, total);
      let ang = -Math.PI / 2, fatias = '';
      const fatia = (v, cor, rot, classe = '') => {
        if (v <= 0) return '';
        const a = v / base * Math.PI * 2;
        if (a >= Math.PI * 2 - 1e-6) { ang += a; return `<circle cx="100" cy="100" r="88" fill="${cor}" class="${classe}"/><text x="100" y="100" class="g-rot-fatia">${rot}</text>`; }
        const x1 = 100 + 88 * Math.cos(ang), y1 = 100 + 88 * Math.sin(ang);
        ang += a;
        const x2 = 100 + 88 * Math.cos(ang), y2 = 100 + 88 * Math.sin(ang), meio = ang - a / 2;
        return `<path d="M100 100 L${x1.toFixed(2)} ${y1.toFixed(2)} A88 88 0 ${a > Math.PI ? 1 : 0} 1 ${x2.toFixed(2)} ${y2.toFixed(2)}Z" fill="${cor}" stroke="#fff" stroke-width="2.5" class="${classe}"/>
          ${v >= 8 ? `<text x="${(100 + 56 * Math.cos(meio)).toFixed(1)}" y="${(100 + 56 * Math.sin(meio)).toFixed(1)}" class="g-rot-fatia ${classe ? 'mt-rot-falta' : ''}">${rot}</text>` : ''}`;
      };
      vals.forEach((v, k) => { fatias += fatia(v, CORES_GRAF[k], `${v}%`); });
      if (total < 100) fatias += fatia(100 - total, '#e2e8f0', `falta ${100 - total}%`, 'mt-falta');
      const legenda = s.cats.map((c, k) => `<li><i style="background:${CORES_GRAF[k]}"></i>${c}<b>${vals[k]}%${correcao ? ` <span class="mt-certo-html ${vals[k] === correcao[k] ? 'ok' : 'erro'}">${vals[k] === correcao[k] ? '✓' : '✗'}</span>` : ''}</b></li>`).join('');
      return `<div class="graf-corpo"><svg viewBox="0 0 200 200" class="g-pizza" role="img" aria-label="Gráfico de setores que você está montando"><circle cx="100" cy="100" r="88" fill="#f1f5f9"/>${fatias}</svg><ul class="graf-legenda">${legenda}</ul></div>`;
    }

    function htmlPicto() {
      const maxIc = Math.round(s.max / s.passo);
      return `<table class="picto mt-picto"><tbody>${s.cats.map((c, k) => {
        const n = Math.round(vals[k] / s.passo);
        const vagas = Array.from({ length: maxIc }, (_, i) => `<button type="button" class="mt-vaga ${i < n ? 'cheia' : ''}" data-k="${k}" data-n="${i + 1}" aria-label="${c}: ${i + 1} ${s.icone}" ${livre(k) ? '' : 'disabled'}>${s.icone}</button>`).join('');
        return `<tr><th scope="row">${c}</th><td class="mt-vagas">${vagas}</td><td class="pi-valor">${fmt(vals[k])}${correcao ? ` <span class="mt-certo-html ${vals[k] === correcao[k] ? 'ok' : 'erro'}">${vals[k] === correcao[k] ? '✓' : '✗'}</span>` : ''}</td></tr>`;
      }).join('')}</tbody></table><p class="pi-legenda">Cada ${s.icone} = ${fmt(s.passo)}</p>`;
    }

    const desenho = () => ({ colunas: svgColunas, linhas: svgLinhas, setores: svgSetores, picto: htmlPicto }[s.grafico])();
    const DICAS = {
      colunas: 'Arraste o topo de cada coluna para cima ou para baixo, ou use − e +.',
      linhas: 'Arraste cada ponto para cima ou para baixo, ou use − e +.',
      setores: `Use − e + em cada fatia (de ${s.passo}% em ${s.passo}%). A pizza inteira tem 100%.`,
      picto: `Toque no espaço até onde vão os ícones de cada linha. Cada ${s.icone} vale ${fmt(s.passo)}.`,
    };

    el.innerHTML = `<div class="mont mont-${s.grafico}">
      <figure class="graf mt-graf"><figcaption>${s.titulo}</figcaption><div class="mt-desenho"></div></figure>
      <p class="mt-dica">👆 ${DICAS[s.grafico]}</p>
      ${s.grafico === 'picto' ? '' : `<div class="mt-controles">${s.cats.map((c, k) => `
        <div class="mt-linha ${s.fixos[k] ? 'fixo' : ''}" data-k="${k}">
          <span class="mt-nome">${s.fixos[k] ? '🔒 ' : ''}${c}</span>
          ${s.fixos[k] ? '' : `<button type="button" class="mt-bt" data-k="${k}" data-d="-1" aria-label="Diminuir ${c}">−</button>`}
          <output class="mt-val">${fmt(vals[k])}</output>
          ${s.fixos[k] ? '' : `<button type="button" class="mt-bt" data-k="${k}" data-d="1" aria-label="Aumentar ${c}">+</button>`}
        </div>`).join('')}</div>`}
      ${s.grafico === 'setores' ? '<p class="mt-soma" aria-live="polite"></p>' : ''}
      ${aoConferir ? '<button type="button" class="btn btn-primario btn-grande mt-conferir">✅ Conferir meu gráfico</button>' : ''}
    </div>`;
    const raiz = el.querySelector('.mont'), area = raiz.querySelector('.mt-desenho'), botao = raiz.querySelector('.mt-conferir');

    function atualizar() {
      area.innerHTML = desenho();
      el.querySelectorAll('.mt-linha').forEach(l => {
        const k = +l.dataset.k;
        l.querySelector('.mt-val').textContent = fmt(vals[k]);
        l.querySelectorAll('.mt-bt').forEach(b => { b.disabled = travado || (b.dataset.d < 0 ? vals[k] <= 0 : vals[k] >= s.max); });
        l.classList.toggle('ok', !!correcao && vals[k] === correcao[k]);
        l.classList.toggle('erro', !!correcao && vals[k] !== correcao[k]);
        const certo = l.querySelector('.mt-gab');
        if (correcao && vals[k] !== correcao[k] && !certo) l.insertAdjacentHTML('beforeend', `<small class="mt-gab">certo: ${fmt(correcao[k])}</small>`);
      });
      if (s.grafico === 'setores') {
        const t = somaVals(), msg = el.querySelector('.mt-soma');
        msg.textContent = t === 100 ? '✅ As fatias somam 100%.' : t < 100 ? `Total: ${t}% · faltam ${100 - t}%` : `Total: ${t}% · passou ${t - 100}% (tem que dar 100%)`;
        msg.className = `mt-soma ${t === 100 ? 'ok' : t > 100 ? 'erro' : ''}`;
      }
      if (botao) {
        botao.hidden = travado;
        botao.disabled = s.grafico === 'setores' && somaVals() !== 100;
      }
    }

    function mudar(k, v) {
      if (!livre(k)) return;
      v = ajustar(v);
      if (s.grafico === 'setores') v = Math.min(v, vals[k] + Math.max(0, 100 - somaVals()));
      if (v === vals[k]) return;
      vals[k] = v;
      atualizar();
    }

    /* ---------- botões − e + e vagas do pictograma ---------- */
    // Os cliques ficam no próprio bloco desta montagem (que é trocado a cada questão),
    // nunca no container: assim uma questão antiga não responde pela nova.
    raiz.addEventListener('click', e => {
      const b = e.target.closest('.mt-bt');
      if (b) { mudar(+b.dataset.k, vals[+b.dataset.k] + s.passo * +b.dataset.d); return; }
      const vaga = e.target.closest('.mt-vaga');
      if (vaga) {
        const k = +vaga.dataset.k, n = +vaga.dataset.n;
        mudar(k, (Math.round(vals[k] / s.passo) === n ? n - 1 : n) * s.passo);
        return;
      }
      if (e.target.closest('.mt-conferir') && !botao.disabled && !Protecao.cobrindo()) aoConferir([...vals]);
    });

    /* ---------- arrastar colunas e pontos ---------- */
    if (s.grafico === 'colunas' || s.grafico === 'linhas') {
      const pos = e => {
        const svg = area.querySelector('svg'), r = svg.getBoundingClientRect();
        return { x: (e.clientX - r.left) * W / r.width, y: (e.clientY - r.top) * H / r.height };
      };
      const indice = x => {
        if (s.grafico === 'colunas') return Math.max(0, Math.min(s.cats.length - 1, Math.floor((x - X0) / ((X1 - X0) / s.cats.length))));
        let melhor = 0;
        s.cats.forEach((_, k) => { if (Math.abs(xLinha(k) - x) < Math.abs(xLinha(melhor) - x)) melhor = k; });
        return melhor;
      };
      const valorDe = y => (Y_BASE - y) / (Y_BASE - Y_TOPO) * s.max;
      area.addEventListener('pointerdown', e => {
        if (travado || Protecao.cobrindo()) return;
        const p = pos(e), k = indice(p.x);
        if (!livre(k) || p.x < X0 - 10) return;
        e.preventDefault();
        arrastando = k;
        area.setPointerCapture?.(e.pointerId);
        mudar(k, valorDe(p.y));
        atualizar();
      });
      area.addEventListener('pointermove', e => { if (arrastando >= 0) mudar(arrastando, valorDe(pos(e).y)); });
      const soltar = () => { if (arrastando >= 0) { arrastando = -1; atualizar(); } };
      area.addEventListener('pointerup', soltar);
      area.addEventListener('pointercancel', soltar);
    }

    atualizar();
    return {
      valores: () => [...vals],
      corrigir(alvo) { travado = true; correcao = alvo; arrastando = -1; atualizar(); },
    };
  }

  return { criar };
})();

const textoValores = (s, vs) => s.cats.map((c, k) => `${c}: ${(FMT_UNIDADE[s.unidade] || num)(vs[k])}`).join(' · ');

/* =========================================================
   ATELIÊ DE GRÁFICOS — o estudante cria os próprios gráficos.
   Fica salvo em aluno.graficos (até 12).
   ========================================================= */
const MAX_GRAFICOS = 12, MAX_LINHAS_ATELIE = 6;
const TIPOS_ATELIE = [
  { id: 'colunas', nome: 'Colunas', icone: '📊', dica: 'Bom para COMPARAR valores de categorias diferentes.' },
  { id: 'barras', nome: 'Barras', icone: '📶', dica: 'Como o de colunas, mas deitado: ótimo quando os nomes são compridos.' },
  { id: 'linhas', nome: 'Linhas', icone: '📈', dica: 'Bom para mostrar como um valor MUDA AO LONGO DO TEMPO (dias, meses...).' },
  { id: 'setores', nome: 'Pizza', icone: '🍕', dica: 'Bom para mostrar PARTES DE UM TODO. As fatias somam 100%.' },
  { id: 'picto', nome: 'Pictograma', icone: '🪙', dica: 'Cada desenho vale uma quantidade. Deixa o gráfico divertido!' },
];
const UNIDADES_ATELIE = [{ id: 'reais', nome: 'R$' }, { id: 'pc', nome: '%' }, { id: 'num', nome: 'Quantidade' }];
const ICONES_ATELIE = ['🪙', '⭐', '🍦', '📚', '👤', '📱', '🍕', '⚽'];
const MODELOS_ATELIE = [
  { nome: '💰 Minha mesada', g: { titulo: 'Como eu uso a minha mesada', tipo: 'setores', unidade: 'reais', itens: [['Lanche', 30], ['Recarga', 20], ['Passeios', 25], ['Poupança', 25]] } },
  { nome: '🛒 Gastos da semana', g: { titulo: 'Meus gastos na semana', tipo: 'colunas', unidade: 'reais', itens: [['Seg', 8], ['Ter', 12], ['Qua', 5], ['Qui', 10], ['Sex', 15]] } },
  { nome: '🐷 Meu cofrinho', g: { titulo: 'Saldo do meu cofrinho', tipo: 'linhas', unidade: 'reais', itens: [['Jan', 20], ['Fev', 35], ['Mar', 50], ['Abr', 60], ['Mai', 80]] } },
  { nome: '🗳️ Pesquisa da turma', g: { titulo: 'Forma de pagamento preferida da turma', tipo: 'picto', unidade: 'num', icone: '👤', itens: [['Pix', 12], ['Dinheiro', 8], ['Cartão', 5]] } },
];

const graficosSalvos = () => (Array.isArray(aluno?.graficos) ? aluno.graficos : []).filter(g => g && g.id && Array.isArray(g.itens));
let rascunhoAtelie = null;

function novoRascunho(base = MODELOS_ATELIE[0].g) {
  return { id: null, titulo: base.titulo, tipo: base.tipo, unidade: base.unidade, icone: base.icone || '🪙', itens: base.itens.map(([r, v]) => ({ r, v: String(v).replace('.', ',') })) };
}
const lerValor = t => {
  let s = String(t ?? '').trim().replace(/\s|R\$|%/g, '');
  if (s.includes(',')) s = s.replace(/\./g, '').replace(',', '.');
  const v = parseFloat(s);
  return isFinite(v) && v >= 0 ? Math.min(v, 1e7) : NaN;
};
const itensValidos = g => g.itens.map(i => ({ r: String(i.r || '').trim().slice(0, 14), v: lerValor(i.v) })).filter(i => i.r && isFinite(i.v));

// Pizza com os valores em reais ou quantidade: cada fatia mostra a sua porcentagem.
function grafSetoresValores(titulo, itens, fmt) {
  const total = itens.reduce((s, i) => s + i.v, 0) || 1;
  let ang = -Math.PI / 2;
  const fatias = itens.map((it, k) => {
    const a = it.v / total * Math.PI * 2, pct = num(it.v / total * 100) + '%';
    if (a <= 0) return '';
    if (a >= Math.PI * 2 - 1e-6) return `<circle cx="100" cy="100" r="88" fill="${CORES_GRAF[k]}"/><text x="100" y="100" class="g-rot-fatia">100%</text>`;
    const x1 = 100 + 88 * Math.cos(ang), y1 = 100 + 88 * Math.sin(ang);
    ang += a;
    const x2 = 100 + 88 * Math.cos(ang), y2 = 100 + 88 * Math.sin(ang), meio = ang - a / 2;
    return `<path d="M100 100 L${x1.toFixed(2)} ${y1.toFixed(2)} A88 88 0 ${a > Math.PI ? 1 : 0} 1 ${x2.toFixed(2)} ${y2.toFixed(2)}Z" fill="${CORES_GRAF[k]}" stroke="#fff" stroke-width="2.5"><title>${it.r}: ${fmt(it.v)} (${pct})</title></path>
      ${it.v / total >= 0.08 ? `<text x="${(100 + 58 * Math.cos(meio)).toFixed(1)}" y="${(100 + 58 * Math.sin(meio)).toFixed(1)}" class="g-rot-fatia">${pct}</text>` : ''}`;
  }).join('');
  const legenda = itens.map((it, k) => `<li><i style="background:${CORES_GRAF[k]}"></i>${it.r}<b>${fmt(it.v)}</b></li>`).join('');
  return `<figure class="graf graf-setores">${tituloGraf(titulo)}<div class="graf-corpo"><svg viewBox="0 0 200 200" class="g-pizza" role="img" aria-label="Gráfico de setores">${fatias}</svg><ul class="graf-legenda">${legenda}</ul></div></figure>`;
}

// Desenha um gráfico do ateliê (nomes e título já chegam escapados).
function desenharGraficoAluno(g) {
  // Nas colunas e linhas o nome fica embaixo de cada uma: nome comprido é encurtado para não encavalar.
  const n = itensValidos(g).length, lim = g.tipo === 'colunas' || g.tipo === 'linhas' ? (n <= 3 ? 13 : n === 4 ? 9 : 7) : 14;
  const curto = t => (t.length > lim ? t.slice(0, lim - 1) + '…' : t);
  const itens = itensValidos(g).map(i => ({ r: esc(curto(i.r)), v: i.v })), titulo = esc(g.titulo || 'Meu gráfico');
  const fmt = FMT_UNIDADE[g.unidade] || num;
  if (itens.length < 2) return '<p class="vazio at-vazio">Coloque pelo menos 2 linhas com nome e valor para ver o gráfico.</p>';
  if (g.tipo === 'setores') {
    if (itens.length > 5) return '<p class="vazio at-vazio">A pizza fica confusa com muitas fatias: use no máximo 5 linhas, ou escolha colunas ou barras.</p>';
    if (!itens.some(i => i.v > 0)) return '<p class="vazio at-vazio">Coloque valores maiores que zero para montar a pizza.</p>';
    return grafSetoresValores(titulo, itens, fmt);
  }
  const max = Math.max(...itens.map(i => i.v));
  if (!max) return '<p class="vazio at-vazio">Coloque valores maiores que zero para ver o gráfico.</p>';
  if (g.tipo === 'barras') return grafBarras(titulo, itens, fmt);
  if (g.tipo === 'linhas') return grafLinhaEixo(titulo, itens.map(i => i.r), [{ nome: '', vs: itens.map(i => i.v) }], { fmt });
  if (g.tipo === 'picto') {
    const k = [1, 2, 5, 10, 20, 25, 50, 100, 200, 250, 500, 1000, 2000, 5000, 10000, 100000, 1e6].find(p => max / p <= 10) || 1e6;
    return grafPicto(titulo, itens, ICONES_ATELIE.includes(g.icone) ? g.icone : '🪙', k, { fmt, valores: true, meio: false });
  }
  return grafEixo(titulo, itens, { fmt });
}

function numerosAtelie(g) {
  const itens = itensValidos(g), fmt = FMT_UNIDADE[g.unidade] || num;
  if (itens.length < 2) return '';
  const vs = itens.map(i => i.v), total = vs.reduce((a, b) => a + b, 0), media = total / vs.length;
  const maior = itens.find(i => i.v === Math.max(...vs)), menor = itens.find(i => i.v === Math.min(...vs));
  const ord = [...vs].sort((a, b) => a - b), n = ord.length, mediana = n % 2 ? ord[(n - 1) / 2] : (ord[n / 2 - 1] + ord[n / 2]) / 2;
  const fatias = g.tipo === 'setores' && total > 0 && itens.length <= 5
    ? `<table class="graf-tabela at-fatias"><thead><tr><th>Fatia</th><th>%</th><th>Graus</th></tr></thead><tbody>${itens.map(i => `<tr><th scope="row">${esc(i.r)}</th><td>${num(i.v / total * 100)}%</td><td>${num(i.v / total * 360)}°</td></tr>`).join('')}</tbody></table>
       <p class="dica">Porcentagem = valor ÷ total × 100. Graus = porcentagem × 3,6 (o círculo tem 360°).</p>` : '';
  return `<h3 class="perfil-secao">🔢 Os números do seu gráfico</h3>
    <div class="at-numeros">
      ${g.unidade === 'pc' ? '' : `<div><small>Total</small><b>${fmt(total)}</b></div>`}
      <div><small>Média</small><b>${fmt(r2(media))}</b></div>
      <div><small>Mediana</small><b>${fmt(r2(mediana))}</b></div>
      <div><small>Maior</small><b>${esc(maior.r)}</b><small>${fmt(maior.v)}</small></div>
      <div><small>Menor</small><b>${esc(menor.r)}</b><small>${fmt(menor.v)}</small></div>
      <div><small>Diferença</small><b>${fmt(r2(maior.v - menor.v))}</b><small>maior − menor</small></div>
    </div>${fatias}`;
}

function abrirAtelie(idGrafico) {
  const salvo = graficosSalvos().find(g => g.id === idGrafico);
  if (salvo) rascunhoAtelie = { ...salvo, itens: salvo.itens.map(i => ({ r: i.r, v: String(i.v).replace('.', ',') })) };
  else if (!rascunhoAtelie) rascunhoAtelie = novoRascunho();
  renderAtelie();
  mostrar('tela-atelie');
}

function renderAtelie() {
  const g = rascunhoAtelie, salvos = graficosSalvos(), tipo = TIPOS_ATELIE.find(t => t.id === g.tipo) || TIPOS_ATELIE[0];
  $('#atelie-conteudo').innerHTML = `
    <p class="at-intro">Crie gráficos com os seus próprios dados: a sua mesada, os gastos da semana, uma pesquisa com os colegas... Escolha o tipo, escreva os dados e veja o gráfico aparecer!</p>
    <div class="at-modelos" role="group" aria-label="Começar de um modelo">${MODELOS_ATELIE.map((m, k) => `<button type="button" class="at-chip" data-modelo="${k}">${m.nome}</button>`).join('')}
      <button type="button" class="at-chip" data-modelo="branco">✨ Em branco</button></div>
    <section class="at-editor">
      <label class="campo">Título do gráfico<input id="at-titulo" maxlength="40" value="${esc(g.titulo)}" placeholder="Ex.: Meus gastos na semana"></label>
      <span class="campo-rotulo">Tipo de gráfico</span>
      <div class="at-tipos" role="radiogroup" aria-label="Tipo de gráfico">${TIPOS_ATELIE.map(t => `
        <button type="button" role="radio" aria-checked="${t.id === g.tipo}" class="at-tipo ${t.id === g.tipo ? 'sel' : ''}" data-tipo="${t.id}"><span aria-hidden="true">${t.icone}</span>${t.nome}</button>`).join('')}</div>
      <p class="at-dica-tipo">💡 ${tipo.dica}</p>
      ${g.tipo === 'picto' ? `<span class="campo-rotulo">Desenho do pictograma</span><div class="at-icones">${ICONES_ATELIE.map(i => `<button type="button" class="icone-meta ${i === g.icone ? 'sel' : ''}" data-icone="${i}" aria-label="Ícone ${i}">${i}</button>`).join('')}</div>` : ''}
      <span class="campo-rotulo">Os valores são em</span>
      <div class="segmentado at-unidades" role="radiogroup" aria-label="Unidade">${UNIDADES_ATELIE.map(u => `
        <label><input type="radio" name="at-unidade" value="${u.id}" ${u.id === g.unidade ? 'checked' : ''}><span>${u.nome}</span></label>`).join('')}</div>
      <span class="campo-rotulo">Dados</span>
      <div class="at-dados" id="at-dados">${g.itens.map((i, k) => linhaAtelie(i, k)).join('')}</div>
      ${g.itens.length < MAX_LINHAS_ATELIE ? '<button type="button" class="btn btn-secundario at-mais" data-acao="mais">➕ Adicionar linha</button>' : `<p class="dica">Máximo de ${MAX_LINHAS_ATELIE} linhas.</p>`}
      <div class="at-preview" id="at-preview"></div>
      <div id="at-numeros"></div>
      <p class="erro" id="at-erro"></p>
      <div class="at-acoes">
        <button type="button" class="btn btn-primario btn-grande" data-acao="salvar">💾 ${g.id ? 'Salvar alterações' : 'Salvar na minha coleção'}</button>
        ${g.id ? '<button type="button" class="btn btn-perigo" data-acao="apagar">🗑️ Apagar este gráfico</button>' : ''}
      </div>
    </section>
    <h3 class="perfil-secao">🖼️ Minha coleção <small>${salvos.length} de ${MAX_GRAFICOS}</small></h3>
    ${salvos.length ? `<div class="at-galeria">${salvos.slice().reverse().map(s => `
      <button type="button" class="at-card ${s.id === g.id ? 'sel' : ''}" data-abrir="${esc(s.id)}">${desenharGraficoAluno(s)}<b>${esc(s.titulo || 'Meu gráfico')}</b></button>`).join('')}</div>`
      : '<p class="vazio">Você ainda não salvou nenhum gráfico. Monte um e toque em "Salvar".</p>'}`;
  atualizarPreviewAtelie();
}

function linhaAtelie(i, k) {
  return `<div class="at-linha" data-k="${k}">
    <input class="at-nome" maxlength="14" value="${esc(i.r)}" placeholder="Nome" aria-label="Nome da linha ${k + 1}">
    <input class="at-valor" inputmode="decimal" maxlength="12" value="${esc(i.v)}" placeholder="Valor" aria-label="Valor da linha ${k + 1}">
    <button type="button" class="btn-icone at-remover" data-remover="${k}" aria-label="Remover linha ${k + 1}" ${rascunhoAtelie.itens.length <= 2 ? 'disabled' : ''}>🗑️</button>
  </div>`;
}

function atualizarPreviewAtelie() {
  const g = rascunhoAtelie, itens = itensValidos(g);
  $('#at-preview').innerHTML = desenharGraficoAluno(g);
  $('#at-numeros').innerHTML = numerosAtelie(g);
  const longos = itens.some(i => i.r.length > 8) && itens.length >= 4 && (g.tipo === 'colunas' || g.tipo === 'linhas');
  const pcErrado = g.tipo === 'setores' && g.unidade === 'pc' && itens.length >= 2 && Math.abs(itens.reduce((s, i) => s + i.v, 0) - 100) > 0.01;
  $('#at-erro').textContent = pcErrado ? `⚠️ Numa pizza em porcentagem, as fatias precisam somar 100% (agora somam ${num(itens.reduce((s, i) => s + i.v, 0))}%).`
    : longos ? '💡 Nomes compridos ficam apertados aqui. Experimente o gráfico de barras!' : '';
}

function iniciarAtelie() {
  const el = $('#atelie-conteudo');
  el.addEventListener('input', e => {
    const g = rascunhoAtelie;
    if (e.target.id === 'at-titulo') g.titulo = e.target.value;
    const linha = e.target.closest('.at-linha');
    if (linha) {
      const i = g.itens[+linha.dataset.k];
      if (e.target.classList.contains('at-nome')) i.r = e.target.value;
      if (e.target.classList.contains('at-valor')) i.v = e.target.value;
    }
    atualizarPreviewAtelie();
  });
  el.addEventListener('change', e => { if (e.target.name === 'at-unidade') { rascunhoAtelie.unidade = e.target.value; atualizarPreviewAtelie(); } });
  el.addEventListener('click', e => {
    const g = rascunhoAtelie, t = e.target;
    const modelo = t.closest('[data-modelo]');
    if (modelo) {
      const m = modelo.dataset.modelo;
      rascunhoAtelie = novoRascunho(m === 'branco' ? { titulo: '', tipo: 'colunas', unidade: 'num', itens: [['', ''], ['', ''], ['', '']] } : MODELOS_ATELIE[+m].g);
      renderAtelie(); return;
    }
    const tipo = t.closest('[data-tipo]');
    if (tipo) { g.tipo = tipo.dataset.tipo; renderAtelie(); return; }
    const icone = t.closest('[data-icone]');
    if (icone) { g.icone = icone.dataset.icone; renderAtelie(); return; }
    const rem = t.closest('[data-remover]');
    if (rem && g.itens.length > 2) { g.itens.splice(+rem.dataset.remover, 1); renderAtelie(); return; }
    const abrir = t.closest('[data-abrir]');
    if (abrir) { abrirAtelie(abrir.dataset.abrir); window.scrollTo({ top: 0, behavior: 'smooth' }); return; }
    const acao = t.closest('[data-acao]')?.dataset.acao;
    if (acao === 'mais' && g.itens.length < MAX_LINHAS_ATELIE) {
      g.itens.push({ r: '', v: '' }); renderAtelie();
      document.querySelector('.at-linha:last-child .at-nome')?.focus();
    }
    if (acao === 'salvar') salvarGraficoAtelie();
    if (acao === 'apagar' && g.id && confirm('Apagar este gráfico da sua coleção?')) {
      aluno.graficos = graficosSalvos().filter(x => x.id !== g.id);
      salvarAluno(); rascunhoAtelie = novoRascunho(); renderAtelie(); toast('🗑️ Gráfico apagado.');
    }
  });
}

function salvarGraficoAtelie() {
  const g = rascunhoAtelie, itens = itensValidos(g), erro = $('#at-erro');
  if (!String(g.titulo || '').trim()) { erro.textContent = 'Dê um título para o seu gráfico.'; $('#at-titulo').focus(); return; }
  if (itens.length < 2) { erro.textContent = 'Coloque pelo menos 2 linhas com nome e valor.'; return; }
  if (g.tipo === 'setores' && itens.length > 5) { erro.textContent = 'A pizza aceita no máximo 5 fatias.'; return; }
  const salvos = graficosSalvos();
  if (!g.id && salvos.length >= MAX_GRAFICOS) { erro.textContent = `Sua coleção está cheia (${MAX_GRAFICOS} gráficos). Apague um para salvar outro.`; return; }
  const registro = { id: g.id || gerarId(), titulo: String(g.titulo).trim().slice(0, 40), tipo: g.tipo, unidade: g.unidade, icone: g.icone, itens, data: new Date().toISOString() };
  aluno.graficos = g.id ? salvos.map(x => (x.id === g.id ? registro : x)) : [...salvos, registro];
  rascunhoAtelie = { ...registro, itens: registro.itens.map(i => ({ r: i.r, v: String(i.v).replace('.', ',') })) };
  salvarAluno();
  const nova = !aluno.conquistas.includes('artista');
  darConquista('artista');
  renderAtelie();
  toast(nova ? `🎨 Gráfico salvo! Você ganhou +${PREMIO_ARTISTA} 💎 pelo seu primeiro gráfico.` : '💾 Gráfico salvo na sua coleção!');
  if (nova) confete();
}
