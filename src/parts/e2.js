
/* ================= Etapa 2 · relación de equivalencia ================= */
const E2=(()=>{
const S=[['S1','P1','C1'],['S2','P2','C1'],['S3','P1','C1'],['S4','P3','C2'],['S5','P2','C1'],['S6','P1','C1'],['S7','P3','C2'],['S8','P2','C1'],['S9','P1','C2'],['S10','P1','C2']].map(([id,p,c])=>({id,p,c}));
const K=[{k:'K1',p:'P1',c:'C1',col:'var(--k1)'},{k:'K2',p:'P2',c:'C1',col:'var(--k2)'},{k:'K3',p:'P3',c:'C2',col:'var(--k3)'},{k:'K4',p:'P1',c:'C2',col:'var(--k4)'}];
const kOf=s=>K.findIndex(k=>k.p===s.p&&k.c===s.c),byId=id=>S.find(s=>s.id===id);
const sub=x=>x.replace(/([PCSK])(\d+)/g,'$1<sub>$2</sub>');
K.forEach(k=>k.m=S.filter(s=>s.p===k.p&&s.c===k.c).map(s=>s.id));
/* control matemático: clases, partición, |R|, lazos, arcos, grados */
console.assert(K.map(k=>k.m.join(',')).join('|')==='S1,S3,S6|S2,S5,S8|S4,S7|S9,S10','E2 clases');
console.assert(K.flatMap(k=>k.m).sort().join()===S.map(s=>s.id).sort().join(),'E2 partición: cada solicitud una sola vez');
const R=[];S.forEach(a=>S.forEach(b=>{if(a.p===b.p&&a.c===b.c)R.push([a.id,b.id])}));
console.assert(R.length===26,'E2 26 pares');
console.assert(R.filter(([a,b])=>a===b).length===10&&R.filter(([a,b])=>a!==b).length===16,'E2 10 lazos y 16 arcos');
const gOut=id=>R.filter(([a])=>a===id).length,gIn=id=>R.filter(([,b])=>b===id).length;
console.assert(S.every(s=>gOut(s.id)===K[kOf(s)].m.length&&gIn(s.id)===K[kOf(s)].m.length),'E2 grados');
const wait=ms=>new Promise(r=>setTimeout(r,REDUCED?0:ms));
const docIcon='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9Z"/><path d="M14 3v6h6"/></svg>';
function card(s){const d=document.createElement('div');d.className='sc';d.dataset.id=s.id;d.style.setProperty('--kc',K[kOf(s)].col);
  d.innerHTML=`<div class="id">${docIcon}${s.id}</div><div class="f"><span>Plan</span><b>${s.p}</b></div><div class="f"><span>Carrera</span><b>${s.c}</b></div>`;return d;}
function flip(els,mutate,dur=750){const f=new Map(els.map(e=>[e,e.getBoundingClientRect()]));mutate();if(REDUCED)return;
  els.forEach(e=>{const a=f.get(e),b=e.getBoundingClientRect();const dx=a.left-b.left,dy=a.top-b.top,sx=a.width/(b.width||1);if(!dx&&!dy)return;
    e.animate([{transform:`translate(${dx}px,${dy}px) scale(${sx})`,transformOrigin:'top left'},{transform:'none',transformOrigin:'top left'}],{duration:dur,easing:'cubic-bezier(.16,1,.3,1)'});});}

/* 1 · datos */
S.forEach(s=>$('#allCards').appendChild(card(s)));

/* 2 · producto cartesiano: tabla P × C con la cantidad de solicitudes de cada par */
const PAIRS=[];['P1','P2','P3'].forEach(p=>['C1','C2'].forEach(c=>PAIRS.push({p,c,m:S.filter(s=>s.p===p&&s.c===c)})));
console.assert(PAIRS.length===6&&PAIRS.filter(x=>x.m.length).length===4,'E2 6 pares posibles, aparecen 4');
const colOf=(p,c)=>{const i=K.findIndex(k=>k.p===p&&k.c===c);return i<0?null:K[i].col;};
(()=>{let h='<tr><th></th><th>C<sub>1</sub></th><th>C<sub>2</sub></th></tr>';
  ['P1','P2','P3'].forEach(p=>{h+=`<tr><th>${sub(p)}</th>`;['C1','C2'].forEach(c=>{const x=PAIRS.find(y=>y.p===p&&y.c===c),n=x.m.length,col=colOf(p,c);
    h+=`<td class="${n?'used':'empty'}" style="${col?'--kc:'+col:''}"><span class="m">(${sub(p)}, ${sub(c)})</span><small>${n?n+' solicitud'+(n>1?'es':''):'no aparece'}</small></td>`;});h+='</tr>';});
  $('#pcTable').innerHTML=h;})();

/* 3 · función: las diez asignaciones; tocar una resalta las que tienen la misma imagen */
(()=>{const fv=$('#fVals');
  S.forEach(s=>{const b=document.createElement('button');b.type='button';b.className='fv';b.dataset.pc=s.p+s.c;b.style.setProperty('--kc',colOf(s.p,s.c));
    b.innerHTML=`<i>f</i>(${sub(s.id)}) = (${sub(s.p)}, ${sub(s.c)})`;fv.appendChild(b);});
  let cur=null;
  fv.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;cur=cur===b.dataset.pc?null:b.dataset.pc;
    fv.classList.toggle('dim',!!cur);$$('#fVals .fv').forEach(x=>x.classList.toggle('on',!!cur&&x.dataset.pc===cur));});
  console.assert(S.map(s=>s.id+':'+s.p+s.c).join()==='S1:P1C1,S2:P2C1,S3:P1C1,S4:P3C2,S5:P2C1,S6:P1C1,S7:P3C2,S8:P2C1,S9:P1C2,S10:P1C2','E2 asignaciones de f');
})();

/* 5 · comparador con la notación ∼ */
['#selA','#selB'].forEach(q=>{const e=$(q);S.forEach(s=>e.add(new Option(`${s.id} · ${s.p}, ${s.c}`,s.id)));});
$('#selA').value='S1';$('#selB').value='S3';
function compare(){const a=byId($('#selA').value),b=byId($('#selB').value),pe=a.p===b.p,ce=a.c===b.c,rel=pe&&ce;
  $('#aP b').textContent=a.p;$('#aC b').textContent=a.c;$('#bP b').textContent=b.p;$('#bC b').textContent=b.c;
  ['#aP','#bP'].forEach(q=>$(q).className='crow '+(pe?'ok':'no'));['#aC','#bC'].forEach(q=>$(q).className='crow '+(ce?'ok':'no'));
  $('#vrd').className='vrd '+(rel?'ok':'no');$('#vBig').innerHTML=rel?`${sub(a.id)} ∼ ${sub(b.id)}`:`${sub(a.id)} ≁ ${sub(b.id)}`;
  $('#vTxt').innerHTML=`<div><span class="${pe?'y':'n'}">${pe?'✓':'✗'}</span>${pe?'Mismo plan de origen ('+a.p+')':'Planes distintos ('+a.p+' y '+b.p+')'}</div>`+
    `<div><span class="${ce?'y':'n'}">${ce?'✓':'✗'}</span>${ce?'Misma carrera de destino ('+a.c+')':'Carreras distintas ('+a.c+' y '+b.c+')'}</div>`+
    `<div>${rel?(a.id===b.id?'Es la misma solicitud: reflexividad.':`f(${a.id}) = f(${b.id}) = (${a.p}, ${a.c}): ambas solicitudes tienen asignado el mismo par ordenado.`):`f(${a.id}) = (${a.p}, ${a.c}) ≠ (${b.p}, ${b.c}) = f(${b.id})${pe||ce?': coinciden en un solo criterio, no alcanza.':'.'}`}</div>`;
  if(G_OK&&!REDUCED)gsap.fromTo('#vrd',{scale:.96},{scale:1,duration:.5,ease:'back.out(2)'});}
$('#selA').onchange=compare;$('#selB').onchange=compare;
$$('[data-ex]').forEach(b=>b.onclick=()=>{const [x,y]=b.dataset.ex.split(',');$('#selA').value=x;$('#selB').value=y;compare();});
compare();

/* 6 · propiedades, paso a paso */
$('#reflList').innerHTML=S.map(s=>`<span>${sub(s.id)} ∼ ${sub(s.id)}</span>`).join('');
let ps=0;const PL=['Demostrar reflexividad','Demostrar simetría','Demostrar transitividad','Ver la conclusión','Listo'];
$('#propBtn').onclick=()=>{const pr=$$('.prop');if(ps<3){pr[ps].classList.add('shown');if(G_OK&&!REDUCED)gsap.fromTo(pr[ps],{scale:.9},{scale:1,duration:.7,ease:'back.out(1.6)',clearProps:'transform'});}else if(ps===3)$('#propConcl').classList.add('show');
  ps=Math.min(ps+1,4);$('#propBtn').textContent=PL[ps];$('#propBtn').disabled=ps>=4;};
$('#propReset').onclick=()=>{ps=0;$$('.prop').forEach(p=>p.classList.remove('shown'));$('#propConcl').classList.remove('show');$('#propBtn').textContent=PL[0];$('#propBtn').disabled=false;};

/* 8 · agrupar en clases */
const pool=$('#pool'),kl=$('#klasses'),gc={};let grouped=false,busy=false;
S.forEach(s=>{gc[s.id]=card(s);pool.appendChild(gc[s.id]);});
K.forEach(k=>{const b=document.createElement('div');b.className='kbox';b.style.setProperty('--kc',k.col);
  b.innerHTML=`<div class="kh"><b>${sub(k.k)} = [${sub(k.m[0])}]</b><span>(${k.p}, ${k.c})</span></div><div class="slot"></div><div class="kset m">${sub(k.k)} = { ${k.m.map(sub).join(', ')} }</div>`;kl.appendChild(b);});
$('#groupBtn').onclick=async()=>{if(busy||grouped)return;busy=true;$('#groupBtn').disabled=true;
  for(let i=0;i<K.length;i++){const k=K[i],box=kl.children[i];$('#groupMsg').textContent=`${k.k}: plan ${k.p} y carrera ${k.c} → ${k.m.join(', ')}`;
    flip(Object.values(gc),()=>{k.m.forEach(id=>{gc[id].classList.add('colored');box.querySelector('.slot').appendChild(gc[id]);});box.classList.add('filled');});
    await wait(900);}
  grouped=true;busy=false;$('#ungroupBtn').disabled=false;$('#groupMsg').textContent='Cuatro clases, cada una con su par.';};
$('#ungroupBtn').onclick=()=>{if(busy||!grouped)return;
  flip(Object.values(gc),()=>{S.forEach(s=>{gc[s.id].classList.remove('colored');pool.appendChild(gc[s.id]);});[...kl.children].forEach(b=>b.classList.remove('filled'));});
  grouped=false;$('#groupBtn').disabled=false;$('#ungroupBtn').disabled=true;$('#groupMsg').textContent='Las tarjetas están en el orden original.';};

/* 9 · partición: las diez solicitudes repartidas en las cuatro clases */
$('#partStrip').innerHTML=K.map(k=>`<div class="pseg" style="--kc:${k.col};flex:${k.m.length}"><b>${sub(k.k)}</b><div>${k.m.map(id=>`<span>${sub(id)}</span>`).join('')}</div></div>`).join('');

/* 10 · dígrafo */
(function(){const svg=$('#graph');const cen=[[160,110],[460,110],[160,315],[460,315]],pos={},R0=19;
  let out='<defs>'+K.map((k,i)=>`<marker id="gm${i}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0 0 10 5 0 10z" fill="${k.col}"/></marker>`).join('')+'</defs>';
  K.forEach((k,i)=>{const [cx,cy]=cen[i],n=k.m.length,rad=n===3?62:58;
    k.m.forEach((id,j)=>{const a=n===3?(-90+j*120)*Math.PI/180:(j===0?Math.PI:0);pos[id]=[cx+rad*Math.cos(a),cy+(n===3?10:0)+rad*Math.sin(a)];});
    out+=`<text class="ktag" x="${cx-112}" y="${cy-76}" fill="${k.col}">${k.k}</text><text class="ksub" x="${cx-112}" y="${cy-60}">(${k.p}, ${k.c})</text>`;});
  let d=0;K.forEach((k,i)=>{const [cx,cy0]=cen[i],cy=cy0+(k.m.length===3?10:0);
    k.m.forEach(a=>k.m.forEach(b=>{const [x1,y1]=pos[a],[x2,y2]=pos[b];let p;
      if(a===b){let vx=x1-cx,vy=y1-cy;const L=Math.hypot(vx,vy)||1;vx/=L;vy/=L;const px=-vy,py=vx;
        p=`M${(x1+vx*R0+px*8).toFixed(1)} ${(y1+vy*R0+py*8).toFixed(1)} C${(x1+vx*58+px*30).toFixed(1)} ${(y1+vy*58+py*30).toFixed(1)} ${(x1+vx*58-px*30).toFixed(1)} ${(y1+vy*58-py*30).toFixed(1)} ${(x1+vx*R0-px*8).toFixed(1)} ${(y1+vy*R0-py*8).toFixed(1)}`;}
      else{let dx=x2-x1,dy=y2-y1;const L=Math.hypot(dx,dy);dx/=L;dy/=L;const nx=-dy,ny=dx,o=7,sx=x1+dx*R0+nx*o,sy=y1+dy*R0+ny*o,ex=x2-dx*(R0+2)+nx*o,ey=y2-dy*(R0+2)+ny*o;
        p=`M${sx.toFixed(1)} ${sy.toFixed(1)} Q${((sx+ex)/2+nx*10).toFixed(1)} ${((sy+ey)/2+ny*10).toFixed(1)} ${ex.toFixed(1)} ${ey.toFixed(1)}`;}
      out+=`<path class="edge" data-a="${a}" data-b="${b}" style="transition-delay:${d.toFixed(2)}s" stroke="${k.col}" marker-end="url(#gm${i})" d="${p}"/>`;d+=.035;}));});
  S.forEach(s=>{const [x,y]=pos[s.id];out+=`<g class="node" data-id="${s.id}"><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${R0}" stroke="${K[kOf(s)].col}"/><text x="${x.toFixed(1)}" y="${y.toFixed(1)}">${s.id}</text></g>`;});
  svg.innerHTML=out;console.assert(svg.querySelectorAll('.edge').length===26,'E2 26 arcos');
  $('#klegend').innerHTML=K.map(k=>`<span><i style="background:${k.col}"></i>${k.k}</span>`).join('');})();
const PV={refl:{e:([a,b])=>a===b,n:S.map(s=>s.id)},
  sim:{e:([a,b])=>(a==='S1'&&b==='S3')||(a==='S3'&&b==='S1'),n:['S1','S3']},
  trans:{e:([a,b])=>[['S1','S3'],['S3','S6'],['S1','S6']].some(([x,y])=>x===a&&y===b),n:['S1','S3','S6']}};
console.assert(R.filter(PV.refl.e).length===10&&R.filter(PV.sim.e).length===2&&R.filter(PV.trans.e).length===3,'E2 arcos destacados');
let pOn=null;
$$('#propBtns button').forEach(btn=>btn.onclick=()=>{pOn=pOn===btn.dataset.p?null:btn.dataset.p;const v=PV[pOn];
  $$('#propBtns button').forEach(x=>x.classList.toggle('primary',x.dataset.p===pOn));
  $('#graph').classList.toggle('focus',!!pOn);$('#transBox').classList.toggle('show',!!pOn);
  $$('#transBox .pv').forEach(x=>x.hidden=x.dataset.p!==pOn);
  $$('#graph .edge').forEach(e=>e.classList.toggle('hot',!!v&&v.e([e.dataset.a,e.dataset.b])));
  $$('#graph .node').forEach(n=>n.classList.toggle('hot',!!v&&v.n.includes(n.dataset.id)));});
$$('#transBox .pv').forEach(x=>x.hidden=true);

/* 11 · los cuatro componentes del dígrafo, en pequeño y con los colores de la diapositiva 10 */
(()=>{const box=$('#minis');let total=0;
  K.forEach((k,i)=>{const n=k.m.length,cx=75,cy=n===3?66:60,R0=11,pos={};
    k.m.forEach((id,j)=>{const a=n===3?(-90+j*120)*Math.PI/180:(j===0?Math.PI:0),rad=n===3?32:36;pos[id]=[cx+rad*Math.cos(a),cy+rad*Math.sin(a)];});
    let o=`<svg viewBox="0 0 150 124" class="mini" aria-hidden="true"><defs><marker id="mk${i}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0 0 10 5 0 10z" fill="${k.col}"/></marker></defs>`,e=0;
    k.m.forEach(a=>k.m.forEach(b=>{const [x1,y1]=pos[a],[x2,y2]=pos[b];let p;
      if(a===b){let vx=x1-cx,vy=y1-cy;const L=Math.hypot(vx,vy)||1;vx/=L;vy/=L;const px=-vy,py=vx;
        p=`M${(x1+vx*R0+px*5).toFixed(1)} ${(y1+vy*R0+py*5).toFixed(1)} C${(x1+vx*34+px*17).toFixed(1)} ${(y1+vy*34+py*17).toFixed(1)} ${(x1+vx*34-px*17).toFixed(1)} ${(y1+vy*34-py*17).toFixed(1)} ${(x1+vx*R0-px*5).toFixed(1)} ${(y1+vy*R0-py*5).toFixed(1)}`;}
      else{let dx=x2-x1,dy=y2-y1;const L=Math.hypot(dx,dy);dx/=L;dy/=L;const nx=-dy,ny=dx,f=4,sx=x1+dx*R0+nx*f,sy=y1+dy*R0+ny*f,ex=x2-dx*(R0+1.5)+nx*f,ey=y2-dy*(R0+1.5)+ny*f;
        p=`M${sx.toFixed(1)} ${sy.toFixed(1)} Q${((sx+ex)/2+nx*5).toFixed(1)} ${((sy+ey)/2+ny*5).toFixed(1)} ${ex.toFixed(1)} ${ey.toFixed(1)}`;}
      o+=`<path d="${p}" fill="none" stroke="${k.col}" stroke-width="1.6" marker-end="url(#mk${i})"/>`;e++;}));
    k.m.forEach(id=>{const [x,y]=pos[id];o+=`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${R0}" fill="var(--solid)" stroke="${k.col}" stroke-width="1.8"/><text x="${x.toFixed(1)}" y="${y.toFixed(1)}">${id}</text>`;});
    console.assert(e===n*n,'E2 arcos del componente '+k.k);total+=e;
    box.insertAdjacentHTML('beforeend',`<div class="mc" style="--kc:${k.col}">${o}</svg><b>${sub(k.k)}: ${n*n} arcos</b><small>(${n} lazos + ${n*(n-1)} arcos entre vértices distintos)</small></div>`);});
  console.assert(total===26&&total===R.length,'E2 9 + 9 + 4 + 4 = 26');})();

/* 12 · grados */
$('#degTable').innerHTML='<thead><tr><th>Clase</th><th>Cantidad de vértices</th><th><i>g</i><sup>+</sup></th><th><i>g</i><sup>−</sup></th><th><i>g</i><sup>n</sup></th><th><i>g</i><sup>t</sup></th></tr></thead><tbody>'+
  K.map(k=>{const v=k.m[0],o=gOut(v),n=gIn(v);return `<tr><td><b style="color:${k.col}">${sub(k.k)}</b></td><td>${k.m.length} <small class="m">(${k.m.map(sub).join(', ')})</small></td><td>${o}</td><td>${n}</td><td>${o-n}</td><td>${o+n}</td></tr>`;}).join('')+'</tbody>';
/* sumas globales: Σg⁺ = Σg⁻ = 26, Σgⁿ = 0, Σgᵗ = 52 */
console.assert(S.reduce((t,s)=>t+gOut(s.id),0)===26&&S.reduce((t,s)=>t+gIn(s.id),0)===26,'E2 suma de grados');
console.assert(S.reduce((t,s)=>t+gOut(s.id)-gIn(s.id),0)===0&&S.reduce((t,s)=>t+gOut(s.id)+gIn(s.id),0)===52,'E2 sumas neta y total');

/* 13 · matriz */
const MT0='Pasá el mouse sobre una celda. Un 1 en la fila a y la columna b significa a ∼ b.';
function renderMat(o){const ids=o==='class'?K.flatMap(k=>k.m):S.map(s=>s.id);
  let h='<tr><th></th>'+ids.map(i=>`<th>${i}</th>`).join('')+'<th class="rc">Cantidad de unos por fila</th></tr>';const rc=[];
  ids.forEach(a=>{h+=`<tr><th>${a}</th>`;ids.forEach(b=>{const A=byId(a),B=byId(b),one=A.p===B.p&&A.c===B.c;h+=`<td class="${one?'one':''}" data-a="${a}" data-b="${b}" style="${one?'background:'+K[kOf(A)].col:''}">${one?1:0}</td>`;});const c=ids.filter(b=>{const A=byId(a),B=byId(b);return A.p===B.p&&A.c===B.c;}).length;rc.push(c);h+=`<td class="rc">${c}</td></tr>`;});
  $('#mat').innerHTML=h;$('#matTxt').textContent=o==='class'?'Ordenada por clases: cuatro bloques diagonales, 3 × 3, 3 × 3, 2 × 2 y 2 × 2. Fuera de ellos, todo es 0.':MT0;
  const ones=$$('#mat td.one').length,rs=rc.reduce((t,x)=>t+x,0);console.assert(ones===26&&rs===26,'E2 26 unos y suma por filas');
  if(o!=='class')console.assert(rc.join(',')==='3,3,3,2,3,3,2,3,2,2','E2 unos por fila');
  $('#rowSum').textContent=rc.join(' + ')+' = '+rs;
  if(G_OK&&!REDUCED)gsap.from('#mat td.one',{scale:0,duration:.4,stagger:{each:.012,from:'start'},ease:'back.out(2)',clearProps:'transform'});}
$('#mat').addEventListener('mouseover',e=>{const td=e.target.closest('td');if(!td||!td.dataset.a)return;$$('#mat td.hl').forEach(x=>x.classList.remove('hl'));td.classList.add('hl');
  const a=byId(td.dataset.a),b=byId(td.dataset.b);$('#matTxt').textContent=td.classList.contains('one')?`${a.id} ∼ ${b.id}: los dos tienen (${a.p}, ${a.c}).`:`${a.id} ≁ ${b.id}: (${a.p}, ${a.c}) ≠ (${b.p}, ${b.c}).`;});
$$('#matOrder button').forEach(b=>b.onclick=()=>{$$('#matOrder button').forEach(x=>x.setAttribute('aria-pressed',x===b));renderMat(b.dataset.o);});
renderMat('orig');

/* 15 · antisimetría */
$('#antiBtn').onclick=()=>{const c1=$('#ce1'),c2=$('#ce2');[c1,c2].forEach(p=>p.style.strokeDashoffset=260);$('#ceT1').setAttribute('opacity',0);$('#ceT2').setAttribute('opacity',0);$('#stamp').classList.remove('show');$('#antiCell').textContent='?';$('#ctable .anti').classList.remove('hot');
  const f=R.find(([a,b])=>a!==b&&R.some(([x,y])=>x===b&&y===a));console.assert(f&&f[0]==='S1'&&f[1]==='S3','E2 contraejemplo');
  requestAnimationFrame(()=>requestAnimationFrame(()=>{c1.style.strokeDashoffset=0;c2.style.strokeDashoffset=0;$('#ceT1').setAttribute('opacity',1);$('#ceT2').setAttribute('opacity',1);}));
  setTimeout(()=>{$('#stamp').classList.add('show');$('#antiCell').textContent='✗';$('#ctable .anti').classList.add('hot');},REDUCED?0:1700);};

/* 17 · conclusión */
function finale(){const f=$('#fin');f.innerHTML='';S.forEach(s=>{const d=document.createElement('div');d.className='dot';d.textContent=s.id;f.appendChild(d);});
  setTimeout(()=>{const dots=[...f.children];flip(dots,()=>{K.forEach((k,i)=>k.m.forEach((id,j)=>{const d=dots.find(x=>x.textContent===id);d.style.background=k.col;d.style.color='#fff';d.style.marginRight=(j===k.m.length-1&&i<3)?'18px':'0';f.appendChild(d);}));},1000);},REDUCED?0:500);}

return{
  datos:s=>{if(G_OK&&!REDUCED)gsap.from(s.querySelectorAll('#allCards .sc'),{opacity:0,y:50,rotation:()=>gsap.utils.random(-6,6),scale:.85,duration:.8,stagger:.07,ease:'expo.out',delay:.2});},
  grafo:()=>setTimeout(()=>$('#graph').classList.add('drawn'),300),
  conclusion:()=>finale(),
  all(){this.grafo();this.conclusion();}
};
})();
Object.assign(ON_ENTER,{'e2-datos':s=>E2.datos(s),'e2-grafo':()=>E2.grafo(),'e2-conclusion':()=>E2.conclusion()});
ON_REDUCED.push(()=>E2.all());
