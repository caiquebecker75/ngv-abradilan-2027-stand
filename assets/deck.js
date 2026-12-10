(function(){
  'use strict';
  const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
  const html=document.documentElement,stage=$('#stage'),telas=$$('.tela'),prog=$('#prog i'),cont=$('#cont'),fala=$('#fala'),sum=$('#sumario'),caixa=$('#caixa');
  const modoPdf=new URLSearchParams(location.search).has('pdf');
  if(modoPdf)html.classList.add('pdf');
  const total=telas.length,dd=n=>String(n).padStart(2,'0');let atual=-1,verFala=false;

  /* celular: abaixo de 900 px as telas viram blocos empilhados */
  const ehCel=()=>!modoPdf&&Math.min(innerWidth,screen.width||innerWidth)<900;
  function escala(){
    html.classList.toggle('cel',ehCel());
    if(html.classList.contains('cel')){stage.style.transform='';return;}
    stage.style.transform='scale('+Math.min(innerWidth/1600,innerHeight/900)+')';
  }
  addEventListener('resize',escala);addEventListener('orientationchange',escala);escala();

  /* números que contam */
  function contar(el){
    const alvo=parseFloat(el.dataset.conta),casas=+el.dataset.casas||0,fmt=v=>el.hasAttribute('data-milhar')?Math.round(v).toLocaleString('pt-BR'):v.toFixed(casas).replace('.',',');
    if(modoPdf||html.classList.contains('cel')){el.textContent=fmt(alvo);return;}
    const t0=performance.now();(function p(t){const f=Math.min(1,(t-t0)/1200);el.textContent=fmt(alvo*(1-Math.pow(1-f,3)));if(f<1)requestAnimationFrame(p);})(t0);
  }

  /* abas com temporizador: abrem sozinhas, uma por vez; o primeiro clique de verdade para tudo */
  const grupos=$$('[data-abas]').map(g=>{
    const bts=$$('.aba',g),pns=$$('.painel',g);
    const st={g,bts,pns,i:0,timer:null,parado:false};
    function mostra(i){st.i=i;g.dataset.on=i;bts.forEach((b,k)=>{b.classList.toggle('on',k===i);b.style.setProperty('--t','0s');b.classList.remove('corre');});pns.forEach((p,k)=>p.classList.toggle('on',k===i));
      pns[i]&&pns[i].querySelectorAll('[data-conta]').forEach(contar);}
    st.mostra=mostra;
    st.agenda=function(){clearTimeout(st.timer);if(st.parado||modoPdf)return;
      const txt=(pns[st.i]&&pns[st.i].textContent||'').trim().split(/\s+/).length;const ms=Math.max(5000,Math.min(14000,txt*260));
      const b=bts[st.i];if(b){b.style.setProperty('--t',ms+'ms');void b.offsetWidth;b.classList.add('corre');}
      st.timer=setTimeout(()=>{mostra((st.i+1)%bts.length);st.agenda();},ms);};
    st.para=function(){st.parado=true;clearTimeout(st.timer);bts.forEach(b=>b.classList.remove('corre'));g.classList.add('parado');};
    bts.forEach((b,k)=>b.addEventListener('click',e=>{e.stopPropagation();st.para();mostra(k);}));
    mostra(0);return st;
  });
  function iniciaTimers(t){grupos.forEach(st=>{if(t.contains(st.g)&&!st.parado){st.mostra(0);st.agenda();}else clearTimeout(st.timer);});}
  /* o primeiro clique de verdade dentro da tela para os temporizadores dela */
  telas.forEach(t=>t.addEventListener('pointerdown',()=>grupos.forEach(st=>{if(t.contains(st.g))st.para();})));

  /* PDF: uma página por botão (fonte/gerar-pdf.mjs) */
  window.__pdfEstados=function(){const t=telas[atual];const st=grupos.find(s=>t.contains(s.g));return st?st.bts.length:0;};
  window.__pdfEstado=function(k){const t=telas[atual];grupos.filter(s=>t.contains(s.g)).forEach(st=>{st.para();st.mostra(Math.min(k,st.bts.length-1));});};

  /* passos: blocos .passo aparecem um por clique antes de ir para a próxima tela */
  function avanca(){
    const t=telas[atual];
    if(t&&!modoPdf&&!html.classList.contains('cel')&&!trocando){const p=t.querySelector('.passo:not(.on)');if(p){p.classList.add('on');marcaPassos(t);return;}}
    ir(atual+1);
  }
  function marcaPassos(t){const ps=t.querySelectorAll('.passo');const on=t.querySelectorAll('.passo.on').length;cont.dataset.passos=ps.length&&on<ps.length?'•'.repeat(ps.length-on):'';}
  window.__avanca=avanca;
  const wipe=$('#wipe');let trocando=false;
  function ir(n){
    n=Math.max(0,Math.min(total-1,n));if(n===atual||trocando)return;
    if(atual<0||modoPdf||html.classList.contains('cel')||matchMedia('(prefers-reduced-motion:reduce)').matches){troca(n);return;}
    trocando=true;const cap=telas[n].classList.contains('cap');
    wipe.classList.remove('vai','capitulo');void wipe.offsetWidth;wipe.classList.toggle('capitulo',cap);wipe.classList.add('vai');stage.classList.add('cine');
    const cobre=cap?520:380,sai=cap?1150:860;
    setTimeout(()=>{troca(n,sai-cobre-120);},cobre);
    setTimeout(()=>{wipe.classList.remove('vai');stage.classList.remove('cine');trocando=false;},sai);
  }
  /* espera: a tela aparece por baixo da cortina e só começa a animar quando a cortina sai, para os infográficos serem vistos */
  function troca(n,espera){
    const ant=atual>=0?telas[atual]:null;
    if(ant){ant.classList.remove('ativa','visivel');ant.classList.add('saindo');setTimeout(()=>ant.classList.remove('saindo'),700);}
    const frente=n>atual;atual=n;const t=telas[n];
    t.querySelectorAll('.passo').forEach(p=>p.classList.toggle('on',!frente));marcaPassos(t);
    if(espera>0){t.classList.add('visivel');setTimeout(()=>{if(atual===n)entra(t);},espera);}else entra(t);
    prog.style.width=((n+1)/total*100)+'%';cont.textContent=dd(n+1)+' / '+dd(total);
    $('#ant').disabled=n===0;$('#prox').disabled=n===total-1;
    html.dataset.fundo=t.classList.contains('escuro')||t.classList.contains('capa')||t.classList.contains('q-tema-escuro')||t.classList.contains('vermelho')||t.classList.contains('ap')||t.classList.contains('azul')?'escuro':(t.classList.contains('amarelo')?'amarelo':'claro');
    $$('#sumLista button').forEach(b=>b.classList.toggle('atual',+b.dataset.i===n));
    history.replaceState(null,'','#'+(n+1));mostrarFala();marcaFio(t);
  }
  function marcaFio(t){const p=+(t.dataset.parte||0);$$('#fio li').forEach(li=>{const k=+li.dataset.p;li.classList.toggle('on',k===p);li.classList.toggle('feito',k<p);});$('#fio').classList.toggle('some',!p);}
  function entra(t){
    t.classList.remove('visivel');t.classList.add('ativa');
    t.querySelectorAll('[data-conta]').forEach(el=>{if(!el.closest('.painel'))contar(el);});
    iniciaTimers(t);
  }
  function mostrarFala(){const r=telas[atual].querySelector('aside.roteiro');fala.textContent=r?r.textContent.trim():'';fala.classList.toggle('on',verFala&&!!fala.textContent);}

  $('#ant').addEventListener('click',e=>{e.stopPropagation();ir(atual-1);});
  $('#prox').addEventListener('click',e=>{e.stopPropagation();avanca();});
  /* data-ir: número da tela ou o nome em data-tela */
  const alvo=v=>{const k=telas.findIndex(t=>t.dataset.tela===v);return k>=0?k:+v;};
  $$('[data-ir]').forEach(b=>b.addEventListener('click',e=>{e.stopPropagation();ir(alvo(b.dataset.ir));}));
  /* data-aba-ir: um botão dentro de um painel abre outra aba do mesmo grupo */
  $$('[data-aba-ir]').forEach(b=>b.addEventListener('click',e=>{e.stopPropagation();const st=grupos.find(s=>s.g.contains(b));if(st){st.para();st.mostra(+b.dataset.abaIr);}}));
  addEventListener('hashchange',()=>{const n=parseInt(location.hash.slice(1),10);if(!isNaN(n))ir(n-1);});

  /* sumário (tecla M) */
  const lista=$('#sumLista');let cap='';
  telas.forEach((t,i)=>{
    if(t.dataset.capitulo&&t.dataset.capitulo!==cap){cap=t.dataset.capitulo;const h=document.createElement('li');h.className='cap';h.textContent=cap;lista.appendChild(h);}
    const li=document.createElement('li'),b=document.createElement('button');b.innerHTML='<b>'+dd(i+1)+'</b>'+t.dataset.titulo;b.dataset.i=i;
    b.addEventListener('click',e=>{e.stopPropagation();sum.classList.remove('aberto');setTimeout(()=>ir(i),60);});li.appendChild(b);lista.appendChild(li);});
  $$('[data-sumario]').forEach(b=>b.addEventListener('click',e=>{e.stopPropagation();sum.classList.add('aberto');}));
  $('.fechar',sum).addEventListener('click',e=>{e.stopPropagation();sum.classList.remove('aberto');});
  sum.addEventListener('click',e=>e.stopPropagation());

  /* toda imagem amplia */
  $$('[data-amplia]').forEach(i=>i.addEventListener('click',e=>{e.stopPropagation();$('#cxImg').src=i.dataset.amplia||i.src;$('#cxImg').alt=i.alt||'';caixa.classList.add('aberta');}));
  caixa.addEventListener('click',e=>{e.stopPropagation();caixa.classList.remove('aberta');});

  addEventListener('keydown',e=>{
    if(caixa.classList.contains('aberta')){if(e.key==='Escape')caixa.classList.remove('aberta');return;}
    if(sum.classList.contains('aberto')){if(e.key==='Escape'||e.key==='m'||e.key==='M')sum.classList.remove('aberto');return;}
    if(['ArrowRight','PageDown',' '].includes(e.key)){e.preventDefault();avanca();}
    else if(['ArrowLeft','PageUp','Backspace'].includes(e.key)){e.preventDefault();ir(atual-1);}
    else if(e.key==='Home')ir(0);else if(e.key==='End')ir(total-1);
    else if('nNrR'.includes(e.key)&&e.key.length===1){verFala=!verFala;mostrarFala();}
    else if(e.key==='m'||e.key==='M')sum.classList.add('aberto');
  });
  /* toque: deslizar */
  let x0=null;addEventListener('touchstart',e=>{x0=e.touches[0].clientX;},{passive:true});
  addEventListener('touchend',e=>{if(x0===null||html.classList.contains('cel'))return;const dx=e.changedTouches[0].clientX-x0;if(Math.abs(dx)>60)ir(dx<0?atual+1:atual-1);x0=null;});

  /* cursor em dois tons, visível sobre amarelo, vermelho, fotos e fundo escuro */
  if(matchMedia('(pointer:fine)').matches&&!modoPdf){
    document.body.classList.add('tem-mouse');const c=$('#cursor'),a=$('#anel');let x=0,y=0,ax=0,ay=0;
    addEventListener('mousemove',e=>{x=e.clientX;y=e.clientY;c.style.transform='translate('+x+'px,'+y+'px)';a.classList.toggle('gr',!!e.target.closest('a,button,[data-amplia],.aba,.mes'));},{passive:true});
    (function p(){ax+=(x-ax)*.22;ay+=(y-ay)*.22;a.style.transform='translate('+ax+'px,'+ay+'px)';requestAnimationFrame(p);})();
  }
  /* luz que segue o mouse */
  if(!modoPdf)addEventListener('mousemove',e=>{const r=stage.getBoundingClientRect();stage.style.setProperty('--mx',((e.clientX-r.left)/r.width*100)+'%');stage.style.setProperty('--my',((e.clientY-r.top)/r.height*100)+'%');},{passive:true});

  /* celular: tela entra quando aparece na rolagem */
  if('IntersectionObserver' in window){const io=new IntersectionObserver(es=>es.forEach(en=>{if(en.isIntersecting&&html.classList.contains('cel')){en.target.classList.add('vista');en.target.querySelectorAll('[data-conta]').forEach(contar);}}),{threshold:.15});telas.forEach(t=>io.observe(t));}

  const n0=parseInt(location.hash.slice(1),10);ir(isNaN(n0)?0:n0-1);
})();

/* ===== NGV · interações próprias deste deck ===== */
(function(){
  'use strict';
  var html=document.documentElement, pdf=html.classList.contains('pdf');
  function quandoAtiva(sec, liga, desliga){
    var on=false;
    function chk(){var a=sec.classList.contains('ativa')||sec.classList.contains('visivel')||(html.classList.contains('cel')&&sec.classList.contains('vista')); if(a&&!on){on=true;liga();} else if(!a&&on){on=false;desliga&&desliga();}}
    new MutationObserver(chk).observe(sec,{attributes:true,attributeFilter:['class']}); chk();
  }

  /* planta: pino e item da lista acendem juntos; os pinos acendem um a um quando a tela entra */
  document.querySelectorAll('.pla').forEach(function(sec){
    var pins=sec.querySelectorAll('.pin'), lis=sec.querySelectorAll('.pla-l li'), tm=0, k=0, parado=false;
    function acende(n){pins.forEach(function(p){p.classList.toggle('on',p.dataset.n===n);});lis.forEach(function(l){l.classList.toggle('on',l.dataset.n===n);});}
    function para(){parado=true;clearInterval(tm);}
    [].concat([].slice.call(pins),[].slice.call(lis)).forEach(function(el){
      el.addEventListener('mouseenter',function(){para();acende(el.dataset.n);});
      el.addEventListener('click',function(e){e.stopPropagation();para();acende(el.dataset.n);});
    });
    if(pdf)return;
    quandoAtiva(sec,function(){if(parado)return;k=0;tm=setInterval(function(){acende(String(k%pins.length+1));k++;},1700);},function(){clearInterval(tm);acende('');});
  });

  /* mais vistas: troca sozinha a cada 5 s; clicar na lista escolhe e para */
  document.querySelectorAll('.vistas').forEach(function(sec){
    var fs=sec.querySelectorAll('.gl-palco figure'), lis=sec.querySelectorAll('.gl-mini li'), tm=0, k=0, parado=false;
    function mostra(n){fs.forEach(function(f,i){f.classList.toggle('on',i===n);});lis.forEach(function(l,i){l.classList.toggle('on',i===n);});}
    lis.forEach(function(l,i){l.addEventListener('click',function(e){e.stopPropagation();parado=true;clearInterval(tm);mostra(i);});});
    mostra(0); if(pdf)return;
    quandoAtiva(sec,function(){if(parado)return;k=0;mostra(0);tm=setInterval(function(){k=(k+1)%fs.length;mostra(k);},5000);},function(){clearInterval(tm);});
  });

  /* 3D e RA: o visualizador só é baixado quando a tela aparece; arrastar no modelo não troca de tela */
  document.querySelectorAll('.s-ar').forEach(function(sec){
    var mv=sec.querySelector('model-viewer'), carregou=false; if(!mv)return;
    ['touchstart','touchend','pointerdown','keydown'].forEach(function(ev){mv.addEventListener(ev,function(e){e.stopPropagation();});});
    quandoAtiva(sec,function(){
      if(!carregou){carregou=true;var sc=document.createElement('script');sc.type='module';sc.src='assets/vendor/model-viewer.min.js';document.head.appendChild(sc);}
      if(pdf)mv.removeAttribute('auto-rotate');
      if(!mv.getAttribute('src')){mv.setAttribute('src',mv.dataset.src);mv.setAttribute('ios-src',mv.dataset.ios);}
    });
    /* (10/12) texto dos logos preto (A) ou branco (B): troca o modelo, o pôster, o QR e o link da RA */
    var ops=sec.querySelectorAll('.ar-op button'); if(!ops.length)return;
    var A={src:mv.dataset.src,ios:mv.dataset.ios,poster:'assets/ar/poster.webp',qr:'assets/qr/ngv-stand.png',link:'https://projetos.75lab.com.br/ar/ngv-stand-conexao-farma/'};
    var B={src:mv.dataset.srcB,ios:mv.dataset.iosB,poster:'assets/ar/poster-b.webp',qr:'assets/qr/ngv-stand-branco.png',link:A.link+'?modelo=branco'};
    ops.forEach(function(b){
      ['touchstart','touchend','pointerdown','keydown','click'].forEach(function(ev){b.addEventListener(ev,function(e){e.stopPropagation();});});
      b.addEventListener('click',function(){
        var o=b.dataset.op==='branco'?B:A;
        ops.forEach(function(x){var on=x===b;x.classList.toggle('on',on);x.setAttribute('aria-pressed',on?'true':'false');});
        mv.dataset.src=o.src;mv.dataset.ios=o.ios;mv.setAttribute('poster',o.poster);
        if(mv.getAttribute('src')){mv.setAttribute('ios-src',o.ios);mv.setAttribute('src',o.src);}
        var pi=sec.querySelector('.mv-poster');if(pi)pi.src=o.poster;
        var q=sec.querySelector('.qr-ar');if(q){q.href=o.link;q.querySelector('img').src=o.qr;}
        var c=sec.querySelector('.ar-cel');if(c)c.href=o.link;
      });
    });
  });
})();
