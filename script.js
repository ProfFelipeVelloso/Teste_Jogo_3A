// CAÇADA AO TESOURO - 3º A
// Este arquivo controla o nome do estudante, as missões, a pontuação e as mensagens.

const $ = (seletor) => document.querySelector(seletor);

const welcome = $("#welcome");
const adventure = $("#adventure");
const gamePanel = $("#game-panel");
const finishCard = $("#finish-card");
const gameContent = $("#game-content");
const feedback = $("#feedback");
const modal = $("#congrats-modal");

const missionNames = [
  "Complete as palavras",
  "Caça-palavras",
  "Cruzadinhas",
  "Ligue a palavra à imagem",
  "Desperte sua criatividade"
];

const state = {
  student: "",
  points: 0,
  completed: [],
  currentMission: 0,
  questionIndex: 0,
  questionPoints: 0,
  foundWords: [],
  selectedCells: [],
  matches: [],
  selectedImage: null
};

// Banco inicial de questões. Você poderá ampliar e editar este conteúdo.
const fillQuestions = [
  { word: "BR__CA", answer: "AN", options: ["AN", "EN", "IN"], tip: "A palavra é BRANCA. Leia as sílabas: BRAN-CA." },
  { word: "CA__LO", answer: "VA", options: ["VA", "BO", "PA"], tip: "A palavra é CAVALO." },
  { word: "JA__LA", answer: "NE", options: ["NE", "NA", "NO"], tip: "A palavra é JANELA." },
  { word: "BO__A", answer: "L", options: ["L", "T", "C"], tip: "A palavra é BOLA." },
  { word: "CA__SA", answer: "MI", options: ["MI", "NO", "RA"], tip: "A palavra é CAMISA." }
];

// Para as palavras com lacunas, a resposta deve completar exatamente a palavra exibida.
const wordSearchRows = [
  "CASAXP",
  "LIVROA",
  "BOLAMT",
  "SOLYEO",
  "FLORRS",
  "GATOAX"
];
const wordSearchTargets = ["CASA", "LIVRO", "BOLA", "SOL", "FLOR", "GATO"];

const crosswordQuestions = [
  { clue: "Animal que mia e gosta de leite.", answer: "GATO" },
  { clue: "Fruta vermelha que pode ser doce.", answer: "MAÇÃ" },
  { clue: "Usamos para ler histórias.", answer: "LIVRO" },
  { clue: "Brilha no céu durante o dia.", answer: "SOL" }
];

const pairs = [
  { emoji: "🍎", word: "MAÇÃ" },
  { emoji: "⚽", word: "BOLA" },
  { emoji: "🐱", word: "GATO" },
  { emoji: "📚", word: "LIVRO" }
];

let wordStart = null;
let wordEnd = null;
let crosswordChecked = false;

$("#student-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const name = $("#student-name").value.trim().replace(/\s+/g, " ");
  if (name.length < 3 || name.split(" ").length < 2) {
    $("#name-hint").textContent = "Escreva seu nome e sobrenome para iniciar a aventura.";
    $("#name-hint").style.color = "#a64f32";
    return;
  }
  state.student = name;
  $("#student-greeting").textContent = `Olá, ${name.split(" ")[0]}! Sua aventura começa agora.`;
  welcome.classList.add("hidden");
  adventure.classList.remove("hidden");
  updateProgress();
  window.scrollTo({ top: 0, behavior: "smooth" });
});

$("#mission-map").addEventListener("click", (event) => {
  const card = event.target.closest("[data-mission]");
  if (!card || card.disabled) return;
  openMission(Number(card.dataset.mission));
});

$("#back-to-map").addEventListener("click", () => {
  gamePanel.classList.add("hidden");
  adventure.classList.remove("hidden");
  feedback.textContent = "";
});

$("#continue-button").addEventListener("click", () => {
  modal.classList.add("hidden");
  if (state.completed.length === 5) {
    showFinish();
  } else {
    gamePanel.classList.add("hidden");
    adventure.classList.remove("hidden");
    updateProgress();
  }
});

$("#restart-adventure").addEventListener("click", () => {
  state.points = 0;
  state.completed = [];
  state.questionIndex = 0;
  $("#total-points").textContent = "0";
  $("#medal-count").textContent = "0";
  finishCard.classList.add("hidden");
  adventure.classList.remove("hidden");
  updateProgress();
});

function updateProgress() {
  const count = state.completed.length;
  $("#progress-label").textContent = `${count} de 5 missões concluídas`;
  $("#progress-fill").style.width = `${count * 20}%`;
  $("#total-points").textContent = state.points;
  $("#medal-count").textContent = count;

  document.querySelectorAll(".mission-card").forEach((card, index) => {
    const done = state.completed.includes(index);
    const unlocked = index === 0 || state.completed.includes(index - 1) || done;
    card.disabled = !unlocked;
    card.classList.toggle("locked", !unlocked);
    card.classList.toggle("available", unlocked && !done);
    card.classList.toggle("completed", done);
    card.querySelector(".status").textContent = done ? "✓ Concluída" : unlocked ? "▶ Começar" : "🔒 Bloqueada";
  });
}

function openMission(index) {
  state.currentMission = index;
  state.questionIndex = 0;
  state.questionPoints = 0;
  state.foundWords = [];
  state.selectedCells = [];
  state.matches = [];
  state.selectedImage = null;
  wordStart = null;
  wordEnd = null;
  crosswordChecked = false;

  adventure.classList.add("hidden");
  finishCard.classList.add("hidden");
  gamePanel.classList.remove("hidden");
  $("#mission-tag").textContent = `${index + 1}ª MISSÃO`;
  $("#game-points").textContent = state.points;
  feedback.textContent = "";
  feedback.className = "feedback";

  if (index === 0) renderFillWords();
  if (index === 1) renderWordSearch();
  if (index === 2) renderCrossword();
  if (index === 3) renderMatching();
  if (index === 4) renderWriting();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function addPoints(amount) {
  state.points += amount;
  state.questionPoints += amount;
  $("#total-points").textContent = state.points;
  $("#game-points").textContent = state.points;
}

// MISSÃO 1 - COMPLETE AS PALAVRAS
function renderFillWords() {
  const q = fillQuestions[state.questionIndex];
  gameContent.innerHTML = `
    <h2 class="activity-title">🔤 Complete as palavras</h2>
    <p class="activity-instruction">Escolha as letras que completam a palavra. Leia com atenção!</p>
    <div class="question-card">
      <p>Qual opção completa a palavra?</p>
      <div class="word-blank">${q.word}</div>
      <div class="choices">${q.options.map(option => `<button class="choice" data-answer="${option}">${option}</button>`).join("")}</div>
      <p>Desafio ${state.questionIndex + 1} de ${fillQuestions.length}</p>
    </div>
  `;
  gameContent.querySelectorAll("[data-answer]").forEach(button => {
    button.addEventListener("click", () => {
      const chosen = button.dataset.answer;
      if (chosen === q.answer) {
        button.classList.add("correct");
        addPoints(10);
        feedback.textContent = "🌟 Muito bem! Você descobriu a resposta! +10 pontos";
        feedback.className = "feedback";
        lockChoices();
        addNextButton(state.questionIndex === fillQuestions.length - 1 ? "Concluir missão" : "Próxima palavra", () => {
          state.questionIndex++;
          if (state.questionIndex < fillQuestions.length) renderFillWords();
          else completeMission();
        });
      } else {
        button.classList.add("wrong");
        feedback.textContent = "💛 Boa tentativa! Leia a palavra devagar e tente outra opção.";
        feedback.className = "feedback error";
      }
    });
  });
}
function lockChoices() {
  gameContent.querySelectorAll("[data-answer]").forEach(button => button.disabled = true);
}

// MISSÃO 2 - CAÇA-PALAVRAS
function renderWordSearch() {
  gameContent.innerHTML = `
    <h2 class="activity-title">🔎 Caça-palavras</h2>
    <p class="activity-instruction">Encontre as palavras escondidas. Clique na primeira e na última letra da palavra, na mesma linha.</p>
    <div class="word-list">${wordSearchTargets.map(w => `<span class="word-chip ${state.foundWords.includes(w) ? "found" : ""}">${w}</span>`).join("")}</div>
    <div class="word-grid">${wordSearchRows.join("").split("").map((letter, i) => `<button class="letter-cell ${state.selectedCells.includes(i) ? "selected" : ""}" data-cell="${i}" aria-label="Letra ${letter}">${letter}</button>`).join("")}</div>
    <div class="next-row"><button class="button button-light" id="clear-selection">Limpar seleção</button></div>
  `;
  gameContent.querySelectorAll("[data-cell]").forEach(button => {
    button.addEventListener("click", () => selectWordCell(Number(button.dataset.cell)));
  });
  $("#clear-selection").addEventListener("click", () => {
    state.selectedCells = [];
    renderWordSearch();
  });
  if (state.foundWords.length === wordSearchTargets.length) {
    addNextButton("Concluir missão", completeMission);
  }
}

function selectWordCell(index) {
  if (state.foundWords.length === wordSearchTargets.length) return;
  if (state.selectedCells.length === 0) {
    state.selectedCells = [index];
  } else {
    const first = state.selectedCells[0];
    const rowA = Math.floor(first / 6), rowB = Math.floor(index / 6);
    const colA = first % 6, colB = index % 6;
    if (rowA === rowB) {
      const min = Math.min(colA, colB), max = Math.max(colA, colB);
      state.selectedCells = Array.from({ length: max - min + 1 }, (_, i) => rowA * 6 + min + i);
      const word = state.selectedCells.map(i => wordSearchRows[Math.floor(i / 6)][i % 6]).join("");
      const reversed = word.split("").reverse().join("");
      const found = wordSearchTargets.find(target => target === word || target === reversed);
      if (found && !state.foundWords.includes(found)) {
        state.foundWords.push(found);
        addPoints(10);
        feedback.textContent = `🎉 Você encontrou ${found}! +10 pontos`;
        feedback.className = "feedback";
        state.selectedCells.forEach(i => {
          const cell = gameContent.querySelector(`[data-cell="${i}"]`);
          if (cell) cell.classList.add("found");
        });
      } else {
        feedback.textContent = "Continue procurando! Você consegue encontrar outra palavra.";
        feedback.className = "feedback error";
      }
      setTimeout(() => {
        state.selectedCells = [];
        renderWordSearch();
      }, 550);
      return;
    } else {
      state.selectedCells = [index];
    }
  }
  renderWordSearch();
}

// MISSÃO 3 - CRUZADINHAS
function renderCrossword() {
  gameContent.innerHTML = `
    <h2 class="activity-title">🧩 Cruzadinhas</h2>
    <p class="activity-instruction">Leia cada pista e escreva a palavra correspondente. Use letras maiúsculas ou minúsculas.</p>
    <div class="clue-list">
      ${crosswordQuestions.map((q, i) => `<div class="clue"><label for="clue-${i}">${i + 1}. ${q.clue}</label><input id="clue-${i}" type="text" maxlength="8" autocomplete="off" placeholder="Sua resposta"></div>`).join("")}
    </div>
    <div class="next-row"><button class="button button-green" id="check-crossword">Conferir respostas</button></div>
  `;
  $("#check-crossword").addEventListener("click", () => {
    let correct = 0;
    crosswordQuestions.forEach((q, i) => {
      const input = $(`#clue-${i}`);
      const value = normalize(input.value);
      if (value === normalize(q.answer)) {
        correct++;
        input.style.borderColor = "#399b50";
        input.disabled = true;
      } else {
        input.style.borderColor = "#d46b50";
      }
    });
    if (correct === crosswordQuestions.length) {
      addPoints(40);
      feedback.textContent = "🏆 Todas as pistas resolvidas! Você é um(a) grande detetive das palavras! +40 pontos";
      feedback.className = "feedback";
      $("#check-crossword").disabled = true;
      addNextButton("Concluir missão", completeMission);
    } else {
      feedback.textContent = `Você acertou ${correct} de ${crosswordQuestions.length}. Revise as respostas marcadas e tente novamente!`;
      feedback.className = "feedback error";
    }
  });
}

// MISSÃO 4 - RELACIONAR IMAGEM E PALAVRA
function renderMatching() {
  const shuffledWords = [...pairs].sort((a, b) => a.word.localeCompare(b.word));
  gameContent.innerHTML = `
    <h2 class="activity-title">🖼️ Ligue a palavra à imagem</h2>
    <p class="activity-instruction">Primeiro, escolha uma imagem. Depois, escolha a palavra que combina com ela.</p>
    <div class="match-layout">
      <div class="match-column">${pairs.map((p, i) => `<button class="match-item match-image" data-image="${i}" ${state.matches.includes(i) ? "disabled" : ""}>${p.emoji}</button>`).join("")}</div>
      <div class="match-column">${shuffledWords.map(p => {
        const i = pairs.findIndex(pair => pair.word === p.word);
        return `<button class="match-item" data-word="${i}" ${state.matches.includes(i) ? "disabled" : ""}>${p.word}</button>`;
      }).join("")}</div>
    </div>
    <p class="form-hint" style="text-align:center">Combinações encontradas: ${state.matches.length} de ${pairs.length}</p>
  `;
  gameContent.querySelectorAll("[data-image]").forEach(button => {
    button.addEventListener("click", () => {
      state.selectedImage = Number(button.dataset.image);
      gameContent.querySelectorAll("[data-image]").forEach(b => b.classList.toggle("selected", Number(b.dataset.image) === state.selectedImage));
      feedback.textContent = "Agora escolha a palavra correspondente.";
      feedback.className = "feedback";
    });
  });
  gameContent.querySelectorAll("[data-word]").forEach(button => {
    button.addEventListener("click", () => {
      if (state.selectedImage === null) {
        feedback.textContent = "Escolha uma imagem primeiro.";
        feedback.className = "feedback error";
        return;
      }
      const wordIndex = Number(button.dataset.word);
      if (wordIndex === state.selectedImage) {
        state.matches.push(wordIndex);
        addPoints(10);
        feedback.textContent = `👏 Isso mesmo! ${pairs[wordIndex].word} combina com a imagem. +10 pontos`;
        feedback.className = "feedback";
        state.selectedImage = null;
        renderMatching();
        if (state.matches.length === pairs.length) addNextButton("Concluir missão", completeMission);
      } else {
        feedback.textContent = "Quase! Observe bem a imagem e tente outra palavra.";
        feedback.className = "feedback error";
      }
    });
  });
}

// MISSÃO 5 - PRODUÇÃO TEXTUAL
function renderWriting() {
  gameContent.innerHTML = `
    <h2 class="activity-title">✍️ Desperte sua criatividade</h2>
    <p class="activity-instruction">Observe a cena e invente uma história. Pense: quem está nela? Onde acontece? O que pode acontecer?</p>
    <div class="question-card">
      <div class="prompt-scene" role="img" aria-label="Praia com coqueiro, sol, barco e baú do tesouro">🌴 ☀️ 🌊 ⛵ 🏝️ 💎<p>Uma ilha misteriosa e um tesouro escondido...</p></div>
      <label for="story-text">Minha história</label>
      <textarea id="story-text" maxlength="1200" placeholder="Era uma vez..."></textarea>
      <p class="form-hint">Dica: escreva pelo menos 3 frases. Lembre-se de usar letras maiúsculas no início e pontuação no final.</p>
      <div class="next-row"><button class="button button-green" id="send-story">Enviar minha história</button></div>
    </div>
  `;
  $("#send-story").addEventListener("click", () => {
    const story = $("#story-text").value.trim();
    const sentences = story.split(/[.!?]+/).filter(s => s.trim().length > 0);
    if (story.length < 40 || sentences.length < 3) {
      feedback.textContent = "Sua história está começando! Acrescente mais ideias para formar pelo menos três frases.";
      feedback.className = "feedback error";
      return;
    }
    addPoints(50);
    feedback.textContent = "🌈 Que imaginação incrível! Você criou sua própria história! +50 pontos";
    feedback.className = "feedback";
    $("#send-story").disabled = true;
    addNextButton("Concluir aventura", completeMission);
  });
}

function addNextButton(label, callback) {
  const row = document.createElement("div");
  row.className = "next-row";
  const button = document.createElement("button");
  button.className = "button button-green";
  button.textContent = label;
  button.addEventListener("click", callback);
  row.appendChild(button);
  gameContent.appendChild(row);
}

function normalize(value) {
  return value.trim().toLocaleUpperCase("pt-BR").normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}

function completeMission() {
  const index = state.currentMission;
  if (!state.completed.includes(index)) state.completed.push(index);
  updateProgress();

  $("#congrats-title").textContent = `Parabéns, ${state.student}!`;
  $("#congrats-message").textContent = `Você concluiu a ${index + 1}ª missão: ${missionNames[index]}. Continue se esforçando e descobrindo coisas novas!`;
  $("#reward-message").textContent = `🏅 Você ganhou uma medalha e já conquistou ${state.points} pontos!`;
  $("#continue-button").textContent = state.completed.length === 5 ? "Ver meu tesouro 🏆" : "Próxima missão →";
  modal.classList.remove("hidden");
}

function showFinish() {
  gamePanel.classList.add("hidden");
  adventure.classList.add("hidden");
  finishCard.classList.remove("hidden");
  $("#finish-name").textContent = state.student;
  $("#finish-points").textContent = state.points;
  window.scrollTo({ top: 0, behavior: "smooth" });
}
