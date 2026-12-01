/* Editable Me universe framework. Trait analysis and later chapter rules are intentionally unassigned. */
(() => {
  const STAR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 1C13.4 8.6 15.4 10.6 23 12c-7.6 1.4-9.6 3.4-11 11C10.6 15.4 8.6 13.4 1 12c7.6-1.4 9.6-3.4 11-11Z"/></svg>';
  const LOCK = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="10" width="14" height="11" rx="3"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/></svg>';
  const brightness = [.18,.34,.54,.76,1], glow = [0,3,7,12,19];
  const keys = Object.keys(TRAITS), scores = Object.fromEntries(keys.map(k => [k,null]));
  const samples = {value:10,spark:30,depth:50,warmth:70,play:90,charm:50};
  const nebula = $('nebula'), world = $('nebulaWorld'), me = $('s-me'), universe = $('s-universe');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let view = 'companions', selectedTrait = null, preview = false, chapter = 0;
  let activeBond = null, meTop = 0, mapTop = 0, busy = false, transitionToken = 0;
  const viewport = $('nebulaViewport'), cameras = {companions:{x:0,y:0,z:.85},self:{x:0,y:0,z:.85}};
  const pointers = new Map();
  let inertiaFrame=0, gestureMoved=false, suppressClickUntil=0, lastPointerTime=0, velocity={x:0,y:0}, startPoint=null;
  const userName = () => me.querySelector('.pf-name').textContent.trim() || 'You';
  const initial = () => (userName()[0] || '?').toUpperCase();
  const tier = score => score == null ? 0 : Math.min(5,Math.floor(Math.max(0,score)/20)+1);
  function hydrateAvatars(){
    document.querySelectorAll('#s-me .acct-ava,#s-universe .acct-ava,#s-bond .acct-ava').forEach(el => {
      el.textContent = avatarSrc ? '' : initial();
      el.style.backgroundImage = avatarSrc ? `url("${avatarSrc}")` : '';
      el.style.backgroundSize = 'cover'; el.style.backgroundPosition = 'center';
    });
  }
  function contacts(){
    if (!signedIn) return [];
    let ledger = {}; try { ledger = JSON.parse(store.get('awww.relationships.v1') || '{}'); } catch {}
    return CHARACTERS.filter(c => isReal(c) && ((ledger?.[c.id]?.counts?.visit || 0) > 0 || matches.find(m => m.id === c.id)?.msgs.some(m => m.from === 'me')))
      .map(c => ({c,hearts:relationships.get(c.id).hearts}));
  }
  function paintDust(){
    const random = rng(119);
    $('nebulaDust').innerHTML = Array.from({length:500}, () => `<circle cx="${(random()*2000).toFixed(1)}" cy="${(random()*2000).toFixed(1)}" r="${(.35+random()*.65).toFixed(2)}" fill="#f9efff" opacity=".3" style="--delay:${(-random()*8).toFixed(1)}s"/>`).join('');
  }
  function paintPreview(){
    const list = contacts();
    const featured = [...list].sort((a,b) => b.hearts-a.hearts).slice(0,3);
    $('universePreviewNodes').innerHTML = featured.length
      ? featured.map(({c},i) => `<img class="preview-node at-${i}" src="${c.avatar}" alt="" draggable="false">`).join('')
      : [0,1,2].map(i => `<span class="preview-node at-${i}">${STAR}</span>`).join('');
    $('universePreviewCaption').textContent = list.length
      ? `${list.length} companion${list.length===1?'':'s'} in your orbit` : 'A space for your connections';
  }
  function enterUniverse(){
    if(!signedIn)return;
    meTop=me.scrollTop; mapTop=0; view='companions'; selectedTrait=null;
    history.replaceState({meUniverse:{view:'profile'}},'');
    history.pushState({meUniverse:{view:'companions'}},'');
    show('universe'); universe.scrollTop=0; render();
    $('universeExit').focus({preventScroll:true});
  }
  function returnToProfile(){
    activeBond=null; threadReturnTo=null; view='companions'; selectedTrait=null;
    show('me'); me.scrollTop=meTop;
    $('universeOpen').focus({preventScroll:true});
  }
  function paintCompanions(){
    const list = contacts();
    const placed=UniverseSpace.layout(list.map(({c,hearts})=>({id:c.id,c,hearts})));
    $('companionOrbits').innerHTML = placed.map(({c,hearts,radius,x,y},i) => {
      return `<button class="companion-orbit" data-companion="${c.id}" data-radius="${radius.toFixed(3)}" style="--x:${50+x/20};--y:${50+y/20};--delay:${-i*1.3}s;--float-time:${7+i*.7}s" aria-label="Your relationship with ${esc(firstName(c))}, ${hearts} Heartbeat"><span class="orbit-float"><img src="${c.avatar}" alt="" draggable="false"><strong>${esc(firstName(c))}</strong><small>${HEART_SVG}${hearts}</small></span></button>`;
    }).join('');
    const radii=[100,170,250,330,410,500,620,760,900];
    $('nebulaRings').innerHTML=radii.map(r=>`<circle cx="1000" cy="1000" r="${r}"/>`).join('');
    $('companionOrbits').inert = view === 'self';
    $('universeEmpty').hidden = !!list.length || view === 'self';
    $('universeCaption').textContent = view === 'self' ? (preview ? 'Preview · sample starlight, not an assessment' : 'Your traits are still taking shape. Tap a star.') : list.length ? `${list.length} companion${list.length===1?'':'s'} · Tap yourself to explore your vibe` : 'Tap yourself to discover your inner universe';
  }
  function paintTraits(){
    $('traitOrbits').innerHTML = keys.map((key,i) => {
      const angle = (-90+i*60)*Math.PI/180, score = (preview ? samples : scores)[key], level = tier(score);
      return `<button class="trait-orbit" data-trait="${key}" data-brightness="${level}" style="--x:${50+Math.cos(angle)*7};--y:${50+Math.sin(angle)*7};--light:${brightness[Math.max(0,level-1)]};--glow:${glow[Math.max(0,level-1)]}px;--enter-delay:${i*35}ms" aria-pressed="${selectedTrait===key}" aria-label="${TRAITS[key][1]}, ${level ? `brightness ${level} of 5${preview?', preview':''}` : 'not revealed yet'}"><span class="orbit-float" style="--delay:${-i*.7}s;--float-time:${8+i}s"><span class="trait-star">${STAR}</span><strong>${TRAITS[key][1]}</strong></span></button>`;
    }).join('');
    $('traitOrbits').inert = view !== 'self';
    const info = $('traitInsight'); info.hidden = !selectedTrait || view !== 'self';
    if (!info.hidden){
      const [,title,description] = TRAITS[selectedTrait], level = tier((preview?samples:scores)[selectedTrait]);
      info.innerHTML = `<h3>${title}</h3><p>${description}</p><div class="brightness-scale" aria-label="Five star brightness levels">${brightness.map((b,i) => `<span style="opacity:${b};filter:drop-shadow(0 0 ${glow[i]}px var(--accent-text))">${STAR}</span>`).join('')}</div><small>${level ? `${preview?'Preview · ':''}Starlight ${level} of 5` : 'Not revealed yet · Your conversations will help this star take shape.'}</small>`;
    }
  }
  function paintChapters(){
    $('chapterTrack').innerHTML = Array.from({length:4},(_,i) => `<button class="chapter" data-chapter="${i}" aria-expanded="${chapter===i}" aria-controls="chapterPanel"><small><span>0${i+1} · ${i?'Locked':'Open'}</span>${i?LOCK:STAR}</small><strong>${i?'Chapter 0'+(i+1):'Who you are'}</strong></button>`).join('');
    $('chapterPanel').innerHTML = chapter === 0 ? '<h3>Who you are</h3><p>Your story is still taking shape. Every conversation is a chance to discover a little more of yourself.</p>' : `<h3>Chapter 0${chapter+1}</h3><p>A new part of your story will open as you grow. For now, this chapter is waiting for you.</p>`;
  }
  function render(){
    const vip = signedIn && !!premium;
    $('meMembership').textContent = vip ? 'Premium' : 'Free Plan';
    $('meMembership').classList.toggle('vip',vip);
    if (!signedIn){ cameras.companions={x:0,y:0,z:.85};cameras.self={x:0,y:0,z:.85}; view='companions'; selectedTrait=null; activeBond=null; preview=false; }
    nebula.classList.toggle('is-self',view==='self');
    $('nebulaSelf').setAttribute('aria-expanded',view==='self');
    $('nebulaSelf').setAttribute('aria-label',view==='self'?'Back to your companions':'Explore your six traits');
    $('nebulaBack').hidden=view!=='self';
    $('nebulaTitle').textContent=view==='self'?'Your inner universe':'Your companions';
    $('starlightPreview').hidden=view!=='self';
    $('starlightPreview').textContent=preview?'Back to my starlight':'Preview starlight';
    $('starlightPreview').setAttribute('aria-pressed',preview);
    paintPreview(); paintCompanions(); paintTraits(); hydrateAvatars(); applyCamera();
  }
  function setView(next,push=true){
    if (!signedIn || busy) return;
    if (push){
      if(next==='companions' && history.state?.meUniverse?.view==='self'){ history.back(); return; }
      history.replaceState({meUniverse:{view}},'');
      history.pushState({meUniverse:{view:next}},'');
    }
    stopGestures(); view=next; if(view!=='self')selectedTrait=null; applyCamera();
    // Preserve orbit nodes during the switch so their positions can animate inward.
    nebula.classList.toggle('is-self',view==='self');
    $('companionOrbits').inert=view==='self';$('traitOrbits').inert=view!=='self';
    $('nebulaSelf').setAttribute('aria-expanded',view==='self');
    $('nebulaSelf').setAttribute('aria-label',view==='self'?'Back to your companions':'Explore your six traits');
    $('nebulaTitle').textContent=view==='self'?'Your inner universe':'Your companions';
    $('nebulaBack').hidden=view!=='self';$('starlightPreview').hidden=view!=='self';
    $('traitInsight').hidden=!selectedTrait||view!=='self';
    $('universeEmpty').hidden=contacts().length>0||view==='self';
    $('universeCaption').textContent=view==='self'?(preview?'Preview · sample starlight, not an assessment':'Your traits are still taking shape. Tap a star.'):`${contacts().length} companions · Tap yourself to explore your vibe`;
    if(view==='companions')$('nebulaSelf').focus({preventScroll:true});
  }
  async function zoomToCompanion(cid){
    if(busy || !signedIn)return;
    stopGestures(); busy=true; const token=++transitionToken;
    mapTop=universe.scrollTop;
    const button=$('companionOrbits').querySelector(`[data-companion="${cid}"]`);
    const origin=button?`${button.style.getPropertyValue('--x')}% ${button.style.getPropertyValue('--y')}%`:'50% 50%';
    world.style.transformOrigin=origin;
    if(!motion.matches){
      const animation=world.animate([{transform:'scale(1)',opacity:1},{transform:'scale(1.9)',opacity:0}],{duration:420,easing:'cubic-bezier(.22,.8,.3,1)',fill:'forwards'});
      await animation.finished.catch(()=>{});
    }
    if(token!==transitionToken || !signedIn || !universe.classList.contains('on')){busy=false;world.getAnimations().forEach(a=>a.cancel());return;}
    busy=false;openBond(cid,true);
  }
  function stageIcon(kind,color){
    if(kind==='moon')return `<path d="M7-13a14 14 0 1 0 9 20A13 13 0 0 1 7-13" fill="${color}"/>`;
    if(kind==='star')return `<path d="m0-15 5 9 11 2-8 8 2 11-10-5-10 5 2-11-8-8 11-2Z" fill="${color}"/>`;
    return `<path d="M0-5C-14-22-24 1-8 4c-10 17 14 23 12 6C21 19 23-6 8-4c8-17-15-20-8-1Z" fill="${color}"/>`;
  }
  function paintBond(cid){
    const c=byId(cid),s=relationships.get(cid),level=RelationshipRules.level(s.hearts),closer=level.number>=2;
    const progress=Math.min(1,s.hearts/RelationshipRules.closerAt),pct=Math.round(progress*100);
    $('bondContent').innerHTML=`<header class="bond-top"><button class="back" id="bondBack" aria-label="Back to your universe"><svg class="i" viewBox="0 0 24 24"><path d="m15 18-6-6 6-6"/></svg></button></header><div class="bond-hero"><div class="bond-pair"><span class="acct-ava" aria-label="Your avatar"></span><img src="${c.avatar}" alt="${esc(c.name)}"></div><h1>You & ${esc(firstName(c))}</h1><strong class="bond-score">${s.hearts}</strong><span class="bond-score-label">Heartbeat</span></div>
      <div class="bond-journey" role="progressbar" aria-label="${closer?'Closer reached':'Progress to Closer'}" aria-valuemin="0" aria-valuemax="300" aria-valuenow="${Math.min(300,s.hearts)}"><svg viewBox="0 0 380 160" aria-hidden="true"><defs><linearGradient id="bondArc"><stop stop-color="#94d5ee"/><stop offset="1" stop-color="#8adbc6"/></linearGradient><filter id="bondGlow"><feGaussianBlur stdDeviation="4"/></filter></defs><path d="M30 35 Q190 160 350 35" stroke="#ffffff10" stroke-width="2" fill="none"/><path d="M30 35 Q190 160 350 35" pathLength="100" stroke="url(#bondArc)" stroke-dasharray="${progress*50} 100" stroke-width="3" fill="none" stroke-linecap="round"/>
      <g transform="translate(30 35)">${stageIcon('flower','#94d5ee')}<text class="journey-label journey-active" y="38">Be friend</text></g><g transform="translate(190 98)"><g opacity="${closer?.65:.12}" filter="url(#bondGlow)">${stageIcon('star','#8adbc6')}</g><g opacity="${closer?1:.35}">${stageIcon('star','#8adbc6')}</g><text class="journey-label${closer?' journey-active':''}" y="39">Closer</text></g><g transform="translate(350 35)">${stageIcon('moon','#514a61')}<text class="journey-label" x="-10" y="38">To come</text></g></svg></div>
      <p class="bond-progress">${closer?'Lv2 · Closer reached':`${pct}% · ${300-s.hearts} to Closer`}</p>
      <ol class="bond-timeline"><li class="bond-stage reached"><span class="bond-range">0–299 Heartbeat</span><div class="bond-stage-card"><h2>Be friend</h2><p>Every little hello is part of your story.</p></div></li><li class="bond-stage${closer?' reached':''}"><span class="bond-range">300+ Heartbeat</span><div class="bond-stage-card"><h2>Closer</h2><p>${closer?'A new chapter, as you grow closer.':'A little more time together. This chapter is waiting to open.'}</p></div></li><li class="bond-stage"><span class="bond-range">A future milestone</span><div class="bond-stage-card"><h2>A chapter to come</h2><p>Your next chapter is still unwritten.</p></div></li></ol>
      <div class="bond-actions"><button id="bondChat" class="btn amber">Chat with ${esc(firstName(c))}</button><button id="bondRules">How Heartbeat grows</button></div>`;
    hydrateAvatars();
    $('bondBack').onclick=()=>history.state?.meUniverse?.view==='bond'?history.back():returnToMap();
    $('bondRules').onclick=()=>openRelationshipDrawer(cid);
    $('bondChat').onclick=()=>{
      if(!matches.some(m=>m.id===cid))matches.unshift(seedThread(c));
      history.pushState({meUniverse:{view:'chat',cid}},'');
      openThread(cid,{from:'bond',id:cid});
    };
  }
  function openBond(cid,push=true){
    if(!signedIn || !contacts().some(item=>item.c.id===cid))return;
    if(push){
      history.replaceState({meUniverse:{view}},'');
      history.pushState({meUniverse:{view:'bond',cid}},'');
    }
    activeBond=cid;paintBond(cid);show('bond');$('s-bond').scrollTop=0;
    $('bondBack').focus({preventScroll:true});
  }
  function returnToMap(next='companions'){
    const cid=activeBond; activeBond=null;threadReturnTo=null;view=next;
    show('universe');universe.scrollTop=mapTop;
    world.getAnimations().forEach(a=>a.cancel());
    if(cid && !motion.matches)world.animate([{transform:'scale(1.9)',opacity:0},{transform:'scale(1)',opacity:1}],{duration:440,easing:'cubic-bezier(.22,.8,.3,1)'});
    const focus=cid?$('companionOrbits').querySelector(`[data-companion="${cid}"]`):$('nebulaSelf');focus?.focus({preventScroll:true});
  }
  function handlePopState(event){
    const state=event.state?.meUniverse;
    if(event.state?.exploreChat || event.state?.companionProfile || threadReturnTo?.from==='discover')return false;
    if(!state){
      if(activeBond || (view==='self' && universe.classList.contains('on')) || threadReturnTo?.from==='bond'){returnToMap();return true;}
      return false;
    }
    if(!signedIn){view='companions';show('me');return true;}
    if(state.view==='profile')returnToProfile();
    else if(state.view==='bond')openBond(state.cid,false);
    else if(state.view==='chat'){
      const c=byId(state.cid);if(!c)return false;
      if(!matches.some(m=>m.id===c.id))matches.unshift(seedThread(c));
      openThread(c.id,{from:'bond',id:c.id});
    }else if(activeBond || $('s-bond').classList.contains('on') || threadReturnTo?.from==='bond')returnToMap(state.view);
    else {show('universe');setView(state.view,false);}
    return true;
  }
  function applyCamera(){
    const rect=viewport.getBoundingClientRect(); if(!rect.width||!rect.height)return;
    const c=cameras[view]=UniverseSpace.limit(cameras[view],rect.width,rect.height);
    $('nebulaCamera').style.transform=`translate(${c.x}px,${c.y}px) scale(${c.z})`;
    nebula.style.setProperty('--node-scale',1/c.z);
    $('universeZoomLabel').textContent=Math.round(c.z*100)+'%';
    $('universeZoomOut').disabled=c.z<=UniverseSpace.MIN;
    $('universeZoomIn').disabled=c.z>=UniverseSpace.MAX;
  }
  function stopGestures(){
    cancelAnimationFrame(inertiaFrame);inertiaFrame=0;
    for(const [id,p] of pointers){try{p.target.releasePointerCapture(id);}catch{}}
    pointers.clear();velocity={x:0,y:0};viewport.classList.remove('is-dragging');
  }
  function point(event){const r=viewport.getBoundingClientRect();return {x:event.clientX-r.left-r.width/2,y:event.clientY-r.top-r.height/2};}
  function center(){stopGestures();cameras[view]={x:0,y:0,z:.85};applyCamera();}
  function zoom(factor,at={x:0,y:0}){stopGestures();cameras[view]=UniverseSpace.zoomAt(cameras[view],cameras[view].z*factor,at);applyCamera();}
  viewport.addEventListener('pointerdown',event=>{
    if(busy || (event.pointerType==='mouse' && event.button!==0))return;
    cancelAnimationFrame(inertiaFrame);inertiaFrame=0;
    if(!pointers.size){gestureMoved=false;startPoint=point(event);velocity={x:0,y:0};}
    else gestureMoved=true;
    pointers.set(event.pointerId,{...point(event),target:event.target});
    event.target.setPointerCapture(event.pointerId);lastPointerTime=performance.now();
  });
  viewport.addEventListener('pointermove',event=>{
    if(!pointers.has(event.pointerId))return;
    const before=[...pointers.values()].slice(0,2),previous=cameras[view],now=performance.now();
    const p=point(event);pointers.set(event.pointerId,{...p,target:pointers.get(event.pointerId).target});
    const after=[...pointers.values()].slice(0,2);
    if(pointers.size>1 || Math.hypot(p.x-startPoint.x,p.y-startPoint.y)>6)gestureMoved=true;
    if(!gestureMoved)return;
    event.preventDefault();viewport.classList.add('is-dragging');
    cameras[view]=UniverseSpace.gesture(previous,before,after);applyCamera();
    const dt=Math.max(8,now-lastPointerTime);
    velocity=pointers.size===1?{x:Math.max(-2,Math.min(2,(cameras[view].x-previous.x)/dt)),y:Math.max(-2,Math.min(2,(cameras[view].y-previous.y)/dt))}:{x:0,y:0};
    lastPointerTime=now;
  });
  function finishPointer(event){
    if(!pointers.has(event.pointerId))return;
    const p=pointers.get(event.pointerId);pointers.delete(event.pointerId);
    try{p.target.releasePointerCapture(event.pointerId);}catch{}
    if(gestureMoved || event.type==='pointercancel')suppressClickUntil=performance.now()+450;
    if(pointers.size){velocity={x:0,y:0};return;}
    viewport.classList.remove('is-dragging');
    if(event.type==='pointercancel' || motion.matches || !gestureMoved || performance.now()-lastPointerTime>90)return;
    let last=performance.now();
    const coast=now=>{
      const dt=Math.min(32,now-last);last=now;
      velocity.x*=Math.pow(.90,dt/16);velocity.y*=Math.pow(.90,dt/16);
      const before=cameras[view];cameras[view]={...before,x:before.x+velocity.x*dt,y:before.y+velocity.y*dt};applyCamera();
      if(cameras[view].x===before.x)velocity.x=0;if(cameras[view].y===before.y)velocity.y=0;
      if(Math.hypot(velocity.x,velocity.y)>.015)inertiaFrame=requestAnimationFrame(coast);else inertiaFrame=0;
    };
    inertiaFrame=requestAnimationFrame(coast);
  }
  viewport.addEventListener('pointerup',finishPointer);
  viewport.addEventListener('pointercancel',finishPointer);
  viewport.addEventListener('lostpointercapture',event=>{if(pointers.has(event.pointerId))finishPointer({pointerId:event.pointerId,type:'pointercancel'});});
  viewport.addEventListener('click',event=>{if(performance.now()<suppressClickUntil){event.preventDefault();event.stopImmediatePropagation();}},true);
  viewport.addEventListener('dragstart',event=>event.preventDefault());
  viewport.addEventListener('wheel',event=>{
    event.preventDefault();
    if(event.ctrlKey||event.metaKey)zoom(Math.exp(-event.deltaY*.006),point(event));
    else{stopGestures();cameras[view].x-=event.deltaX;cameras[view].y-=event.deltaY;applyCamera();}
  },{passive:false});
  viewport.addEventListener('keydown',event=>{
    const directions={ArrowLeft:[60,0],ArrowRight:[-60,0],ArrowUp:[0,60],ArrowDown:[0,-60]};
    if(directions[event.key]){event.preventDefault();stopGestures();const [x,y]=directions[event.key];cameras[view].x+=x;cameras[view].y+=y;applyCamera();}
    else if(['+','=','-','Home'].includes(event.key)){event.preventDefault();if(event.key==='Home')center();else zoom(event.key==='-'?1/1.2:1.2);}
  });
  $('universeZoomOut').onclick=()=>zoom(1/1.2);
  $('universeZoomIn').onclick=()=>zoom(1.2);
  $('universeCenter').onclick=center;
  new ResizeObserver(()=>applyCamera()).observe(viewport);
  $('nebulaSelf').onclick=()=>setView(view==='self'?'companions':'self');
  $('nebulaBack').onclick=()=>setView('companions');
  $('companionOrbits').onclick=event=>{const el=event.target.closest('[data-companion]');if(el)zoomToCompanion(el.dataset.companion);};
  $('traitOrbits').onclick=event=>{const el=event.target.closest('[data-trait]');if(!el)return;selectedTrait=selectedTrait===el.dataset.trait?null:el.dataset.trait;paintTraits();$('traitOrbits').querySelector(`[data-trait="${el.dataset.trait}"]`)?.focus({preventScroll:true});};
  $('starlightPreview').onclick=()=>{preview=!preview;render();};
  $('universeExplore').onclick=()=>{meetMode='discover';show('discover');};
  $('universeOpen').onclick=enterUniverse;
  $('universeExit').onclick=()=>{
    if(history.state?.meUniverse?.view==='self'){history.go(-2);return;}
    if(history.state?.meUniverse?.view==='companions'){history.back();return;}
    returnToProfile();
  };
  $('chapterTrack').onclick=event=>{const el=event.target.closest('[data-chapter]');if(!el)return;chapter=+el.dataset.chapter;const left=$('chapterTrack').scrollLeft;paintChapters();$('chapterTrack').scrollLeft=left;$('chapterTrack').querySelector(`[data-chapter="${chapter}"]`).focus({preventScroll:true});};
  window.MeUniverse={render,handlePopState,onScreen(tab){if(tab!=='universe'){++transitionToken;busy=false;stopGestures();world.getAnimations().forEach(a=>a.cancel());}else applyCamera();},
    setTraitScores(next){for(const k of keys)scores[k]=Number.isFinite(next[k])?Math.min(100,Math.max(0,next[k])):null;preview=false;render();}};
  paintDust();paintChapters();render();
})();
