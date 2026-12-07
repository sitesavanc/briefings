# Briefings AVANC

Formulário estático responsivo. Link: https://sitesavanc.github.io/briefings/

## Por cliente

O padrão é `config/urban-gastro.json`. Para outro cliente, duplique o JSON, altere id, empresa, endereço, perguntas/opções e use `?cliente=nome-do-arquivo` (sem `.json`). Nunca inclua respostas, senhas, informações de negociação ou dados financeiros reais nesses arquivos públicos.

Etapas, perguntas e progresso são calculados automaticamente a partir do JSON. Para reutilizar o envio, cadastre o novo cliente no validador do Apps Script: ele aceita apenas Urban Gastro por padrão. O destinatário real é fixado no backend, não pelo JSON.

## Respostas e privacidade

Sem rastreadores, cookies ou armazenamento local. Respostas ficam em memória na aba e são perdidas ao recarregar/fechar. Elas nunca são enviadas para o GitHub. Só o cliente inicia o envio/compartilhamento após revisar. O formulário permite baixar PDF/TXT, copiar e compartilhar pelo sistema quando disponível. `mailto:` não anexa arquivos.

O Apps Script está implantado (versão 1), autorizado para envio de e-mails e conectado ao JSON da Urban Gastro. Teste de integração com dados fictícios aceito pelo Google em 07/12/2026; recebimento na caixa de destino não inspecionado.

Com o Apps Script implantado, o botão Enviar abre a confirmação do servidor em outra aba. Não há promessa de sucesso apenas porque a solicitação foi iniciada. O PDF é gerado e anexado pelo backend; não é salvo no Drive ou em planilha. Google processa o envio e o provedor de e-mail recebe o PDF. A conta remetente pode manter registros de envio segundo as políticas do Google. O endpoint público aceita até 20 envios/dia e usa deduplicação curta. Não substitui um sistema com autenticação e proteção forte contra abuso.

## Google Apps Script

Projeto: https://script.google.com/home/projects/1n9zOeb4a6GZUkD6IUzsxZgKyXiQLQojNNBlVtUBeEU7LsP18bXFAXGy1/edit

1. Código de referência em `backend/Code.gs`. Manifesto de escopo mínimo em `backend/appsscript.json`: somente enviar e-mail.
2. Implantar como **App para a Web**, executar como proprietário, acesso **Qualquer pessoa**.
3. Autorizar envio de e-mails. Copiar a URL `/exec` retornada e definir `endpoint` no JSON do cliente.
4. Destinatário: `peretti.luan@hotmail.com`. Nunca colocar credenciais no repositório.
5. Testar com dados fictícios; confirmar mensagem do Google e verificar entrega/anexo na caixa de destino. A aceitação pelo Google não garante chegada à caixa de entrada; verificar spam.

Se `endpoint` não existir, o site informa que o envio automático não está conectado e mantém as alternativas de exportação.

## Desenvolvimento e testes

Sirva a raiz por HTTP (por exemplo `python3 -m http.server 8765`). Execute `node tests/flow.cjs` com Playwright instalado; `PLAYWRIGHT_PATH` pode apontar para um módulo existente. O teste usa Chrome, preenche 25 perguntas em 390px e 1280px, revisa, edita, baixa PDF/TXT, verifica ausência de envios automáticos e de persistência após recarregar. Dados fictícios não são versionados.

## Identidade e dependências

Logo oficial: https://www.avancmkt.com.br/assets/logo/logo-branco.png (arquivo local preservado). Roxo #7B2BBE. Fonte Plus Jakarta Sans local; licença OFL em assets. jsPDF 2.5.2 local, licença MIT em assets. Nenhum CDN recebe dados do preenchimento.
