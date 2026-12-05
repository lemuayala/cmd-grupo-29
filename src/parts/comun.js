/* ================= Cine: letras, separadores y acercamientos ================= */
function splitChars(h){const walk=n=>{[...n.childNodes].forEach(c=>{if(c.nodeType===3){const fr=document.createDocumentFragment();c.textContent.split(/(\s+)/).forEach(w=>{if(!w)return;if(/^\s+$/.test(w)){fr.appendChild(document.createTextNode(' '));return;}
  const cw=document.createElement('span');cw.className='lwd';[...w].forEach(ch=>{const s=document.createElement('span');s.className='ltr';s.textContent=ch;cw.appendChild(s);});fr.appendChild(cw);});c.replaceWith(fr);}else if(c.nodeType===1)walk(c);});};walk(h);}
$$('.chars').forEach(splitChars);
function setupCine(){
  if(!ST_OK||REDUCED)return;
  $$('.chars').forEach(h=>{const cs=h.querySelectorAll('.ltr');gsap.set(cs,{yPercent:120,rotateX:-80,opacity:0,transformOrigin:'50% 100%'});
    ScrollTrigger.create({trigger:h,start:'top 85%',once:true,onEnter:()=>gsap.to(cs,{yPercent:0,rotateX:0,opacity:1,duration:1.1,stagger:.022,ease:'expo.out'})});});
  $$('.divider').forEach(d=>{const num=d.querySelector('.num');if(!num)return;
    /* la entrada anima el número y la salida un envoltorio: si las dos tocan el mismo elemento,
       al recalcular (por ejemplo al cambiar el tamaño de la ventana) el número queda borroso o invisible */
    const wrap=document.createElement('div');wrap.className='num-wrap';num.before(wrap);wrap.appendChild(num);
    gsap.fromTo(num,{scale:1.9,opacity:0,filter:'blur(30px)'},{scale:1,opacity:1,filter:'blur(0px)',ease:'none',scrollTrigger:{trigger:d,start:'top 95%',end:'top 15%',scrub:true}});
    gsap.fromTo(wrap,{scale:1,opacity:1,yPercent:0},{scale:.55,opacity:.15,yPercent:-30,ease:'none',immediateRender:false,scrollTrigger:{trigger:d,start:'bottom 85%',end:'bottom top',scrub:true}});});
  $$('.zoomin').forEach(z=>{if(z.closest('#portada'))return;gsap.fromTo(z,{scale:.84},{scale:1,ease:'none',scrollTrigger:{trigger:z,start:'top bottom',end:'top 45%',scrub:true}});});
  const lg=$('#portada .logo-card');if(lg)gsap.fromTo(lg,{scale:1,y:0,opacity:1},{scale:.7,y:-60,opacity:.2,ease:'none',immediateRender:false,scrollTrigger:{trigger:'#portada',start:'top top',end:'bottom top',scrub:true}});
}
ON_READY.push(setupCine);
/* tarjetas de la portada general: saltan a la pantalla indicada */
$$('[data-go]').forEach(b=>b.addEventListener('click',()=>go(slides.indexOf(document.getElementById(b.dataset.go)))));
