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
  window.NYX_LANGS.forEach(function(l){var o=document.createElement('option');o.value=l[0];o.textContent=l[1];sel.appendChild(o);});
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
