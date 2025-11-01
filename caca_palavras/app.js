// Categorias
const CATS={
  "Vendas":["FUNIL","LEAD","CONVERSAO","PROPOSTA","FOLLOWUP","CRM","META","TICKET","FECHAMENTO"],
  "Empreendedorismo":["PROBLEMA","MVP","PIVOTAR","PRODUTO","MERCADO","CAC","LTV","PITCH","VALIDACAO"],
  "Comunicacao":["CLAREZA","PUBLICO","MENSAGEM","TOM","CANAL","SINTETIZAR","BRIEFING","NARRATIVA","CTA"]
};

// Helpers
const $=s=>document.querySelector(s), $$=s=>Array.from(document.querySelectorAll(s));
let SIZE=14, GRID=[], words=[], placed=[];
const DIRS=[[1,0],[0,1],[1,1],[1,-1],[-1,1],[-1,0],[0,-1],[-1,-1]];

function empty(){ GRID=Array.from({length:SIZE},()=>Array(SIZE).fill('')); }
function inb(r,c){ return r>=0&&r<SIZE&&c>=0&&c<SIZE }
function can(w,r,c,dr,dc){
  for(let i=0;i<w.length;i++){
    const rr=r+i*dr, cc=c+i*dc;
    if(!inb(rr,cc)) return false;
    const g=GRID[rr][cc];
    if(g && g!==w[i]) return false;
  }
  return true;
}
function placeWord(w){
  for(let tries=0; tries<1500; tries++){
    const [dr,dc]=DIRS[(Math.random()*DIRS.length)|0];
    const r=(Math.random()*SIZE)|0, c=(Math.random()*SIZE)|0;
    if(can(w,r,c,dr,dc)){
      for(let i=0;i<w.length;i++){
        GRID[r+i*dr][c+i*dc]=w[i];
      }
      placed.push({w,r,c,dr,dc});
      return true;
    }
  }
  return false;
}
function buildBoard(list){
  // tenta até todas as palavras entrarem
  for(let cycle=0; cycle<50; cycle++){
    empty(); placed=[];
    const arr=list.slice().sort((a,b)=>b.length-a.length);
    let ok=true;
    for(const w of arr){ if(!placeWord(w)){ ok=false; break; } }
    if(ok){ fillRandom(); return true; }
  }
  return false;
}
function fillRandom(){
  const A="ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  for(let r=0;r<SIZE;r++) for(let c=0;c<SIZE;c++){
    if(!GRID[r][c]) GRID[r][c]=A[(Math.random()*A.length)|0];
  }
}

function renderBoard(){
  const b=$("#board"); b.innerHTML=''; b.style.gridTemplateColumns=`repeat(${SIZE},34px)`;
  for(let r=0;r<SIZE;r++) for(let c=0;c<SIZE;c++){
    const d=document.createElement('div');
    d.className='cell'; d.dataset.r=r; d.dataset.c=c; d.textContent=GRID[r][c];
    b.appendChild(d);
  }
}

function renderList(){
  const ul=$("#list"); ul.innerHTML='';
  words.forEach(w=>{
    const li=document.createElement('li'); li.id='w_'+w; li.innerHTML=`<span>${w}</span><span class="badge">pendente</span>`;
    li.addEventListener('click',()=>flashHint(w));
    ul.appendChild(li);
  });
}

function flashHint(word){
  // pisca a primeira e última letra da palavra na grade (ajuda)
  const p=placed.find(p=>p.w===word);
  if(!p) return;
  for(let i=0;i<p.w.length;i++){
    const r=p.r+i*p.dr, c=p.c+i*p.dc;
    const el=document.querySelector(`.cell[data-r="${r}"][data-c="${c}"]`);
    if(el){
      el.classList.add('sel');
      setTimeout(()=>el.classList.remove('sel'), 500);
    }
  }
}

function path(r0,c0,r1,c1){
  const dr=Math.sign(r1-r0), dc=Math.sign(c1-c0);
  if(dr===0 && dc===0) return [[r0,c0]];
  // precisa estar alinhado em uma das 8 direções (mesmo passo)
  if(!(dr===0 || dc===0 || Math.abs(r1-r0)===Math.abs(c1-c0))) return [];
  const len=Math.max(Math.abs(r1-r0),Math.abs(c1-c0));
  const arr=[];
  for(let i=0;i<=len;i++){
    const r=r0+dr*i, c=c0+dc*i;
    if(!inb(r,c)) return [];
    arr.push([r,c]);
  }
  return arr;
}
function strFromPath(p){ return p.map(([r,c])=>GRID[r][c]).join(''); }

function markPath(p,ok){
  p.forEach(([r,c])=>{
    const el=document.querySelector(`.cell[data-r="${r}"][data-c="${c}"]`);
    if(el) el.classList.add(ok?'ok':'sel');
  });
}

function clearSel(){ $$('.cell.sel').forEach(e=>e.classList.remove('sel')); }

let start=null, selecting=false;

function beginAt(el){
  start=[+el.dataset.r, +el.dataset.c];
  selecting=true;
  clearSel(); el.classList.add('sel');
}
function previewTo(el){
  if(!selecting || !start) return;
  clearSel();
  const end=[+el.dataset.r, +el.dataset.c];
  const p=path(start[0],start[1],end[0],end[1]);
  p.forEach(([r,c])=>document.querySelector(`.cell[data-r="${r}"][data-c="${c}"]`).classList.add('sel'));
}
function finalizeAt(el){
  if(!start){ selecting=false; clearSel(); return; }
  const end=[+el.dataset.r, +el.dataset.c];
  const p=path(start[0],start[1],end[0],end[1]);
  const s=strFromPath(p), rev=s.split('').reverse().join('');
  const hit=words.find(w=>w===s||w===rev);
  if(hit){
    markPath(p,true);
    const li=document.getElementById('w_'+hit);
    if(li){ li.classList.add('done'); const badge=li.querySelector('.badge'); if(badge) badge.textContent='ok'; }
  }
  start=null; selecting=false; clearSel();
}

// Eventos mouse
$("#board").addEventListener('mousedown',e=>{
  const el=e.target.closest('.cell'); if(!el) return;
  beginAt(el);
});
$("#board").addEventListener('mousemove',e=>{
  const el=e.target.closest('.cell'); if(!el) return;
  previewTo(el);
});
window.addEventListener('mouseup',e=>{
  const el=e.target.closest?.('.cell'); if(!el){ start=null; selecting=false; clearSel(); return; }
  finalizeAt(el);
});

// Suporte clique simples: primeiro clique define início, segundo clique define fim
$("#board").addEventListener('click',e=>{
  const el=e.target.closest('.cell'); if(!el) return;
  if(!selecting){ beginAt(el); }
  else{ finalizeAt(el); }
});

// Suporte touch
$("#board").addEventListener('touchstart',e=>{
  const t=e.touches[0]; const el=document.elementFromPoint(t.clientX,t.clientY)?.closest('.cell');
  if(!el) return; e.preventDefault(); beginAt(el);
},{passive:false});
$("#board").addEventListener('touchmove',e=>{
  const t=e.touches[0]; const el=document.elementFromPoint(t.clientX,t.clientY)?.closest('.cell');
  if(!el) return; e.preventDefault(); previewTo(el);
},{passive:false});
$("#board").addEventListener('touchend',e=>{
  const el=document.elementFromPoint(e.changedTouches[0].clientX,e.changedTouches[0].clientY)?.closest('.cell');
  if(!el) return; e.preventDefault(); finalizeAt(el);
},{passive:false});

// UI
const sel=$("#cat");
Object.keys(CATS).forEach(k=>{ const o=document.createElement('option'); o.value=k; o.textContent=k; sel.appendChild(o); });

function newBoard(){
  words=CATS[sel.value];
  let ok=buildBoard(words);
  if(!ok){ alert('Não consegui montar a grade; tentando novamente.'); setTimeout(newBoard,0); return; }
  renderBoard(); renderList();
}

$("#novo").addEventListener('click', newBoard);
$("#ajuda").addEventListener('click',()=>{
  placed.forEach(p=>{
    const r0=p.r, c0=p.c, r1=p.r+p.dr*(p.w.length-1), c1=p.c+p.dc*(p.w.length-1);
    const tip=[ [r0,c0], [r1,c1] ];
    tip.forEach(([r,c])=>{
      const el=document.querySelector(`.cell[data-r="${r}"][data-c="${c}"]`);
      if(el){ el.classList.add('sel'); setTimeout(()=>el.classList.remove('sel'),600); }
    });
  });
});

// inicial
newBoard();
