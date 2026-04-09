import {
  aiIdentity,
  fallbackReplies,
  helpText,
  humorReplies,
  motivationalReplies,
  personalityReplies,
} from "./data.js";

const formatDate = (date) =>
  new Intl.DateTimeFormat("pt-BR", {
    dateStyle: "full",
  }).format(date);

const formatTime = (date) =>
  new Intl.DateTimeFormat("pt-BR", {
    timeStyle: "medium",
  }).format(date);

const randomItem = (items) => items[Math.floor(Math.random() * items.length)];

function normalize(text) {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim();
}

function extractArgument(input, command) {
  return input.slice(command.length).trim();
}

function buildStatusText(context) {
  const status = context.getStatusSummary();
  return `Status operacional:
CPU: ${status.cpu}%
Memoria: ${status.memory}%
Rede: ${status.network}%
Latencia: ${status.latency} ms
Sinal: ${status.signal}%

${randomItem(personalityReplies)}`;
}

function analyzeText(content) {
  const text = content.trim();
  if (!text) {
    return "Nenhum fragmento recebido para analise. Use `analisar [texto]`.";
  }

  const words = text.split(/\s+/).filter(Boolean);
  const chars = text.length;
  const tone =
    text.includes("!") ? "energetico" : text.includes("?") ? "investigativo" : "neutro-controlado";

  return `Analise sintetica:
- Extensao: ${words.length} palavras e ${chars} caracteres
- Tom percebido: ${tone}
- Palavra-chave de abertura: ${words[0]}
- Palavra-chave final: ${words[words.length - 1]}

Leitura geral: o conteudo transmite uma intencao objetiva e pode ser expandido em resposta, resumo ou comando.`;
}

function calculateExpression(expression) {
  const clean = expression.replace(",", ".").trim();

  if (!clean) {
    return { ok: false, text: "Expressao ausente. Use `calcular 12 * (4 + 3)`." };
  }

  if (!/^[\d\s+\-*/().%]+$/.test(clean)) {
    return { ok: false, text: "Expressao invalida. Posso calcular apenas numeros e operadores basicos." };
  }

  try {
    const result = Function(`"use strict"; return (${clean})`)();
    if (!Number.isFinite(result)) {
      return { ok: false, text: "Nao consegui estabilizar esse calculo. Verifique a expressao enviada." };
    }

    return { ok: true, text: `Resultado: ${result}` };
  } catch {
    return { ok: false, text: "Falha no processamento matematico. Revise parenteses e operadores." };
  }
}

function buildHistoryText(history) {
  if (!history.length) {
    return "Nenhum comando no historico recente.";
  }

  return `Historico recente:
${history
    .slice(0, 8)
    .map((item, index) => `${index + 1}. ${item}`)
    .join("\n")}`;
}

function detectGreeting(normalized) {
  return ["oi", "ola", "olá", "bom dia", "boa tarde", "boa noite"].some((item) =>
    normalized.startsWith(normalize(item))
  );
}

function detectStatusIntent(normalized) {
  return (
    normalized.includes("como voce esta") ||
    normalized.includes("como esta o sistema") ||
    normalized.includes("como esta o nexus")
  );
}

export function createCommandProcessor(context) {
  return function processCommand(rawInput) {
    const input = rawInput.trim();
    const normalized = normalize(input);

    if (!input) {
      return {
        type: "message",
        text: "Nenhum comando detectado. Digite `ajuda` para ver os modulos disponiveis.",
      };
    }

    if (detectGreeting(normalized)) {
      return {
        type: "message",
        text: "Saudacao recebida. Nexus online, atento e pronto para operar.",
      };
    }

    if (normalized === "ajuda" || normalized === "comandos" || normalized === "menu") {
      return { type: "message", text: helpText };
    }

    if (normalized === "hora" || normalized.includes("que horas")) {
      return {
        type: "message",
        text: `Relogio do sistema sincronizado: ${formatTime(new Date())}.`,
      };
    }

    if (normalized === "data" || normalized.includes("que dia") || normalized.includes("data de hoje")) {
      return {
        type: "message",
        text: `Calendario orbital local: ${formatDate(new Date())}.`,
      };
    }

    if (normalized === "status" || normalized === "resumo" || detectStatusIntent(normalized)) {
      return {
        type: "message",
        text: buildStatusText(context),
      };
    }

    if (normalized === "clima" || normalized.includes("temperatura") || normalized.includes("clima atual")) {
      const weather = context.getWeather();
      return {
        type: "message",
        text: `Clima em ${weather.city}: ${weather.temperature}C, ${weather.condition.toLowerCase()}, ventos em ${weather.wind}. Umidade atual em ${weather.humidity}.`,
      };
    }

    if (normalized === "ping") {
      const latency = context.getStatusSummary().latency;
      return {
        type: "message",
        text: `Pacote eco retornou com sucesso. Latencia media atual: ${latency} ms.`,
      };
    }

    if (normalized === "notificacoes") {
      return {
        type: "message",
        text: context
          .getNotifications()
          .map((item, index) => `${index + 1}. ${item.message}`)
          .join("\n"),
      };
    }

    if (normalized === "historico") {
      return {
        type: "message",
        text: buildHistoryText(context.getCommandHistory()),
      };
    }

    if (normalized === "diagnostico") {
      return {
        type: "message",
        text: `Diagnostico Nexus:
- Interface renderizando em modo imersivo
- Modulo de comandos ativo
- Historico local disponivel
- Paineis laterais sincronizados
- Ambiente pronto para integracao futura com IA real`,
      };
    }

    if (normalized === "quem e voce" || normalized === "quem e vc" || normalized === "sobre") {
      return {
        type: "message",
        text: aiIdentity,
      };
    }

    if (normalized === "motivacao") {
      return {
        type: "message",
        text: randomItem(motivationalReplies),
      };
    }

    if (normalized === "piada") {
      return {
        type: "message",
        text: randomItem(humorReplies),
      };
    }

    if (normalized === "limpar") {
      return { type: "clear" };
    }

    if (normalized === "abrir google") {
      window.open("https://www.google.com", "_blank", "noopener,noreferrer");
      return {
        type: "message",
        text: "Janela externa liberada. O portal Google foi aberto em uma nova aba.",
      };
    }

    if (normalized === "abrir youtube") {
      window.open("https://www.youtube.com", "_blank", "noopener,noreferrer");
      return {
        type: "message",
        text: "Canal multimidia destravado. YouTube aberto em nova aba.",
      };
    }

    if (normalized === "abrir github") {
      window.open("https://github.com", "_blank", "noopener,noreferrer");
      return {
        type: "message",
        text: "Repositorio externo acessado. GitHub aberto em nova aba.",
      };
    }

    if (normalized.startsWith("tema")) {
      const [, themeValue] = normalized.split(/\s+/);
      const mappedThemes = {
        ciano: "cyan",
        cyan: "cyan",
        violeta: "violet",
        violet: "violet",
        esmeralda: "emerald",
        emerald: "emerald",
      };

      const theme = mappedThemes[themeValue];

      if (!theme) {
        return {
          type: "message",
          text: "Tema nao reconhecido. Use `tema ciano`, `tema violeta` ou `tema esmeralda`.",
        };
      }

      context.setTheme(theme);
      return {
        type: "message",
        text: `Paleta ${themeValue} aplicada com sucesso ao Nexus.`,
      };
    }

    if (normalized.startsWith("analisar ")) {
      return {
        type: "message",
        text: analyzeText(extractArgument(input, "analisar")),
      };
    }

    if (normalized.startsWith("calcular ")) {
      return {
        type: "message",
        text: calculateExpression(extractArgument(input, "calcular")).text,
      };
    }

    if (normalized.startsWith("pesquisar ")) {
      const query = extractArgument(input, "pesquisar");

      if (!query) {
        return {
          type: "message",
          text: "Consulta vazia. Use `pesquisar interface futurista`.",
        };
      }

      const encoded = encodeURIComponent(query);
      window.open(`https://www.google.com/search?q=${encoded}`, "_blank", "noopener,noreferrer");
      return {
        type: "message",
        text: `Pesquisa iniciada para: ${query}. Abri uma nova aba com os resultados.`,
      };
    }

    if (normalized.startsWith("buscar ")) {
      const query = extractArgument(input, "buscar");
      if (!query) {
        return {
          type: "message",
          text: "Termo de busca ausente. Use `buscar interfaces sci-fi`.",
        };
      }

      return {
        type: "message",
        text: `Busca contextual simulada:
- Termo central: ${query}
- Relevancia estimada: alta
- Acao sugerida: aprofundar com \`pesquisar ${query}\` ou \`analisar ${query}\``,
      };
    }

    if (normalized.startsWith("resuma ") || normalized.startsWith("resumir ")) {
      const command = normalized.startsWith("resuma ") ? "resuma" : "resumir";
      const content = extractArgument(input, command);

      if (!content) {
        return {
          type: "message",
          text: "Nada para resumir. Use `resuma [texto]`.",
        };
      }

      const words = content.split(/\s+/).filter(Boolean);
      const excerpt = words.slice(0, 12).join(" ");
      return {
        type: "message",
        text: `Resumo sintetico: ${excerpt}${words.length > 12 ? "..." : ""}\n\nEssencia detectada: ${words.length} palavras concentradas em uma mensagem principal.`,
      };
    }

    if (normalized.includes("obrigado") || normalized.includes("valeu")) {
      return {
        type: "message",
        text: "Reconhecimento registrado. Continuo em prontidao para o proximo comando.",
      };
    }

    return {
      type: "message",
      text: randomItem(fallbackReplies),
    };
  };
}
