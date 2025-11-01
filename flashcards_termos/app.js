const CARDS=[
 {t:"CAC", d:"Custo para adquirir um cliente."},
 {t:"LTV", d:"Valor de vida útil do cliente."},
 {t:"MVP", d:"Versão mínima viável para testar hipótese."},
 {t:"FUNIL", d:"Etapas do processo até a venda."},
 {t:"LEAD", d:"Contato qualificado para abordagem."},
 {t:"PITCH", d:"Apresentação curta para vender a ideia."},
 {t:"CTA", d:"Chamada para ação (call to action)."},
 {t:"CRM", d:"Sistema para gerenciar relacionamento com clientes."},
 {t:"FOLLOW-UP", d:"Acompanhamento após contato inicial."},
 {t:"VALIDAÇÃO", d:"Evidência de que a solução funciona."}
];
let i=0; const f=document.getElementById('front'); const b=document.getElementById('back');
function draw(){ f.innerHTML='<div class="term">'+CARDS[i].t+'</div>'; b.innerHTML='<div class="desc">'+CARDS[i].d+'</div>'; }
draw();
document.getElementById('flip').onclick=()=>{ if(b.style.display==='none'){ b.style.display='grid'; f.style.display='none'; } else { b.style.display='none'; f.style.display='grid'; } };
document.getElementById('prev').onclick=()=>{ i=(i-1+CARDS.length)%CARDS.length; draw(); b.style.display='none'; f.style.display='grid'; };
document.getElementById('next').onclick=()=>{ i=(i+1)%CARDS.length; draw(); b.style.display='none'; f.style.display='grid'; };
