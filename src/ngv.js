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
  });
})();
