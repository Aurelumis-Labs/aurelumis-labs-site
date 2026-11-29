(function(){
      var menu=document.getElementById('menuButton'),nav=document.getElementById('primaryNav');
      menu.addEventListener('click',function(){var isOpen=nav.classList.toggle('open');menu.setAttribute('aria-expanded',String(isOpen));menu.textContent=isOpen?'✕ Close':'☰ Menu';});
      nav.querySelectorAll('a').forEach(function(a){a.addEventListener('click',function(){nav.classList.remove('open');menu.setAttribute('aria-expanded','false');menu.textContent='☰ Menu';});});
      document.getElementById('year').textContent=String(new Date().getFullYear());
    })();
(function(){var d=document.getElementById("arch-details");if(!d)return;function chk(){if(location.hash==="#architecture"||location.hash==="#arch-details")d.open=true}chk();window.addEventListener("hashchange",chk);document.addEventListener("click",function(e){var a=e.target.closest&&e.target.closest('a[href="#architecture"]');if(a)d.open=true})})();
