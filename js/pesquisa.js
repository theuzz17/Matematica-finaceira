/* =========================================================
   MUNDO 5 — AVALIAÇÃO FINAL E PESQUISA (TCC)
   • Prova do Farol (f45): 12 questões, uma por competência.
     As respostas guardam a competência (C1...C12) para a análise
     comparar o começo do jogo com a avaliação final.
   • Roda de Conversa (f46): questionário da pesquisa, com
     consentimento, autoavaliação antes × agora, escalas Likert,
     escolhas e respostas abertas. Fica em aluno.pesquisa e aparece
     no painel da professora (ver analise.js).
   ========================================================= */

/* ---------------- COMPETÊNCIAS ----------------
   temas: os temas das questões do jogo que contam para a competência (para medir o começo e o fim do jogo).
   pool: de onde saem as questões da avaliação final. */
const COMPETENCIAS = [
  { id: 'C1', nome: 'Porcentagem', temas: ['Porcentagem', 'Proporção e regra de três'], pool: () => G_PORCENTAGEM },
  { id: 'C2', nome: 'Descontos e acréscimos', temas: ['Descontos', 'Acréscimos', 'Comparação de preços', 'Cashback e pontos', 'Preço por medida'], pool: () => [...G_DESCONTO, ...G_ACRESCIMO] },
  { id: 'C3', nome: 'Juros simples', temas: ['Juros simples'], pool: () => G_JUROS },
  { id: 'C4', nome: 'Juros compostos', temas: ['Juros compostos', 'Juros em gráficos'], pool: () => G_COMPOSTOS },
  { id: 'C5', nome: 'Formas de pagamento', temas: ['Formas de pagamento', 'Troco e divisão de contas'], pool: () => G_PAGAMENTO },
  { id: 'C6', nome: 'Orçamento e planejamento', temas: ['Orçamento familiar', 'Planejamento financeiro', 'Contas da casa', 'Orçamento em gráficos', 'Lucro e prejuízo'], pool: () => [...G_ORCAMENTO, ...G_PLANEJAMENTO] },
  { id: 'C7', nome: 'Poupança e investimentos', temas: ['Poupança e investimentos'], pool: () => G_RESERVA },
  { id: 'C8', nome: 'Cartão de crédito e dívidas', temas: ['Cartão de crédito'], pool: () => G_CREDITO },
  { id: 'C9', nome: 'Inflação e economia', temas: ['Inflação', 'Dinheiro e economia'], pool: () => G_INFLACAO },
  { id: 'C10', nome: 'Gráficos e dados', temas: ['Gráficos e tabelas', 'Gráficos de colunas', 'Gráficos de linhas', 'Gráficos de setores', 'Pictogramas', 'Tabelas e frequências', 'Média, moda e mediana', 'Gráficos enganosos', 'Pesquisa estatística', 'Montar gráficos'], pool: () => [...G_GRAFICOS, ...G_SETORES, ...G_LINHAS] },
  { id: 'C11', nome: 'Consumo consciente e direitos', temas: ['Consumo consciente', 'Educação financeira', 'Direitos do consumidor'], pool: () => [...G_CONSUMO, ...G_DIREITOS] },
  { id: 'C12', nome: 'Segurança digital e golpes', temas: ['Segurança digital'], pool: () => [...G_SEGURANCA, ...G_GOLPES2] },
];
const COMPETENCIA_POR_ID = Object.fromEntries(COMPETENCIAS.map(c => [c.id, c]));
const COMPETENCIA_DO_TEMA = Object.fromEntries(COMPETENCIAS.flatMap(c => c.temas.map(t => [t, c.id])));
const FASE_AVALIACAO = 'f45', FASE_PESQUISA = 'f46';

// Uma questão por competência, de preferência no nível médio, sem questões de montar (todas com 4 alternativas).
function gerarAvaliacao() {
  return COMPETENCIAS.map(c => {
    const pool = c.pool();
    let q = null, reserva = null;
    for (let k = 0; k < 60 && !q; k++) {
      const cand = gerarDe(R.pick(pool), pool);
      if (cand.tipo === 'montar') continue;
      if (cand.nivel === 'medio') q = cand;
      else if (!reserva || (reserva.nivel === 'facil' && cand.nivel === 'dificil')) reserva = cand;
    }
    q = q || reserva;
    q.competencia = c.id;
    return q;
  });
}
// Avaliação: concluir já libera o caminho; as estrelas vêm da porcentagem de acertos.
const estrelasAvaliacao = (acertos, total) => (acertos / total >= 0.9 ? 3 : acertos / total >= 0.7 ? 2 : 1);

/* ---------------- QUESTIONÁRIO ---------------- */
const PESQUISA_VERSAO = 1;
const PREMIO_PESQUISA = 50;   // diamantes por concluir a Roda de Conversa (participando ou não)
const ESCALA_ACORDO = [
  { v: 1, e: '😠', t: 'Discordo totalmente' }, { v: 2, e: '🙁', t: 'Discordo' }, { v: 3, e: '😐', t: 'Não sei / neutro' },
  { v: 4, e: '🙂', t: 'Concordo' }, { v: 5, e: '😍', t: 'Concordo totalmente' },
];
const ESCALA_SABER = ['Nada', 'Pouco', 'Mais ou menos', 'Bem', 'Muito bem'];
const TOPICOS_SABER = [
  { id: 'S1', texto: 'Calcular porcentagens, descontos e aumentos' },
  { id: 'S2', texto: 'Entender juros simples e juros compostos' },
  { id: 'S3', texto: 'Fazer um orçamento e planejar os gastos' },
  { id: 'S4', texto: 'Poupar e ter uma reserva de emergência' },
  { id: 'S5', texto: 'Usar o cartão de crédito sem cair em dívidas' },
  { id: 'S6', texto: 'Perceber golpes na internet e no Pix' },
  { id: 'S7', texto: 'Ler e montar gráficos e tabelas' },
  { id: 'S8', texto: 'Separar necessidade de desejo (consumo consciente)' },
  { id: 'S9', texto: 'Conhecer os direitos do consumidor' },
];
const BLOCOS_LIKERT = [
  { id: 'aprendizagem', nome: 'Aprendizagem', icone: '🧠', itens: [
    { id: 'A1', texto: 'O jogo me ajudou a entender melhor a matemática financeira.' },
    { id: 'A2', texto: 'Aprendi coisas que vou usar no meu dia a dia.' },
    { id: 'A3', texto: 'As explicações depois de cada questão me ajudaram a aprender com os meus erros.' },
    { id: 'A4', texto: 'Montar e ler gráficos no jogo me ajudou a entender melhor os dados.' },
    { id: 'A5', texto: 'Hoje eu sei explicar para alguém coisas que aprendi no jogo.' },
  ] },
  { id: 'tecnologia', nome: 'Tecnologia', icone: '📱', itens: [
    { id: 'T1', texto: 'Aprender pelo celular ou computador me ajudou mais do que só pelo caderno.' },
    { id: 'T2', texto: 'O jogo foi fácil de usar.' },
    { id: 'T3', texto: 'Eu gostaria que outras matérias usassem jogos assim.' },
    { id: 'T4', texto: 'Usar a tecnologia deixou a aula de matemática mais interessante.' },
  ] },
  { id: 'motivacao', nome: 'Motivação', icone: '🔥', itens: [
    { id: 'M1', texto: 'O jogo me deixou com mais vontade de estudar matemática.' },
    { id: 'M2', texto: 'A ofensiva, as missões e o ranking me motivaram a continuar jogando.' },
    { id: 'M3', texto: 'A lojinha, os baús e os diamantes me motivaram a jogar mais.' },
    { id: 'M4', texto: 'Me senti desafiado(a), mas consegui avançar.' },
    { id: 'M5', texto: 'Eu me diverti aprendendo.' },
  ] },
  { id: 'atitudes', nome: 'Atitudes com o dinheiro', icone: '💰', itens: [
    { id: 'F1', texto: 'Depois do jogo, penso mais antes de comprar alguma coisa.' },
    { id: 'F2', texto: 'Agora eu comparo preços antes de comprar.' },
    { id: 'F3', texto: 'Agora eu tento guardar uma parte do dinheiro que recebo.' },
    { id: 'F4', texto: 'Agora eu desconfio de ofertas e links estranhos na internet.' },
  ] },
];
const ESCOLHAS = [
  { id: 'E1', texto: 'O que MAIS te motivou a jogar? (escolha até 3)', max: 3, opcoes: ['Aprender coisas novas', 'Ranking e patentes', 'Ofensiva (jogar todo dia)', 'Lojinha e roupas do bichinho', 'Baús e diamantes', 'Missões do dia', 'Competir com os colegas', 'Os personagens de Rio Tinto', 'Montar gráficos', 'A professora e as aulas'] },
  { id: 'E2', texto: 'Quanto tempo por semana você jogou, mais ou menos?', opcoes: ['Menos de 30 minutos', 'De 30 minutos a 1 hora', 'De 1 a 2 horas', 'Mais de 2 horas'] },
  { id: 'E3', texto: 'Onde você mais jogou?', opcoes: ['Na escola', 'Em casa', 'Nos dois lugares'] },
  { id: 'E4', texto: 'Você conversou com a sua família sobre o que aprendeu no jogo?', opcoes: ['Sim, várias vezes', 'Algumas vezes', 'Não'] },
  { id: 'E5', texto: 'Antes do jogo, você já tinha estudado educação financeira?', opcoes: ['Sim', 'Um pouco', 'Não'] },
];
const ABERTAS = [
  { id: 'O1', texto: 'Com as suas palavras: o que você aprendeu de mais importante sobre dinheiro no jogo?', dica: 'Ex.: aprendi que...' },
  { id: 'O2', texto: 'Conte uma situação da sua vida em que você pode usar o que aprendeu.', dica: 'Ex.: quando eu for comprar...' },
  { id: 'O3', texto: 'Explique com as suas palavras o que são juros compostos.', dica: 'Pode dar um exemplo com números.', competencia: 'C4' },
  { id: 'O4', texto: 'Como você percebe que um site, link ou mensagem pode ser um golpe?', dica: 'Quais sinais você observa?', competencia: 'C12' },
  { id: 'O5', texto: 'O que mais te motivou no jogo? E o que te desanimou?', dica: 'Pode falar das duas coisas.' },
  { id: 'O6', texto: 'A tecnologia (o jogo, o celular) ajudou você a aprender? Por quê?', dica: 'Conte como foi para você.' },
  { id: 'O7', texto: 'O que você mudaria ou acrescentaria no jogo?', dica: 'Sua ideia pode melhorar o jogo!' },
];
const ETAPAS_PESQUISA = [
  { id: 'inicio', titulo: 'Bem-vindo(a) à Roda de Conversa' },
  { id: 'saber', titulo: 'Antes do jogo × agora' },
  { id: 'aprendizagem', titulo: 'Aprendizagem' },
  { id: 'tecnologia', titulo: 'Tecnologia' },
  { id: 'motivacao', titulo: 'Motivação' },
  { id: 'atitudes', titulo: 'Atitudes com o dinheiro' },
  { id: 'abertas1', titulo: 'Com as suas palavras (1/2)', abertas: ['O1', 'O2', 'O3', 'O4'] },
  { id: 'abertas2', titulo: 'Com as suas palavras (2/2)', abertas: ['O5', 'O6', 'O7'] },
  { id: 'fim', titulo: 'Revisar e enviar' },
];
const ITENS_LIKERT = BLOCOS_LIKERT.flatMap(b => b.itens);
const pesquisaDe = a => (a?.pesquisa && typeof a.pesquisa === 'object' ? a.pesquisa : null);
const pesquisaEnviada = a => !!pesquisaDe(a)?.enviadoEm;
const respostaPesquisa = (a, k) => pesquisaDe(a)?.respostas?.[k];

/* ---------------- TELA DO QUESTIONÁRIO ---------------- */
let etapaPesquisa = 0, timerTextoPesquisa = 0;

function garantirPesquisa() {
  if (!pesquisaDe(aluno)) aluno.pesquisa = { versao: PESQUISA_VERSAO, participa: null, respostas: {}, iniciadoEm: new Date().toISOString() };
  aluno.pesquisa.respostas ||= {};
  return aluno.pesquisa;
}
function gravarResposta(k, v) {
  const p = garantirPesquisa();
  if (v === undefined || v === '' || (Array.isArray(v) && !v.length)) delete p.respostas[k]; else p.respostas[k] = v;
  p.atualizadoEm = new Date().toISOString();
  salvarAluno();
}

function abrirPesquisa() {
  const p = pesquisaDe(aluno);
  etapaPesquisa = p?.enviadoEm || p?.participa === false ? -1 : (p?.participa ? Math.max(1, p.etapa || 1) : 0);
  renderPesquisa();
  mostrar('tela-pesquisa');
}

const botoesLikert = (id, valor) => `<div class="lk-opcoes" role="radiogroup" aria-label="Sua resposta">${ESCALA_ACORDO.map(o => `
  <button type="button" class="lk-op ${valor === o.v ? 'sel' : ''}" data-r="${id}" data-v="${o.v}" role="radio" aria-checked="${valor === o.v}" aria-label="${o.t}"><span>${o.e}</span><small>${o.t}</small></button>`).join('')}</div>`;
const botoesSaber = (id, valor) => `<div class="sb-opcoes" role="radiogroup">${ESCALA_SABER.map((t, i) => `
  <button type="button" class="sb-op ${valor === i + 1 ? 'sel' : ''}" data-r="${id}" data-v="${i + 1}" role="radio" aria-checked="${valor === i + 1}"><b>${i + 1}</b><small>${t}</small></button>`).join('')}</div>`;

function faltandoNaEtapa(id) {
  const r = pesquisaDe(aluno)?.respostas || {};
  if (id === 'saber') return TOPICOS_SABER.flatMap(t => [`${t.id}_antes`, `${t.id}_agora`]).filter(k => !r[k]);
  const bloco = BLOCOS_LIKERT.find(b => b.id === id);
  const extra = { tecnologia: ['E2', 'E3'], motivacao: ['E1'], atitudes: ['E4', 'E5', 'NPS'] }[id] || [];
  return bloco ? [...bloco.itens.map(i => i.id), ...extra].filter(k => r[k] === undefined || (Array.isArray(r[k]) && !r[k].length)) : [];
}

function htmlEscolha(e, r) {
  const v = r[e.id], multi = e.max > 1, marcadas = Array.isArray(v) ? v : [];
  return `<div class="pq-item" data-item="${e.id}"><p class="pq-enunciado">${e.texto}</p>
    <div class="pq-escolhas ${multi ? 'multi' : ''}">${e.opcoes.map(o => {
      const on = multi ? marcadas.includes(o) : v === o;
      return `<button type="button" class="pq-escolha ${on ? 'sel' : ''}" data-escolha="${e.id}" data-v="${esc(o)}" aria-pressed="${on}">${on ? '✓ ' : ''}${esc(o)}</button>`;
    }).join('')}</div>${multi ? `<small class="pq-conta">${marcadas.length} de ${e.max} escolhidas</small>` : ''}</div>`;
}

function renderPesquisa() {
  const p = garantirPesquisa(), r = p.respostas, el = $('#pesquisa-conteudo');
  const total = ETAPAS_PESQUISA.length - 1, e = ETAPAS_PESQUISA[etapaPesquisa];
  $('#pesquisa-barra').style.width = etapaPesquisa < 0 ? '100%' : `${Math.max(0, etapaPesquisa) / total * 100}%`;
  $('#pesquisa-passo').textContent = etapaPesquisa <= 0 ? '' : `${etapaPesquisa}/${total}`;
  if (etapaPesquisa < 0) { el.innerHTML = htmlPesquisaConcluida(p); return; }
  let corpo = '';
  if (e.id === 'inicio') {
    corpo = `<div class="pq-intro">
      <span class="pq-intro-ic" aria-hidden="true">💬</span>
      <p>Esta conversa faz parte de uma <b>pesquisa de TCC</b> sobre o jogo <b>Conectados com o Dinheiro</b>. Queremos saber o que você aprendeu, se a tecnologia ajudou e o que motivou você.</p>
      <ul class="pq-combinado">
        <li>✅ Não existe resposta certa ou errada: vale a sua opinião sincera.</li>
        <li>🔒 Só a professora e a pesquisadora veem as suas respostas. No trabalho, seu nome <b>não</b> aparece.</li>
        <li>🙋 Participar é <b>voluntário</b>. Se não quiser, tudo bem: você continua no jogo do mesmo jeito.</li>
        <li>⏱️ Leva uns 10 minutos. Suas respostas ficam salvas enquanto você responde.</li>
      </ul>
      <p class="pq-pergunta">Você quer participar da pesquisa?</p>
      <button type="button" class="btn btn-primario btn-grande" data-acao="participar">🙋 Sim, quero participar</button>
      <button type="button" class="btn btn-secundario btn-grande" data-acao="recusar">Não quero participar</button>
    </div>`;
  } else if (e.id === 'saber') {
    corpo = `<p class="pq-explica">Para cada assunto, marque <b>quanto você sabia ANTES do jogo</b> e <b>quanto você sabe AGORA</b>. De 1 (nada) a 5 (muito bem).</p>
      ${TOPICOS_SABER.map(t => `<div class="pq-item pq-saber" data-item="${t.id}">
        <p class="pq-enunciado">${t.texto}</p>
        <div class="sb-linha"><span class="sb-rot sb-antes">Antes</span>${botoesSaber(`${t.id}_antes`, r[`${t.id}_antes`])}</div>
        <div class="sb-linha"><span class="sb-rot sb-agora">Agora</span>${botoesSaber(`${t.id}_agora`, r[`${t.id}_agora`])}</div>
      </div>`).join('')}`;
  } else if (BLOCOS_LIKERT.some(b => b.id === e.id)) {
    const b = BLOCOS_LIKERT.find(x => x.id === e.id);
    corpo = `<p class="pq-explica">${b.icone} O quanto você concorda com cada frase?</p>
      ${b.itens.map(i => `<div class="pq-item" data-item="${i.id}"><p class="pq-enunciado">${i.texto}</p>${botoesLikert(i.id, r[i.id])}</div>`).join('')}
      ${e.id === 'tecnologia' ? ESCOLHAS.filter(x => ['E2', 'E3'].includes(x.id)).map(x => htmlEscolha(x, r)).join('') : ''}
      ${e.id === 'motivacao' ? htmlEscolha(ESCOLHAS[0], r) : ''}
      ${e.id === 'atitudes' ? ESCOLHAS.filter(x => ['E4', 'E5'].includes(x.id)).map(x => htmlEscolha(x, r)).join('') + `
        <div class="pq-item" data-item="NPS"><p class="pq-enunciado">De 0 a 10, o quanto você indicaria este jogo para um amigo?</p>
          <div class="nps-opcoes">${Array.from({ length: 11 }, (_, n) => `<button type="button" class="nps-op ${r.NPS === n ? 'sel' : ''}" data-r="NPS" data-v="${n}" aria-pressed="${r.NPS === n}">${n}</button>`).join('')}</div>
          <div class="nps-rotulos"><small>0 = de jeito nenhum</small><small>10 = com certeza</small></div></div>` : ''}`;
  } else if (e.abertas) {
    corpo = `<p class="pq-explica">✍️ Escreva com as suas palavras, do seu jeito. Quanto mais você contar, mais a pesquisa aprende!</p>
      ${ABERTAS.filter(o => e.abertas.includes(o.id)).map(o => `<div class="pq-item"><label class="pq-enunciado" for="pq-${o.id}">${o.texto}</label>
        <textarea id="pq-${o.id}" class="pq-texto" data-aberta="${o.id}" maxlength="1200" rows="4" placeholder="${esc(o.dica)}">${esc(r[o.id] || '')}</textarea>
        <small class="pq-conta" data-conta="${o.id}">${(r[o.id] || '').length} / 1200</small></div>`).join('')}`;
  } else if (e.id === 'fim') {
    const faltam = ETAPAS_PESQUISA.slice(1, -1).flatMap(x => (x.abertas ? x.abertas.filter(k => !String(r[k] || '').trim()) : faltandoNaEtapa(x.id)));
    const abertasVazias = ABERTAS.filter(o => !String(r[o.id] || '').trim());
    corpo = `<div class="pq-revisao">
      <p>Pronto! Confira antes de enviar:</p>
      <ul class="pq-checklist">${ETAPAS_PESQUISA.slice(1, -1).map((x, k) => {
        const f = x.abertas ? x.abertas.filter(id => !String(r[id] || '').trim()).length : faltandoNaEtapa(x.id).length;
        return `<li class="${f ? 'falta' : 'ok'}"><button type="button" class="btn-texto pq-ir" data-ir="${k + 1}">${f ? '⚠️' : '✅'} ${x.titulo}${f ? ` · ${f} em branco` : ''}</button></li>`;
      }).join('')}</ul>
      ${abertasVazias.length ? `<p class="aviso">Você deixou ${abertasVazias.length} ${abertasVazias.length === 1 ? 'resposta aberta' : 'respostas abertas'} em branco. Pode enviar assim, mas a sua opinião escrita ajuda muito a pesquisa!</p>` : ''}
      <p class="dica">Depois de enviar, não dá para mudar as respostas.</p>
      <button type="button" class="btn btn-primario btn-grande" data-acao="enviar" ${faltam.filter(k => !ABERTAS.some(o => o.id === k)).length ? 'disabled' : ''}>📨 Enviar minhas respostas</button>
      ${faltam.filter(k => !ABERTAS.some(o => o.id === k)).length ? '<p class="erro">Responda as perguntas marcadas com ⚠️ para poder enviar (as respostas abertas podem ficar em branco).</p>' : ''}
    </div>`;
  }
  el.innerHTML = `<h2 class="pq-titulo">${e.titulo}</h2>${corpo}
    ${e.id !== 'inicio' ? `<p class="erro" id="pq-erro"></p><div class="pq-nav">
      <button type="button" class="btn btn-secundario" data-acao="voltar">← Voltar</button>
      ${e.id !== 'fim' ? '<button type="button" class="btn btn-primario" data-acao="proxima">Próxima →</button>' : ''}</div>` : ''}`;
}

function htmlPesquisaConcluida(p) {
  if (p.participa === false) {
    return `<div class="pq-fim"><span class="pq-intro-ic">🙂</span><h2>Tudo bem!</h2>
      <p>Você escolheu não participar da pesquisa. Você continua no jogo normalmente.</p>
      <button type="button" class="btn btn-secundario btn-grande" data-acao="mudei">Mudei de ideia: quero participar</button>
      <button type="button" class="btn btn-primario btn-grande" data-acao="sair">Voltar à trilha</button></div>`;
  }
  const r = p.respostas || {};
  return `<div class="pq-fim"><span class="pq-intro-ic">💙</span><h2>Obrigado por participar!</h2>
    <p>Suas respostas foram enviadas em ${new Date(p.enviadoEm).toLocaleDateString('pt-BR')}. Elas vão ajudar a entender como jogos podem ensinar educação financeira.</p>
    <details class="extrato"><summary>📄 Ver as minhas respostas abertas</summary>
      ${ABERTAS.map(o => `<p class="pq-minha"><b>${o.texto}</b><br>${r[o.id] ? esc(r[o.id]).replace(/\n/g, '<br>') : '<i>(em branco)</i>'}</p>`).join('')}
    </details>
    <button type="button" class="btn btn-primario btn-grande" data-acao="sair">Voltar à trilha 🗺️</button></div>`;
}

// Conclui a fase da Roda de Conversa (participando ou não): libera o caminho e dá o prêmio.
function concluirFasePesquisa() {
  const ant = aluno.fases[FASE_PESQUISA] || { melhorPontos: 0, melhorAcertos: 0, estrelas: 0, tentativas: 0 };
  const nova = !ant.estrelas;
  aluno.fases[FASE_PESQUISA] = { ...ant, estrelas: 3, tentativas: (ant.tentativas || 0) + (nova ? 1 : 0) };
  salvarAluno();
  if (nova) { toast(`💬 Roda de Conversa concluída! +${PREMIO_PESQUISA} 💎`); confete(); }
}

function iniciarPesquisa() {
  const el = $('#pesquisa-conteudo');
  el.addEventListener('click', e => {
    const t = e.target;
    const op = t.closest('[data-r]');
    if (op) {
      const k = op.dataset.r, v = +op.dataset.v;
      gravarResposta(k, v);
      op.parentElement.querySelectorAll('[data-r]').forEach(b => { const on = b === op; b.classList.toggle('sel', on); b.setAttribute(b.hasAttribute('aria-checked') ? 'aria-checked' : 'aria-pressed', on); });
      op.closest('.pq-item')?.classList.remove('pq-falta');
      return;
    }
    const esc1 = t.closest('[data-escolha]');
    if (esc1) {
      const def = ESCOLHAS.find(x => x.id === esc1.dataset.escolha), v = esc1.dataset.v;
      if (def.max > 1) {
        let atual = Array.isArray(respostaPesquisa(aluno, def.id)) ? [...respostaPesquisa(aluno, def.id)] : [];
        if (atual.includes(v)) atual = atual.filter(x => x !== v);
        else if (atual.length < def.max) atual.push(v);
        else { toast(`Escolha no máximo ${def.max}. Tire uma para trocar.`); return; }
        gravarResposta(def.id, atual);
      } else gravarResposta(def.id, v);
      const item = esc1.closest('.pq-item');
      item.outerHTML = htmlEscolha(def, pesquisaDe(aluno).respostas);
      return;
    }
    const ir = t.closest('[data-ir]');
    if (ir) { etapaPesquisa = +ir.dataset.ir; aluno.pesquisa.etapa = etapaPesquisa; renderPesquisa(); window.scrollTo(0, 0); return; }
    const acao = t.closest('[data-acao]')?.dataset.acao;
    if (!acao) return;
    const p = garantirPesquisa();
    if (acao === 'participar') { p.participa = true; p.consentimentoEm = new Date().toISOString(); etapaPesquisa = 1; }
    if (acao === 'recusar') {
      if (!confirm('Tem certeza? Você pode participar depois, se mudar de ideia.')) return;
      p.participa = false; p.recusadoEm = new Date().toISOString(); etapaPesquisa = -1; concluirFasePesquisa();
    }
    if (acao === 'mudei') { p.participa = true; p.consentimentoEm = new Date().toISOString(); delete p.recusadoEm; etapaPesquisa = 1; }
    if (acao === 'voltar') etapaPesquisa = Math.max(p.participa ? 1 : 0, etapaPesquisa - 1);
    if (acao === 'proxima') {
      const falta = faltandoNaEtapa(ETAPAS_PESQUISA[etapaPesquisa].id);
      if (falta.length) {
        document.querySelectorAll('.pq-item').forEach(it => it.classList.toggle('pq-falta', falta.some(k => k === it.dataset.item || k.startsWith(it.dataset.item + '_'))));
        $('#pq-erro').textContent = `Falta responder ${falta.length === 1 ? '1 pergunta' : `${falta.length} perguntas`} (marcadas em amarelo).`;
        document.querySelector('.pq-falta')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        return;
      }
      etapaPesquisa++;
    }
    if (acao === 'enviar') {
      p.enviadoEm = new Date().toISOString();
      p.versao = PESQUISA_VERSAO;
      etapaPesquisa = -1;
      concluirFasePesquisa();
      darConquista('voz');
    }
    if (acao === 'sair') { abrirTrilha(); return; }
    p.etapa = etapaPesquisa;
    p.atualizadoEm = new Date().toISOString();
    salvarAluno();
    renderPesquisa();
    window.scrollTo(0, 0);
  });
  el.addEventListener('input', e => {
    const k = e.target.dataset.aberta; if (!k) return;
    const conta = el.querySelector(`[data-conta="${k}"]`);
    if (conta) conta.textContent = `${e.target.value.length} / 1200`;
    clearTimeout(timerTextoPesquisa);
    const v = e.target.value;
    timerTextoPesquisa = setTimeout(() => gravarResposta(k, v.trim() ? v : ''), 600);
  });
  el.addEventListener('change', e => { const k = e.target.dataset.aberta; if (k) { clearTimeout(timerTextoPesquisa); gravarResposta(k, e.target.value.trim() ? e.target.value : ''); } });
  $('#pesquisa-sair').onclick = () => { clearTimeout(timerTextoPesquisa); document.querySelectorAll('[data-aberta]').forEach(t => gravarResposta(t.dataset.aberta, t.value.trim() ? t.value : '')); abrirTrilha(); };
}
