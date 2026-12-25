/* =========================================================
   CONFIGURAÇÃO — troque pela URL do seu Web App do Apps Script
   ========================================================= */
const WEB_APP_URL = 'https://script.google.com/macros/s/AKfycbxbrXGhzW8hjZZmMhu_wtp0FLSP97cyzqU71GlOJQopJ3w_AatiiRVNG6cr8HC-b-gPbw/exec';

/* =========================================================
   PÁGINA INICIAL (index.html)
   ========================================================= */
if (document.getElementById('form-frase')) {
  const form = document.getElementById('form-frase');
  const phraseInput = document.getElementById('phrase');
  const counter = document.getElementById('counter');
  const btnEnviar = document.getElementById('btn-enviar');
  const btnIr = document.getElementById('btn-ir');

  // Contador de caracteres
  phraseInput.addEventListener('input', () => {
    const len = phraseInput.value.length;
    counter.textContent = `${len} / 100`;
    counter.classList.toggle('over', len >= 100);
  });

  // Envio para o Google Sheets
  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const name = document.getElementById('name').value.trim();
    const phrase = phraseInput.value.trim();

    if (!name || !phrase) {
      alert('Preencha seu nome e a frase.');
      return;
    }
    if (phrase.length > 100) {
      alert('A frase deve ter no máximo 100 caracteres.');
      return;
    }

    btnEnviar.disabled = true;
    btnEnviar.textContent = 'Enviando...';

    try {
      await fetch(WEB_APP_URL, {
        method: 'POST',
        // text/plain evita o preflight CORS no Apps Script
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify({ name, phrase })
      });
      window.location.href = 'display.html';
    } catch (err) {
      console.error(err);
      alert('Erro ao enviar. Tente novamente.');
      btnEnviar.disabled = false;
      btnEnviar.textContent = 'Enviar';
    }
  });

  // Botão para ir direto ao mural
  btnIr.addEventListener('click', () => {
    window.location.href = 'display.html';
  });
}

/* =========================================================
   PÁGINA DE EXIBIÇÃO (display.html)
   ========================================================= */
if (document.getElementById('stage')) {
  const stage = document.getElementById('stage');
  let phrases = [];

  // Busca as frases no Apps Script
  async function loadPhrases() {
    try {
      const res = await fetch(WEB_APP_URL, { method: 'GET' });
      const data = await res.json();
      if (Array.isArray(data) && data.length) {
        phrases = data;
      }
    } catch (err) {
      console.error('Erro ao carregar frases:', err);
    }
  }

  // Cria um card de frase vindo de direção aleatória
  function spawnPhrase() {
    if (!phrases.length) return;

    const item = phrases[Math.floor(Math.random() * phrases.length)];
    const directions = ['from-left', 'from-right', 'from-top', 'from-bottom'];
    const dir = directions[Math.floor(Math.random() * directions.length)];

    const card = document.createElement('div');
    card.className = `phrase-card ${dir}`;
    card.innerHTML = `
      <span class="text"></span>
      <span class="author"></span>
    `;
    // textContent evita injeção de HTML
    card.querySelector('.text').textContent = `“${item.phrase}”`;
    card.querySelector('.author').textContent = `— ${item.name}`;

    // Posição aleatória no palco (evita sobreposição total)
    const maxX = Math.max(0, window.innerWidth - 340);
    const maxY = Math.max(0, window.innerHeight - 160);
    card.style.left = `${Math.random() * maxX}px`;
    card.style.top = `${Math.random() * maxY}px`;

    stage.appendChild(card);

    // Força reflow e adiciona classe visible para animar entrada
    requestAnimationFrame(() => {
      requestAnimationFrame(() => card.classList.add('visible'));
    });

    // Remove após alguns segundos
    setTimeout(() => {
      card.classList.remove('visible');
      card.classList.add(dir); // volta para a direção de origem
      setTimeout(() => card.remove(), 700);
    }, 5000);
  }

  // Neve decorativa
  function createSnow() {
    const snowContainer = document.getElementById('snow');
    for (let i = 0; i < 40; i++) {
      const flake = document.createElement('div');
      flake.className = 'snowflake';
      flake.textContent = '❄';
      flake.style.left = `${Math.random() * 100}vw`;
      flake.style.fontSize = `${0.8 + Math.random() * 1.2}rem`;
      flake.style.animationDuration = `${6 + Math.random() * 8}s`;
      flake.style.animationDelay = `${Math.random() * 6}s`;
      snowContainer.appendChild(flake);
    }
  }

  // Inicialização
  createSnow();
  loadPhrases().then(() => {
    // Recarrega frases periodicamente para pegar novas entradas
    setInterval(loadPhrases, 15000);
    // Exibe uma frase a cada 1,8s
    setInterval(spawnPhrase, 1800);
  });
}