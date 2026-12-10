(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const enter = (root = document) => {
    if (reduced) return;
    root.querySelectorAll('[data-mip-enter]').forEach((el, index) => {
      el.animate([{opacity:0,transform:'translateY(10px)'},{opacity:1,transform:'none'}],{duration:420,delay:index*45,easing:'cubic-bezier(.18,.82,.2,1)',fill:'both'});
    });
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => enter()); else enter();
  window.MIP = Object.assign(window.MIP || {}, { enter });
})();
