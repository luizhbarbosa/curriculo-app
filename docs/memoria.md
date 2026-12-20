# Memória do projeto

Atualize ao fim de cada sessão de trabalho (humano ou agente). Mantenha curto.

## Estado atual (2026-12-20)
- Decisão registrada: Gemini na 0.1.
- T01, T02, T04–T13 e T16–T17 concluídas. `index.html` contém a navegação; configuração, Perfil Mestre e campo de vaga estão ativos; adaptadores e montagem segura do prompt estão implementados.
- Perfil Mestre pessoal concluído em `modelos/perfil-mestre.local.md`, excluído do Git. O modelo público segue em branco.
- Perfis fictício e de saídas de teste também ficam em arquivos locais excluídos do Git.
- T07 testada com três anúncios reais; resultados registrados em `docs/prompt-base.md`. A paginação real será validada em T21; instrução maliciosa, em T23.
- T01 concluída: estrutura prevista em `docs/arquitetura.md` conferida em `config/`, `css/`, `docs/`, `js/`, `js/providers/` e `modelos/`.
- T02 concluída: seções acessíveis e navegáveis; configuração, Perfil Mestre e campo de vaga ativos; geração e resultado aguardam as tarefas correspondentes.
- CSP permite os endpoints oficiais `api.openai.com` e `api.anthropic.com`; outros domínios compatíveis precisam ser conferidos antes de inclusão.
- T08 concluída: `js/storage.js` salva a chave na sessão por padrão, com opção explícita para lembrar; inclui operações para Perfil Mestre, preferências e limpeza dos dados do app.
- T09 concluída: configuração de provedor/modelo/chave salva e recuperada pelo navegador; a opção de lembrar a chave começa desmarcada e exibe avisos de segurança.
- T10 concluída: o Perfil Mestre é carregado de `localStorage` e salvo automaticamente durante a edição.
- T11 concluída: é possível importar `.md`, baixar o modelo em branco e baixar o Perfil Mestre editado. O download do modelo usa o servidor estático local.
- T12 concluída: o campo de descrição da vaga está habilitado e pronto para ser lido pelo prompt em T17.
- T13 concluída: `js/providers/contract.js` e `docs/arquitetura.md` definem a assinatura assíncrona, os formatos de retorno e os erros padronizados.
- T14 em andamento: adaptador Anthropic implementado; falta validar chamadas reais com chave válida e inválida.
- T15 em andamento: adaptador OpenAI compatível implementado; falta validar uma chamada real com um provedor da família.
- T16 concluída: erros HTTP e de rede mapeados nos adaptadores Anthropic e OpenAI compatível, sem expor respostas brutas.
- T17 concluída: `js/prompt.js` separa instruções fixas dos dados do Perfil Mestre e da vaga, com delimitadores que não colidem com o texto recebido.
- Verificação simulada dos dois adaptadores passou para sucesso, chave inválida, limite, rede, timeout e limite de gastos Anthropic. Nenhuma chamada real foi feita.
- Próximo passo: T18, integrar prompt, configuração e adaptador ao botão Gerar. A validação real de T14/T15 ainda depende de chaves de teste limitadas, que não devem ser compartilhadas.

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
| D12 | Release 0.1 com anthropic + openai-compat (Claude, Gemini e, se houver chave, GPT) | Claude e Gemini disponíveis desde o início; GPT opcional |
| D13 | Gemini via modo compatível com OpenAI, na release 0.1; adaptador nativo só se aparecer necessidade | Um adaptador a menos e Gemini disponível desde o início |

## Suposições a confirmar
- Hospedagem: GitHub Pages para o primeiro teste [A CONFIRMAR]; o diretório acadêmico aceita site estático? [A CONFIRMAR]
- PDF pela impressão do navegador [A CONFIRMAR]
- Provedor personalizado ("Outro provedor") fora do MVP, por causa da CSP [A CONFIRMAR]
- Modelo de IA fixo por provedor, com campo editável [A CONFIRMAR]
- Chamada direta do navegador ao Gemini (CORS): testar na T15.
- Nome do modelo: conferir no Google AI Studio qual a chave pode usar.
- Política de dados do plano gratuito do Google: conferir antes de oferecer aos alunos.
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
