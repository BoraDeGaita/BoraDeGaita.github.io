"use strict";

const app = document.querySelector("#app");
const dialogo = document.querySelector("#dialogo");
const aviso = document.querySelector("#aviso");
const indiceTablatura = window.indiceTablatura || [];
const sessao = {
  oficial: { busca: "" },
  debug: { busca: "" },
};
let tonalidade = 0;
let sair = () => {};
let tempoAviso;
let contextoAudio;
let fontesAudio = [];
let botoesAudio = new Set();
let sessaoAudio = 0;
let temporizadorAudio;

const secaoDebug = [
  ["debug_tablatura", "Tablaturas", "♫", "Bora tocar!"],
  ["debug_teoria_musical", "Teoria musical", "▤", "Bora entender!"],
  ["debug_mapa_da_gaita", "Mapa das gaitas", "▦", "Bora explorar!"],
  ["debug_exercicio", "Exercícios", "◎", "Bora praticar!"],
  ["debug_laboratorio", "Laboratório", "⚗", "Bora descobrir!"],
  ["debug_ferramenta", "Ferramentas", "▥", "Bora marcar o ritmo!"],
];
const licao = [
  ["sopro", "Sopro e aspiração", "O número é o furo. Toque 4 soprando e −4 aspirando. Em uma gaita em Dó, você ouvirá Dó e Ré."],
  ["escala", "Escala maior", "Na gaita Richter, toque 4 −4 5 −5 6 −6 −7 7 para ouvir a escala maior da tonalidade da gaita."],
  ["oitava", "Oitavas", "Compare os sopros dos furos 1 e 4. Na gaita em Dó, eles produzem C4 e C5, separados por uma oitava."],
];

const escapar = texto => String(texto).replace(/[&<>"']/g, caractere => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
})[caractere]);
const normalizar = texto => texto.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
const sinal = furo => Number(furo) < 0 ? '−' + Math.abs(furo) : '+' + furo;

function enderecoRecurso(caminho, publicacao) {
  if (!caminho) return "";
  try {
    const url = new URL(caminho, new URL(publicacao?.caminho || "", document.baseURI));
    return ["http:", "https:", "file:"].includes(url.protocol) ? url.href : "";
  }
  catch { return ""; }
}

function linkSeguro(caminho, publicacao) {
  const valor = caminho.trim();
  if (/^(?:javascript|data|vbscript):/i.test(valor) || valor.startsWith("//")) return "";
  if (/^(?:https?:|mailto:|#)/i.test(valor)) return valor;
  return enderecoRecurso(valor, publicacao);
}

function formatarInline(texto, publicacao) {
  const padrao = /(!?)\[([^\]]+)\]\(([^)]+)\)|\*\*([^*]+)\*\*|\*([^*]+)\*|`([^`]+)`/g;
  let html = "";
  let anterior = 0;
  for (const item of texto.matchAll(padrao)) {
    html += escapar(texto.slice(anterior, item.index));
    const [, imagem, rotulo, destino, forte, enfase, codigo] = item;
    if (rotulo !== undefined) {
      const seguro = linkSeguro(destino, publicacao);
      if (!seguro) html += escapar(item[0]);
      else if (imagem) html += `<img class="imagem-publicacao" src="${escapar(seguro)}" alt="${escapar(rotulo)}" loading="lazy">`;
      else html += `<a href="${escapar(seguro)}" rel="noopener">${escapar(rotulo)}</a>`;
    } else if (forte !== undefined) html += `<strong>${escapar(forte)}</strong>`;
    else if (enfase !== undefined) html += `<em>${escapar(enfase)}</em>`;
    else html += `<code>${escapar(codigo)}</code>`;
    anterior = item.index + item[0].length;
  }
  return html + escapar(texto.slice(anterior));
}

function furosDaLinha(linha) {
  const valor = linha.replace(/[\u200B\uFEFF]/g, "");
  const padrao = /[+-]?(?:10|[1-9])\b/g;
  const notas = [...valor.matchAll(padrao)];
  if (!notas.length || valor.replace(padrao, "").trim()) return null;
  return notas.map((nota, indice) => {
    const fim = nota.index + nota[0].length;
    const proxima = notas[indice + 1];
    const espacos = proxima ? proxima.index - fim : valor.length - fim;
    return { furo: Number(nota[0]), duracao: Math.max(1, espacos) };
  });
}

function renderizarTablatura(codigo, publicacao, bloco) {
  const linhas = codigo.split(/\r?\n/);
  const itens = [];
  let numero = 0;
  for (let i = 0; i < linhas.length; i++) {
    const sequencia = furosDaLinha(linhas[i]);
    if (!sequencia) continue;
    let letra = "";
    let proxima = i + 1;
    while (proxima < linhas.length && !linhas[proxima].trim()) proxima++;
    if (proxima < linhas.length && !furosDaLinha(linhas[proxima])) {
      letra = linhas[proxima].replace(/[\u200B\uFEFF]/g, "").trim();
      i = proxima;
    }
    numero++;
    const notas = sequencia.map(({ furo, duracao }) => `<span class="nota-gaita ${furo < 0 ? "aspiracao" : "sopro"}" style="width:${Math.min(480, 34 + (duracao - 1) * 9)}px">${escapar(sinal(furo))}</span>`).join("");
    itens.push(`<div class="linha-tablatura"><button class="botao-play-frase" type="button" data-sequencia="${escapar(JSON.stringify(sequencia))}" aria-label="Tocar frase ${numero}">▶</button><div class="linha-tablatura-conteudo"><div class="notas-gaita">${notas}</div>${letra ? `<p class="letra-frase">${escapar(letra)}</p>` : ""}</div></div>`);
  }
  if (!itens.length) return `<p class="erro">O bloco musical ${bloco + 1} não contém uma sequência de furos válida.</p>`;
  return `<div class="bloco-tablatura" role="group" aria-label="Frase musical ${bloco + 1}">${itens.join("")}</div>`;
}

function renderizarMarkdown(conteudo, publicacao) {
  const linhas = conteudo.split(/\r?\n/);
  const html = [];
  let frase = 0;
  for (let i = 0; i < linhas.length;) {
    const linha = linhas[i].trim();
    if (!linha) { i++; continue; }
    const cerca = linha.match(/^```([\w-]*)\s*$/);
    if (cerca) {
      const codigo = [];
      i++;
      while (i < linhas.length && !/^\s*```\s*$/.test(linhas[i])) codigo.push(linhas[i++]);
      i++;
      if (/^harmonica(?:c|g|a)?$/i.test(cerca[1])) html.push(renderizarTablatura(codigo.join("\n"), publicacao, frase++));
      else html.push(`<pre><code>${escapar(codigo.join("\n"))}</code></pre>`);
      continue;
    }
    const titulo = linha.match(/^(#{1,6})\s+(.+)$/);
    if (titulo) {
      if (titulo[1].length > 1) {
        const nivel = Math.min(6, titulo[1].length + 1);
        html.push(`<h${nivel}>${formatarInline(titulo[2], publicacao)}</h${nivel}>`);
      }
      i++;
      continue;
    }
    if (/^>\s?/.test(linha)) {
      const paragrafo = [];
      while (i < linhas.length && /^\s*>/.test(linhas[i])) paragrafo.push(linhas[i++].replace(/^\s*>\s?/, ""));
      html.push(`<blockquote><p>${formatarInline(paragrafo.join(" "), publicacao)}</p></blockquote>`);
      continue;
    }
    if (/^[-*+]\s+/.test(linha)) {
      const itens = [];
      while (i < linhas.length && /^\s*[-*+]\s+/.test(linhas[i])) itens.push(`<li>${formatarInline(linhas[i++].replace(/^\s*[-*+]\s+/, ""), publicacao)}</li>`);
      html.push(`<ul>${itens.join("")}</ul>`);
      continue;
    }
    const paragrafo = [linha];
    i++;
    while (i < linhas.length && linhas[i].trim() && !/^(?:#{1,6}\s|```|>\s?|[-*+]\s+)/.test(linhas[i].trim())) paragrafo.push(linhas[i++].trim());
    html.push(`<p>${formatarInline(paragrafo.join(" "), publicacao)}</p>`);
  }
  return html.join("");
}

function mostrar(mensagem) {
  clearTimeout(tempoAviso);
  aviso.textContent = mensagem;
  aviso.hidden = false;
  tempoAviso = setTimeout(() => { aviso.hidden = true; }, 2200);
}

async function copiar(texto) {
  try {
    await navigator.clipboard.writeText(texto);
    mostrar("Copiado");
  } catch {
    const campo = document.createElement("textarea");
    campo.value = texto;
    campo.style.position = "fixed";
    campo.style.opacity = 0;
    document.body.append(campo);
    campo.select();
    try {
      mostrar(document.execCommand("copy") ? "Copiado" : "Selecione o texto para copiar.");
    } catch {
      mostrar("Selecione o texto para copiar.");
    } finally {
      campo.remove();
    }
  }
}

function pagina(titulo, volta, corpo) {
  app.innerHTML = `<header class="cabecalho"><div class="limite cabecalho-pagina">
    <a class="quadrado" href="#${volta}" aria-label="Voltar">←</a><h1>${escapar(titulo)}</h1>
    </div></header><section class="limite corpo estreito">${corpo}</section>`;
}

function usarModelo(id) {
  app.replaceChildren(document.querySelector("#" + id).content.cloneNode(true));
}

function inicio() {
  usarModelo("capa");
  const destino = app.querySelector("#destaques-tablatura");
  const destaques = indiceTablatura.slice(0, 3);
  destino.innerHTML = destaques.map((musica, index) => `<a class="cartao destaque-musica ${index % 2 ? "rosa" : "papel"}" href="#tablatura_${escapar(musica.id)}">
    ${miniatura(musica)}<span class="informacao"><strong class="nome-musica">${escapar(musica.titulo)}</strong></span><span class="seta" aria-hidden="true">→</span>
    </a>`).join("") || '<p class="vazio cartao">As tablaturas aparecerão aqui conforme o catálogo crescer.</p>';
}

function miniatura(musica) {
  const imagem = musica.imagem ? enderecoRecurso(musica.imagem, musica) : "";
  return `<span class="miniatura">${imagem ? `<img src="${escapar(imagem)}" alt="">` : ""}</span>`;
}

function indiceDaTonalidade(valor) {
  const tonalidadeMusical = { c: 0, "c#": 1, db: 1, d: 2, "d#": 3, eb: 3, e: 4, f: 5, "f#": 6, gb: 6, g: 7, "g#": 8, ab: 8, a: 9, "a#": 10, bb: 10, b: 11 };
  return tonalidadeMusical[normalizar(valor || "C").split(" ")[0].replaceAll("♯", "#").replaceAll("♭", "b")] ?? 0;
}

function pararReproducao() {
  sessaoAudio++;
  clearTimeout(temporizadorAudio);
  for (const fonte of fontesAudio) {
    try { fonte.stop(contextoAudio.currentTime + 0.015); } catch { /* Fonte já encerrada. */ }
  }
  fontesAudio = [];
  for (const botao of botoesAudio) {
    botao.classList.remove("tocando");
    botao.setAttribute("aria-pressed", "false");
    botao.textContent = botao.dataset.textoOriginal || "▶";
    if (botao.dataset.rotuloOriginal) botao.setAttribute("aria-label", botao.dataset.rotuloOriginal);
  }
  botoesAudio.clear();
}

async function tocarSequencia(furos, botao, tom) {
  if (botao.classList.contains("tocando")) { pararReproducao(); return; }
  pararReproducao();
  const sessaoAtual = sessaoAudio;
  const Audio = window.AudioContext || window.webkitAudioContext;
  if (!Audio) { mostrar("Este navegador não oferece reprodução de áudio."); return; }
  contextoAudio ||= new Audio();
  try { await contextoAudio.resume(); }
  catch { mostrar("Não foi possível iniciar o áudio neste navegador."); return; }
  if (sessaoAtual !== sessaoAudio) return;
  const origem = contextoAudio.currentTime + 0.05;
  const unidadeTempo = 0.16;
  const indice = indiceDaTonalidade(tom);
  let inicio = origem;
  let duracaoTotal = 0;
  furos.forEach(evento => {
    const duracao = Math.max(1, evento.duracao || 1) * unidadeTempo;
    const midi = altura(evento.furo, indice);
    const frequencia = 440 * Math.pow(2, (midi - 69) / 12);
    const oscilador = contextoAudio.createOscillator();
    const filtro = contextoAudio.createBiquadFilter();
    const volume = contextoAudio.createGain();
    oscilador.type = "sawtooth";
    oscilador.frequency.value = frequencia;
    filtro.type = "lowpass";
    filtro.frequency.value = Math.min(1900, frequencia * 3.5);
    volume.gain.setValueAtTime(0.0001, inicio);
    volume.gain.exponentialRampToValueAtTime(0.22, inicio + 0.018);
    volume.gain.setValueAtTime(0.22, inicio + duracao - 0.05);
    volume.gain.exponentialRampToValueAtTime(0.0001, inicio + duracao);
    oscilador.connect(filtro).connect(volume).connect(contextoAudio.destination);
    oscilador.start(inicio);
    oscilador.stop(inicio + duracao + 0.02);
    fontesAudio.push(oscilador);
    inicio += duracao;
    duracaoTotal += duracao;
  });
  botao.classList.add("tocando");
  botao.setAttribute("aria-pressed", "true");
  botao.textContent = botao.classList.contains("tocar-musica") ? "■ Parar música" : "■";
  botao.setAttribute("aria-label", botao.classList.contains("tocar-musica") ? "Parar música" : "Parar frase musical");
  botoesAudio.add(botao);
  temporizadorAudio = setTimeout(() => {
    if (sessaoAtual === sessaoAudio) pararReproducao();
  }, Math.max(0, duracaoTotal * 1000));
}

function conectarReproducao(publicacao) {
  app.querySelectorAll("[data-sequencia]").forEach(botao => {
    botao.dataset.textoOriginal = botao.textContent;
    botao.dataset.rotuloOriginal = botao.getAttribute("aria-label") || "Tocar sequência";
    botao.addEventListener("click", () => {
      const sequencia = JSON.parse(botao.dataset.sequencia);
      if (sequencia.length) tocarSequencia(sequencia, botao, publicacao.gaita || publicacao.tom);
    });
  });
}

function catalogo(debug) {
  usarModelo("catalogo");
  const estado = debug ? sessao.debug : sessao.oficial;
  const campo = app.querySelector("input");
  const lista = app.querySelector("#lista");
  campo.value = estado.busca;

  function atualizar() {
    const termo = normalizar(campo.value);
    const resultado = indiceTablatura.filter(musica =>
      normalizar(musica.titulo).includes(termo));
    lista.innerHTML = resultado.map(musica => {
      return `<article class="cartao musica amarelo">
        <a class="abertura" href="#${debug ? "debug_" : ""}tablatura_${escapar(musica.id)}">${miniatura(musica)}
          <span class="informacao"><strong class="nome-musica">${escapar(musica.titulo)}</strong></span><span aria-hidden="true">›</span>
        </a>
      </article>`;
    }).join("") || '<p class="vazio">Nenhuma tablatura encontrada.</p>';
  }

  campo.oninput = () => { estado.busca = campo.value; atualizar(); };
  atualizar();
}

function detalhe(musica, debug) {
  app.innerHTML = `<section class="limite corpo estreito estudo-tablatura">
    <div class="cabecalho-estudo"><div class="titulo-musica">${miniatura(musica)}<h1>${escapar(musica.titulo)}</h1></div>
    <div class="legenda-respiracao"><span class="nota-gaita sopro">+4</span> Sopro <span class="nota-gaita aspiracao">−4</span> Aspiração</div>
    <button class="acao tocar-musica" type="button" data-sequencia="${escapar(JSON.stringify(musica.sequencia))}" aria-pressed="false">▶ Tocar música inteira</button></div>
    <article class="painel conteudo-publicacao">${renderizarMarkdown(musica.conteudo, musica)}</article>
    </section>`;
  conectarReproducao(musica);
  sair = pararReproducao;
}

function listaDebug(titulo, volta, item) {
  pagina(titulo, volta, `<h2>Telas de exemplo</h2><nav class="grade grade-debug" aria-label="Telas de exemplo">
    ${item.map(([rota, nome, icone = "›", subtitulo = ""], index) =>
      `<a href="#${rota}" class="cartao atalho ${index % 3 ? "rosa" : "amarelo"}">
      <span class="icone" aria-hidden="true">${icone}</span><span><strong>${nome}</strong>${subtitulo ? `<small>${subtitulo}</small>` : ""}</span></a>`).join("")}
    </nav>`);
}

function tonalidadeCampo() {
  return `<label>Tonalidade da gaita<select data-tonalidade>${tom.map((nome, index) =>
    `<option value="${index}" ${index === tonalidade ? "selected" : ""}>${nome}</option>`).join("")}</select></label>`;
}

function ouvirTonalidade(atualizar) {
  app.querySelector("[data-tonalidade]").onchange = evento => {
    tonalidade = Number(evento.target.value);
    atualizar();
  };
}

function mapaGaita() {
  pagina("Mapa dos 10 furos", "debug_mapa_da_gaita", `<section class="painel">
    ${tonalidadeCampo()}<table><thead><tr><th>Furo</th><th>Sopro</th><th>Aspiração</th></tr></thead><tbody></tbody></table>
  </section>`);
  function atualizar() {
    app.querySelector("tbody").innerHTML = Array.from({length: 10}, (_, index) => {
      const furo = index + 1;
      return `<tr><th scope="row">${furo}</th><td>${nomeNota(altura(furo, tonalidade))}</td><td>${nomeNota(altura(-furo, tonalidade))}</td></tr>`;
    }).join("");
  }
  ouvirTonalidade(atualizar);
  atualizar();
}

function graficoDebug(tipo) {
  const titulo = { particula: "Partícula melódica", estabilidade: "Mapa de estabilidade tonal", cromatico: "Mapa cromático das 12 gaitas" }[tipo];
  pagina(titulo, "debug_laboratorio", `<section class="painel">${tipo === "cromatico" ? "" : tonalidadeCampo()}<div id="modelo"></div></section>`);
  const destino = app.querySelector("#modelo");
  const atualizar = () => {
    if (tipo === "particula") montarParticula(destino, exemplo.map(furo => altura(furo, tonalidade)));
    if (tipo === "estabilidade") montarTonal(destino, tonalidade);
    if (tipo === "cromatico") montarCromatico(destino);
  };
  if (tipo !== "cromatico") ouvirTonalidade(atualizar);
  atualizar();
}

function laboratorio() {
  pagina("Laboratório", "debug_laboratorio", `<section class="painel"><h2>Analise sua tablatura</h2>
    ${tonalidadeCampo()}<label>Tablatura<textarea rows="2" id="entrada">${exemplo.join(" ")}</textarea></label>
    <p class="erro" id="erro" role="alert" hidden></p><button id="analisar" type="button">▶ Analisar</button>
    <button id="limpar" type="button">Limpar tablatura</button>
  </section><div class="corpo-resultado" id="resultado"></div><section class="cartao-lab"><h2>Mapa cromático das 12 gaitas</h2><div id="cromatico"></div></section>`);
  const destino = app.querySelector("#resultado");
  destino.style.display = "grid";
  destino.style.gap = "12px";
  const entrada = app.querySelector("#entrada");
  const erro = app.querySelector("#erro");
  let furo = exemplo.slice();

  function atualizar() {
    if (!furo.length) { destino.replaceChildren(); return; }
    const nota = furo.map(item => altura(item, tonalidade));
    const texto = nota.map(nomeNota).join(" · ");
    destino.innerHTML = `<section class="cartao-lab"><div class="linha-resultado"><h2>Notas (resultado)</h2>
      <button class="chip" id="copiar-nota" type="button">Copiar</button></div><p>${texto}</p></section>
      <section class="cartao-lab"><h2>Contorno melódico</h2><div id="contorno"></div></section>
      <div class="grade"><div class="metrica rosa"><strong>${nota.length}</strong>Notas executadas</div>
      <div class="metrica amarelo"><strong>${new Set(nota).size}</strong>Alturas distintas</div></div>
      <section class="cartao-lab"><h2>Partícula melódica</h2><div id="particula"></div></section>
      <section class="cartao-lab"><h2>Mapa de estabilidade tonal</h2><div id="tonal"></div></section>`;
    destino.querySelector("#copiar-nota").onclick = () => copiar(texto);
    montarContorno(destino.querySelector("#contorno"), nota, furo);
    montarParticula(destino.querySelector("#particula"), nota);
    montarTonal(destino.querySelector("#tonal"), tonalidade);
  }
  app.querySelector("#analisar").onclick = () => {
    const valor = entrada.value.trim().replaceAll("−", "-");
    const item = valor.split(/[\s,;]+/);
    const mensagem = !valor ? "Digite uma tablatura para analisar."
      : item.length > 256 ? "Use até 256 notas por análise."
      : item.some(nota => !/^[+-]?(10|[1-9])$/.test(nota)) ? "Use furos de 1 a 10. Exemplo: 4 -4 5."
      : "";
    erro.textContent = mensagem;
    erro.hidden = !mensagem;
    furo = mensagem ? [] : item.map(Number);
    atualizar();
  };
  app.querySelector("#limpar").onclick = () => {
    entrada.value = "";
    furo = [];
    erro.hidden = true;
    atualizar();
    entrada.focus();
  };
  ouvirTonalidade(atualizar);
  montarCromatico(app.querySelector("#cromatico"));
  atualizar();
}

function quiz() {
  const pergunta = [
    ["O que indica −4?", ["Soprar no furo 4", "Aspirar no furo 4", "Pular o furo 4"], 1],
    ["Qual é a primeira nota da escala maior na gaita em Dó?", ["Dó", "Sol", "Ré"], 0],
    ["Quantos furos tem a gaita Richter deste app?", ["8", "12", "10"], 2],
  ];
  pagina("Quiz de gaita", "debug_exercicio", '<section class="painel" id="quiz"></section>');
  const painel = app.querySelector("#quiz");
  let indice = 0;
  let acerto = 0;
  function atualizar() {
    if (indice === pergunta.length) {
      painel.innerHTML = `<h2>Resultado</h2><p>Você acertou ${acerto} de ${pergunta.length} questões.</p><button>Refazer exercícios</button>`;
      painel.querySelector("button").onclick = () => { indice = 0; acerto = 0; atualizar(); };
      return;
    }
    const [enunciado, resposta, correta] = pergunta[indice];
    painel.innerHTML = `<h2>Questão ${indice + 1} de ${pergunta.length}</h2><p>${enunciado}</p>${resposta.map(item => `<button>${item}</button>`).join("")}`;
    for (const [numero, botao] of [...painel.querySelectorAll("button")].entries()) {
      botao.onclick = () => {
        painel.querySelectorAll("button").forEach(item => { item.disabled = true; });
        if (numero === correta) acerto++;
        painel.insertAdjacentHTML("beforeend", `<p role="status">${numero === correta ? "Correto!" : "Resposta correta: " + resposta[correta]}</p><button id="proxima">Próxima</button>`);
        painel.querySelector("#proxima").onclick = () => { indice++; atualizar(); };
      };
    }
  }
  atualizar();
}

function metronomo() {
  pagina("Metrônomo visual", "debug_ferramenta", `<section class="painel"><label><span id="bpm">80 BPM</span>
  <input type="range" min="40" max="200" value="80" aria-label="Andamento"></label>
  <div class="batida"><span>1</span><span>2</span><span>3</span><span>4</span></div>
  <button id="pulso">Iniciar metrônomo</button></section>`);
  const andamento = app.querySelector("input");
  const botao = app.querySelector("#pulso");
  const batida = [...app.querySelectorAll(".batida span")];
  let intervalo = null;
  let atual = 0;
  const pintar = () => { batida.forEach((item, i) => item.classList.toggle("ativa", i === atual)); };
  const iniciar = () => {
    clearInterval(intervalo);
    atual = 0;
    pintar();
    intervalo = setInterval(() => { atual = (atual + 1) % 4; pintar(); }, 60000 / Number(andamento.value));
  };
  andamento.oninput = () => {
    app.querySelector("#bpm").textContent = andamento.value + " BPM";
    if (intervalo !== null) iniciar();
  };
  botao.onclick = () => {
    if (intervalo === null) {
      iniciar();
      botao.textContent = "Parar metrônomo";
    } else {
      clearInterval(intervalo);
      intervalo = null;
      atual = -1;
      pintar();
      botao.textContent = "Iniciar metrônomo";
    }
  };
  sair = () => clearInterval(intervalo);
}

function navegar() {
  sair();
  sair = () => {};
  if (dialogo.open) dialogo.close();
  const rota = location.hash.slice(1) || "inicio";
  const rotaMenu = rota === "inicio" ? "inicio" : "tablatura";
  document.querySelectorAll(".links-inicio [data-rota]").forEach(link => {
    if (link.dataset.rota === rotaMenu) link.classList.add("ativo");
    else link.classList.remove("ativo");
  });
  document.title = "Bora de Gaita";
  switch (rota) {
    case "inicio": inicio(); break;
    case "tablatura": catalogo(false); break;
    case "debug_tablatura": catalogo(true); break;
    case "debug": listaDebug("Debug", "inicio", secaoDebug); break;
    case "debug_teoria_musical": listaDebug("Teoria musical", "debug", licao.map(([id, nome]) => ["debug_teoria_" + id, nome, "▤"])); break;
    case "debug_mapa_da_gaita": listaDebug("Mapa das gaitas", "debug", [["debug_mapa_richter", "Mapa dos 10 furos", "▦"], ["debug_mapa_cromatico", "Mapa cromático das 12 gaitas", "▦"]]); break;
    case "debug_exercicio": listaDebug("Exercícios", "debug", [["debug_quiz_richter", "Quiz de gaita", "◎"]]); break;
    case "debug_ferramenta": listaDebug("Ferramentas", "debug", [["debug_metronomo", "Metrônomo visual", "▥"]]); break;
    case "debug_laboratorio": listaDebug("Laboratório", "debug", [["debug_laboratorio_tablatura", "Análise de tablatura", "⚗"], ["debug_particula_melodica", "Partícula melódica", "♫"], ["debug_estabilidade_tonal", "Mapa de estabilidade tonal", "◎"], ["debug_mapa_cromatico", "Mapa cromático das 12 gaitas", "▦"]]); break;
    case "debug_laboratorio_tablatura": laboratorio(); break;
    case "debug_mapa_richter": mapaGaita(); break;
    case "debug_mapa_cromatico": graficoDebug("cromatico"); break;
    case "debug_particula_melodica": graficoDebug("particula"); break;
    case "debug_estabilidade_tonal": graficoDebug("estabilidade"); break;
    case "debug_quiz_richter": quiz(); break;
    case "debug_metronomo": metronomo(); break;
    default: {
      const debug = rota.startsWith("debug_");
      const musica = indiceTablatura.find(item => (debug ? "debug_" : "") + "tablatura_" + item.id === rota);
      const teoria = licao.find(([id]) => "debug_teoria_" + id === rota);
      if (musica) detalhe(musica, debug);
      else if (teoria) pagina(teoria[1], "debug_teoria_musical", `<article class="painel"><p>${escapar(teoria[2])}</p></article>`);
      else pagina("Página indisponível", "inicio", '<a class="acao" href="#inicio">Voltar à capa</a>');
    }
  }
  const titulo = app.querySelector("h1");
  if (titulo) document.title = titulo.textContent + " · Bora de Gaita";
  window.scrollTo(0, 0);
}

window.addEventListener("hashchange", navegar);
navegar();
