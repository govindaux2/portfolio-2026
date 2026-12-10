(() => {
  const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

  function ensurePageLoader(){
    if(document.querySelector('.mip-page-loader')) return document.querySelector('.mip-page-loader');
    const loader=document.createElement('div');
    loader.className='mip-page-loader';
    loader.setAttribute('aria-hidden','true');
    document.body.prepend(loader);
    return loader;
  }

  function finishPageLoader(loader){
    window.setTimeout(()=>{
      loader?.classList.add('is-complete');
      window.setTimeout(()=>loader?.remove(),260);
    },260);
  }

  function ensureDashes(button){
    if(button.matches('.mip-btn') && !button.querySelector('.mip-data-dash')){
      ['d1','d2','d3'].forEach(c=>{const s=document.createElement('span');s.className=`mip-data-dash ${c}`;button.appendChild(s);});
    }
    if(button.matches('.btn') && !button.querySelector('.bits') && !button.matches('.secondary,.link,.ghost,.danger,[disabled]')){
      const bits=document.createElement('span');bits.className='bits';bits.setAttribute('aria-hidden','true');bits.innerHTML='<i></i><i></i><i></i>';button.appendChild(bits);
    }
    if(button.matches('.qad-btn') && !button.querySelector('.data-dash') && !button.matches('.qad-btn--secondary,.qad-btn--ghost,.qad-btn--link,.qad-btn--danger,[disabled]')){
      ['d1','d2','d3'].forEach(c=>{const s=document.createElement('span');s.className=`data-dash ${c}`;s.setAttribute('aria-hidden','true');button.appendChild(s);});
    }
  }

  function runButton(button){
    ensureDashes(button);
    button.classList.remove('is-running','is-animating','mip-button-running');
    void button.offsetWidth;
    button.classList.add('is-running','is-animating','mip-button-running');
    window.setTimeout(()=>button.classList.remove('is-running','is-animating','mip-button-running'),860);
  }

  function setTabs(group, selected){
    const key=selected.dataset.tab;
    group.querySelectorAll('[data-tab]').forEach(tab=>{
      const active=tab===selected;
      tab.classList.toggle('is-active',active);
      tab.setAttribute('aria-selected',String(active));
      tab.tabIndex=active?0:-1;
    });
    const scope=group.parentElement;
    scope?.querySelectorAll('[data-tab-panel]').forEach(panel=>{
      panel.hidden=panel.dataset.tabPanel!==key;
    });
  }

  function prepareCards(){
    const cards=[...document.querySelectorAll('.mip-card,.card,.panel,.chart-card,.source-panel,.response-card')];
    if(reduced){
      cards.forEach(el=>el.classList.add('mip-runtime-visible'));
      return;
    }
    if('IntersectionObserver' in window){
      const io=new IntersectionObserver(entries=>entries.forEach(entry=>{
        if(!entry.isIntersecting)return;
        const el=entry.target;
        el.style.animationDelay=`${Math.min(Number(el.dataset.mipIndex||0)*38,240)}ms`;
        el.classList.add('mip-card-loading');
        io.unobserve(el);
      }),{threshold:.08,rootMargin:'0px 0px -4% 0px'});
      cards.forEach((el,index)=>{el.dataset.mipIndex=String(index);io.observe(el);});
    }else{
      cards.forEach((el,index)=>{el.style.animationDelay=`${Math.min(index*38,240)}ms`;el.classList.add('mip-card-loading');});
    }
  }

  function prepareCharts(){
    document.querySelectorAll('.mip-chart,.chart-area,.chartbox,.mini-chart,.donut-stage').forEach((chart,chartIndex)=>{
      chart.classList.add('mip-chart-loading');
      const svg=chart.querySelector('svg');
      if(!svg)return;
      svg.querySelectorAll('path').forEach((path,index)=>{
        const cls=(path.getAttribute('class')||'').toLowerCase();
        const fill=(path.getAttribute('fill')||getComputedStyle(path).fill||'').toLowerCase();
        if(cls.includes('area')||fill.includes('url(')) return;
        if(cls.includes('donut')||cls.includes('segment')||path.getAttribute('stroke-dasharray')){
          path.classList.add('mip-donut-loading');
          path.style.animationDelay=`${Math.min(index*75,300)}ms`;
        }else if(cls.includes('line')||cls.includes('series')||path.getAttribute('stroke')){
          path.dataset.series='true';
          path.style.animationDelay=`${Math.min(index*65+chartIndex*40,320)}ms`;
        }
      });
      svg.querySelectorAll('rect').forEach((bar,index)=>{
        const h=Number(bar.getAttribute('height')||0);
        if(h>8){bar.dataset.bar='true';bar.style.animationDelay=`${Math.min(index*45,260)}ms`;}
      });
      svg.querySelectorAll('circle').forEach((point,index)=>{
        const r=Number(point.getAttribute('r')||0);
        const cls=(point.getAttribute('class')||'').toLowerCase();
        if(r>0 && r<18){point.dataset.point='true';point.style.animationDelay=`${Math.min(index*35,260)}ms`;}
        if(cls.includes('donut-seg')){point.dataset.donut='native';}
        else if(r>=18 && (point.getAttribute('stroke-dasharray')||point.style.strokeDasharray)){point.classList.add('mip-donut-loading');}
      });
    });
  }

  function prepareProgress(){
    document.querySelectorAll('.mip-progress,.progress-meter,.progress-track').forEach(track=>{
      const fill=track.querySelector('i,.mip-progress__fill,.progress-fill');
      if(fill){
        fill.classList.add('mip-progress-loading');
        if(!fill.style.getPropertyValue('--mip-progress') && fill.style.width){
          fill.style.setProperty('--mip-progress',fill.style.width);
        }
      }
    });
  }

  function transitionTo(callback){
    if(reduced || !document.startViewTransition){
      callback();
      document.documentElement.classList.add('mip-route-enter');
      window.setTimeout(()=>document.documentElement.classList.remove('mip-route-enter'),460);
      return;
    }
    document.startViewTransition(callback);
  }

  function boot(){
    const loader=ensurePageLoader();
    document.documentElement.classList.add('mip-runtime-ready','mip-route-enter');
    document.querySelectorAll('.mip-btn,.btn,.qad-btn').forEach(ensureDashes);
    document.querySelectorAll('[data-mip-tabs]').forEach(group=>{
      group.setAttribute('role','tablist');
      group.querySelectorAll('[data-tab]').forEach(tab=>tab.setAttribute('role','tab'));
    });
    prepareCards();
    prepareCharts();
    prepareProgress();
    requestAnimationFrame(()=>finishPageLoader(loader));
    window.setTimeout(()=>document.documentElement.classList.remove('mip-route-enter'),480);
  }

  document.addEventListener('keydown',event=>{
    const current=event.target.closest('[data-mip-tabs] [data-tab]');
    if(!current || !['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(event.key))return;
    const tabs=[...current.closest('[data-mip-tabs]').querySelectorAll('[data-tab]')];
    const direction=['ArrowRight','ArrowDown'].includes(event.key)?1:-1;
    const next=tabs[(tabs.indexOf(current)+direction+tabs.length)%tabs.length];
    setTabs(current.closest('[data-mip-tabs]'),next);next.focus();event.preventDefault();
  });

  document.addEventListener('click',event=>{
    const button=event.target.closest('.mip-btn,.btn,.qad-btn,[data-mip-button]');
    if(button && !button.disabled && !button.matches('.secondary,.link,.ghost,.danger,.qad-btn--secondary,.qad-btn--ghost,.qad-btn--link,.qad-btn--danger')) runButton(button);

    const nav=event.target.closest('.mip-nav-item,.nav-item,[data-mip-nav]');
    if(nav){
      const group=nav.closest('[data-mip-nav-group],.nav,.nav-items,.rail')||nav.parentElement;
      group?.querySelectorAll('.is-active,.active').forEach(el=>{if(el!==nav)el.classList.remove('is-active','active');});
      nav.classList.add('is-active','active','is-settling');
      window.setTimeout(()=>nav.classList.remove('is-settling'),360);
    }

    const toggle=event.target.closest('.mip-toggle,.qad-toggle,.toggle,[data-mip-toggle]');
    if(toggle){
      const on=!(toggle.classList.contains('is-on')||toggle.classList.contains('on'));
      toggle.classList.toggle('is-on',on);toggle.classList.toggle('on',on);
      toggle.setAttribute('aria-checked',String(on));
    }

    const tab=event.target.closest('[data-mip-tabs] [data-tab]');
    if(tab)setTabs(tab.closest('[data-mip-tabs]'),tab);

    const kpi=event.target.closest('[data-mip-kpi-tabs] .mip-kpi-tab');
    if(kpi){
      kpi.closest('[data-mip-kpi-tabs]').querySelectorAll('.mip-kpi-tab').forEach(el=>el.classList.toggle('is-active',el===kpi));
    }

    const checkbox=event.target.closest('.control-checkbox,.check');
    if(checkbox){
      checkbox.classList.toggle('is-checked');checkbox.classList.toggle('on');
      checkbox.setAttribute('aria-checked',String(checkbox.classList.contains('is-checked')||checkbox.classList.contains('on')));
    }
    const radio=event.target.closest('.control-radio,.radio');
    if(radio){
      const group=radio.closest('[role="radiogroup"],.state-stack,.control-card')||radio.parentElement;
      group?.querySelectorAll('.control-radio,.radio').forEach(el=>el.classList.remove('is-checked','on'));
      radio.classList.add('is-checked','on');radio.setAttribute('aria-checked','true');
    }
  });

  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot,{once:true});else boot();
  window.MIP=Object.assign(window.MIP||{},{boot,runButton,transitionTo,prepareCharts,prepareCards,prepareProgress});
})();