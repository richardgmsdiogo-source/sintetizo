document.addEventListener('DOMContentLoaded',()=>{
// ===== Dados
const DATA={
  "Vendas":[
    {ans:"FUNIL",clue:"Etapas do processo até a venda."},
    {ans:"LEAD",clue:"Contato qualificado para abordagem."},
    {ans:"CONVERSAO",clue:"Transformar interesse em ação."},
    {ans:"PROPOSTA",clue:"Documento com oferta e condições."},
    {ans:"FOLLOWUP",clue:"Acompanhamento após contato inicial."},
    {ans:"CRM",clue:"Sistema de relacionamento."},
    {ans:"META",clue:"Objetivo numérico do período."},
    {ans:"TICKET",clue:"Valor médio por venda."},
    {ans:"FECHAMENTO",clue:"Conclusão do negócio."}
  ],
  "Empreendedorismo":[
    {ans:"PROBLEMA",clue:"Dor real do cliente."},
    {ans:"MVP",clue:"Versão mínima para testar."},
    {ans:"PIVOTAR",clue:"Mudar estratégia mantendo aprendizado."},
    {ans:"PRODUTO",clue:"Entrega de valor."},
    {ans:"MERCADO",clue:"Conjunto de clientes potenciais."},
    {ans:"CAC",clue:"Custo para adquirir cliente."},
    {ans:"LTV",clue:"Valor gerado ao longo do tempo."},
    {ans:"PITCH",clue:"Apresentação curta."},
    {ans:"VALIDACAO",clue:"Evidência de funcionamento."}
  ],
  "Comunicacao":[
    {ans:"CLAREZA",clue:"Mensagem fácil de entender."},
    {ans:"PUBLICO",clue:"Quem recebe a mensagem."},
    {ans:"MENSAGEM",clue:"Conteúdo central."},
    {ans:"TOM",clue:"Voz e atitude."},
    {ans:"CANAL",clue:"Meio escolhido."},
    {ans:"SINTETIZAR",clue:"Reduzir sem perder o essencial."},
    {ans:"BRIEFING",clue:"Documento guia criativo."},
    {ans:"NARRATIVA",clue:"Estrutura que dá sentido."},
    {ans:"CTA",clue:"Chamada para ação."}
  ]
};

// ===== Helpers
const $=s=>document.querySelector(s), $$=s=>Array.from(document.querySelectorAll(s));
let SIZE=13, GRID=[], letters={}, fills={}, mapping={}, placed=[], cur={r:0,c:0,dir:'across'}, timer={id:null,start:0};
let lastFocus=null;

function pad(n){return String(n).padStart(2,'0')} function fmt(sec){return `${pad((sec/60)|0)}:${pad(sec%60)}`}
function empty(){ GRID=Array.from({length:SIZE},()=>Array(SIZE).fill('#')); letters={}; fills={}; mapping={}; placed=[]; lastFocus=null; }
function inb(r,c){ return r>=0 && r<SIZE && c>=0 && c<SIZE }
function key(r,c){ return r+'_'+c }
function hasL(r,c){ return inb(r,c) && GRID[r][c] !== '#' }
function normalize(s){ return s.normalize('NFD').replace(/[\\u0300-\\u036f]/g,'').replace(/ç/gi,'c'); }

function canPlace(word,r,c,dir){
  const L=word.length;
  if(dir==='across'){
    if(c<0 || c+L>SIZE) return false;
    if(c>0 && hasL(r,c-1)) return false;
    if(c+L<SIZE && hasL(r,c+L)) return false;
  }else{
    if(r<0 || r+L>SIZE) return false;
    if(r>0 && hasL(r-1,c)) return false;
    if(r+L<SIZE && hasL(r+L,c)) return false;
  }
  let intersections=0;
  for(let i=0;i<L;i++){
    const rr=dir==='across'? r : r+i;
    const cc=dir==='across'? c+i : c;
    const g=GRID[rr][cc];
    if(g!=='#' && g!==word[i]) return false;
    if(dir==='across'){
      if(g==='#'){
        if(inb(rr-1,cc) && hasL(rr-1,cc)) return false;
        if(inb(rr+1,cc) && hasL(rr+1,cc)) return false;
      } else intersections++;
    }else{
      if(g==='#'){
        if(inb(rr,cc-1) && hasL(rr,cc-1)) return false;
        if(inb(rr,cc+1) && hasL(rr,cc+1)) return false;
      } else intersections++;
    }
  }
  if(placed.length>0 && intersections===0) return false;
  return true;
}

function place(word, clue, r, c, dir){
  const cells=[];
  for(let i=0;i<word.length;i++){
    const rr=dir==='across'? r : r+i;
    const cc=dir==='across'? c+i : c;
    GRID[rr][cc]=word[i];
    letters[key(rr,cc)]=word[i];
    cells.push({r:rr,c:cc});
  }
  placed.push({word, clue, row:r, col:c, dir, cells, num:0});
  cells.forEach(cell=>{
    const k=key(cell.r,cell.c);
    mapping[k]=mapping[k]||{};
    mapping[k][dir]=placed.length-1;
  });
}

function build(list){
  empty();
  const words=[...list].sort((a,b)=>b.ans.length-a.ans.length);
  const w0=words[0];
  const row=(SIZE/2)|0, col=((SIZE-w0.ans.length)/2)|0;
  place(w0.ans, w0.clue, row, col, 'across');
  for(let wi=1; wi<words.length; wi++){
    const w=words[wi].ans, clue=words[wi].clue;
    const candidates=[];
    for(let i=0;i<w.length;i++){
      const ch=w[i];
      for(let r=0;r<SIZE;r++){
        for(let c=0;c<SIZE;c++){
          if(GRID[r][c]===ch){
            const ac=c-i; if(canPlace(w,r,ac,'across')) candidates.push({r, c:ac, dir:'across'});
            const dn=r-i; if(canPlace(w,dn,c,'down')) candidates.push({r:dn, c, dir:'down'});
          }
        }
      }
    }
    if(candidates.length===0){
      for(let r=0;r<SIZE;r++){
        for(let c=0;c<SIZE;c++){
          if(canPlace(w,r,c,'across')) candidates.push({r, c, dir:'across'});
          if(canPlace(w,r,c,'down')) candidates.push({r, c, dir:'down'});
        }
      }
    }
    if(candidates.length===0) return false;
    const pick=candidates[(Math.random()*candidates.length)|0];
    place(w, clue, pick.r, pick.c, pick.dir);
  }
  // Numeração
  let num=1; placed.forEach(p=>p.num=0);
  for(let r=0;r<SIZE;r++){
    for(let c=0;c<SIZE;c++){
      if(!hasL(r,c)) continue;
      const left = c===0 || !hasL(r,c-1);
      const right = c+1<SIZE && hasL(r,c+1);
      if(left && right){
        const a = mapping[key(r,c)]?.across;
        if(a!==undefined && placed[a].num===0) placed[a].num=num++;
      }
      const up = r===0 || !hasL(r-1,c);
      const down = r+1<SIZE && hasL(r+1,c);
      if(up && down){
        const d = mapping[key(r,c)]?.down;
        if(d!==undefined && placed[d].num===0) placed[d].num=num++;
      }
    }
  }
  return true;
}

function render(){
  const g=$("#grid"); g.innerHTML=''; g.style.gridTemplateColumns=`repeat(${SIZE}, var(--size))`;
  for(let r=0;r<SIZE;r++){
    for(let c=0;c<SIZE;c++){
      const d=document.createElement('div'); const isBlock = GRID[r][c]==='#';
      d.className='cell'+(isBlock?' block':'');
      d.dataset.r=r; d.dataset.c=c;
      if(!isBlock){
        const n=getNum(r,c);
        if(n){ const s=document.createElement('div'); s.className='num'; s.textContent=n; d.appendChild(s); }
        const inp=document.createElement('input');
        inp.className='chr'; inp.maxLength=1; inp.autocomplete='off'; inp.spellcheck=false;
        inp.setAttribute('autocapitalize','characters'); inp.setAttribute('inputmode','latin');
        inp.value=fills[key(r,c)]||'';
        // eventos do input
        inp.addEventListener('focus',()=>{ cur.r=r; cur.c=c; lastFocus={r,c}; highlight(r,c); });
        inp.addEventListener('input',e=>{
          const raw=(e.target.value||'').trim();
          const ch=normalize(raw.slice(-1)).toUpperCase().replace(/[^A-Z]/g,'');
          e.target.value=ch;
          fills[key(r,c)]=ch||'';
          if(ch){ const n=nextCell(r,c); if(n){ focus(n.r,n.c,true); } }
          update();
        });
        inp.addEventListener('keydown',e=>{
          const k=e.key;
          if(k===' '){ e.preventDefault(); toggleDir(r,c); return; }
          if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Backspace'].includes(k)){
            e.preventDefault();
            if(k==='Backspace'){
              if(inp.value){ inp.value=''; fills[key(r,c)]=''; update(); return; }
              const p=prevCell(r,c); if(p){ focus(p.r,p.c,true); }
              return;
            }
            if(k==='ArrowLeft') return move(r,c,-1,0);
            if(k==='ArrowRight') return move(r,c,1,0);
            if(k==='ArrowUp') return move(r,c,0,-1);
            if(k==='ArrowDown') return move(r,c,0,1);
          }
        });
        // clique na célula foca o input
        d.addEventListener('click',()=>{ inp.focus(); inp.select(); });
        d.appendChild(inp);
      }
      g.appendChild(d);
    }
  }
}

function getNum(r,c){
  const a=mapping[key(r,c)]?.across, d=mapping[key(r,c)]?.down; let n=null;
  if(a!==undefined){ const p=placed[a]; if(p.row===r && p.col===c && p.dir==='across') n=p.num||n; }
  if(d!==undefined){ const p=placed[d]; if(p.row===r && p.col===c && p.dir==='down') n=p.num||n; }
  return n;
}

function clues(){
  const out=$("#clues"); out.innerHTML='';
  placed.slice().sort((x,y)=>x.num-y.num).forEach(p=>{
    const el=document.createElement('div'); el.className='clue';
    el.innerHTML=`<strong>${p.num}.</strong> ${p.clue} <small>(${p.word.length})</small>`;
    el.onclick=()=>{ cur.dir=p.dir; const f=p.cells[0]; focus(f.r,f.c,true); };
    out.appendChild(el);
  });
}

function focus(r,c,select=false){
  const el=document.querySelector(`.cell[data-r="${r}"][data-c="${c}"] .chr`);
  if(el){ el.focus(); if(select) el.select(); cur.r=r; cur.c=c; lastFocus={r,c}; highlight(r,c); }
}

function highlight(r,c){
  $$('.cell').forEach(d=>d.classList.remove('sel','right','wrong'));
  const idx=(cur.dir==='across')?mapping[key(r,c)]?.across:mapping[key(r,c)]?.down;
  const arr=(idx!==undefined)?placed[idx].cells:[{r,c}];
  arr.forEach(t=>{ const el=document.querySelector(`.cell[data-r="${t.r}"][data-c="${t.c}"]`); if(el) el.classList.add('sel'); });
}

function toggleDir(r,c){
  const m=mapping[key(r,c)]||{};
  if(m.across!==undefined && m.down!==undefined) cur.dir=(cur.dir==='across'?'down':'across');
  else if(m.across!==undefined) cur.dir='across';
  else if(m.down!==undefined) cur.dir='down';
  highlight(r,c);
}

function move(r,c,dx,dy){
  let rr=r, cc=c;
  do{ rr+=dy; cc+=dx; } while(inb(rr,cc) && GRID[rr][cc]==='#');
  if(inb(rr,cc)) focus(rr,cc,true);
}

function nextCell(r,c){
  const idx=(cur.dir==='across')?mapping[key(r,c)]?.across:mapping[key(r,c)]?.down;
  if(idx===undefined) return null;
  const cells=placed[idx].cells;
  for(let i=0;i<cells.length;i++){ if(cells[i].r===r && cells[i].c===c) return i+1<cells.length?cells[i+1]:null; }
  return null;
}

function prevCell(r,c){
  const idx=(cur.dir==='across')?mapping[key(r,c)]?.across:mapping[key(r,c)]?.down;
  if(idx===undefined) return null;
  const cells=placed[idx].cells;
  for(let i=0;i<cells.length;i++){ if(cells[i].r===r && cells[i].c===c) return i-1>=0?cells[i-1]:null; }
  return null;
}

// ===== Botões
function revealLetter(){
  if(!lastFocus) return;
  const k=key(lastFocus.r,lastFocus.c), el=document.querySelector(`.cell[data-r="${lastFocus.r}"][data-c="${lastFocus.c}"] .chr`);
  if(!letters[k] || !el) return;
  el.value=letters[k]; fills[k]=letters[k]; update(); el.focus(); el.select();
}
function revealWord(){
  if(!lastFocus) return;
  const idx=(cur.dir==='across')?mapping[key(lastFocus.r,lastFocus.c)]?.across:mapping[key(lastFocus.r,lastFocus.c)]?.down; if(idx===undefined)return;
  placed[idx].cells.forEach(t=>{ const k=key(t.r,t.c); const el=document.querySelector(`.cell[data-r="${t.r}"][data-c="${t.c}"] .chr`); if(el){ el.value=letters[k]; fills[k]=letters[k]; } });
  update();
}
function checkWord(){
  if(!lastFocus) return;
  const idx=(cur.dir==='across')?mapping[key(lastFocus.r,lastFocus.c)]?.across:mapping[key(lastFocus.r,lastFocus.c)]?.down; if(idx===undefined)return;
  let all=true;
  placed[idx].cells.forEach(t=>{
    const k=key(t.r,t.c);
    const el=document.querySelector(`.cell[data-r="${t.r}"][data-c="${t.c}"]`);
    el.classList.remove('right','wrong');
    if((fills[k]||'')===letters[k]) el.classList.add('right');
    else { el.classList.add('wrong'); all=false; }
  });
  if(all) update();
}

function update(){
  const tot=Object.keys(letters).length;
  let ok=0; Object.keys(letters).forEach(k=>{ if((fills[k]||'')===letters[k]) ok++; });
  $('#prog').textContent=Math.round(100*ok/tot)+'%';
}

function startTimer(){ if(timer.id) clearInterval(timer.id); timer.start=Math.floor(Date.now()/1000); timer.id=setInterval(()=>$('#tempo').textContent=fmt(Math.floor(Date.now()/1000)-timer.start),1000); }

function init(cat){
  let tries=0; const list=DATA[cat];
  while(tries++<20){ if(build(list)) break; }
  render(); clues(); startTimer(); update();
}

$('#novo').addEventListener('click',()=>init($('#cat').value));
$('#checar').addEventListener('click',checkWord);
$('#revelarLetra').addEventListener('click',revealLetter);
$('#revelarPalavra').addEventListener('click',revealWord);
const sel=$('#cat'); Object.keys(DATA).forEach(k=>{ const o=document.createElement('option'); o.value=k; o.textContent=k; sel.appendChild(o); });
sel.addEventListener('change',e=>init(e.target.value));

// boot
init('Vendas');
});