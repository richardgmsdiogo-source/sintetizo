const Q=[
 {q:"O que é FUNIL?",a:["Etapas do processo até a venda.","Ferramenta de design.","Tipo de CRM."],c:0},
 {q:"O que mede o CAC?",a:["Custo para adquirir um cliente.","Tempo de atendimento.","Leads por mês."],c:0},
 {q:"PIVOTAR significa…",a:["Mudar estratégia mantendo aprendizados.","Copiar concorrente.","Pausar as vendas."],c:0},
 {q:"CLAREZA em comunicação é…",a:["Mensagem fácil de entender.","Falar mais alto.","Usar jargões."],c:0},
 {q:"LTV representa…",a:["Valor ao longo do tempo de um cliente.","Leads do trimestre.","Lucro total da campanha."],c:0},
 {q:"FOLLOW‑UP é…",a:["Acompanhamento após contato inicial.","Métrica de churn.","Anúncio pago."],c:0},
 {q:"MVP é…",a:["Versão mínima para testar hipótese.","Maior valor do produto.","Manual de vendas."],c:0},
 {q:"CTA é…",a:["Chamada para ação.","Curso técnico avançado.","Clube de tarefas ágeis."],c:0},
 {q:"CRM é…",a:["Sistema de relacionamento com o cliente.","Cálculo de receita mensal.","Relatório de mídias."],c:0},
 {q:"CONVERSÃO é…",a:["Interesse virando ação.","Preço com desconto.","Visitas no site."],c:0}
];
let i=0; const q=document.getElementById('q'); const opts=document.getElementById('opts');
function shuffle(a){ for(let j=a.length-1;j>0;j--){ const k=(Math.random()*(j+1))|0; [a[j],a[k]]=[a[k],a[j]]; } return a; }
function draw(){
  q.textContent=(i+1)+'. '+Q[i].q;
  opts.innerHTML='';
  const choices = shuffle(Q[i].a.map((t,idx)=>({t,ok: idx===Q[i].c})));
  choices.forEach(c=>{
    const d=document.createElement('div'); d.className='opt'; d.textContent=c.t;
    d.onclick=()=>{ d.classList.add(c.ok?'ok':'no'); };
    opts.appendChild(d);
  });
}
document.getElementById('prev').onclick=()=>{ i=(i-1+Q.length)%Q.length; draw(); };
document.getElementById('next').onclick=()=>{ i=(i+1)%Q.length; draw(); };
draw();
