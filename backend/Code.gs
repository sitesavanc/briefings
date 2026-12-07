/** AVANC Briefings. Não registra nem salva respostas. Destinatário fixo. */
function doGet() {
  return page_('Receptor AVANC ativo', 'Preencha seu briefing pelo link enviado pela AVANC. Nenhuma resposta foi enviada nesta visita.');
}
function doPost(e) {
  var lock = LockService.getScriptLock();
  var locked = false;
  try {
    var p = e && e.parameter;
    if (!p || p.website || !p.payload || p.payload.length > 100000) throw new Error('Dados inválidos. Volte ao briefing e revise o preenchimento.');
    var elapsed = Date.now() - Number(p.startedAt);
    if (!isFinite(elapsed) || elapsed < 3000 || elapsed > 7*86400000) throw new Error('Abra novamente o briefing para iniciar um novo preenchimento.');
    var r = JSON.parse(p.payload);
    function text(v,max) { if (typeof v !== 'string' || v.length > max) throw new Error('Um campo está inválido ou muito longo.'); return v; }
    text(r.name,120); if (!r.name.trim()) throw new Error('Informe o nome do responsável.');
    text(r.company,160); text(r.address,300); text(r.role,120);
    if (r.client !== 'urban-gastro' || r.company !== 'Urban Gastro' || !Array.isArray(r.sections) || r.sections.length !== 4) throw new Error('Briefing não reconhecido.');
    var count=0;
    var html='<html><head><meta charset="UTF-8"><style>@page{size:A4;margin:20mm}body{font:11pt Arial;color:#24212b;line-height:1.45}h1,h2{color:#7B2BBE}h1{font-size:23pt}h2{font-size:16pt;border-bottom:1px solid #ccc;padding-bottom:8px;margin-top:25px}.q{page-break-inside:avoid;margin:15px 0}.answer{white-space:pre-wrap;overflow-wrap:break-word}.small{font-size:9pt;color:#625b70}</style></head><body><p class="small">AVANC Comunicação e Marketing</p><h1>Briefing estratégico<br>'+escape_(r.company)+'</h1><p>'+escape_(r.address)+'</p><p><b>Responsável:</b> '+escape_(r.name)+'<br><b>Função:</b> '+escape_(r.role||'Não informada')+'<br><b>Recebido em:</b> '+Utilities.formatDate(new Date(),'America/Sao_Paulo','dd/MM/yyyy HH:mm')+'</p>';
    r.sections.forEach(function(s,idx){
      text(s.title,100);text(s.notes,4000);
      if(!Array.isArray(s.questions) || s.questions.length !== [6,6,6,7][idx]) throw new Error('Revise as perguntas antes de enviar.');
      html+='<h2>'+escape_(s.title)+'</h2>';
      s.questions.forEach(function(q){text(q.question,500);text(q.answer,6000);if(!q.answer.trim() || q.answer==='Não respondida') throw new Error('Responda todas as perguntas antes de enviar.');count++;html+='<div class="q"><b>'+count+'. '+escape_(q.question)+'</b><div class="answer">'+escape_(q.answer)+'</div></div>';});
      html+='<div class="q"><b>Observações da etapa</b><div class="answer">'+escape_(s.notes||'Sem observações')+'</div></div>';
    });
    if(count!==25)throw new Error('O briefing deve ter 25 respostas.');
    html+='</body></html>';
    locked=lock.tryLock(10000);
    if(!locked)throw new Error('Há outro envio em andamento. Aguarde e tente novamente.');
    var props=PropertiesService.getScriptProperties();
    var day=Utilities.formatDate(new Date(),'America/Sao_Paulo','yyyy-MM-dd');
    var total=props.getProperty('day')===day?Number(props.getProperty('count')||0):0;
    if(total>=20 || MailApp.getRemainingDailyQuota()<1)throw new Error('Limite diário atingido. Baixe o PDF e envie por e-mail à AVANC.');
    var fingerprint=Utilities.base64Encode(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256,p.payload));
    var cache=CacheService.getScriptCache();
    if(cache.get(fingerprint))return page_('Briefing já encaminhado','Recebemos este envio há pouco. Não é necessário enviar novamente.');
    var pdf=Utilities.newBlob(html,'text/html','briefing.html').getAs(MimeType.PDF).setName('Briefing-Urban-Gastro.pdf');
    MailApp.sendEmail({to:'peretti.luan@hotmail.com',subject:'Briefing recebido | Urban Gastro',name:'AVANC Briefings',body:'Novo briefing da Urban Gastro.\n\nResponsável: '+r.name+'\nFunção: '+r.role+'\n\nAs 25 respostas e observações estão no PDF anexo.\n\nEnviado pelo formulário AVANC.',attachments:[pdf]});
    props.setProperties({day:day,count:String(total+1)});
    cache.put(fingerprint,'sent',600);
    return page_('Briefing encaminhado!','O Google aceitou o envio do PDF para peretti.luan@hotmail.com. A entrega final depende do provedor de e-mail. Você já pode fechar esta aba.');
  } catch(err) {
    return page_('Não foi possível enviar','Suas respostas continuam na aba do briefing. '+(err instanceof SyntaxError?'Os dados recebidos estão incompletos.':String(err.message||'Tente novamente.'))+' Se precisar, baixe o PDF e envie para peretti.luan@hotmail.com.');
  } finally { if(locked)lock.releaseLock(); }
}
function escape_(value) { return String(value).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];}); }
function page_(title,message) {
 return HtmlService.createHtmlOutput('<!doctype html><html lang="pt-BR"><head><meta name="viewport" content="width=device-width,initial-scale=1"></head><body style="font:17px Arial;line-height:1.7;color:#24212b;max-width:620px;margin:12vh auto;padding:25px"><p style="color:#7B2BBE;font-weight:bold">AVANC</p><h1 style="font-size:30px">'+escape_(title)+'</h1><p>'+escape_(message)+'</p></body></html>').setTitle(title);
}
