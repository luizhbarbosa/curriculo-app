# Memória do projeto

Atualize ao fim de cada sessão de trabalho (humano ou agente). Mantenha curto.

## Estado atual (2026-12-17)
- T01 e T02 concluídas; T04–T07 concluídas. `index.html` contém a navegação e o esqueleto das telas; `css/estilo.css` contém estilos locais responsivos.
- Perfil Mestre pessoal concluído em `modelos/perfil-mestre.local.md`, excluído do Git. O modelo público segue em branco.
- Perfis fictício e de saídas de teste também ficam em arquivos locais excluídos do Git.
- T07 testada com três anúncios reais; resultados registrados em `docs/prompt-base.md`. A paginação real será validada em T21; instrução maliciosa, em T23.
- T01 concluída: estrutura prevista em `docs/arquitetura.md` conferida em `config/`, `css/`, `docs/`, `js/`, `js/providers/` e `modelos/`.
- T02 concluída: seções acessíveis e navegáveis, sem lógica ativa. Campos desativados até haver armazenamento seguro e adaptadores.
- CSP de T02 permite somente recursos locais e conexões ao próprio site; liberar domínios dos provedores após conferi-los em T14.
- Próximo passo: T03, escolher hospedagem e publicar a página de teste; a escolha ainda precisa ser confirmada.

## Decisões
| ID | Decisão | Motivo |
|---|---|---|
| D01 | App estático, sem backend | Privacidade, custo zero, manutenção mínima |
| D02 | Chave de API do próprio aluno (BYOK), guardada só no navegador | O projeto não paga nem guarda dados |
| D03 | Perfil Mestre em Markdown (`.md`) | Fácil de editar; modelos de IA leem bem texto |
| D04 | Provedores por famílias de adaptadores + `config/providers.json` | Um adaptador atende vários provedores |
| D05 | Chave só na sessão por padrão; "lembrar" opcional | Menor risco de vazamento |
| D06 | Saída da IA escapada, sem `innerHTML` cru; CSP por meta tag | Segurança (SEG03/SEG04) |
| D07 | Prompt-base derivado do projeto original no Claude, com marcador `---ANALISE---` | Separar currículo e análise |
| D08 | Primeiro modelo de currículo: ATS simples (o do prompt original); depois XYZ e primeiro emprego | Cobre o caso mais comum |
| D09 | Sem licença de código aberto: todos os direitos reservados, começar assim e reavaliar | Menos complexidade; dá para abrir depois se for o único autor |
| D10 | Sem contribuições de terceiros por enquanto | Preservar a liberdade de mudar a licença |
| D11 | Documentos em português; código e nomes técnicos em inglês [A CONFIRMAR] | Convenção |
| D12 | Release 0.1 com `anthropic` + `openai-compat`; `gemini` na 0.2 | Cobre Claude, GPT, Grok, DeepSeek etc. com dois adaptadores |

## Suposições a confirmar
- Hospedagem: GitHub Pages para o primeiro teste [A CONFIRMAR]; o diretório acadêmico aceita site estático? [A CONFIRMAR]
- PDF pela impressão do navegador [A CONFIRMAR]
- Provedor personalizado ("Outro provedor") fora do MVP, por causa da CSP [A CONFIRMAR]
- Modelo de IA fixo por provedor, com campo editável [A CONFIRMAR]
- Se o colega será coautor ou só ajudará em partes (afeta `LICENSE` e `CONTRIBUTING.md`) [A CONFIRMAR]

## Pendências
- Perguntar à universidade se há regras de propriedade intelectual para o projeto (antes de publicar).
- Disciplina e formato exigido pelo professor para o trabalho (relatório, slides, prazo).
- Conferir URLs e nomes de modelos de cada provedor na documentação oficial.
- Testar CORS (chamada direta do navegador) provedor por provedor.
- Revisar o aviso de privacidade com quem administra o diretório acadêmico.

## Problemas conhecidos
(nenhum ainda)

## Notas para agentes
(Registre aqui comportamentos específicos de cada agente. Ex.: "o agente X ignora instrução tal; repetir na tarefa".)

## Ideias para depois
Importar currículo antigo (PDF/DOCX), inglês, carta de apresentação, DOCX, PWA, testes automatizados.
