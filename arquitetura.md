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
      index.js        # registro e escolha do adaptador pela família
      anthropic.js
      openai-compat.js
      gemini.js       # release 0.2
  /config   providers.json
  /modelos  perfil-mestre-modelo.md   # (e, depois, modelos de currículo)
  /docs     requisitos.md arquitetura.md prompt-base.md memoria.md tarefas.md trabalho-esqueleto.md
```

## 4. Famílias de adaptadores
| Família | Atende | Observação |
|---|---|---|
| `anthropic` | Claude | Formato próprio |
| `gemini` | Gemini | Formato próprio (há também um modo compatível; confirmar na documentação) |
| `openai-compat` | GPT, Grok, DeepSeek, Qwen, Kimi e outros | Um adaptador, vários provedores; muda URL base, modelo e chave |

`config/providers.json` descreve cada provedor. **Valores de URL e modelo devem ser confirmados na
documentação oficial de cada provedor** (mudam com frequência); por isso o arquivo traz `"confirmar": true`.

## 5. Contrato dos provedores
```
gerar({ chave, modelo, urlBase, sistema, textoVaga, imagensVaga, timeoutMs })
  → { texto }                 // currículo + marcador + análise, em Markdown
  | { erro: { codigo, mensagem } }
```
Erros padronizados: `CHAVE_INVALIDA`, `LIMITE_EXCEDIDO`, `SEM_REDE`, `TIMEOUT`, `IMAGEM_NAO_SUPORTADA`, `ERRO_DESCONHECIDO`.
Cada código tem mensagem em português dizendo o que houve e o que fazer.

## 6. Fluxo de dados
1. O aluno preenche o Perfil Mestre (`.md`) e a vaga.
2. `prompt.js` junta instruções fixas + Perfil Mestre + vaga (vaga delimitada como dado).
3. O adaptador do provedor envia a requisição direto à API.
4. A resposta volta em Markdown; o app separa currículo e análise pelo marcador `---ANALISE---`.
5. O currículo aparece (como texto, editável); a análise, em área separada.
6. `exportar.js` converte o Markdown (escapando HTML) e abre a impressão para salvar como PDF.

## 7. O que fica salvo no navegador
| Item | Onde | Observação |
|---|---|---|
| Chave de API | `sessionStorage` (padrão) ou `localStorage` se "lembrar" | Padrão: não lembrar |
| Perfil Mestre (`.md`) | `localStorage` + download manual | Download evita perda ao limpar o cache |
| Provedor e modelo | `localStorage` | Só preferência |
| Currículos gerados | Não salvos | O PDF é o registro |

## 8. Segurança (resumo; detalhes em `requisitos.md`)
- Escapar tudo que vem da IA antes de marcar (SEG03); nunca `innerHTML` com texto cru.
- CSP por meta tag (SEG04), exemplo inicial:
```html
<meta http-equiv="Content-Security-Policy"
  content="default-src 'self'; script-src 'self'; style-src 'self';
           img-src 'self' data: blob:; object-src 'none'; base-uri 'none';
           connect-src 'self' https://api.anthropic.com [DOMÍNIOS DA LISTA FIXA];">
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
| Chave só na sessão por padrão | Reduz risco de vazamento | Salvar sempre |
| PDF pela impressão do navegador [A CONFIRMAR] | Sem dependência, texto selecionável | Biblioteca de PDF |
| JS puro, sem framework | Simplicidade e menos superfície de ataque | React/Vue |

## 10. Riscos e limitações
- Provedor pode bloquear chamadas diretas do navegador (CORS): testar um a um; marcar como "não suportado" ou considerar proxy simples que não guarda nada.
- Qualidade do currículo varia entre modelos: testar o prompt em cada um (matriz em `tarefas.md`).
- Nem todo modelo aceita imagem: campo `aceitaImagem` esconde o upload quando não houver suporte.
- O aluno precisa conseguir uma chave: guia por provedor (RF14).
- Dados do aluno vão ao provedor escolhido: aviso de privacidade neutro, pedindo para ler a política do provedor.
