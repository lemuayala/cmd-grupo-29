/* ================= Etapa 4 · Un QR que detecta y corrige errores ================= */
/* ================= Núcleo matemático ================= */
const A=[[1,1,0],[1,0,1],[0,1,1],[1,1,1]];
const H=[...A,[1,0,0],[0,1,0],[0,0,1]];
const G=A.map((r,i)=>[0,1,2,3].map(j=>i===j?1:0).concat(r));
const bits4=v=>[3,2,1,0].map(k=>(v>>k)&1);
const fromBits=b=>b.reduce((a,x)=>a*2+x,0);
const xor=(a,b)=>a.map((x,i)=>x^b[i]);
const encode=x=>{let c=[0,0,0,0,0,0,0];x.forEach((b,i)=>{if(b)c=xor(c,G[i]);});return c;};
const syndrome=w=>{let s=[0,0,0];w.forEach((b,i)=>{if(b)s=xor(s,H[i]);});return s;};
const rowOf=s=>H.findIndex(r=>r.join('')===s.join(''));
const WEI6=[7,6,5,4,3,2],WEI7=[7,6,5,4,3,2,1];
const checkDigit=d6=>{const t=d6.reduce((a,d,i)=>a+d*WEI6[i],0);return {t,r:t%11,v:(11-t%11)%11};};
const wsum=d7=>d7.reduce((a,d,i)=>a+d*WEI7[i],0);
const mod11=d7=>wsum(d7)%11;
const digTxt=d=>d===10?'X':String(d);
const numTxt=d7=>d7.slice(0,6).map(digTxt).join('')+'-'+digTxt(d7[6]);
const METHODS={
  hcol:{name:'Hamming (7,4) por columnas + verificador',short:'Hamming por columnas',rows:7,layout:'col',check:'hamming',verifier:true},
  hrow:{name:'Hamming (7,4) por filas + verificador',short:'Hamming por filas',rows:7,layout:'row',check:'hamming',verifier:true},
  par:{name:'Paridad por columna + verificador',short:'Paridad + verificador',rows:5,layout:'col',check:'parity',verifier:true},
  ver:{name:'Solo dígito verificador',short:'Solo verificador',rows:4,layout:'col',check:'none',verifier:true},
  none:{name:'Sin código',short:'Sin código',rows:4,layout:'col',check:'none',verifier:false}
};
function wordOf(m,d){const b=bits4(d);if(m.check==='hamming')return encode(b);if(m.check==='parity')return b.concat([b.reduce((a,x)=>a^x,0)]);return b;}
function buildGrid(m,d7){const W=d7.map(d=>wordOf(m,d));if(m.layout==='row')return W.map(w=>w.slice());return Array.from({length:m.rows},(_,r)=>W.map(w=>w[r]));}
function wordsFrom(m,grid){if(m.layout==='row')return grid.map(r=>r.slice());return grid[0].map((_,j)=>grid.map(r=>r[j]));}
function applyDamage(grid,dmg){const g=grid.map(r=>r.slice());dmg.forEach(k=>{const [r,c]=k.split(',').map(Number);if(g[r]&&g[r][c]!==undefined)g[r][c]^=1;});return g;}
function evaluate(m,grid,truth){
  const per=wordsFrom(m,grid).map(w=>{
    if(m.check==='hamming'){const s=syndrome(w);const p=rowOf(s);const c=w.slice();if(p>=0)c[p]^=1;return {w,s,pos:p,c,value:fromBits(c.slice(0,4)),detected:false};}
    if(m.check==='parity'){const s=w.reduce((a,x)=>a^x,0);return {w,s:[s],pos:-1,c:w,value:fromBits(w.slice(0,4)),detected:s===1};}
    return {w,s:null,pos:-1,c:w,value:fromBits(w),detected:false};});
  const values=per.map(p=>p.value),corrections=per.filter(p=>p.pos>=0).length,detected=per.some(p=>p.detected);
  const badFormat=values.some((v,i)=>i<6?v>9:v>(m.verifier?10:9)),m11=mod11(values);
  let status,reason;
  if(detected){status='reject';reason='La paridad falló en al menos una palabra: hay un error, pero no se sabe dónde.';}
  else if(badFormat){status='reject';reason='Apareció un valor mayor que 9, que no es un dígito.';}
  else if(m.verifier&&m11!==0){status='reject';reason='La suma ponderada no es ≡ 0 (mod 11).';}
  else{const same=values.join()===truth.join();status=same?'ok':'silent';reason=same?'El número coincide con el original.':'Se aceptó un número distinto del original y nadie lo advirtió.';}
  return {per,values,corrections,detected,badFormat,m11,status,reason};
}
(function tests(){
  const d6=[4,8,2,9,1,5],cd=checkDigit(d6);console.assert(cd.t===135&&cd.r===3&&cd.v===8,'verificador');
  const d7=d6.concat(cd.v),m=METHODS.hcol,g=buildGrid(m,d7);
  console.assert(g.map(r=>r.join('')).join('/')==='0101001/1000010/0010000/0001110/1100101/0110111/1011100','grilla');
  for(let r=0;r<7;r++){const e=evaluate(m,applyDamage(g,new Set([0,1,2,3,4,5,6].map(c=>r+','+c))),d7);console.assert(e.status==='ok'&&e.corrections===7,'rayón '+r);}
  const e2=evaluate(m,applyDamage(g,new Set([0,1,2,3,4,5,6].flatMap(c=>['2,'+c,'3,'+c]))),d7);console.assert(e2.values.join(',')==='7,11,1,10,2,6,11'&&e2.status==='reject','dos filas');
  console.assert(mod11([4,2,8,9,1,5,8])===5,'tipeo');
  for(let x=0;x<16;x++)console.assert(syndrome(encode(bits4(x))).join('')==='000','GH=0');
})();
const state={d7:[4,8,2,9,1,5,8],method:'hcol',dmg:new Set(),speed:REDUCED?'clase':'cine',zone:true};
const truthGrid=()=>buildGrid(METHODS[state.method],state.d7);

/* ================= Símbolo 21 × 21 ================= */
const NS='http://www.w3.org/2000/svg';
function el(tag,attrs,parent){const e=document.createElementNS(NS,tag);for(const k in attrs)e.setAttribute(k,attrs[k]);if(parent)parent.appendChild(e);return e;}
const N=21,QZ=2,R0=10,C0=11,TOT=N+2*QZ;
const FUNC=(function(){
  const t=[...Array(N)].map(()=>Array(N).fill('fill')),v=[...Array(N)].map(()=>Array(N).fill(0));
  const fin=(r,c)=>{for(let i=-1;i<=7;i++)for(let j=-1;j<=7;j++){const rr=r+i,cc=c+j;if(rr<0||cc<0||rr>=N||cc>=N)continue;
    if(i<0||i>6||j<0||j>6){t[rr][cc]='sep';v[rr][cc]=0;}else{t[rr][cc]='finder';v[rr][cc]=(i===0||i===6||j===0||j===6||(i>=2&&i<=4&&j>=2&&j<=4))?1:0;}}};
  fin(0,0);fin(0,N-7);fin(N-7,0);
  for(let k=8;k<N-8;k++){t[6][k]='timing';v[6][k]=k%2===0?1:0;t[k][6]='timing';v[k][6]=k%2===0?1:0;}
  const F='111011111000100';let f=0;
  for(let k=0;k<9;k++){if(t[8][k]==='fill'){t[8][k]='format';v[8][k]=+F[f++%15];}}
  for(let k=8;k>=0;k--){if(t[k][8]==='fill'){t[k][8]='format';v[k][8]=+F[f++%15];}}
  for(let k=N-8;k<N;k++){t[8][k]='format';v[8][k]=+F[f++%15];t[k][8]='format';v[k][8]=+F[f++%15];}
  t[N-8][8]='dark';v[N-8][8]=1;
  let s=20261121;const rnd=()=>{s=(s*1103515245+12345)%2147483648;return s/2147483648;};
  for(let r=0;r<N;r++)for(let c=0;c<N;c++)if(t[r][c]==='fill')v[r][c]=rnd()<.5?1:0;
  return {t,v};
})();
const WORD_COLORS=['#007AFF','#FF9500','#34C759','#AF52DE','#FF3B30','#30B0C7','#FF2D55'];
let symId=0;
function drawSymbol(svg,grid,opts={}){
  const R=grid.length,C=grid[0].length,id='s'+(++symId);
  svg.setAttribute('viewBox',`0 0 ${TOT} ${TOT}`);svg.setAttribute('shape-rendering','crispEdges');svg.innerHTML='';
  const defs=el('defs',{},svg);
  const flt=el('filter',{id:'r'+id,x:'-20%',y:'-20%',width:'140%',height:'140%'},defs);
  el('feTurbulence',{type:'fractalNoise',baseFrequency:'1.6',numOctaves:'2',seed:'4'},flt);
  el('feDisplacementMap',{in:'SourceGraphic',scale:'.55'},flt);
  el('rect',{x:0,y:0,width:TOT,height:TOT,fill:'#fff'},svg);
  let d='';
  for(let r=0;r<N;r++)for(let c=0;c<N;c++){if(r>=R0&&r<R0+R&&c>=C0&&c<C0+C)continue;if(FUNC.v[r][c])d+=`M${c+QZ} ${r+QZ}h1v1h-1z`;}
  const base=el('path',{d,fill:'#111'},svg);
  const cells=[];
  for(let r=0;r<R;r++){cells[r]=[];for(let c=0;c<C;c++){
    let fill=grid[r][c]?'#111':'#fff';
    if(opts.colorWords){const wi=opts.layout==='row'?r:c;fill=grid[r][c]?WORD_COLORS[wi]:'color-mix(in srgb,'+WORD_COLORS[wi]+' 14%, #fff)';}
    cells[r][c]=el('rect',{x:C0+c+QZ,y:R0+r+QZ,width:1,height:1,fill,class:'cell','data-r':r,'data-c':c},svg);}}
  const sm=el('g',{filter:`url(#r${id})`,'shape-rendering':'auto'},svg);
  if(opts.dmg)opts.dmg.forEach(k=>{const [r,c]=k.split(',').map(Number);if(r<R&&c<C)el('rect',{x:C0+c+QZ-.18,y:R0+r+QZ-.12,width:1.36,height:1.24,rx:.3,fill:'rgba(120,92,58,.38)'},sm);});
  if(opts.zone)el('rect',{x:C0+QZ-.15,y:R0+QZ-.15,width:C+.3,height:R+.3,fill:'none',stroke:'#007AFF','stroke-width':.14,'stroke-dasharray':'.4 .25','shape-rendering':'auto'},svg);
  return {cells,R,C,smudges:sm,base};
}

/* ================= Portada ================= */


/* ================= Etapa 4 · clausura del subgrupo ================= */
const E4=(()=>{
const box=$('#cwList');if(!box)return{};
const words=[...Array(16)].map((_,x)=>encode(bits4(x)));
const txt=document.createElement('p');txt.className='cwtxt r';box.after(txt);
const fmt=c=>c.slice(0,4).join('')+' '+c.slice(4).join('');
let sel=[];
function rowsOf(x){const b=bits4(x);return b.map((v,i)=>v?i:-1).filter(i=>i>=0);}
function show(){const sp=[...box.children];sp.forEach(s=>s.classList.remove('ca','cb','cs'));
  if(!sel.length){txt.innerHTML='Al seleccionar una palabra se ve de dónde sale.';return;}
  const a=sel[0];sp[a].classList.add('ca');
  if(sel.length<2){const r=rowsOf(a);
    txt.innerHTML=`Dato <b>${a}</b> = <span class="m">${bits4(a).join('')}</span> → ${r.length?`sumo ${r.length>1?'las filas':'la fila'} <b>${r.map(i=>i+1).join(', ')}</b> de G: <span class="m">${r.map(i=>fmt(G[i])).join(' ⊕ ')} = <b>${fmt(words[a])}</b></span>`:'no se suma ninguna fila: <span class="m"><b>0000 000</b></span>'}. Al seleccionar otra, se suman.`;return;}
  const b=sel[1];sp[b].classList.add('cb');const k=a^b;sp[k].classList.add('cs');
  txt.innerHTML=`<span class="m">${fmt(words[a])} ⊕ ${fmt(words[b])} = ${fmt(words[k])}</span> <b style="color:var(--ok)">∈ C</b>: es la palabra del dato ${k}. La suma de dos válidas <b>siempre</b> es válida: C es cerrado por ⊕.`;}
box.addEventListener('click',e=>{const t=e.target.closest('#cwList > span');if(!t)return;const i=[...box.children].indexOf(t);sel=sel.length>=2?[i]:sel.includes(i)?sel:[...sel,i];show();});
show();
console.assert(words.every(a=>words.every(b=>words.some(w=>w.every((x,i)=>x===(a[i]^b[i]))))),'E4 clausura');
return{};
})();

/* ================= Distancia ================= */
function drawDist(n){
  const svg=$('#distSvg');svg.innerHTML='';
  const pts=['000','100','110','111'],xs=[70,280,490,690];
  el('line',{x1:70,y1:70,x2:690,y2:70,stroke:'var(--fill-2)','stroke-width':3},svg);
  pts.forEach((p,i)=>{const valid=i===0||i===3;
    el('circle',{cx:xs[i],cy:70,r:valid?26:17,fill:'var(--solid)',stroke:valid?'var(--accent)':'var(--fill-2)','stroke-width':3},svg);
    const t=el('text',{x:xs[i],y:76,'text-anchor':'middle','font-family':'JetBrains Mono, monospace','font-size':15,fill:'var(--text)','font-weight':600},svg);t.textContent=p;
    if(valid){const l=el('text',{x:xs[i],y:124,'text-anchor':'middle','font-size':13,fill:'var(--muted)'},svg);l.textContent=i?'palabra válida c′':'palabra válida c';}
    if(i>0){const l=el('text',{x:(xs[i-1]+xs[i])/2,y:52,'text-anchor':'middle','font-size':12,fill:'var(--muted)'},svg);l.textContent='distancia 1';}});
  const pos=xs[n],tgt=n<=1?0:3,col=n===0?'var(--ok)':n===1?'var(--warn)':'var(--err)';
  const ring=el('circle',{cx:pos,cy:70,r:33,fill:'none',stroke:col,'stroke-width':2.5,'stroke-dasharray':'5 4'},svg);
  if(n>0){const d=el('defs',{},svg),m=el('marker',{id:'arr',markerWidth:8,markerHeight:8,refX:4,refY:4,orient:'auto'},d);el('path',{d:'M0,0 L8,4 L0,8 z',fill:tgt===0?'var(--ok)':'var(--err)'},m);
    const pth=el('path',{d:`M ${pos} 105 Q ${(pos+xs[tgt])/2} 145 ${xs[tgt]} 105`,fill:'none',stroke:tgt===0?'var(--ok)':'var(--err)','stroke-width':2.5,'marker-end':'url(#arr)'},svg);
    if(G_OK&&!REDUCED){const L=pth.getTotalLength();gsap.fromTo(pth,{attr:{'stroke-dasharray':L,'stroke-dashoffset':L}},{attr:{'stroke-dashoffset':0},duration:.7,ease:'power2.out'});}}
  if(G_OK&&!REDUCED)gsap.from(ring,{attr:{r:10},opacity:0,duration:.5,ease:'back.out(2)'});
  $('#distTxt').textContent=['Se envió 000 y llegó 000: síndrome nulo, se acepta.','Llegó 100: d(100, c) = 1 y d(100, c′) = 2. Se decodifica a c = 000, la correcta.','Llegó 110: d(110, c) = 2 y d(110, c′) = 1. Se decodifica a c′ = 111: corrección equivocada y sin aviso.'][n];
  $$('[data-dist]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.dist===n));
}
$$('[data-dist]').forEach(b=>b.addEventListener('click',()=>drawDist(+b.dataset.dist)));drawDist(1);

/* ================= Casos ================= */
$$('#flips .flip').forEach(f=>f.addEventListener('click',()=>f.classList.toggle('on')));
$('#chooseBtn').addEventListener('click',()=>{$$('#flips .flip').forEach(f=>f.classList.add('on'));setTimeout(()=>{$$('#flips .flip').forEach(f=>f.classList.add('dim'));go(slides.indexOf($('#formulacion')));},REDUCED?0:1100);});

/* ================= Módulo 11 ================= */
let digCur=[];
function renderDigits(d7,changed){
  const row=$('#digitsRow'),anim=!changed&&!digCur.length||changed===undefined&&row.dataset.anim!=='0';digCur=d7.slice();row.innerHTML='';
  d7.forEach((d,i)=>{const b=document.createElement('div');b.className='dg'+(i===6?' ver':'')+(changed&&changed.includes(i)?' chg':'');
    b.innerHTML=`<button class="up" aria-label="Subir el dígito ${i+1}">▲</button><span class="d">${digTxt(d)}</span><button class="dn" aria-label="Bajar el dígito ${i+1}">▼</button><span class="w">×${WEI7[i]}</span><span class="p">${d*WEI7[i]}</span>`;
    b.querySelector('.up').onclick=()=>bump(i,1);b.querySelector('.dn').onclick=()=>bump(i,-1);row.appendChild(b);
    if(i<6){const sw=document.createElement('button');sw.className='sw';sw.textContent='⇄';sw.setAttribute('aria-label',`Invertir los dígitos ${i+1} y ${i+2}`);sw.onclick=()=>swapD(i);row.appendChild(sw);}});
  if(anim&&G_OK&&!REDUCED)gsap.from(row.querySelectorAll('.dg'),{y:14,opacity:0,stagger:.05,duration:.4,ease:'power3.out'});
  const t=wsum(d7),r=t%11,q=Math.floor(t/11),v=$('#numVerdict');
  if(!changed){const cd=checkDigit(d7.slice(0,6));const prods=d7.slice(0,6).map((d,i)=>`${WEI6[i]}·${d}`);
    $('#calcTxt').innerHTML=`${prods.join(' + ')} = <b>${cd.t}</b> = 11 · ${Math.floor(cd.t/11)} + <b>${cd.r}</b><br><i>d</i><sub>7</sub> = (11 − ${cd.r}) mod 11 = <b>${digTxt(cd.v)}</b>. &nbsp;Comprobación: ${t} = 11 · ${q} ≡ 0 ✓`;
    v.className='verdict ok';v.innerHTML=`✓ ${numTxt(d7)} es válido: la suma da ≡ 0 (mod 11)`;return;}
  const t0=wsum(state.d7),D=t-t0;let why;
  if(changed.length===1){const k=changed[0],dl=d7[k]-state.d7[k];why=`Cambiaste el dígito ${k+1} en ${dl>0?'+':''}${dl}: la suma cambia en ${WEI7[k]} · (${dl}) = ${D}. Como 11 es primo y no divide ni a ${WEI7[k]} ni a ${Math.abs(dl)}, <b>no divide al producto</b>.`;}
  else if(changed.length===2&&changed[1]===changed[0]+1&&d7[changed[0]]===state.d7[changed[1]]&&d7[changed[1]]===state.d7[changed[0]]){const k=changed[0];why=`Invertir vecinos cambia la suma en (${WEI7[k]} − ${WEI7[k+1]}) · (${state.d7[k+1]} − ${state.d7[k]}) = ${D}: los pesos difieren en 1, así que el cambio es la diferencia de los dígitos, <b>que nunca es múltiplo de 11</b>.`;}
  else why=`Con ${changed.length} cambios la suma se movió ${D}. Con dos o más errores el control <b>puede</b> fallar: solo los detecta si ${D} no es múltiplo de 11.`;
  $('#calcTxt').innerHTML=`Llegó <b>${numTxt(d7)}</b>: Σ = <b>${t}</b> = 11 · ${q} + <b>${r}</b>.<br>${why}`;
  if(r){v.className='verdict bad';v.innerHTML=`✕ Rechazado: la suma da ≡ ${r}, no ≡ 0`;}
  else{v.className='verdict warn';v.innerHTML='⚠ Pasó el control: con varios errores juntos puede colarse';}
}
function showD(d){const ch=d.map((x,i)=>x!==state.d7[i]?i:-1).filter(i=>i>=0);renderDigits(d,ch.length?ch:null);}
function bump(i,k){const d=digCur.slice();d[i]=(d[i]+k+10)%10;showD(d);}
function swapD(i){const d=digCur.slice();[d[i],d[i+1]]=[d[i+1],d[i]];showD(d);}
function renderMod10(){if(!$('#mod10Txt'))return;
  const d=state.d7.slice(),k=5,orig=d[k],alt=orig>=5?orig-5:orig+5,d2=d.slice();d2[k]=alt;const s1=wsum(d),s2=wsum(d2);
  $('#mod10Txt').innerHTML=`Con tu número: el 6.º dígito de ${orig} a ${alt} (peso 2) cambia la suma en ${2*(alt-orig)}.<br>ℤ<sub>10</sub>: ${s1} ≡ ${s1%10} y ${s2} ≡ ${s2%10} → <b style="color:var(--err)">no se detecta</b>.<br>ℤ<sub>11</sub>: ${s1} ≡ ${s1%11} y ${s2} ≡ ${s2%11} → <b style="color:var(--ok)">se detecta</b>.`;
}
function setNumber(d6){const cd=checkDigit(d6);if(cd.v===10){$('#numMsg').innerHTML='<b style="color:var(--err)">Este número no se emite:</b> su verificador sería 10. Se debe ingresar otro.';return;}state.d7=d6.concat(cd.v);state.dmg.clear();
  $('#caseNum').textContent=numTxt(state.d7);$('#paperNum').textContent='N.º '+numTxt(state.d7);$('#numIn').value=d6.join('');
  renderDigits(state.d7);renderMod10();renderLab();renderMini();renderLimits();
  $('#numMsg').textContent='';}
$('#calcBtn').addEventListener('click',()=>{const v=$('#numIn').value.replace(/\D/g,'');if(v.length!==6){$('#numMsg').textContent='Escribí exactamente 6 dígitos.';return;}setNumber(v.split('').map(Number));});
$('#numIn').addEventListener('keydown',e=>{if(e.key==='Enter')$('#calcBtn').click();});
$('#resetNum').addEventListener('click',()=>renderDigits(state.d7));

/* ================= Matrices ================= */
function fillBM(box,M,cls){box.innerHTML='';M.forEach(r=>{const row=document.createElement('div');row.className='row';r.forEach((b,j)=>{const c=document.createElement('span');c.className='c '+cls(j,r);c.textContent=b;row.appendChild(c);});box.appendChild(row);});return [...box.children];}
const gRows=fillBM($('#gMat'),G,j=>j<4?'i':'a');
const hRows=fillBM($('#hMat'),H,(j,r)=>H.indexOf(r)<4?'a':'i');
$('#hLbl').innerHTML=H.map((_,i)=>`<span>← bit ${i+1}</span>`).join('');
$('#cwList').innerHTML=[...Array(16)].map((_,x)=>{const c=encode(bits4(x));return `<span><small>dato ${x}</small><b class="cI">${c.slice(0,4).join('')}</b> <b class="cA">${c.slice(4).join('')}</b><small>peso ${c.reduce((a,b)=>a+b,0)}</small></span>`;}).join('');
/* ================= Lagrange: las 8 clases ================= */
(function(){
  const box=$('#lgGrid');const C=[...Array(16)].map((_,x)=>encode(bits4(x)));
  const E=[[0,0,0,0,0,0,0]].concat(H.map((_,i)=>{const e=[0,0,0,0,0,0,0];e[i]=1;return e;}));let sel=0;
  E.forEach((e,k)=>{const b=document.createElement('button');b.className='lgrow';b.style.setProperty('--c',k?WORD_COLORS[k-1]:'#34C759');
    b.innerHTML=`<span class="lbl">${k?'e = bit '+k:'C (sin error)'}</span><span class="dots">${C.map(c=>`<i title="${xor(c,e).join('')}"></i>`).join('')}</span><span class="sy">s = ${syndrome(e).join('')}</span>`;
    b.addEventListener('click',()=>{sel=k;show();});box.appendChild(b);});
  function show(){[...box.children].forEach((b,k)=>b.setAttribute('aria-pressed',String(k===sel)));const e=E[sel];
    const ex=C.slice(1,4).map(c=>xor(c,e).map((x,i)=>e[i]?`<b class="bad">${x}</b>`:x).join(''));
    $('#lgTxt').innerHTML=sel?`Fila <b>e = bit ${sel}</b>: las 16 válidas con el bit ${sel} dado vuelta, por ejemplo <span class="m">${ex.join(', ')}</span>. Todas dan síndrome <b>${syndrome(e).join('')}</b>, que es la fila ${sel} de H.`
      :`Fila <b>C</b>: las 16 palabras válidas, por ejemplo <span class="m">${ex.join(', ')}</span>. Síndrome <b>000</b>: nada que corregir. Se puede seleccionar otra fila.`;}
  show();
})();
let pickD=8;
function renderLayer2(){
  const pick=$('#pick');if(!pick.children.length){for(let d=0;d<=10;d++){const b=document.createElement('button');b.textContent=digTxt(d);b.addEventListener('click',()=>{pickD=d;renderLayer2();});pick.appendChild(b);}}
  [...pick.children].forEach((x,k)=>x.setAttribute('aria-pressed',k===pickD));
  const x=bits4(pickD);gRows.forEach((r,i)=>r.classList.toggle('on',!!x[i]));
  const box=$('#xorBox');box.innerHTML='';let acc=[0,0,0,0,0,0,0];const f=x.map((b,i)=>b?i+1:null).filter(Boolean);
  box.insertAdjacentHTML('beforeend',`<div class="status">x = ${digTxt(pickD)} = ${x.join('')} → ${f.length===0?'ninguna fila (c = 0)':f.length===1?'fila '+f[0]+' de G':'filas '+f.join(', ')+' de G'}</div>`);
  G.forEach((r,i)=>{if(!x[i])return;const first=acc.every(v=>!v);acc=xor(acc,r);box.insertAdjacentHTML('beforeend',`<div>${first?'&nbsp;&nbsp;':'⊕ '}${r.slice(0,4).join('')} ${r.slice(4).join('')}</div>`);});
  const c=encode(x);box.insertAdjacentHTML('beforeend',`<div class="res">c = ${c.slice(0,4).join('')} <span style="color:var(--ok)">${c.slice(4).join('')}</span></div>`);
  if(G_OK&&!REDUCED)gsap.from(box.children,{x:-10,opacity:0,stagger:.07,duration:.35,ease:'power3.out'});
}
renderLayer2();

let synD=8,synW=encode(bits4(8)),synFlip=new Set();
const hRows2=fillBM($('#hMat2'),H,(j,r)=>H.indexOf(r)<4?'a':'i');
$('#hLbl2').innerHTML=H.map((_,i)=>`<span>← bit ${i+1}</span>`).join('');
function renderSyn(){
  const pick=$('#pick2');if(!pick.children.length){for(let d=0;d<=9;d++){const b=document.createElement('button');b.textContent=d;b.addEventListener('click',()=>{synD=d;synW=encode(bits4(d));synFlip.clear();renderSyn();});pick.appendChild(b);}}
  [...pick.children].forEach((x,k)=>x.setAttribute('aria-pressed',k===synD));
  const w=synW.map((b,i)=>b^(synFlip.has(i)?1:0)),fb=$('#flipBits');fb.innerHTML='';
  w.forEach((b,i)=>{if(i===4){const g=document.createElement('span');g.className='gap';fb.appendChild(g);}
    const btn=document.createElement('button');btn.className=(b?'one':'')+(synFlip.has(i)?' err':'');btn.innerHTML=`${b}<small>bit ${i+1}</small>`;btn.setAttribute('aria-label',`bit ${i+1}, vale ${b}`);
    btn.addEventListener('click',()=>{synFlip.has(i)?synFlip.delete(i):synFlip.add(i);renderSyn();});fb.appendChild(btn);});
  const s=syndrome(w),p=rowOf(s),c=w.slice();if(p>=0)c[p]^=1;const val=fromBits(c.slice(0,4));
  hRows2.forEach((r,i)=>{r.classList.toggle('on',!!w[i]);r.classList.toggle('hit',i===p);});
  const used=w.map((b,i)=>b?i:-1).filter(i=>i>=0);
  let txt=`Enviado <span class="m">${synW.slice(0,4).join('')} ${synW.slice(4).join('')}</span> · llegó <span class="m">${w.slice(0,4).join('')} ${w.slice(4).join('')}</span> · bits dañados: <b>${synFlip.size}</b><br>`;
  txt+=`<i>s</i> = <i>w</i>·<i>H</i> = filas ${used.map(i=>i+1).join(', ')||'ninguna'} de H: <span class="m">${used.map(i=>H[i].join('')).join(' ⊕ ')||'000'} = <b>${s.join('')}</b></span><br>`;
  if(p<0)txt+=synFlip.size?`<b style="color:var(--err)">Síndrome 000 con errores:</b> el daño formó otra palabra válida.`:`Síndrome <b>000</b>: llegó bien, es el dígito <b>${synD}</b>. Al seleccionar <b>un bit</b>, se daña.`;
  else txt+=`${s.join('')} es la <b>fila ${p+1}</b> de H → se da vuelta el <b>bit ${p+1}</b> → <span class="m">${c.join('')}</span> → dígito <b style="color:${val===synD?'var(--ok)':'var(--err)'}">${val}</b>${val===synD?' ✓ corregido':' ✕ corrigió mal: hubo más de un error (decodificación errónea silenciosa)'}`;
  $('#synTxt').innerHTML=txt;
}
renderSyn();

/* ================= Entrelazado ================= */
let miniRows=false,miniDmg=false;
function renderMini(){
  const m=miniRows?METHODS.hrow:METHODS.hcol,g=buildGrid(m,state.d7);
  const dmg=new Set();if(miniDmg)for(let c=0;c<7;c++)dmg.add('3,'+c);
  drawSymbol($('#miniSvg'),applyDamage(g,dmg),{colorWords:true,layout:m.layout,dmg,zone:true});
  const chips=$('#miniWords');chips.innerHTML='';
  if(miniDmg){const T=wordsFrom(m,g),Wd=wordsFrom(m,applyDamage(g,dmg)),ev=evaluate(m,applyDamage(g,dmg),state.d7);
    T.forEach((t,j)=>{const n=t.filter((b,i)=>b!==Wd[j][i]).length,ok=ev.per[j].value===state.d7[j];
      chips.insertAdjacentHTML('beforeend',`<span class="${ok?'':'bad'}" style="--c:${WORD_COLORS[j]}">dígito ${j+1}: ${n} error${n===1?'':'es'} → ${ok?'✓ '+state.d7[j]:'✕'}</span>`);});}
  if(!miniDmg)$('#miniTxt').textContent=miniRows?'Por filas: cada fila de la zona es una palabra (cada color, un dígito).':'Por columnas: cada columna de la zona es una palabra (cada color, un dígito).';
  else{const e=evaluate(m,applyDamage(g,dmg),state.d7);
    $('#miniTxt').innerHTML=miniRows?`El rayón cae entero sobre <b>una sola palabra</b>: 7 errores en el dígito 4. <b style="color:var(--err)">No se recupera.</b>`:`El rayón toca <b>un bit de cada palabra</b>. Se corrigen ${e.corrections} y vuelve <b style="color:var(--ok)">${numTxt(e.values)}</b>.`;}
}
function setLayout(rows){miniRows=rows;$('#segCol').setAttribute('aria-pressed',!rows);$('#segRow').setAttribute('aria-pressed',rows);renderMini();}
$('#segCol').addEventListener('click',()=>setLayout(false));$('#segRow').addEventListener('click',()=>setLayout(true));
$('#miniScratch').addEventListener('click',()=>{miniDmg=true;renderMini();});
$('#miniClear').addEventListener('click',()=>{miniDmg=false;renderMini();});

/* ================= Laboratorio ================= */
function renderLab(){
  const m=METHODS[state.method];
  drawSymbol($('#labSvg'),applyDamage(truthGrid(),state.dmg),{dmg:state.dmg,zone:state.zone});
  const rs=$('#rowSel');const prev=rs.value;rs.innerHTML='';for(let r=0;r<m.rows;r++){const o=document.createElement('option');o.value=r;o.textContent='Fila '+(r+1);rs.appendChild(o);}
  rs.value=prev&&+prev<m.rows?prev:Math.min(3,m.rows-1);
  const n=state.dmg.size;$('#dmgTxt').textContent=`${n?n+' módulo'+(n>1?'s':'')+' dañado'+(n>1?'s':''):'Sin daño'} · zona ${m.rows} × 7`;
  refreshFeed();
}
function toggleCell(r,c){const k=r+','+c;state.dmg.has(k)?state.dmg.delete(k):state.dmg.add(k);}
function scratchRow(r){for(let c=0;c<7;c++)state.dmg.add(r+','+c);}
$('#method').addEventListener('change',e=>{state.method=e.target.value;state.dmg.clear();renderLab();});
$('#speed').value=state.speed;$('#speed').addEventListener('change',e=>state.speed=e.target.value);
$('#zoneChk').addEventListener('change',e=>{state.zone=e.target.checked;renderLab();});
$('#scratch1').addEventListener('click',()=>{scratchRow(+$('#rowSel').value);renderLab();});
$('#scratch2').addEventListener('click',()=>{const m=METHODS[state.method],r=+$('#rowSel').value;scratchRow(r);scratchRow(r+1<m.rows?r+1:r-1);renderLab();});
$('#stain').addEventListener('click',()=>{const m=METHODS[state.method],r=Math.floor(Math.random()*(m.rows-1)),c=Math.floor(Math.random()*6);[[0,0],[0,1],[1,0],[1,1]].forEach(([a,b])=>state.dmg.add((r+a)+','+(c+b)));renderLab();});
$('#randomDmg').addEventListener('click',()=>{state.dmg=randomDamage(METHODS[state.method]);renderLab();});
$('#resetDmg').addEventListener('click',()=>{state.dmg.clear();renderLab();});
(function(){const box=$('#qrbox');let drawing=false,touched=new Set();
  const hit=e=>{const svg=$('#labSvg'),pt=svg.createSVGPoint();pt.x=e.clientX;pt.y=e.clientY;const p=pt.matrixTransform(svg.getScreenCTM().inverse());
    const r=Math.floor(p.y-QZ-R0),c=Math.floor(p.x-QZ-C0),m=METHODS[state.method];
    if(r>=0&&r<m.rows&&c>=0&&c<7){const k=r+','+c;if(!touched.has(k)){touched.add(k);toggleCell(r,c);renderLab();}}};
  box.addEventListener('pointerdown',e=>{drawing=true;touched=new Set();box.setPointerCapture(e.pointerId);hit(e);});
  box.addEventListener('pointermove',e=>{if(drawing)hit(e);});
  box.addEventListener('pointerup',()=>drawing=false);box.addEventListener('pointercancel',()=>drawing=false);
})();

/* ================= Celular y cámara ================= */
const phone=$('#phone'),scr=$('#phScreen'),feed=$('#feed'),ovl=$('#ovl');
let feedDoc=null,PX=0,PY=0,busy=false;
const K=()=>phone.offsetWidth<190?.5:.56;
function setPhone(x,y){PX=x;PY=y;phone.style.transform=`translate(${x}px,${y}px)`;updateFeed();}
function refreshFeed(){feed.innerHTML='';feedDoc=$('#doc').cloneNode(true);feedDoc.removeAttribute('id');feedDoc.classList.remove('r');feedDoc.style.opacity=1;feedDoc.style.transform='none';feedDoc.style.filter='';
  feedDoc.querySelectorAll('[id]').forEach(n=>{if(n.tagName!=='path'||!n.closest('defs'))n.removeAttribute('id');});feed.appendChild(feedDoc);updateFeed();}
function updateFeed(){if(!feedDoc)return;const S=scr.getBoundingClientRect(),P=$('#doc').getBoundingClientRect();
  feedDoc.style.width=P.width+'px';feedDoc.style.left=(P.left-S.left)+'px';feedDoc.style.top=(P.top-S.top)+'px';feed.style.transform=`scale(${K()})`;}
function qrInScreen(){const S=scr.getBoundingClientRect(),Q=$('#labSvg').getBoundingClientRect(),k=K();
  const sx=S.left+S.width/2,sy=S.top+S.height/2;return {x:S.width/2+k*(Q.left-sx),y:S.height/2+k*(Q.top-sy),s:Q.width*k,S};}
function locked(){const q=qrInScreen(),m=6;return q.x>m&&q.y>q.S.height*.12&&q.x+q.s<q.S.width-m&&q.y+q.s<q.S.height*.8;}
function markFinders(show){ovl.innerHTML='';phone.classList.toggle('locked',show);$('#idle').style.opacity=show?0:1;if(!show)return null;
  const q=qrInScreen(),u=q.s/TOT,g=el('g',{},ovl);
  [[0,0],[0,N-7],[N-7,0]].forEach(([r,c])=>el('rect',{x:q.x+(c+QZ-.4)*u,y:q.y+(r+QZ-.4)*u,width:7.8*u,height:7.8*u,fill:'rgba(255,214,10,.12)',stroke:'#FFD60A','stroke-width':2,rx:3},g));
  return {q,u,g};}
const wait0=ms=>new Promise(r=>setTimeout(r,ms));
async function cameraSequence(){
  const fast=state.speed==='rapida'||REDUCED,f=fast?.35:1;
  const mk=markFinders(true),{q,u}=mk;
  if(G_OK&&!fast)gsap.from(mk.g.children,{scale:1.8,opacity:0,transformOrigin:'50% 50%',stagger:.12,duration:.35,ease:'back.out(2)'});
  await wait0(650*f);
  const pts=[[QZ,QZ],[N+QZ,QZ],[N+QZ,N+QZ],[QZ,N+QZ]].map(([a,b])=>`${q.x+a*u},${q.y+b*u}`).join(' ');
  const poly=el('polygon',{points:pts,fill:'none',stroke:'#FFD60A','stroke-width':2},ovl);
  if(G_OK&&!fast){const L=4*N*u;gsap.fromTo(poly,{attr:{'stroke-dasharray':L,'stroke-dashoffset':L}},{attr:{'stroke-dashoffset':0},duration:.5});}
  await wait0(500*f);
  const dots=el('g',{},ovl);
  for(let r=0;r<N;r++)for(let c=0;c<N;c++)el('circle',{cx:q.x+(c+QZ+.5)*u,cy:q.y+(r+QZ+.5)*u,r:Math.max(.7,u*.18),fill:'#30D158'},dots);
  if(G_OK&&!fast)gsap.from(dots.children,{opacity:0,duration:.15,stagger:{each:.0022,from:'start'}});
  await wait0(1100*f);
  el('rect',{x:q.x+(C0+QZ)*u,y:q.y+(R0+QZ)*u,width:7*u,height:METHODS[state.method].rows*u,fill:'rgba(48,209,88,.2)',stroke:'#30D158','stroke-width':2,rx:2},ovl);
  const toast=$('#toast');$('#toastTxt').textContent='Código detectado';SFX.play('escaneo',.6);
  if(G_OK)gsap.fromTo(toast,{opacity:0,y:8},{opacity:1,y:0,duration:.3});else toast.style.opacity=1;
  await wait0(700*f);$('#toastTxt').textContent='Decodificando…';
  if(G_OK&&!fast){const o={x:PX};await new Promise(res=>gsap.to(o,{keyframes:[{x:PX-3},{x:PX+3},{x:PX}],duration:.18,onUpdate:()=>setPhone(o.x,PY),onComplete:res}));}
  await wait0(500*f);
}
function phoneHome(){ovl.innerHTML='';phone.classList.remove('locked');$('#idle').style.opacity=1;$('#toast').style.opacity=0;
  if(G_OK&&!REDUCED){const o={x:PX,y:PY};gsap.to(o,{x:0,y:0,duration:.7,ease:'power3.out',onUpdate:()=>setPhone(o.x,o.y)});}else setPhone(0,0);}
/* cada escaneo lleva un número; cerrar el teatro lo invalida para que no se vuelva a abrir solo */
let scanTk=0;
async function flyAndScan(){
  if(busy)return;busy=true;const tk=++scanTk;
  const qb=$('#qrbox').getBoundingClientRect();
  if(qb.top<70||qb.bottom>innerHeight-20){document.documentElement.style.scrollSnapType='none';scrollTo({top:scrollY+qb.top+qb.height/2-innerHeight/2,behavior:REDUCED?'auto':'smooth'});await wait0(REDUCED?60:700);}
  SFX.play('seleccion',.4);
  const S=scr.getBoundingClientRect(),Q=$('#labSvg').getBoundingClientRect();
  const tx=PX+(Q.left+Q.width/2)-(S.left+S.width/2),ty=PY+(Q.top+Q.height/2)-(S.top+S.height/2)+S.height*.05;
  if(G_OK&&!REDUCED){const o={x:PX,y:PY};await new Promise(res=>gsap.to(o,{x:tx,y:ty,duration:1.1,ease:'power3.inOut',onUpdate:()=>setPhone(o.x,o.y),onComplete:res}));}
  else setPhone(tx,ty);
  await cameraSequence();busy=false;if(tk===scanTk)openTheater();
}
(function(){let sx=0,sy=0,ox=0,oy=0,drag=false;
  phone.addEventListener('pointerdown',e=>{if(busy)return;drag=true;sx=e.clientX;sy=e.clientY;ox=PX;oy=PY;phone.setPointerCapture(e.pointerId);document.documentElement.style.scrollSnapType='none';});
  phone.addEventListener('pointermove',e=>{if(!drag)return;setPhone(ox+e.clientX-sx,oy+e.clientY-sy);markFinders(locked());});
  const end=async()=>{if(!drag)return;drag=false;
    if(locked()){busy=true;const tk=++scanTk;await cameraSequence();busy=false;if(tk===scanTk)openTheater();}else{phoneHome();document.documentElement.style.scrollSnapType='';}};
  phone.addEventListener('pointerup',end);phone.addEventListener('pointercancel',end);
  phone.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();flyAndScan();}});
})();
$('#scanBtn').addEventListener('click',flyAndScan);
addEventListener('resize',updateFeed);addEventListener('scroll',updateFeed,{passive:true});

/* ================= Teatro ================= */
let RUN=null;
const SPEED={cine:1,clase:1,rapida:.18};
function wait(ms){return new Promise((res,rej)=>{if(!RUN)return rej('x');const f=RUN.skip?0:SPEED[state.speed];const id=setTimeout(()=>RUN&&!RUN.cancel?res():rej('cancel'),ms*f);RUN.timers.push(id);});}
function tw(target,vars){return new Promise(res=>{const f=(!RUN||RUN.skip||REDUCED)?0:SPEED[state.speed];if(!G_OK){res();return;}if(f===0){gsap.set(target,Object.assign({},vars,{duration:0}));res();return;}gsap.to(target,Object.assign({},vars,{duration:(vars.duration||.5)*f,onComplete:res}));});}
function twFrom(target,vars){if(!G_OK||!RUN||RUN.skip||REDUCED)return Promise.resolve();const f=SPEED[state.speed];return new Promise(res=>gsap.from(target,Object.assign({ease:'power3.out'},vars,{duration:(vars.duration||.5)*f,onComplete:res})));}
async function gate(){if(state.speed!=='clase'||RUN.skip)return;const n=$('#thNext');n.hidden=false;n.focus();await new Promise((res,rej)=>{RUN.next=res;RUN.rejNext=rej;});n.hidden=true;}
$('#thNext').addEventListener('click',()=>{if(RUN&&RUN.next){const f=RUN.next;RUN.next=null;f();}});
$('#thSkip').addEventListener('click',()=>{if(!RUN)return;RUN.skip=true;RUN.timers.forEach(clearTimeout);if(G_OK)gsap.globalTimeline.getChildren(true,true,false).forEach(t=>{if(t.vars&&t.vars.onComplete)t.progress(1);});if(RUN.next){const f=RUN.next;RUN.next=null;f();}$('#thNext').hidden=true;});
$('#thClose').addEventListener('click',closeTheater);
function closeTheater(){SFX.play('cerrar',.5);scanTk++;if(RUN){RUN.cancel=true;RUN.timers.forEach(clearTimeout);if(RUN.rejNext)RUN.rejNext('cancel');}RUN=null;
  const th=$('#theater');
  const done=()=>{th.hidden=true;document.body.style.overflow='';document.documentElement.style.scrollSnapType='';phoneHome();phone.focus({preventScroll:true});
    /* al volver, recalcular las animaciones de scroll con el diseño actual */
    if(ST_OK)requestAnimationFrame(()=>ScrollTrigger.refresh());};
  if(G_OK)gsap.killTweensOf(th);
  if(G_OK&&!REDUCED)gsap.to(th,{opacity:0,y:30,duration:.35,ease:'power2.in',onComplete:()=>{gsap.set(th,{clearProps:'all'});done();}});else done();}
function setStep(i,total,title,text){$('#thStep').textContent=`Paso ${i} de ${total}`;$('#thTitle').textContent=title;$('#thText').innerHTML=text;const f=$('#thFoot');f.innerHTML='';for(let k=1;k<=total;k++){const b=document.createElement('i');if(k<=i)b.className='on';f.appendChild(b);}
  if(G_OK&&!REDUCED&&RUN&&!RUN.skip)gsap.from(['#thTitle','#thText'],{y:16,opacity:0,filter:'blur(6px)',stagger:.08,duration:.5,ease:'power3.out'});}
function stageClear(){const s=$('#stage');s.innerHTML='';return s;}
function mk(tag,cls,html){const e=document.createElement(tag);if(cls)e.className=cls;if(html!==undefined)e.innerHTML=html;return e;}
function bitEl(b,cls=''){return mk('div','bit'+(b?' one':'')+(cls?' '+cls:''),b);}
async function openTheater(){
  if(RUN){RUN.cancel=true;RUN.timers.forEach(clearTimeout);}
  RUN={cancel:false,skip:false,timers:[]};
  SFX.play('abrir',.5);const th=$('#theater');th.hidden=false;document.body.style.overflow='hidden';$('#thNext').hidden=true;$('#thSkip').hidden=false;
  if(G_OK)gsap.killTweensOf(th);
  if(G_OK&&!REDUCED)gsap.fromTo(th,{opacity:0,y:40},{opacity:1,y:0,duration:.5,ease:'power3.out'});
  try{await runScan();}catch(e){if(e!=='cancel'&&e!=='x')console.error(e);}
}
async function runScan(){
  const m=METHODS[state.method],truth=state.d7,grid=applyDamage(truthGrid(),state.dmg),ev=evaluate(m,grid,truth),ham=m.check==='hamming';
  const steps=ham?7:(m.verifier?6:5);let st=0;const wordName=m.layout==='row'?'fila':'columna';
  setStep(++st,steps,'Ubicar y muestrear el símbolo','Los tres <b>patrones de posición</b> dan orientación y escala; el <b>sincronismo</b> da la grilla de 21 × 21. Cada módulo se umbraliza: negro → 1, blanco → 0. <b>El lector no sabe cuáles están dañados.</b>');
  let s=stageClear();const cap=mk('div','capture');s.appendChild(cap);
  const symW=mk('div','sym');const sv=document.createElementNS(NS,'svg');symW.appendChild(sv);cap.appendChild(symW);drawSymbol(sv,grid,{dmg:state.dmg});
  const hl=el('g',{'shape-rendering':'auto'},sv);
  const fins=[[0,0],[0,N-7],[N-7,0]].map(([r,c])=>el('rect',{x:c+QZ-.3,y:r+QZ-.3,width:7.6,height:7.6,rx:.6,fill:'none',stroke:'#FF9500','stroke-width':.35,opacity:0},hl));
  const tim=[el('rect',{x:8+QZ,y:6+QZ,width:N-16,height:1,fill:'rgba(0,122,255,.4)',opacity:0},hl),el('rect',{x:6+QZ,y:8+QZ,width:1,height:N-16,fill:'rgba(0,122,255,.4)',opacity:0},hl)];
  const zr=el('rect',{x:C0+QZ,y:R0+QZ,width:7,height:m.rows,fill:'rgba(52,199,89,.2)',stroke:'#34C759','stroke-width':.3,opacity:0},hl);
  cap.appendChild(mk('div','legend2',`<span><i style="border:2px solid #FF9500"></i>Patrones de posición</span><span><i style="background:rgba(0,122,255,.4)"></i>Sincronismo: 21 módulos por lado</span><span><i style="background:rgba(52,199,89,.25);border:1px solid #34C759"></i>Zona de datos: ${m.rows} × 7</span>`));
  await twFrom(symW,{opacity:0,scale:.9,duration:.6});
  for(const f of fins){await tw(f,{opacity:1,duration:.3});await wait(140);}
  await tw(tim,{opacity:1,duration:.4});await wait(300);await tw(zr,{opacity:1,duration:.4});await wait(400);
  const gridEl=mk('div','bitgrid');gridEl.style.gridTemplateColumns='repeat(7, auto)';grid.forEach(r=>r.forEach(b=>gridEl.appendChild(bitEl(b))));cap.appendChild(gridEl);
  await twFrom(gridEl.children,{opacity:0,scale:.3,stagger:{each:.012,from:'start'},duration:.3});
  await wait(900);await gate();

  setStep(++st,steps,'Separar en palabras',m.layout==='row'?'Cada <b>fila</b> de la zona es una palabra.':`Cada <b>columna</b> es una palabra: los 4 bits de un dígito${ham?' y sus 3 de control':m.check==='parity'?' y su paridad':''}.`);
  s=stageClear();const cards=mk('div','cards');s.appendChild(cards);
  ev.per.forEach((p,j)=>{const c=mk('div','wcard');c.appendChild(mk('div','hd',`${wordName} ${j+1}`));const col=mk('div','col');p.w.forEach(b=>col.appendChild(bitEl(b)));c.appendChild(col);cards.appendChild(c);});
  await twFrom(cards.children,{y:-30,opacity:0,stagger:.08,duration:.5,ease:'back.out(1.6)'});await wait(900);await gate();

  if(ham){
    let j=ev.per.findIndex(p=>p.pos>=0);if(j<0)j=0;const p=ev.per[j];
    setStep(++st,steps,`Síndrome de la ${wordName} ${j+1}`,'<span class="m"><i>s</i>(<i>w</i>) = <i>w</i>·<i>H</i></span>: sumar con XOR las filas de H donde la palabra tiene un 1. Si da 000, <span class="m"><i>w</i> ∈ C</span>. Si no, coincide con una fila de H: el líder de la clase, el bit alterado.');
    s=stageClear();const det=mk('div','detail');s.appendChild(det);
    const cw=mk('div','colw');cw.appendChild(mk('div','lbl','w leída'));const wb=p.w.map(b=>{const e=bitEl(b);cw.appendChild(e);return e;});det.appendChild(cw);
    const hw=mk('div','colw');hw.appendChild(mk('div','lbl','H'));const mx=mk('div','mx'),bm=mk('div','bm'),rl=mk('div','rl');mx.appendChild(bm);mx.appendChild(rl);
    const hr=fillBM(bm,H,(jj,r)=>H.indexOf(r)<4?'a':'i');rl.innerHTML=H.map((_,i)=>`<span>bit ${i+1}</span>`).join('');hw.appendChild(mx);det.appendChild(hw);
    const acc=mk('div','acc');acc.appendChild(mk('div','lbl','suma XOR'));det.appendChild(acc);
    await twFrom(det.children,{opacity:0,y:16,stagger:.12});
    let sum=[0,0,0],first=true;
    for(let i=0;i<7;i++){if(!p.w[i])continue;wb[i].classList.add('hit');hr[i].classList.add('on');sum=xor(sum,H[i]);
      const ln=mk('div','ln',`<span class="who">${first?'':'⊕ '}fila ${i+1}</span><span>${H[i].join('')}</span><span class="status">→ ${sum.join('')}</span>`);first=false;acc.appendChild(ln);
      await twFrom(ln,{x:-24,opacity:0,duration:.4});await wait(460);}
    const tot=mk('div','tot',`s(w) = ${p.s.join('')}`);acc.appendChild(tot);await twFrom(tot,{scale:.6,opacity:0,duration:.45,ease:'back.out(2)'});
    await wait(600);hr.forEach(r=>r.classList.remove('on'));wb.forEach(b=>b.classList.remove('hit'));
    if(p.pos<0){acc.appendChild(mk('div','status','000: w ∈ C. Nada que corregir.'));await wait(800);}
    else{hr[p.pos].classList.add('hit');acc.appendChild(mk('div','status',`${p.s.join('')} = fila ${p.pos+1} de H → e = bit ${p.pos+1}`));await wait(650);
      wb[p.pos].classList.add('err');await tw(wb[p.pos],{scale:1.2,duration:.25});await wait(450);
      wb[p.pos].textContent=p.c[p.pos];wb[p.pos].classList.remove('err','one');wb[p.pos].classList.add('fix');await tw(wb[p.pos],{scale:1,duration:.3,ease:'back.out(3)'});
      acc.appendChild(mk('div','status',`w ⊕ e = <b style="color:var(--ok)">${p.c.join('')}</b>`));}
    await wait(1000);await gate();
  }

  setStep(++st,steps,ham?'Todas las palabras':(m.check==='parity'?'Paridad por palabra':'Sin control'),ham?'El mismo cálculo en cada palabra. Cada una corrige a lo sumo <b>un</b> bit.':(m.check==='parity'?'Cada columna debe tener una cantidad par de unos. Si falla, hay error, pero <b>no se sabe dónde</b>.':'Este método acepta lo que leyó.'));
  s=stageClear();const cards2=mk('div','cards');s.appendChild(cards2);const vEls=[];
  ev.per.forEach((p,j)=>{const c=mk('div','wcard');c.appendChild(mk('div','hd',`${wordName} ${j+1}`));const col=mk('div','col');const bs=p.w.map(b=>{const e=bitEl(b);col.appendChild(e);return e;});c.appendChild(col);
    c.appendChild(ham?mk('div','tag '+(p.pos<0?'ok':'info'),p.s.join('')):m.check==='parity'?mk('div','tag '+(p.detected?'bad':'ok'),p.detected?'impar':'par'):mk('div','tag warn','—'));cards2.appendChild(c);vEls.push({bs,p});});
  await twFrom(cards2.children,{opacity:0,y:16,stagger:.05,duration:.35});
  for(const {bs,p} of vEls){if(p.pos>=0){bs[p.pos].classList.add('err');await wait(150);bs[p.pos].textContent=p.c[p.pos];bs[p.pos].classList.remove('err','one');bs[p.pos].classList.add('fix');}else await wait(70);}
  const nC=ev.corrections,nD=ev.per.filter(p=>p.detected).length;
  s.appendChild(mk('p','verdict',ham?`${nC} bit${nC===1?'':'s'} corregido${nC===1?'':'s'}.`:(m.check==='parity'?(nD?`La paridad falló en ${nD} palabra${nD>1?'s':''}: hay que reescanear.`:'Todas dan par. Ojo: dos errores en una palabra también dan par.'):'Lo leído es lo aceptado.')));
  await wait(1000);await gate();

  setStep(++st,steps,'De bits a dígitos','Los 4 primeros bits de cada palabra, en decimal. Los seis primeros deben ser 0 a 9; el verificador puede ser 10 (X).');
  s=stageClear();const vr=mk('div','vrow');s.appendChild(vr);
  ev.values.forEach((v,i)=>{const ok=i<6?v<=9:v<=(m.verifier?10:9);const c=mk('div','wcard');c.appendChild(mk('div','hd',ev.per[i].c.slice(0,4).join('')));c.appendChild(mk('div','val',`<span style="color:${ok?'var(--text)':'var(--err)'}">${ok?digTxt(v):v}</span>`));vr.appendChild(c);});
  await twFrom(vr.children,{opacity:0,y:-16,stagger:.07,duration:.4});
  if(ev.badFormat)s.appendChild(mk('p','verdict','<span style="color:var(--err)">Hay un valor mayor que 9: la lectura no puede ser correcta.</span>'));
  await wait(1000);await gate();

  if(m.verifier){
    setStep(++st,steps,'Control en ℤ₁₁','Cada dígito por su peso. Si la lectura es correcta, la suma es ≡ 0 (mod 11).');
    s=stageClear();const dr=mk('div','digits');ev.values.forEach((v,i)=>dr.appendChild(mk('div','dg'+(i===6?' ver':''),`<span class="d">${v<=10?digTxt(v):v}</span><span class="w">×${WEI7[i]}</span><span class="p">${v*WEI7[i]}</span>`)));s.appendChild(dr);
    await twFrom(dr.children,{opacity:0,y:14,stagger:.06});
    const tot=wsum(ev.values),out=mk('div','acc');out.style.textAlign='center';const big=mk('div','tot','Σ = 0');out.appendChild(big);s.appendChild(out);
    if(G_OK&&!RUN.skip&&!REDUCED){const o={n:0};await tw(o,{n:tot,duration:1,ease:'power2.out',onUpdate:()=>big.textContent='Σ = '+Math.round(o.n)});}
    big.textContent=`Σ = ${tot} = 11 · ${Math.floor(tot/11)} + ${tot%11}`;big.style.color=tot%11===0?'var(--ok)':'var(--err)';
    out.appendChild(mk('div','status',tot%11===0?`${tot} ≡ 0 (mod 11) ✓`:`${tot} ≡ ${tot%11} (mod 11): no puede ser el original.`));
    await wait(1100);await gate();
  }

  setStep(++st,steps,'Resultado','');
  s=stageClear();
  const label={ok:'ÍNTEGRO',reject:'RECHAZADO',silent:'ACEPTADO'}[ev.status],cls={ok:'ok',reject:'bad',silent:'warn'}[ev.status];
  const ph=mk('div','phone rphone');ph.innerHTML=`<div class="ph-screen"><div class="rscreen"><div class="app">Verificación de constancia</div><div class="seal ${cls}">${label}</div><div class="rn">${ev.status==='reject'?'— — —':'N.º '+numTxt(ev.values)}</div><div class="msg">${ev.status==='reject'?'No se pudo leer. Volvé a escanear.':ev.corrections?`${ev.corrections} bit${ev.corrections>1?'s':''} corregido${ev.corrections>1?'s':''} automáticamente.`:'Lectura sin correcciones.'}</div></div></div><div class="island"></div>`;
  s.appendChild(ph);
  await twFrom(ph,{scale:.86,opacity:0,y:30,duration:.7,ease:'expo.out'});
  await twFrom(ph.querySelector('.seal'),{scale:1.8,opacity:0,duration:.5,ease:'back.out(1.8)'});
  const tt=numTxt(truth);
  s.appendChild(mk('p','verdict',ev.status==='ok'?`Coincide con el original (${tt}). <b>Íntegro</b> significa sin errores de lectura, no que el documento sea auténtico.`:ev.status==='reject'?`${ev.reason} Mejor pedir otra lectura que inventar un número.`:`<b style="color:var(--err)">Error silencioso.</b> Se leyó ${numTxt(ev.values)} y el original era ${tt}. ${ev.reason}`));
  if(state.dmg.size){const rev=mk('div','bitgrid');rev.style.gridTemplateColumns='repeat(7, auto)';grid.forEach((r,ri)=>r.forEach((b,ci)=>{const e=bitEl(b,state.dmg.has(ri+','+ci)?'miss':'dim');e.style.width='24px';e.style.fontSize='.72rem';rev.appendChild(e);}));
    s.appendChild(mk('p','status','Dónde estaba el daño (borde naranja):'));s.appendChild(rev);}
  $('#thSkip').hidden=true;
}

/* ================= Comparación ================= */
function randomDamage(m,type){
  const R=m.rows,d=new Set(),rnd=n=>Math.floor(Math.random()*n);
  const t=type||['cell','cell','cell','two','two','row','row','row','stain','rows2'][rnd(10)];
  if(t==='cell')d.add(rnd(R)+','+rnd(7));
  if(t==='two'){while(d.size<2)d.add(rnd(R)+','+rnd(7));}
  if(t==='row'){const r=rnd(R);for(let c=0;c<7;c++)d.add(r+','+c);}
  if(t==='rows2'){const r=rnd(R-1);for(let c=0;c<7;c++){d.add(r+','+c);d.add((r+1)+','+c);}}
  if(t==='stain'){const r=rnd(R-1),c=rnd(6);d.add(r+','+c);d.add((r+1)+','+c);d.add(r+','+(c+1));d.add((r+1)+','+(c+1));}
  return d;
}
const ORDER=['none','ver','par','hrow','hcol'];
function scenarioDamage(m,kind){const d=new Set();
  if(kind==='cell')d.add('1,3');
  if(kind==='row')for(let c=0;c<7;c++)d.add('2,'+c);
  if(kind==='rows2')for(let c=0;c<7;c++){d.add('2,'+c);d.add('3,'+c);}
  if(kind==='stain')['1,1','1,2','2,1','2,2'].forEach(k=>d.add(k));
  return d;}
function icon(st){return st==='ok'?'<span class="tag ok">Correcto</span>':st==='reject'?'<span class="tag warn">Reescanear</span>':'<span class="tag bad">Error silencioso</span>';}
function renderBars(res){const b=$('#bars');b.innerHTML='';ORDER.forEach(id=>{const r=res?res[id]:{ok:0,reject:0,silent:0};const row=mk('div','bar');
  row.innerHTML=`<span class="nm">${METHODS[id].short}${res?` <span class="status">· ${r.ok} / ${r.reject} / ${r.silent}</span>`:''}</span><div class="tr"><span style="width:0;background:var(--ok)"></span><span style="width:0;background:var(--warn)"></span><span style="width:0;background:var(--err)"></span></div>`;b.appendChild(row);
  requestAnimationFrame(()=>requestAnimationFrame(()=>{const sp=row.querySelectorAll('.tr span');sp[0].style.width=r.ok+'%';sp[1].style.width=r.reject+'%';sp[2].style.width=r.silent+'%';}));});}
function burst(){const res={};ORDER.forEach(id=>res[id]={ok:0,reject:0,silent:0});
  const types=['cell','cell','cell','two','two','row','row','row','stain','rows2'];
  for(let n=0;n<100;n++){const t=types[Math.floor(Math.random()*types.length)];ORDER.forEach(id=>{const m=METHODS[id];res[id][evaluate(m,applyDamage(buildGrid(m,state.d7),randomDamage(m,t)),state.d7).status]++;});}
  renderBars(res);}
$('#burstBtn').addEventListener('click',burst);

/* ================= Límites ================= */
function stTxt(e){return e.status==='reject'?'rechazado ✓':e.status==='ok'?'correcto':'¡error silencioso!';}
function renderLimits(){
  const m=METHODS.hcol,g=buildGrid(m,state.d7);
  const e1=evaluate(m,applyDamage(g,scenarioDamage(m,'rows2')),state.d7);$('#lim1').textContent=`Con ${numTxt(state.d7)}: ${e1.values.join(', ')} → ${stTxt(e1)}`;
  const e2=evaluate(m,applyDamage(g,scenarioDamage(m,'stain')),state.d7);$('#lim2').textContent=`${e2.values.join(', ')} → ${stTxt(e2)}`;
}
$$('[data-limit]').forEach(b=>b.addEventListener('click',()=>{
  const k=b.dataset.limit;
  if(k==='fake'){setNumber([...Array(6)].map(()=>Math.floor(Math.random()*10)));state.method='hcol';}else state.method=k==='rows'?'hrow':'hcol';
  $('#method').value=state.method;state.dmg=k==='fake'?new Set():scenarioDamage(METHODS[state.method],k==='two'?'rows2':k==='stain'?'stain':'row');
  renderLab();go(slides.indexOf($('#laboratorio')));setTimeout(flyAndScan,REDUCED?0:900);
}));


/* ================= La cámara · del número al símbolo, y el rayón ================= */
const C1=(()=>{
  const svg=$('#c1Svg');if(!svg)return{play(){}};
  const X0=40,Y0=66,S=36,P=S+6,ROW=1,txt=$('#c1Txt');let mode='none',tl=null;
  const say=h=>{txt.innerHTML=h;};
  const shown=v=>v.map((x,i)=>(x>9?'?':String(x))+(i===5?'-':'')).join('');
  function build(){
    svg.innerHTML='';const m=METHODS[mode],d7=state.d7,g=buildGrid(m,d7),H=m.rows;
    const dmg=new Set([0,1,2,3,4,5,6].map(c=>ROW+','+c)),gd=applyDamage(g,dmg),ev=evaluate(m,gd,d7);
    const W=X0+7*P+10,HT=Y0+H*P+64;svg.setAttribute('viewBox',`0 0 ${W} ${HT}`);
    const dig=d7.map((d,c)=>{const gr=el('g',{},svg);el('rect',{x:X0+c*P,y:8,width:S,height:S,rx:9,fill:'var(--fill)'},gr);
      const t=el('text',{x:X0+c*P+S/2,y:8+S/2+7,'text-anchor':'middle','font-size':20,'font-weight':700,'font-family':'JetBrains Mono, monospace',fill:'var(--text)'},gr);t.textContent=digTxt(d);return gr;});
    el('rect',{x:X0-8,y:Y0-8,width:7*P+10,height:H*P+10,rx:12,fill:'#fff'},svg);
    for(let r=0;r<H;r++){const t=el('text',{x:X0-14,y:Y0+r*P+S/2+5,'text-anchor':'end','font-size':12,'font-weight':600,fill:r<4?'var(--muted)':'#2997FF'},svg);t.textContent=r<4?'b'+(r+1):'c'+(r-3);}
    const cells=g.map((row,r)=>row.map((b,c)=>el('rect',{x:X0+c*P,y:Y0+r*P,width:S,height:S,rx:4,fill:r<4?(b?'#111':'#fff'):(b?'#0A63D1':'#DCEBFF'),stroke:r<4?'#D9D9D9':'#8AB8F0','stroke-width':1.2},svg)));
    const scratch=el('rect',{x:X0-12,y:Y0+ROW*P+S*.18,width:0,height:S*.64,rx:8,fill:'rgba(120,86,48,.55)'},svg);
    const ry=Y0+H*P+18;
    const read=ev.values.map((v,c)=>{const gr=el('g',{opacity:0},svg);const ok=v===d7[c];
      el('rect',{x:X0+c*P,y:ry,width:S,height:S,rx:9,fill:ok?'rgba(52,199,89,.18)':'rgba(255,59,48,.18)',stroke:ok?'#34C759':'#FF3B30','stroke-width':1.5},gr);
      const t=el('text',{x:X0+c*P+S/2,y:ry+S/2+7,'text-anchor':'middle','font-size':20,'font-weight':700,'font-family':'JetBrains Mono, monospace',fill:ok?'#34C759':'#FF3B30'},gr);t.textContent=v>9?'?':String(v);return gr;});
    const lab=el('text',{x:X0-14,y:ry+S/2+5,'text-anchor':'end','font-size':12,'font-weight':600,fill:'var(--muted)',opacity:0},svg);lab.textContent='lee';
    return {m,d7,g,gd,ev,H,dig,cells,scratch,read,lab,W:7*P+16};
  }
  const flip=o=>o.cells[ROW].forEach((e,c)=>{const b=o.gd[ROW][c];e.setAttribute('fill',b?'#111':'#fff');e.setAttribute('stroke','#FF3B30');e.setAttribute('stroke-width',3);});
  const fix=o=>{o.ev.per.forEach((p,c)=>{if(p.pos<0)return;const e=o.cells[p.pos][c];const b=o.g[p.pos][c];e.setAttribute('fill',p.pos<4?(b?'#111':'#fff'):(b?'#0A63D1':'#DCEBFF'));e.setAttribute('stroke','#34C759');e.setAttribute('stroke-width',3);});};
  const endTxt=o=>{const wrong=o.ev.values.filter((v,c)=>v!==o.d7[c]).length;
    return o.m.check==='hamming'
      ?`<span class="ok">Cada columna recibió 1 error y su síndrome lo encontró:</span> se corrigen los ${o.ev.corrections} y se lee ${numTxt(o.d7)}.`
      :`<span class="bad">Se lee ${shown(o.ev.values)} en lugar de ${numTxt(o.d7)}:</span> ${wrong} de 7 dígitos cambiaron y no hay cómo saber cuáles.`;};
  const stepTxt=['Cada dígito se escribe en binario, con 4 bits: una columna por dígito.',
    ()=>mode==='hcol'?'Hamming le suma 3 bits de control (en azul): 7 bits por columna.':'Sin código: 4 bits por columna, ninguno de sobra.',
    'Un rayón invierte una fila entera: un bit de cada columna.'];
  function play(){
    if(tl)tl.kill();const o=build();
    if(!G_OK||REDUCED){flip(o);if(o.m.check==='hamming')fix(o);o.read.forEach(r=>r.setAttribute('opacity',1));o.lab.setAttribute('opacity',1);o.scratch.setAttribute('width',o.W);say(endTxt(o));return;}
    tl=gsap.timeline();say(stepTxt[0]);
    tl.from(o.dig,{opacity:0,y:-12,stagger:.07,duration:.35,ease:'power3.out'});
    const order=[];for(let c=0;c<7;c++)for(let r=0;r<o.H;r++)order.push(o.cells[r][c]);
    tl.from(order,{opacity:0,y:-18,duration:.22,stagger:.025,ease:'power2.out'},'+=.2');
    tl.add(()=>say(typeof stepTxt[1]==='function'?stepTxt[1]():stepTxt[1]),'-=.6');
    tl.add(()=>{say(stepTxt[2]);SFX.play('error',.25);},'+=1.1');
    tl.to(o.scratch,{attr:{width:o.W},duration:1,ease:'power1.inOut'});
    tl.add(()=>flip(o),'-=.45');
    if(o.m.check==='hamming')tl.add(()=>{fix(o);SFX.play('acierto',.35);},'+=1.2');
    tl.to([o.lab,...o.read],{opacity:1,duration:.3,stagger:.06},'+=.5');
    tl.add(()=>say(endTxt(o)),'-=.2');
  }
  $$('[data-c1]').forEach(b=>b.addEventListener('click',()=>{mode=b.dataset.c1;$$('[data-c1]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));play();}));
  $('#c1Play').addEventListener('click',play);
  build();
  return{play};
})();

/* ================= Etapa 4 · registro ================= */
Object.assign(ON_ENTER,{
  canal1:s=>{s.querySelectorAll('[data-count]').forEach(e=>countUp(e,2));setTimeout(C1.play,600);},
  lagrange:s=>gsap.from(s.querySelectorAll('#lgGrid .dots i'),{scale:0,opacity:0,duration:.3,stagger:{each:.004},ease:'back.out(2)',delay:.4}),
  matG:s=>gsap.from(s.querySelectorAll('#gMat .c'),{opacity:0,scale:.4,duration:.4,stagger:{each:.025,grid:[4,7],from:'start'},ease:'back.out(2)',delay:.3}),
  subgrupo:s=>{gsap.from(s.querySelectorAll('#cwList span'),{opacity:0,y:20,scale:.9,duration:.45,stagger:.04,ease:'power3.out',delay:.2});gsap.from(s.querySelectorAll('#hMat .c'),{opacity:0,x:20,duration:.4,stagger:{each:.02,grid:[7,3],from:'start'},ease:'power3.out',delay:.8});},
  entrelazado:()=>{setTimeout(()=>{miniDmg=true;renderMini();},1300);},
  limites:()=>setTimeout(()=>{burst();SFX.play('logro',.6);},900)
});
ON_START.push(()=>{renderDigits(state.d7);renderMod10();renderLab();renderMini();renderBars(null);renderLimits();});
