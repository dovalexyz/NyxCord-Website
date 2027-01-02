// NyxCord — revelar ao rolar + rolagem suave forçada (sem sincronizar
// com a configuração de animações do Windows).
(function () {
  // Botao direito bloqueado: sem menu de contexto.
  document.addEventListener('contextmenu', function (ev) { ev.preventDefault(); });
  var alvos = document.querySelectorAll('.secao-cabeca, .card, .painel');
  if (!('IntersectionObserver' in window)) {
    document.documentElement.classList.remove('js-anim');
  } else {
    alvos.forEach(function (el) {
      el.classList.add('revelar');
      if (el.classList.contains('card') && el.parentElement) {
        var i = Array.prototype.indexOf.call(el.parentElement.children, el);
        el.style.transitionDelay = (i % 4) * 70 + 'ms';
      }
    });
    var observador = new IntersectionObserver(function (entradas) {
      entradas.forEach(function (entrada) {
        if (entrada.isIntersecting) {
          entrada.target.classList.add('visivel');
          observador.unobserve(entrada.target);
        }
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -6% 0px' });
    alvos.forEach(function (el) { observador.observe(el); });
  }

  var OFFSET = 80;
  function rolarSuave(destinoY) {
    var inicioY = window.scrollY, distancia = destinoY - inicioY;
    if (Math.abs(distancia) < 2) return;
    var duracao = Math.min(900, Math.max(420, Math.abs(distancia) * 0.45));
    var comeco = null;
    function passo(agora) {
      if (comeco === null) comeco = agora;
      var t = Math.min(1, (agora - comeco) / duracao);
      var suave = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
      window.scrollTo(0, inicioY + distancia * suave);
      if (t < 1) requestAnimationFrame(passo);
    }
    requestAnimationFrame(passo);
  }
  document.querySelectorAll('a[href^="#"]').forEach(function (link) {
    link.addEventListener('click', function (ev) {
      var id = link.getAttribute('href');
      if (!id || id === '#') return;
      var alvo = document.querySelector(id);
      if (!alvo) return;
      ev.preventDefault();
      rolarSuave(Math.max(0, alvo.getBoundingClientRect().top + window.scrollY - OFFSET));
      history.pushState(null, '', id);
    });
  });
})();

// Seletor de idioma (32 idiomas do NyxCord)
(function(){
  var sel=document.getElementById('seletor-idioma'); if(!sel||!window.NYX_I18N) return;
  var NOMES={'pt-BR':'Português (Brasil)','en-US':'English (US)','en-GB':'English (UK)','de':'Deutsch','fr':'Français','es-ES':'Español (España)','es-419':'Español (Latinoamérica)','it':'Italiano','nl':'Nederlands','bg':'Български','cs':'Čeština','da':'Dansk','el':'Ελληνικά','fi':'Suomi','hr':'Hrvatski','hu':'Magyar','id':'Bahasa Indonesia','ja':'日本語','ko':'한국어','lt':'Lietuvių','no':'Norsk','pl':'Polski','ro':'Română','ru':'Русский','sv-SE':'Svenska','hi':'हिन्दी','th':'ไทย','tr':'Türkçe','uk':'Українська','vi':'Tiếng Việt','zh-CN':'简体中文','zh-TW':'繁體中文'};
  var langs=window.NYX_LANGS||Object.keys(window.NYX_I18N).map(function(c){return [c,NOMES[c]||c];});
  langs.forEach(function(l){var o=document.createElement('option');o.value=l[0];o.textContent=l[1];sel.appendChild(o);});
  function aplicar(cod){
    var d=window.NYX_I18N[cod]||window.NYX_I18N['pt-BR'];
    document.querySelectorAll('[data-i18n]').forEach(function(el){var k=el.getAttribute('data-i18n'); if(d[k]) el.textContent=d[k];});
    document.querySelectorAll('[data-i18n-html]').forEach(function(el){var k=el.getAttribute('data-i18n-html'); if(d[k]) el.innerHTML=d[k];});
    document.documentElement.lang=cod; sel.value=cod;
    try{localStorage.setItem('nyx-idioma',cod);}catch(e){}
  }
  sel.addEventListener('change',function(){aplicar(sel.value);});
  var salvo=null; try{salvo=localStorage.getItem('nyx-idioma');}catch(e){}
  aplicar(salvo&&window.NYX_I18N[salvo]?salvo:'pt-BR');
})();

// Lightbox: clicar numa prévia abre a imagem expandida
(function(){
  var lb=document.getElementById('lightbox'); if(!lb) return;
  var img=document.getElementById('lightbox-img'), leg=document.getElementById('lightbox-legenda'), fechar=document.getElementById('lightbox-fechar');
  function abrir(origem){
    img.src=origem.currentSrc||origem.src; img.alt=origem.alt||'';
    var fig=origem.closest('figure'), cap=fig?fig.querySelector('figcaption'):null;
    leg.textContent=cap?cap.textContent:'';
    lb.hidden=false; document.body.style.overflow='hidden'; fechar.focus();
  }
  function fecharLb(){ lb.hidden=true; img.src=''; document.body.style.overflow=''; }
  document.querySelectorAll('.previa img').forEach(function(im){
    im.addEventListener('click',function(){abrir(im);});
  });
  fechar.addEventListener('click',fecharLb);
  lb.addEventListener('click',function(ev){ if(ev.target===lb) fecharLb(); });
  document.addEventListener('keydown',function(ev){ if(ev.key==='Escape'&&!lb.hidden) fecharLb(); });
})();

// Versão atual dinâmica: lê a release mais recente do GitHub (fallback: texto já no HTML)
(function(){
  var el=document.getElementById('versao-atual'); if(!el||!window.fetch) return;
  fetch('https://api.github.com/repos/dovalexyz/NyxCord/releases/latest')
    .then(function(r){return r.ok?r.json():null;})
    .then(function(d){ if(d&&d.tag_name) el.textContent=d.tag_name; })
    .catch(function(){});
})();
