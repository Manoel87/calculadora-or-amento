var state = {
  projectName: 'Site Institucional',
  base: 1000,
  pagesExtra: 0,
  deadlineName: 'Normal (10 a 15 dias úteis)',
  deadlineMult: 1,
  payName: 'À vista no Pix (-10%)',
  discount: 0.10
};
function fmt(v){ return v.toLocaleString('pt-BR',{style:'currency',currency:'BRL',maximumFractionDigits:0}); }
function fmt2(v){ return v.toLocaleString('pt-BR',{style:'currency',currency:'BRL',minimumFractionDigits:2,maximumFractionDigits:2}); }
function getExtras(){
  var list=[]; var sum=0;
  document.querySelectorAll('#extras input[type=checkbox]:checked').forEach(function(cb){ sum+=parseFloat(cb.value); list.push({name:cb.getAttribute('data-name'), price:parseFloat(cb.value)}); });
  return {list:list, sum:sum};
}
function calc(){
  var extras = getExtras();
  var pagesCost = state.pagesExtra * 150;
  var subtotal = state.base + extras.sum + pagesCost;
  var withDeadline = Math.round(subtotal * state.deadlineMult);
  var discountVal = Math.round(withDeadline * state.discount);
  var total = withDeadline - discountVal;
  var hasMaint = document.getElementById('maintenance').checked;

  // breakdown
  var html='';
  html += '<div class="line"><span>'+state.projectName+'</span><span>'+fmt(state.base)+'</span></div>';
  extras.list.forEach(function(e){ html += '<div class="line muted"><span>+ '+e.name+'</span><span>'+fmt(e.price)+'</span></div>'; });
  if(state.pagesExtra>0) html += '<div class="line muted"><span>+ '+state.pagesExtra+' página(s) extra(s)</span><span>'+fmt(pagesCost)+'</span></div>';
  if(state.deadlineMult>1) html += '<div class="line muted"><span>Prazo '+state.deadlineName+'</span><span>'+fmt(withDeadline-subtotal)+'</span></div>';
  if(discountVal>0) html += '<div class="line discount"><span>Desconto Pix à vista (10%)</span><span>- '+fmt(discountVal)+'</span></div>';
  html += '<div class="line total-line"><span>Total do projeto</span><span>'+fmt(total)+'</span></div>';
  if(hasMaint) html += '<div class="line muted"><span>+ Manutenção</span><span>R$ 250/mês</span></div>';
  document.getElementById('breakdown').innerHTML = html;

  document.getElementById('totalValue').textContent = fmt(total);
  document.getElementById('stickyTotal').textContent = fmt(total);
  var cardTotal = withDeadline;
  var parcCard = cardTotal/3;
  var parcSelf = total/3;
  document.getElementById('installText').innerHTML = state.discount>0
    ? 'Você economiza <b>'+fmt(discountVal)+'</b> no Pix • no cartão: 3x de '+fmt2(parcCard)+' (total '+fmt(cardTotal)+')'
    : 'ou <b>3x de '+fmt2(parcSelf)+'</b> no cartão (total '+fmt(total)+')';
  document.getElementById('monthlyBox').style.display = hasMaint ? 'block' : 'none';
  document.getElementById('pagesOut').textContent = state.pagesExtra + (state.pagesExtra===1?' página':' páginas') + ' • ' + fmt(pagesCost);

  // WhatsApp message
  var name = document.getElementById('clientName').value.trim();
  var biz = document.getElementById('bizName').value.trim();
  var seg = document.getElementById('segment').value;
  var city = document.getElementById('city').value.trim();
  var lines=[];
  lines.push('Olá! Fiz meu orçamento na Calculadora da 081 Digital Studio 👇');
  lines.push('');
  if(name) lines.push('Nome: '+name);
  if(biz) lines.push('Negócio: '+biz);
  if(seg) lines.push('Segmento: '+seg);
  if(city) lines.push('Cidade: '+city);
  if(name||biz||seg||city) lines.push('');
  lines.push('*Projeto:* '+state.projectName+' — '+fmt(state.base));
  extras.list.forEach(function(e){ lines.push('• '+e.name+' — '+fmt(e.price)); });
  if(state.pagesExtra>0) lines.push('• '+state.pagesExtra+' página(s) extra(s) — '+fmt(pagesCost));
  lines.push('*Prazo:* '+state.deadlineName);
  lines.push('*Pagamento:* '+state.payName);
  if(hasMaint) lines.push('*Manutenção:* Sim — R$ 250/mês');
  lines.push('');
  lines.push('*Total estimado: '+fmt(total)+'*'+(hasMaint?' + R$ 250/mês':''));
  lines.push('');
  lines.push('Quero minha prévia gratuita. Pode me passar os próximos passos?');
  var url = 'https://wa.me/5581920026595?text=' + encodeURIComponent(lines.join('\n'));
  document.getElementById('waBtn').href = url;
  document.getElementById('stickyWa').href = url;
  return {total:total, text:lines.join('\n')};
}

// project selection
document.querySelectorAll('.project').forEach(function(btn){
  btn.addEventListener('click', function(){
    document.querySelectorAll('.project').forEach(function(b){b.classList.remove('active')});
    btn.classList.add('active');
    state.base = parseFloat(btn.getAttribute('data-price'));
    state.projectName = btn.getAttribute('data-name');
    calc();
  });
});
document.getElementById('pages').addEventListener('input', function(e){ state.pagesExtra = parseInt(e.target.value,10); calc(); });
document.querySelectorAll('#extras input, #maintenance').forEach(function(el){ el.addEventListener('change', calc); });
function segWire(id, cb){
  document.querySelectorAll('#'+id+' button').forEach(function(btn){
    btn.addEventListener('click', function(){
      document.querySelectorAll('#'+id+' button').forEach(function(b){b.classList.remove('active')});
      btn.classList.add('active'); cb(btn); calc();
    });
  });
}
segWire('deadlineSeg', function(btn){ state.deadlineMult=parseFloat(btn.getAttribute('data-mult')); state.deadlineName=btn.getAttribute('data-name'); });
segWire('paySeg', function(btn){ state.discount=parseFloat(btn.getAttribute('data-disc')); state.payName=btn.getAttribute('data-name'); });
['clientName','bizName','segment','city'].forEach(function(id){ document.getElementById(id).addEventListener('input', calc); document.getElementById(id).addEventListener('change', calc); });

document.getElementById('copyBtn').addEventListener('click', function(){
  var r = calc();
  var txt = r.text.replace(/\*/g,'');
  if(navigator.clipboard && navigator.clipboard.writeText){
    navigator.clipboard.writeText(txt).then(showToast).catch(showToast);
  } else showToast();
});
function showToast(){
  var t=document.getElementById('toast'); t.classList.add('show'); setTimeout(function(){t.classList.remove('show')},2200);
}
calc();