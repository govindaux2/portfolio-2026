(() => {
  const tooltip = document.createElement('div');
  tooltip.className = 'mip-chart-tooltip';
  Object.assign(tooltip.style,{position:'fixed',zIndex:'9999',pointerEvents:'none',opacity:'0',padding:'8px 10px',border:'1px solid #d9e2ed',borderRadius:'4px',background:'rgba(255,255,255,.96)',boxShadow:'0 14px 36px rgba(35,58,94,.16)',font:'400 14px IBM Plex Sans, sans-serif',transition:'opacity .14s ease'});
  document.addEventListener('DOMContentLoaded',()=>document.body.appendChild(tooltip),{once:true});
  document.addEventListener('pointerover',(e)=>{const t=e.target.closest('[data-mip-tooltip]');if(!t)return;tooltip.textContent=t.getAttribute('data-mip-tooltip')||'';tooltip.style.opacity='1';});
  document.addEventListener('pointermove',(e)=>{if(tooltip.style.opacity==='1'){tooltip.style.left=`${e.clientX+12}px`;tooltip.style.top=`${e.clientY-12}px`;}});
  document.addEventListener('pointerout',(e)=>{if(e.target.closest('[data-mip-tooltip]'))tooltip.style.opacity='0';});
})();
