"use strict";

const tom = ["C (Dó)", "D♭ (Ré♭)", "D (Ré)", "E♭ (Mi♭)", "E (Mi)", "F (Fá)", "F♯ (Fá♯)", "G (Sol)", "A♭ (Lá♭)", "A (Lá)", "B♭ (Si♭)", "B (Si)"];
const classeNota = ["C", "C♯", "D", "E♭", "E", "F", "F♯", "G", "A♭", "A", "B♭", "B"];
const sopro = [0, 4, 7, 12, 16, 19, 24, 28, 31, 36];
const aspiracao = [2, 7, 11, 14, 17, 21, 23, 26, 29, 33];
const exemplo = [6, -6, -7, 7, -7, -7, -6, 6, -5, 6, 5];
const corModelo = ["#a76500", "#6b218d", "#a52672"];
const guia = "#dec7dc";
const tinta = "#2e1038";
const roxo = "#5c0876";
const amarelo = "#ffc40c";

function altura(furo, tonalidade) {
  const raiz = 60 + (tonalidade >= 7 ? tonalidade - 12 : tonalidade);
  return raiz + (furo > 0 ? sopro : aspiracao)[Math.abs(furo) - 1];
}
const nomeNota = midi => classeNota[midi % 12] + (Math.floor(midi / 12) - 1);

function linha(contexto, ponto, cor, largura = 1, tracejado = []) {
  if (ponto.length < 2) return;
  contexto.beginPath();
  contexto.moveTo(...ponto[0]);
  for (const posicao of ponto.slice(1)) contexto.lineTo(...posicao);
  contexto.strokeStyle = cor;
  contexto.lineWidth = largura;
  contexto.setLineDash(tracejado);
  contexto.stroke();
  contexto.setLineDash([]);
}

function circulo(contexto, ponto, raio, cor, contorno = null, tracejado = []) {
  contexto.beginPath();
  contexto.arc(...ponto, raio, 0, 2 * Math.PI);
  if (cor) { contexto.fillStyle = cor; contexto.fill(); }
  if (contorno) {
    contexto.lineWidth = 1.5;
    contexto.strokeStyle = contorno;
    contexto.setLineDash(tracejado);
    contexto.stroke();
    contexto.setLineDash([]);
  }
}

function legendaCanvas(contexto, texto, ponto, tamanho = 14, cor = tinta) {
  contexto.font = `800 ${tamanho}px system-ui`;
  contexto.textAlign = "center";
  contexto.textBaseline = "middle";
  contexto.fillStyle = cor;
  contexto.fillText(texto, ...ponto);
}

function montarContorno(destino, nota, furo) {
  const largura = Math.max(420, nota.length * 28 + 56);
  destino.innerHTML = `<div class="rolagem"><canvas width="${largura}" height="185" role="img" aria-label="Contorno melódico"></canvas></div>
    <label>Conferir ponto <select aria-label="Conferir ponto"><option value="-1">Escolha uma nota</option>
    ${nota.map((midi, i) => `<option value="${i}">${i + 1} · ${nomeNota(midi)}</option>`).join("")}</select></label>
    <p role="status"></p>`;
  const canvas = destino.querySelector("canvas");
  if (nota.length > 14) {
    canvas.style.width = largura + "px";
    canvas.style.maxWidth = "none";
  }
  const selecao = destino.querySelector("select");
  const estado = destino.querySelector("p");
  const ctx = canvas.getContext("2d");
  const min = Math.min(...nota);
  const max = Math.max(...nota);
  const inferior = min === max ? min - 1 : min;
  const superior = min === max ? max + 1 : max;
  const y = midi => 16 + (superior - midi) * 152 / (superior - inferior);
  const ponto = nota.map((midi, i) => [
    nota.length === 1 ? largura / 2 : 52 + i * (largura - 69) / (nota.length - 1), y(midi),
  ]);
  const passo = Math.max(1, Math.ceil((superior - inferior) / 7));

  function desenhar(indice) {
    ctx.clearRect(0, 0, largura, canvas.height);
    for (let midi = superior; midi >= inferior; midi -= passo) {
      linha(ctx, [[43, y(midi)], [largura - 8, y(midi)]], guia);
      legendaCanvas(ctx, nomeNota(midi), [21, y(midi)], 11);
    }
    linha(ctx, ponto, roxo, 3);
    ponto.forEach((posicao, i) => {
      if (i === indice) circulo(ctx, posicao, 10, "#efb6f2");
      circulo(ctx, posicao, 5, amarelo, tinta);
    });
    estado.textContent = indice < 0 ? "Selecione uma nota para conferir o furo."
      : `${nomeNota(nota[indice])} · Furo ${Math.abs(furo[indice])} · ${furo[indice] > 0 ? "Sopro" : "Aspiração"}`;
  }
  selecao.onchange = () => desenhar(Number(selecao.value));
  canvas.onclick = evento => {
    const rect = canvas.getBoundingClientRect();
    const x = (evento.clientX - rect.left) * largura / rect.width;
    const y = (evento.clientY - rect.top) * canvas.height / rect.height;
    let menor = 17;
    let indice = -1;
    ponto.forEach(([px, py], i) => {
      const distancia = Math.hypot(x - px, y - py);
      if (distancia < menor) { indice = i; menor = distancia; }
    });
    if (indice >= 0) { selecao.value = String(indice); desenhar(indice); }
  };
  desenhar(-1);
}

function montarParticula(destino, nota) {
  const inicio = [0, Math.ceil(nota.length / 3), Math.ceil(2 * nota.length / 3)];
  const frase = inicio.filter(inicio => inicio < nota.length)
    .map((inicioFrase, i) => nota.slice(inicioFrase, i === 2 ? nota.length : inicio[i + 1] + 1));
  const nome = ["Pergunta", "Resposta", "Conclusão"];
  const triangulo = frase.length === 3;
  destino.innerHTML = `<div class="filtro">
    ${["Melodia", "Triângulo", "Ambos"].map((modo, i) => `<button class="chip" type="button" value="${i}" ${!triangulo && i ? "disabled" : ""}>${modo}</button>`).join("")}
    </div><canvas class="modelo" width="360" height="360" role="img" aria-label="Partícula melódica no círculo de quintas"></canvas>
    <div class="legenda">${frase.map((item, i) => `<p><strong style="color:${corModelo[i]}">${nome[i]}</strong> · ${item.map(midi => classeNota[midi % 12]).join(" → ")}</p>`).join("")}</div>
    <small>Modelo experimental. O triângulo liga o começo de cada trecho.</small>`;
  const ctx = destino.querySelector("canvas").getContext("2d");
  const quinta = [0, 7, 2, 9, 4, 11, 6, 1, 8, 3, 10, 5];
  const posicao = (i, raio) => [180 + Math.sin(i * Math.PI / 6) * raio, 180 - Math.cos(i * Math.PI / 6) * raio];
  const ponto = midi => posicao(quinta.indexOf(midi % 12), 129);
  const botao = [...destino.querySelectorAll("button")];

  function desenhar(modo) {
    ctx.clearRect(0, 0, 360, 360);
    circulo(ctx, [180, 180], 129, null, guia);
    quinta.forEach((nota, i) => {
      linha(ctx, [[180, 180], posicao(i, 129)], guia);
      legendaCanvas(ctx, classeNota[nota], posicao(i, 151));
    });
    if (modo !== 0 && triangulo) {
      const vertice = frase.map(item => ponto(item[0]));
      linha(ctx, [...vertice, vertice[0]], corModelo[2], 2, [6, 4]);
      vertice.forEach((item, i) => circulo(ctx, item, 7, corModelo[i], "#fff9ee"));
    }
    if (modo !== 1) frase.forEach((item, i) => {
      const trecho = item.map(ponto);
      linha(ctx, trecho, corModelo[i], 3);
      trecho.forEach(posicao => circulo(ctx, posicao, 4.5, corModelo[i]));
    });
    botao.forEach(item => item.setAttribute("aria-pressed", Number(item.value) === modo));
  }
  botao.forEach(item => { item.onclick = () => desenhar(Number(item.value)); });
  desenhar(triangulo ? 2 : 0);
}

function montarTonal(destino, tonalidade) {
  const nota = intervalo => classeNota[(tonalidade + intervalo) % 12];
  const no = [[2, 180, 43, 0], [5, 317, 180, 0], [9, 180, 317, 0], [11, 43, 180, 0],
    [7, 124, 124, 1], [4, 236, 236, 1], [0, 180, 180, 2]];
  destino.innerHTML = `<canvas class="modelo" width="360" height="360" role="img" aria-label="Mapa tonal maior com centro em ${nota(0)}"></canvas>
    <div class="legenda"><p><strong>Resolução</strong> · ${nota(0)}</p>
    <p><strong>Estabilidade</strong> · ${nota(4)} · ${nota(7)}</p>
    <p><strong>Menor estabilidade</strong> · ${[2, 5, 9, 11].map(nota).join(" · ")}</p></div>
    <small>Modelo geométrico simplificado da escala maior.</small>`;
  const ctx = destino.querySelector("canvas").getContext("2d");
  circulo(ctx, [180, 180], 137, "#fff2df", corModelo[0], [5, 5]);
  circulo(ctx, [180, 180], 79, "#f6d6f3", corModelo[1], [5, 5]);
  no.forEach(([, x, y]) => linha(ctx, [[180, 180], [x, y]], guia));
  no.forEach(([intervalo, x, y, grupo]) => {
    circulo(ctx, [x, y], intervalo === 0 ? 26 : 20, corModelo[grupo]);
    legendaCanvas(ctx, nota(intervalo), [x, y], 17, "#fff9ee");
  });
}

function montarCromatico(destino) {
  const gaita = tom.map((_, key) => {
    const nota = new Map();
    for (const sentido of [1, -1]) {
      for (let furo = 1; furo <= 10; furo++) {
        const midi = altura(furo * sentido, key);
        if (!nota.has(midi)) nota.set(midi, []);
        nota.get(midi).push(furo * sentido);
      }
    }
    return nota;
  });
  const faixa = gaita.flatMap(nota => [...nota.keys()]);
  const inicio = Math.min(...faixa);
  const fim = Math.max(...faixa);
  const oitava = Array.from({length: Math.floor(fim / 12) - Math.floor(inicio / 12) + 1},
    (_, i) => Math.floor(inicio / 12) - 1 + i);
  destino.innerHTML = `<div class="legenda"><p>+ Sopro · − Aspiração · célula vazia: indisponível</p></div>
    <div class="filtro"><label>Região do piano <select data-oitava><option value="">Todas as oitavas</option>
      ${oitava.map(item => `<option value="${item}">Oitava ${item}</option>`).join("")}</select></label>
    <label>Destacar gaita <select data-gaita><option value="">Todas as gaitas</option>
      ${tom.map((item, i) => `<option value="${i}">${item}</option>`).join("")}</select></label></div>
    <p>Deslize a grade para ver as outras notas.</p><div class="rolagem" tabindex="0" aria-label="Grade cromática"><table class="chromatico"></table></div>`;
  const campoOitava = destino.querySelector("[data-oitava]");
  const campoGaita = destino.querySelector("[data-gaita]");
  const tabela = destino.querySelector("table");

  function atualizar() {
    const primeiro = campoOitava.value === "" ? inicio : Math.max(inicio, (Number(campoOitava.value) + 1) * 12);
    const ultimo = campoOitava.value === "" ? fim : Math.min(fim, (Number(campoOitava.value) + 2) * 12 - 1);
    const nota = Array.from({length: ultimo - primeiro + 1}, (_, i) => primeiro + i);
    const faixaPorOitava = new Map();
    for (const midi of nota) {
      const grupo = Math.floor(midi / 12) - 1;
      faixaPorOitava.set(grupo, (faixaPorOitava.get(grupo) || 0) + 1);
    }
    tabela.innerHTML = `<thead><tr><th rowspan="2" scope="col">Gaita</th>${[...faixaPorOitava].map(([grupo, total]) =>
      `<th colspan="${total}" scope="colgroup">Oitava ${grupo}</th>`).join("")}</tr><tr>${nota.map(midi =>
      `<th scope="col" class="${[1, 3, 6, 8, 10].includes(midi % 12) ? "acidente" : ""}">${nomeNota(midi)}</th>`).join("")}</tr></thead>
      <tbody>${gaita.map((furoDaGaita, i) => `<tr class="${campoGaita.value === String(i) ? "destacada" : ""}"><th scope="row">${classeNota[i]}</th>
      ${nota.map(midi => `<td>${(furoDaGaita.get(midi) || []).map(furo =>
        `<span class="${furo < 0 ? "aspirado" : ""}">${furo < 0 ? "−" : "+"}${Math.abs(furo)}</span>`).join("")}</td>`).join("")}</tr>`).join("")}</tbody>`;
  }
  campoOitava.onchange = () => { destino.querySelector(".rolagem").scrollLeft = 0; atualizar(); };
  campoGaita.onchange = atualizar;
  atualizar();
}
