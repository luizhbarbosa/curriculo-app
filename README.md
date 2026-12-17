# Gerador de Currículo para Vagas

Site estático em que o aluno informa seu **Perfil Mestre** (dados em Markdown) e uma **vaga**
(texto ou imagem) e recebe um currículo adaptado, usando **a própria chave de API** do provedor
de IA que escolher (Claude, GPT, Gemini, Grok, DeepSeek e outros compatíveis).

- Sem servidor: dados e chave ficam apenas no navegador do aluno.
- Currículo em 1 página A4, coluna única, compatível com ATS.
- A IA só usa informações do Perfil Mestre e informa o que falta.

## Status
Em planejamento. Veja `docs/tarefas.md` e `docs/memoria.md`.

## Como rodar localmente
Na raiz do projeto:
```
python3 -m http.server 8000
```
Abra http://localhost:8000. (Não abra o `index.html` direto por `file://`: módulos ES não carregam.)

## Documentação
| Arquivo | Conteúdo |
|---|---|
| `AGENTS.md` | Regras para agentes de IA e colaboradores |
| `docs/requisitos.md` | Requisitos funcionais, não funcionais, segurança e regras de negócio |
| `docs/arquitetura.md` | Camadas, estrutura de pastas, contrato dos provedores, decisões |
| `docs/prompt-base.md` | Prompt que o app envia à IA do aluno |
| `docs/memoria.md` | Decisões tomadas, estado atual e pendências |
| `docs/tarefas.md` | Backlog por release |
| `docs/trabalho-esqueleto.md` | Esqueleto para o relatório/apresentação |
| `modelos/perfil-mestre-modelo.md` | Modelo em branco do Perfil Mestre |

## Licença
Todos os direitos reservados (ver `LICENSE`). Contribuições de terceiros não são aceitas por enquanto.
