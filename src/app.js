import { createCommandProcessor } from "./commands.js";
import { quickNotifications, themes } from "./data.js";

const app = document.querySelector("#app");
const terminalOutput = document.querySelector("#terminal-output");
const commandForm = document.querySelector("#command-form");
const commandInput = document.querySelector("#command-input");
const notificationList = document.querySelector("#notification-list");
const themeButtons = document.querySelectorAll(".theme-button");
const launchScreen = document.querySelector("#launch-screen");
const launchButton = document.querySelector("#launch-button");
const commandChipRow = document.querySelector("#command-chip-row");
const topbarSubtitle = document.querySelector("#topbar-subtitle");
const clockReadout = document.querySelector("#clock-readout");
const modeChip = document.querySelector("#mode-chip");
const cpuInline = document.querySelector("#cpu-inline");
const weatherInline = document.querySelector("#weather-inline");

const rotatingTaglines = [
  "Console imersivo para produtos AI-first",
  "Interface experimental com presenca cinematografica",
  "Case visual pronto para evoluir com IA real",
];

const modeLabels = [
  "Modo assistente",
  "Modo analitico",
  "Modo showcase",
  "Modo interface viva",
];

const state = {
  theme: "cyan",
  commandHistory: [],
  historyIndex: -1,
  metrics: {
    cpu: 38,
    memory: 64,
    network: 82,
    latency: 19,
    signal: 97,
  },
  weather: {
    city: "Sao Paulo",
    temperature: 19,
    condition: "Neblina luminosa",
    wind: "12 km/h",
    humidity: "73%",
  },
  notifications: quickNotifications.map((message, index) => ({
    id: `${Date.now()}-${index}`,
    message,
    time: getRelativeTime(index * 7),
  })),
};

function getRelativeTime(minutesAgo = 0) {
  const date = new Date(Date.now() - minutesAgo * 60 * 1000);
  return new Intl.DateTimeFormat("pt-BR", {
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

function clampMetric(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function fluctuateMetrics() {
  state.metrics.cpu = clampMetric(state.metrics.cpu + randomBetween(-6, 6), 18, 91);
  state.metrics.memory = clampMetric(state.metrics.memory + randomBetween(-3, 3), 44, 88);
  state.metrics.network = clampMetric(state.metrics.network + randomBetween(-5, 4), 58, 99);
  state.metrics.latency = clampMetric(state.metrics.latency + randomBetween(-4, 5), 8, 36);
  state.metrics.signal = clampMetric(state.metrics.signal + randomBetween(-2, 2), 89, 100);
}

function randomBetween(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function renderSummary() {
  cpuInline.textContent = `${state.metrics.cpu}%`;
  weatherInline.textContent = `${state.weather.temperature}C em ${state.weather.city}`;
}

function renderNotifications() {
  notificationList.innerHTML = state.notifications
    .map(
      (item) => `
        <article class="notification-card">
          <span class="notification-time">${item.time}</span>
          <p>${item.message}</p>
        </article>
      `
    )
    .join("");
}

function setTheme(theme) {
  state.theme = theme;
  app.className = `app-shell ${themes[theme]}`;
  themeButtons.forEach((button) => {
    button.classList.toggle("active", button.dataset.theme === theme);
  });
}

function scrollTerminal() {
  terminalOutput.scrollTop = terminalOutput.scrollHeight;
}

function updateClock() {
  clockReadout.textContent = new Intl.DateTimeFormat("pt-BR", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  }).format(new Date());
}

function rotateHeaderState() {
  topbarSubtitle.textContent = rotatingTaglines[randomBetween(0, rotatingTaglines.length - 1)];
  modeChip.textContent = modeLabels[randomBetween(0, modeLabels.length - 1)];
}

function addEntry({ role, label, text, animate = false }) {
  const entry = document.createElement("article");
  entry.className = `terminal-entry ${role}`;
  entry.innerHTML = `
    <span class="entry-label">${label}</span>
    <div class="entry-text"></div>
  `;

  terminalOutput.appendChild(entry);
  const textNode = entry.querySelector(".entry-text");

  if (!animate) {
    textNode.textContent = text;
    scrollTerminal();
    return Promise.resolve();
  }

  return typeText(textNode, text);
}

function typeText(node, text) {
  return new Promise((resolve) => {
    let index = 0;
    const speed = 16;
    const cursor = document.createElement("span");
    cursor.className = "cursor";
    cursor.textContent = "_";
    node.appendChild(cursor);

    const step = () => {
      if (index >= text.length) {
        cursor.remove();
        resolve();
        return;
      }

      const nextChar = text[index];
      cursor.insertAdjacentText("beforebegin", nextChar);
      index += 1;
      scrollTerminal();
      window.setTimeout(step, nextChar === "\n" ? speed * 0.5 : speed);
    };

    step();
  });
}

function clearTerminal() {
  terminalOutput.innerHTML = "";
}

function prependBootSequence() {
  const introMessages = [
    "Inicializando Nexus AI Interface...",
    "Carregando modulos visuais, matriz de comandos e telemetria simulada.",
    "Sistema pronto. Digite `ajuda` para explorar os comandos.",
  ];

  introMessages.reduce(
    (promise, message, index) =>
      promise.then(() =>
        addEntry({
          role: "system",
          label: index === 0 ? "Boot" : "Nexus",
          text: message,
          animate: true,
        })
      ),
    Promise.resolve()
  );
}

function activateInterface() {
  if (app.classList.contains("ready")) {
    return;
  }

  app.classList.add("ready");
  launchButton.setAttribute("aria-pressed", "true");
  window.setTimeout(() => {
    commandInput.focus();
  }, 220);
}

const processCommand = createCommandProcessor({
  getStatusSummary: () => state.metrics,
  getWeather: () => state.weather,
  getNotifications: () => state.notifications,
  getCommandHistory: () => state.commandHistory,
  setTheme,
});

async function handleCommandSubmission(command) {
  await addEntry({
    role: "user",
    label: "Operador",
    text: `> ${command}`,
  });

  const result = processCommand(command);

  if (result.type === "clear") {
    clearTerminal();
    await addEntry({
      role: "system",
      label: "Nexus",
      text: "Console limpo. Sessao reorientada para novos comandos.",
      animate: true,
    });
    return;
  }

  await addEntry({
    role: "system",
    label: "Nexus",
    text: result.text,
    animate: true,
  });
}

async function dispatchCommand(command) {
  const sanitized = command.trim();
  if (!sanitized) {
    return;
  }

  state.commandHistory.unshift(sanitized);
  state.historyIndex = -1;
  await handleCommandSubmission(sanitized);
}

commandForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const command = commandInput.value.trim();

  if (!command) {
    commandInput.focus();
    return;
  }

  commandInput.value = "";

  await dispatchCommand(command);
});

commandInput.addEventListener("keydown", (event) => {
  if (!state.commandHistory.length) {
    return;
  }

  if (event.key === "ArrowUp") {
    event.preventDefault();
    state.historyIndex = Math.min(state.historyIndex + 1, state.commandHistory.length - 1);
    commandInput.value = state.commandHistory[state.historyIndex];
  }

  if (event.key === "ArrowDown") {
    event.preventDefault();
    state.historyIndex = Math.max(state.historyIndex - 1, -1);
    commandInput.value = state.historyIndex === -1 ? "" : state.commandHistory[state.historyIndex];
  }
});

themeButtons.forEach((button) => {
  button.addEventListener("click", () => {
    setTheme(button.dataset.theme);
    addEntry({
      role: "system",
      label: "Nexus",
      text: `Tema ${button.textContent.toLowerCase()} ativado pelo painel de controle.`,
      animate: true,
    });
  });
});

commandChipRow.addEventListener("click", async (event) => {
  const button = event.target.closest(".command-chip");
  if (!button) {
    return;
  }

  commandInput.value = button.dataset.command;
  commandInput.focus();
  await dispatchCommand(button.dataset.command);
  commandInput.value = "";
});

launchButton.addEventListener("click", () => {
  activateInterface();
});

launchScreen.addEventListener("keydown", (event) => {
  if (event.key === "Enter" || event.key === " ") {
    event.preventDefault();
    activateInterface();
  }
});

window.setInterval(() => {
  fluctuateMetrics();
  renderSummary();
}, 2200);

window.setInterval(() => {
  const temperature = clampMetric(state.weather.temperature + randomBetween(-1, 1), 16, 26);
  state.weather.temperature = temperature;
  renderSummary();
}, 9000);

window.setInterval(updateClock, 1000);
window.setInterval(rotateHeaderState, 4200);

renderSummary();
renderNotifications();
setTheme(state.theme);
updateClock();
rotateHeaderState();
prependBootSequence();
