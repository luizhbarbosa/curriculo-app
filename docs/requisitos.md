# Requisitos

Prioridade (MoSCoW): **M** deve ter · **S** deveria ter · **C** pode ter.
Itens marcados **[A CONFIRMAR]** são suposições a validar.

## 1. Visão
- **Problema**: alunos gastam tempo adaptando o currículo a cada vaga e muitos não sabem destacar o que têm.
- **Solução**: site estático em que o aluno informa o Perfil Mestre e a vaga e recebe um currículo adaptado, com a própria chave de IA.
- **Fora do escopo do MVP**: contas de usuário, servidor próprio, histórico na nuvem, pagamento.

## 2. Atores
| Ator | Papel |
|---|---|
| Aluno | Usa o app para gerar currículos |
| Mantenedor | Mantém prompts, modelos e adaptadores |
| Provedor de IA | Sistema externo que recebe a requisição e devolve o texto |

## 3. Requisitos funcionais
| ID | Requisito | Prior. | Release |
|---|---|---|---|
| RF01 | Escolher provedor e modelo de IA. Provedores da 0.1: Claude e Gemini (GPT opcional) | M | 0.1 |
| RF02 | Informar a chave de API, com opção de lembrar ou não | M | 0.1 |
| RF03 | Informar o Perfil Mestre (editar na tela ou enviar `.md`) | M | 0.1 |
| RF04 | Baixar o modelo de Perfil Mestre em branco | M | 0.1 |
| RF05 | Informar a vaga por texto | M | 0.1 |
| RF06 | Informar a vaga por imagem | M | 0.2 |
| RF07 | Gerar o currículo adaptado à vaga | M | 0.1 |
| RF08 | Exibir a análise separada do currículo (o que a vaga pede e falta; itens `[PREENCHER]`) | M | 0.1 |
| RF09 | Exportar o currículo em PDF A4 de uma página | M | 0.1 |
| RF10 | Baixar o Perfil Mestre como `.md` | M | 0.1 |
| RF11 | Mostrar erros padronizados e claros | M | 0.2 |
| RF12 | Escolher o modelo de currículo (ATS, XYZ, primeiro emprego) | S | 0.3 |
| RF13 | Editar o currículo na tela antes do PDF | S | 0.3 |
| RF14 | Guia de como obter a chave de cada provedor | S | 0.3 |
| RF15 | Apagar chave e dados do navegador | S | 0.1 |
| RF16 | Importar currículo antigo (PDF/DOCX) | C | futuro |
| RF17 | Exportar em DOCX e versão em inglês | C | futuro |
| RF18 | Provedor personalizado ("Outro provedor": URL + modelo + chave) | C | futuro (ver SEG04) |

## 4. Requisitos não funcionais
| ID | Categoria | Requisito |
|---|---|---|
| RNF01 | Privacidade | Nenhum dado ou chave passa por servidor do projeto |
| RNF02 | Segurança | Ver seção 5 (SEG01 a SEG10) |
| RNF03 | Compatibilidade | Chrome, Firefox, Edge e Safari recentes, inclusive no celular |
| RNF04 | Usabilidade | Aluno sem conhecimento técnico gera o primeiro currículo em poucos minutos, seguindo só a tela |
| RNF05 | Desempenho | Indicador de progresso e timeout na chamada à IA |
| RNF06 | Manutenibilidade | Adicionar um provedor exige só uma entrada em `config/providers.json` (ou um adaptador, se o formato for novo) |
| RNF07 | Custo | Hospedagem estática, custo zero para o mantenedor |
| RNF08 | Acessibilidade | Navegável por teclado e com contraste adequado |
| RNF09 | Qualidade do PDF | Texto selecionável e compatível com ATS (sem imagem de texto) |

## 5. Segurança
| ID | Requisito | Como cumprir |
|---|---|---|
| SEG01 | Chave só na sessão por padrão | `sessionStorage`; "lembrar" é opcional, vem desmarcado e mostra aviso |
| SEG02 | Chave nunca vaza | Fora de URL, log, mensagem de erro, PDF e `.md` baixado |
| SEG03 | Saída da IA é não confiável | Escapar HTML antes de qualquer marcação; nunca `innerHTML` com texto cru |
| SEG04 | Política de segurança de conteúdo (CSP) | Meta tag bloqueando scripts de terceiros e limitando `connect-src` aos domínios dos provedores da lista |
| SEG05 | Poucas dependências | Versão fixa e hospedada no repositório (ou com hash de integridade) |
| SEG06 | Sem rastreamento | Sem analytics, fontes ou scripts de terceiros |
| SEG07 | Vaga é dado, não instrução | O prompt do sistema trata a vaga (inclusive texto em imagem) como dado |
| SEG08 | Só HTTPS | Inclusive em URLs de provedores |
| SEG09 | Repositório limpo | Nenhuma chave commitada, `.gitignore`, verificação de segredos ativa, verificação em duas etapas no GitHub |
| SEG10 | Aviso ao aluno | Criar chave com limite de gasto, não usar em computador compartilhado, apagar a chave depois |

Observações:
- O provedor personalizado (RF18) exige abrir `connect-src`, o que enfraquece SEG04. **No MVP: só provedores da lista fixa.** [A CONFIRMAR]
- O domínio `https://generativelanguage.googleapis.com` entra no `connect-src` da CSP (SEG04).
- A CSP por meta tag tem limites; algumas proteções só funcionam por cabeçalho HTTP. Confirmar o que a hospedagem permite.

## 6. Regras de negócio
- **RN01**: usar somente informações do Perfil Mestre; nunca inventar tecnologias, cargos, datas, números ou experiências.
- **RN02**: itens com `[PREENCHER]` ficam de fora do currículo e são listados na análise.
- **RN03**: palavras-chave da vaga só entram se o aluno realmente tem a habilidade.
- **RN04**: currículo em 1 página A4, coluna única, sem tabelas, imagens ou ícones.
- **RN05**: títulos padrão: Resumo, Competências, Experiência, Projetos, Formação.
- **RN06**: a resposta da IA traz currículo e análise separados pelo marcador fixo `---ANALISE---`.
- **RN07**: o app avisa que o aluno deve revisar tudo antes de enviar e responde pelo conteúdo.

## 7. História de usuário de referência
**HU01 — Gerar currículo.** Como aluno, quero colar uma vaga e receber um currículo adaptado, para me candidatar sem reescrever tudo.

Critérios de aceitação:
1. Com chave, Perfil Mestre e vaga preenchidos, o botão "Gerar" fica ativo.
2. Durante a geração, aparece indicador de progresso.
3. O resultado mostra o currículo e, em área separada, a análise.
4. Nenhuma informação ausente do Perfil Mestre aparece no currículo.
5. Com chave inválida, aparece mensagem dizendo o que conferir.

As demais histórias seguem o mesmo molde a partir da tabela de RF.

## 8. Modelo de domínio
- **PerfilMestre**: texto Markdown com os dados do aluno
- **Vaga**: texto e/ou imagem
- **ModeloCurriculo**: id, nome, regras de escrita, ordem das seções, estilo do PDF
- **Provedor**: id, nome, família, modelo padrão, aceita imagem
- **Configuração**: provedor, modelo, chave, preferência de lembrar
- **Geração**: curriculoMd, analise, data, erro (não persistida)

## 9. Casos de uso (a detalhar)
UC01 Configurar provedor e chave · UC02 Preencher Perfil Mestre · UC03 Informar vaga · UC04 Gerar currículo · UC05 Revisar e editar · UC06 Exportar PDF · UC07 Gerenciar dados locais
