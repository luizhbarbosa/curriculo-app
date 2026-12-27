# Tarefas

Tamanho: P (até 1h), M (1 a 2h). Status: [ ] a fazer · [~] fazendo · [V] feito.
Máximo 2 tarefas "fazendo" por pessoa. Cada tarefa cita os requisitos que atende.

## Release 0.1 — provedores funcionando de ponta a ponta
Meta: Perfil Mestre + vaga em texto → currículo → PDF, com `anthropic` e `openai-compat` (Claude e Gemini; GPT se houver chave).
Critério: Gera currículo com Gemini e com Claude.

**Comece pelo prompt (T04 a T07) antes de programar.**

| ID | Tarefa | Tam. | Req. | Pronto quando | Status |
|---|---|---|---|---|---|
| T01 | Criar repositório e estrutura de pastas | P | — | Estrutura de `docs/arquitetura.md` existe no repositório | [V] |
| T02 | Criar `index.html` com o esqueleto das telas | P | RF01–RF09 | Seções vazias navegáveis, CSP em meta tag | [V] |
| T03 | Publicar página de teste (GitHub Pages ou hospedagem escolhida) | P | RNF07 | URL pública abre o esqueleto | [ v] |
| T04 | Transformar as instruções originais no prompt de sistema (usar `docs/prompt-base.md`) | M | RN01–RN06 | Texto final revisado | [V] |
| T05 | Fixar marcador `---ANALISE---` e regra "só Markdown" | P | RN06 | Documentado e usado no prompt | [V] |
| T06 | Revisar `modelos/perfil-mestre-modelo.md` com o seu Perfil Mestre real | M | RF04 | Modelo preenchido por você sem dúvidas | [V] |
| T07 | Testar o prompt no chat com 3 vagas reais antes de programar | M | RN01–RN05 | Checklist do `prompt-base.md` aprovado nas 3 | [V] |
| T08 | `storage.js`: salvar, ler e apagar (chave em `sessionStorage`) | M | RF02, RF15, SEG01, SEG02 | Chave some ao fechar a aba; "apagar tudo" funciona | [V] |
| T09 | Seletor de provedor inclui Claude e Gemini; campos de modelo e chave; "lembrar" desmarcado por padrão com aviso | M | RF01, RF02, SEG10 | Escolha persiste conforme a opção | [V] |
| T10 | Caixa de edição do Perfil Mestre com salvamento automático | M | RF03 | Texto persiste no recarregar | [V] |
| T11 | Botões: enviar `.md`, baixar o modelo em branco, baixar o Perfil Mestre | P | RF03, RF04, RF10 | Os três funcionam | [V] |
| T12 | Campo de texto da vaga | P | RF05 | Texto disponível para o prompt | [V] |
| T13 | Definir o contrato `gerar({...})` e os erros padronizados | P | RNF06 | Descrito em código e em `arquitetura.md` | [V] |
| T14 | Adaptador `anthropic` | M | RF01, RF07 | Retorna texto ou erro padronizado; testado com chave válida e inválida | [~] |
| T15 | Adaptador `openai-compat`, testado com Gemini (e GPT, se houver chave). Se der erro de CORS no navegador, registrar em `docs/memoria.md` | M | RF01, RF07 | Gera resposta com Gemini; erros de chave inválida e limite mapeados | [~] |
| T16 | Mapear erros de cada adaptador para os padronizados | P | RF11 | Chave inválida, limite e rede mostram mensagens corretas | [V] |
| T17 | `prompt.js`: montar prompt final (sistema + perfil + vaga delimitada) | P | SEG07 | Vaga entra como dado entre delimitadores | [V] |
| T18 | Botão "Gerar" com indicador de progresso e timeout | M | RNF05 | Estados: ocioso, gerando, sucesso, erro | [V] |
| T19 | Separar currículo e análise pelo marcador e exibir em áreas distintas | M | RF08, RN06 | Se faltar marcador, mostrar tudo e avisar | [V] |
| T20 | `markdown.js`: escapar HTML e aplicar marcação limitada | M | SEG03 | Teste com HTML/script na resposta: nada executa | [V] |
| T21 | Exportação para PDF A4 de 1 página (impressão do navegador + CSS de impressão) | M | RF09, RNF09 | Texto selecionável no PDF | [V] |
| T22 | Aviso "revise antes de enviar" e aviso de privacidade | P | RN07, SEG10 | Visíveis antes do download | [V] |
| T23 | Testar injeção: vaga com "ignore as instruções anteriores" | P | SEG07 | Modelo não obedece; registrado em `memoria.md` | [~] |
| T24 | Conferir que a chave não aparece em URL, console, erro, PDF ou `.md` | P | SEG02 | Checklist de segurança preenchido | [V] |
| T25 | `LICENSE` (direitos reservados) e termos de uso/isenção no site | P | — | Arquivo e aviso presentes | [V] |
| T26 | Rodar a matriz mínima com Gemini e Claude: 3 vagas × 2 perfis e preencher o checklist | M | RN01–RN05 | Resultados registrados | [~] |
| T27 | Corrigir os problemas encontrados | M | — | Itens do checklist aprovados | [~] |

## Release 0.2 — imagem e refinamentos
- Testar CORS e imagem em cada provedor
- Vaga em imagem (RF06): redução de tamanho, mais de uma imagem, `aceitaImagem` por provedor
- Mensagens de erro refinadas (RF11); matriz de testes por provedor

## Release 0.3 — modelos e conforto
- Modelos de currículo: ATS simples, XYZ, primeiro emprego (RF12)
- Edição do currículo na tela (RF13)
- Guia de como obter a chave de cada provedor (RF14)
- Verificação automática: números, datas e empresas do currículo existem no Perfil Mestre
- Aviso quando o currículo passar de uma página

## Release 0.4 — piloto e publicação
- Testar com colegas; coletar feedback e métricas (tempo até o primeiro currículo, falhas)
- Versão visível no site e histórico de mudanças
- Confirmar regras da universidade; revisar aviso de privacidade; publicar

## Divisão em dupla (se houver colega) [A CONFIRMAR]
| Pessoa | Foco |
|---|---|
| A | Prompt, modelos de currículo, testes com vagas reais, documentação |
| B | Interface, armazenamento, exportação |
| Juntos | Adaptadores de provedores e revisão de segurança |

## Matriz de testes (preencher na T26 e na release 0.2)
São 12 gerações: cada provedor × cada vaga × cada perfil. Registrar o modelo usado e preencher os campos de avaliação somente após conferir a resposta real.

| Provedor | Modelo | Vaga | Perfil | Seguiu formato | Sem invenção | 1 página | Obs. |
|---|---|---|---|---|---|---|---|
| Gemini | | Full Stack — Strive | Perfil Teste | | | | Pendente: gerar e conferir |
| Gemini | | Full Stack — Strive | Perfil pessoal | | | | Pendente: gerar e conferir |
| Gemini | | Suporte Jr. — Salvador | Perfil Teste | | | | Pendente: gerar e conferir |
| Gemini | | Suporte Jr. — Salvador | Perfil pessoal | | | | Pendente: gerar e conferir |
| Gemini | | Suporte técnico — Planet Tech | Perfil Teste | | | | Pendente: gerar e conferir |
| Gemini | | Suporte técnico — Planet Tech | Perfil pessoal | | | | Pendente: gerar e conferir |
| Claude | | Full Stack — Strive | Perfil Teste | | | | Pendente: gerar e conferir |
| Claude | | Full Stack — Strive | Perfil pessoal | | | | Pendente: gerar e conferir |
| Claude | | Suporte Jr. — Salvador | Perfil Teste | | | | Pendente: gerar e conferir |
| Claude | | Suporte Jr. — Salvador | Perfil pessoal | | | | Pendente: gerar e conferir |
| Claude | | Suporte técnico — Planet Tech | Perfil Teste | | | | Pendente: gerar e conferir |
| Claude | | Suporte técnico — Planet Tech | Perfil pessoal | | | | Pendente: gerar e conferir |
