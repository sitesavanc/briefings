# Briefing AVANC — implementação

Escopo: formulário estático para Urban Gastro, 25 perguntas em JSON, nome informado pelo responsável, observações por tema, progresso por respostas e revisão. Interface roxa #7B2BBE, painel escuro com logo real e Plus Jakarta Sans local. Sem analítica, cookies, armazenamento persistente ou respostas no repositório.

Estrutura: index.html (entrada), assets/style.css (responsividade), assets/app.js (estado em memória, revisão e exportação), config/urban-gastro.json (conteúdo por cliente). Backend de envio separado no Google Apps Script, destinatário fixo, PDF anexado. GitHub Pages recebe apenas código e perguntas públicas.

Plano:
- [x] Inspecionar repositório vazio e recuperar contexto/identidade.
- [x] Criar teste de fluxo; confirmar falha antes da interface existir.
- [x] Implementar perguntas, navegação, revisão, exportação e PDF.
- [x] Testar telas mobile/desktop e verificar documentos gerados.
- [x] Implantar Google Apps Script. Conta autorizada pelo usuário; versão 1 publicada com acesso anônimo. Teste fictício confirmado pelo Google com PDF anexado, entrega na caixa de entrada não inspecionada.
- [x] Publicar e verificar GitHub Pages (HTTP 200).

Decisões: as 25 perguntas foram reconstruídas dos tópicos fornecidos; o texto do widget do checklist não estava disponível na conversa recuperada. Backend ausente mantém exportação e mensagem explícita, sem indicar envio concluído. Script usa destinatário definido pelo usuário, sem aceitar substituição pelo navegador.

Revisão final: corrigida repetição de envios idênticos na mesma sessão. O horário de início é estável no relatório, permitindo a deduplicação por 10 minutos no backend. Teste reproduziu o conteúdo divergente antes da correção e verifica igualdade após duas tentativas.
