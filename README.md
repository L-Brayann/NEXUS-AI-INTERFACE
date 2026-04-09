# Nexus AI Interface

Interface web futurista inspirada em assistentes virtuais inteligentes, com terminal central, widgets laterais e respostas simuladas em estilo sci-fi.

## Como executar

Abra o arquivo `index.html` diretamente no navegador.

Se preferir rodar com um servidor local, qualquer servidor estatico funciona.

## Comandos disponiveis

- `ajuda`
- `comandos`
- `hora`
- `data`
- `status`
- `resumo`
- `clima`
- `ping`
- `limpar`
- `abrir google`
- `abrir youtube`
- `abrir github`
- `tema ciano`
- `tema violeta`
- `tema esmeralda`
- `notificacoes`
- `diagnostico`
- `quem e voce`
- `historico`
- `analisar [texto]`
- `calcular [expressao]`
- `pesquisar [tema]`
- `buscar [tema]`
- `resuma [texto]`
- `motivacao`
- `piada`

## Estrutura

- `index.html`: estrutura principal da interface
- `styles.css`: identidade visual, layout e animacoes
- `src/data.js`: dados simulados e textos-base
- `src/commands.js`: parser e respostas dos comandos
- `src/app.js`: estado da interface, widgets e terminal

## Proximos passos sugeridos

- Integrar API real de clima
- Conectar LLM real para respostas naturais
- Adicionar comando por voz
- Persistir historico em armazenamento local
- Transformar em app React se quiser evoluir para uma arquitetura maior
