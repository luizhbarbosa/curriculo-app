# Arquitetura

## 1. Visão geral
Aplicação web de página única, **100% no navegador**, hospedada como site estático. Sem backend.
O navegador do aluno chama direto a API do provedor de IA escolhido, com a chave do próprio aluno.

```
┌──────────────────── Navegador do aluno ────────────────────┐
│  Interface ──► Lógica (prompt, fluxo, erros) ──► Exportação │
│     │                    │                         (PDF)    │
│     │                    ▼                                  │
│     │          Camada de provedores                         │
│     │      ┌───────────┬───────────┬──────────────┐         │
│     │      │ anthropic │  gemini   │ openai-compat│         │
│     │      └─────┬─────┴─────┬─────┴──────┬───────┘         │
│     ▼            │           │            │                 │
│  Armazenamento (sessionStorage / localStorage)              │
└──────────────────┼───────────┼────────────┼─────────────────┘
                   ▼           ▼            ▼
              API Claude   API Gemini   GPT, Grok, DeepSeek...
                  (chave do próprio aluno, via HTTPS)
```

**Padrões**: Adapter (um adaptador por família de API), Strategy (provedor e modelo de currículo trocáveis),
configuração em vez de código (`config/providers.json`), camadas separadas por contratos.

## 2. Camadas
| Camada | Responsabilidade | Arquivos |
|---|---|---|
| Interface | Telas, formulários, exibição do resultado | `index.html`, `css/`, `js/app.js` |
| Lógica | Monta o prompt, coordena o fluxo, trata erros | `js/prompt.js`, `js/app.js` |
| Provedores | Traduz o contrato comum para cada API | `js/providers/*` |
| Armazenamento | Salva/recupera chave e dados no navegador | `js/storage.js` |
| Exportação | Markdown seguro → HTML → impressão em PDF | `js/markdown.js`, `js/exportar.js` |

## 3. Estrutura de arquivos
```
/curriculo-app
  AGENTS.md  CLAUDE.md  GEMINI.md  README.md  CONTRIBUTING.md  LICENSE
  index.html
  /css      estilo.css            # inclui estilos de impressão (@media print)
  /js
    app.js            # inicialização e eventos
    prompt.js         # prompt padrão + montagem do prompt final
    storage.js        # chave, dados, preferências
    markdown.js       # conversor mínimo: escapa HTML e aplica marcação limitada
    exportar.js       # PDF via impressão do navegador
    /providers
      contract.js     # contrato comum, códigos e mensagens de erro
      index.js        # registro e escolha do adaptador pela família
      anthropic.js    # POST /v1/messages
      openai-compat.js  # POST /chat/completions; base HTTPS configurável
  /config   providers.json
  /modelos  perfil-mestre-modelo.md   # (e, depois, modelos de currículo)
  /docs     requisitos.md arquitetura.md prompt-base.md memoria.md tarefas.md trabalho-esqueleto.md
```

## 4. Famílias de adaptadores
| Família | Atende | Observação |
|---|---|---|
| `anthropic` | Claude | Formato próprio |
| `openai-compat` | GPT, Gemini (modo compatível), Grok, DeepSeek, Qwen, Kimi e outros | Um adaptador, vários provedores; muda URL base, modelo e chave |

`config/providers.json` descreve cada provedor. **Valores de URL e modelo devem ser confirmados na
documentação oficial de cada provedor** (mudam com frequência); por isso o arquivo traz `"confirmar": true`.

## 5. Contrato dos provedores
```
await adaptador.gerar({ chave, modelo, urlBase, sistema, textoUsuario, imagensVaga, timeoutMs })
  → { texto }                              // currículo + marcador + análise, em Markdown
  | { erro: { codigo, mensagem } }         // erro padronizado e seguro para exibir
```

`gerar` é assíncrona e retorna uma `Promise`. `chave`, `modelo`, `sistema` e `textoUsuario` são
textos; `urlBase` é opcional para adaptadores que usam URL configurável; `imagensVaga` é uma lista
opcional de imagens; `timeoutMs` é um limite opcional de espera. A chave é usada somente no
cabeçalho de autenticação da requisição HTTPS: nunca deve aparecer em URL, log, exceção ou mensagem
de erro. `textoUsuario` contém Perfil Mestre e vaga em blocos delimitados; ambos continuam no papel
de usuário, separados das instruções fixas do sistema. A vaga deve ser tratada como dado, conforme SEG07.

`js/providers/contract.js` documenta os tipos JSDoc, valida o formato do retorno com
`isProviderResult()` e oferece `createProviderError(codigo)`, que fornece mensagens em português
sem expor respostas brutas do provedor. `mapProviderHttpError(status)` converte HTTP 401 em chave
inválida, 408/504 em timeout, 402/429 em limite e demais estados em erro desconhecido.
`mapProviderRequestError(erro, timedOut)` converte aborto por tempo em timeout, falha de rede em
`SEM_REDE` e outras exceções em erro desconhecido. Códigos: `CHAVE_INVALIDA` (conferir chave e provedor),
`LIMITE_EXCEDIDO` (conferir saldo e limites), `SEM_REDE` (conferir conexão), `TIMEOUT` (tentar
novamente), `IMAGEM_NAO_SUPORTADA` (provedor sem suporte a imagem) e `ERRO_DESCONHECIDO`
(conferir configuração e tentar novamente). Adaptadores convertem respostas HTTP e falhas de rede
nesses códigos; os adaptadores OpenAI compatível e Anthropic usam esse mapeamento.

`js/providers/openai-compat.js` implementa `gerar` para `/chat/completions`, usando `urlBase`
HTTPS ou `https://api.openai.com/v1` por padrão. Envia a chave somente no cabeçalho Bearer, usa
mensagens de sistema e usuário, limita a espera e retorna apenas o texto da primeira escolha. A
CSP autoriza o domínio oficial OpenAI; outros domínios compatíveis precisam ser adicionados após
conferência antes de seu uso.

`js/providers/anthropic.js` implementa `gerar` para `https://api.anthropic.com/v1/messages`, com
cabeçalho Bearer e versão `2026-10-21`, instrução de sistema no campo `system` e vaga como mensagem
de usuário. Limita a resposta a 2.500 tokens, concatena blocos de texto e usa os mapeadores comuns
para autenticação, limite, timeout e rede. O código Anthropic `enforced_spend_limit_reached` em
HTTP 400 também é convertido em `LIMITE_EXCEDIDO`. Imagens retornam `IMAGEM_NAO_SUPORTADA` nesta
versão. A CSP permite `api.anthropic.com`.

Referências oficiais: [Anthropic Messages API](https://platform.claude.com/docs/en/api/messages/create),
[Anthropic API errors](https://platform.claude.com/docs/en/api/errors),
[OpenAI Chat Completions](https://developers.openai.com/api/reference/resources/chat) e
[OpenAI 429 errors](https://help.openai.com/en/articles/5955604-troubleshooting-api-rate-limits-and-429-errors).

## 6. Fluxo de dados
1. O aluno preenche o Perfil Mestre (`.md`) e a vaga.
2. `prompt.js` mantém as instruções fixas no sistema e monta a mensagem do usuário com Perfil Mestre e vaga em blocos delimitados, como dados.
3. `app.js` carrega `config/providers.json`, popula o seletor e seleciona o adaptador pela família; para provedores compatíveis, repassa a URL base configurada. Sistema e mensagem do usuário seguem diretamente à API, com timeout.
4. A interface mostra os estados ocioso, gerando, sucesso e erro; durante a chamada, exibe progresso e desativa o botão.
5. O app separa currículo e análise pelo marcador exato `---ANALISE---` em uma linha própria. `markdown.js` escapa o texto antes de aplicar títulos, listas e negrito limitados; só o HTML produzido por essa função é inserido no DOM. Se faltar ou repetir o marcador, mostra a resposta completa na área de currículo e avisa.
6. `exportar.js` abre a impressão nativa; `@page` define A4, CSS oculta a interface e mantém só o currículo, e um ajuste de escala limita o conteúdo a uma página. O PDF mantém texto selecionável.

O botão de PDF só habilita depois que há currículo separado pelo marcador. A folha de impressão mantém
somente `#resume-for-print`, usa margens A4 de 12 mm e escala o conteúdo até a altura útil de 273 mm.
O navegador imprime os elementos de texto e marcação diretamente; não cria uma imagem do currículo.

## 7. O que fica salvo no navegador
| Item | Onde | Observação |
|---|---|---|
| Chave de API | `sessionStorage` (padrão) ou `localStorage` se "lembrar" | Padrão: não lembrar |
| Perfil Mestre (`.md`) | `localStorage` + download manual | Download evita perda ao limpar o cache |
| Provedor e modelo | `localStorage` | Só preferência |
| Currículos gerados | Não salvos | O PDF é o registro |

`js/storage.js` oferece `saveApiKey(chave, { remember })`, `getApiKey()` e `clearApiKey()`;
`remember` é falso por padrão. Também oferece `saveProfile`/`getProfile`/`clearProfile`,
`savePreferences`/`getPreferences`/`clearPreferences` e `clearAllData()`. A limpeza geral remove
somente chaves com o prefixo `curriculo-app:` nos armazenamentos desta aplicação, sem apagar dados
de outros sites. `js/app.js` conecta a configuração de provedor, modelo e chave; as preferências
persistem em `localStorage`, enquanto a chave só é lembrada ali quando a opção é marcada.

## 8. Segurança (resumo; detalhes em `requisitos.md`)
- Escapar tudo que vem da IA antes de marcar (SEG03); nunca `innerHTML` com texto cru.
- CSP por meta tag (SEG04), exemplo inicial:
```html
<meta http-equiv="Content-Security-Policy"
  content="default-src 'self'; script-src 'self'; style-src 'self';
           img-src 'self' data: blob:; object-src 'none'; base-uri 'none';
           connect-src 'self' https://api.anthropic.com https://generativelanguage.googleapis.com [DOMÍNIOS DA LISTA FIXA];">
```
  Ajustar conforme os provedores da lista. [A CONFIRMAR] com a hospedagem escolhida.
- Chave nunca em URL, log, erro, PDF ou arquivo baixado.
- Sem CDN: dependências (se houver) ficam no repositório com versão fixa.

## 9. Decisões principais (registro completo em `memoria.md`)
| Decisão | Motivo | Alternativa descartada |
|---|---|---|
| Sem backend | Privacidade, custo zero, manutenção mínima | Servidor próprio com proxy |
| Chave do aluno (BYOK) | O projeto não paga nem guarda nada | Chave única do projeto |
| Perfil Mestre em Markdown | Fácil de editar e ideal para o prompt | JSON (frágil para quem não programa) |
| Famílias de adaptadores | Um adaptador atende vários provedores | Um adaptador por provedor |
| Gemini via modo compatível com OpenAI | Um adaptador a menos | Adaptador nativo |
| Chave só na sessão por padrão | Reduz risco de vazamento | Salvar sempre |
| PDF pela impressão do navegador [A CONFIRMAR] | Sem dependência, texto selecionável | Biblioteca de PDF |
| JS puro, sem framework | Simplicidade e menos superfície de ataque | React/Vue |

## 10. Riscos e limitações
- Provedor pode bloquear chamadas diretas do navegador (CORS): testar um a um; marcar como "não suportado" ou considerar proxy simples que não guarda nada.
- Qualidade do currículo varia entre modelos: testar o prompt em cada um (matriz em `tarefas.md`).
- Nem todo modelo aceita imagem: campo `aceitaImagem` esconde o upload quando não houver suporte.
- O aluno precisa conseguir uma chave: guia por provedor (RF14).
- Dados do aluno vão ao provedor escolhido: aviso de privacidade neutro, pedindo para ler a política do provedor.
