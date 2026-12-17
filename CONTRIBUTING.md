# Como colaborar

Projeto sem licença de código aberto por enquanto: só colaboradores convidados.
Ao contribuir, você concorda que sua contribuição seja tratada conforme o acordo de autoria do projeto
(ver `LICENSE` e `docs/memoria.md`). [A CONFIRMAR: coautoria ou acordo escrito]

## Fluxo
1. Escolha uma tarefa em `docs/tarefas.md` (ou uma *issue*) e marque que vai fazê-la.
2. Crie uma branch: `tarefa/T14-adaptador-anthropic` (ID + descrição curta).
3. Faça commits pequenos, com mensagem clara em português.
4. Abra um *pull request* citando o ID da tarefa e os requisitos (RF/SEG).
5. A outra pessoa revisa. Nada entra na `main` sem revisão.
6. Ao concluir, atualize `docs/tarefas.md` e `docs/memoria.md`.

## O que revisar
- Cumpre o critério de pronto da tarefa?
- Respeita as regras de `AGENTS.md` (segurança, sem chave em lugar nenhum, sem biblioteca nova)?
- A saída da IA nunca vai para `innerHTML` sem escapar?
- Testou com e sem chave válida?

## Chaves de API
Cada pessoa usa a própria chave de teste, com limite de gasto, fora do repositório.
Nunca commite chaves, nem em exemplos.

## Agentes de IA
Cada agente trabalha na própria branch. Quem o usa responde pelo resultado e revisa o código.
