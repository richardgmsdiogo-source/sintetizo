const $=s=>document.querySelector(s);
let rows=4, cols=4, first=null, second=null, lock=false, pairs=0, moves=0, t0=0, timerId=null;
const PLATFORMS=[
  {key:"FG", label:"Figma",   color:"#8e75ff"},
  {key:"HM", label:"Hotmart", color:"#ff6b4a"},
  {key:"BI", label:"Power BI",color:"#ffd700"},
  {key:"TR", label:"Trello",  color:"#28a0f0"},
  {key:"GH", label:"GitHub",  color:"#6e7681"},
  {key:"NT", label:"Notion",  color:"#e5e7eb"},
  {key:"CV", label:"Canva",   color:"#00c4cc"},
  {key:"YT", label:"YouTube", color:"#ff4d4d"},
  {key:"GD", label:"GDrive",  color:"#34a853"},
  {key:"SL", label:"Slack",   color:"#e01e5a"},
  {key:"AS", label:"Asana",   color:"#fc636b"},
  {key:"WP", label:"WordPress", color:"#21759b"},
  {key:"LI", label:"LinkedIn",  color:"#0a66c2"},
  {key:"VS", label:"VS Code",   color:"#007acc"},
  {key:"TB", label:"Tableau",   color:"#e97627"},
  {key:"MX", label:"Mailchimp", color:"#ffd65a"},
  {key:"PP", label:"PowerPoint", color:"#d24726"},
  {key:"RD", label:"RD Station", color:"#2dc84d"},
  {key:"ZP", label:"Zapier", color:"#ff4a00"},
  {key:"GG", label:"Google Ads", color:"#4285f4"}
];
function pad(n){return String(n).padStart(2,'0')}
function fmt(ms){const s=Math.floor(ms/1000);return `${pad((s/60)|0)}:${pad(s%60)}`}
function parseDiff(v){ const [r,c]=v.split('x').map(n=>parseInt(n,10)); return {rows:r, cols:c, pairs:(r*c)/2}; }
function assetFor(key){ const exts=["svg","png","jpg","jpeg"]; return `assets/${key}.${exts[0]}`; }
function cardFront(p){ const url=assetFor(p.key); return `<div class="front"><img class="icon" src="${url}" onerror="this.style.display='none'; this.nextElementSibling.style.display='grid';"><div class="logo" style="display:none;background:${p.color}22;color:${p.color};">${p.key}</div><div class="tag">${p.label}</div></div>`; }
function newDeck(){ const need=(rows*cols)/2; const base=[...PLATFORMS].sort(()=>Math.random()-0.5); const pick=[]; for(let i=0;i<need;i++){ pick.push(base[i % base.length]); } return [...pick, ...pick].sort(()=>Math.random()-0.5); }
function gridStyle(){ $("#board").style.gridTemplateColumns=`repeat(${cols}, 100px)`; }
function render(){ const b=$("#board"); b.innerHTML=""; gridStyle(); newDeck().forEach(p=>{ const c=document.createElement("div"); c.className="card"; c.dataset.key=p.key; c.innerHTML=`<div class="back"></div>${cardFront(p)}`; c.addEventListener("click",()=>flip(c)); b.appendChild(c); }); }
function flip(card){ if(lock||card.classList.contains("flipped")||card.classList.contains("matched")) return; card.classList.add("flipped"); if(!first){ first=card; return; } second=card; moves++; $("#moves").textContent=moves; if(first.dataset.key===second.dataset.key){ first.classList.add("matched"); second.classList.add("matched"); first=null; second=null; pairs++; if(pairs===(rows*cols)/2) finish(); } else { lock=true; setTimeout(()=>{ first.classList.remove("flipped"); second.classList.remove("flipped"); first=null; second=null; lock=false; }, 650); } }
function start(){ const d=parseDiff($("#difficulty").value); rows=d.rows; cols=d.cols; pairs=0; moves=0; $("#moves").textContent=0; if(timerId) clearInterval(timerId); t0=performance.now(); $("#time").textContent="00:00"; timerId=setInterval(()=>$("#time").textContent=fmt(performance.now()-t0), 250); render(); }
function finish(){ clearInterval(timerId); setTimeout(()=>alert(`Concluído em ${$("#time").textContent} com ${moves} movimentos`),150); }
$("#start").addEventListener("click", start); $("#difficulty").addEventListener("change", start); window.addEventListener("load", start);
