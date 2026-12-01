/* Ardot 02 Pages: required authentication, two membership states and one recharge drawer. */
(() => {
  const drawer = $('staminaDrawer'), form = $('authForm');
  let authMode = 'signin', drawerReason = null, returnFocus = null;
  // Reuse the same configured packs, consent and checkout handlers as Lounge.
  drawer.append($('s-stamina').querySelector('.pad'));
  drawer.querySelector('.pad').insertAdjacentHTML('afterbegin','<div class="sheet-handle" aria-hidden="true"></div>');
  const title = drawer.querySelector('h1'); title.id='staminaTitle'; title.textContent='Buy stamina';
  $('stBack').innerHTML='×'; $('stBack').setAttribute('aria-label','Close stamina purchase');
  drawer.querySelector('.st-head').insertAdjacentHTML('afterend','<p id="staminaBalance"></p><div id="staminaUpsell"><p>Premium includes 6,000 st every month.</p><button id="staminaUpgrade">Explore Premium</button></div>');
  drawer.querySelector('.st-lead').textContent='Choose a pack · Top-ups valid for 31 days';
  $('stCheckout').insertAdjacentHTML('beforebegin','<p id="staminaError" class="stamina-error" role="alert" hidden></p>');
  drawer.querySelector('.pad').insertAdjacentHTML('beforeend','<p class="stamina-demo-note">Demo purchase · no payment taken.<br>Return to your action when you’re ready.</p>');
  $('s-meet').querySelector('.meet-toolbar').append($('guestPremium'));

  function refresh() {
    const vip = signedIn && !!premium;
    $('previewLogin').disabled = !signedIn;
    $('guestPremium').hidden = vip;
    $('mePlanCard').classList.toggle('premium',vip);
    $('mePlanName').textContent = vip ? 'Premium' : 'Free plan';
    const current = subscription || {cycle:'monthly',renewsAt:AccountPolicy.renewAt('monthly')};
    const cycle = {monthly:'Monthly',quarterly:'Quarterly',yearly:'Yearly'}[current.cycle];
    $('mePlanDetail').textContent = vip ? `${cycle} · Renews ${new Date(current.renewsAt).toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'})}` : 'Upgrade for 6,000 st every month';
    $('mePlanAction').textContent = vip ? 'View plan' : 'Upgrade to Premium';
    $('staminaUpsell').hidden = vip;
    $('staminaBalance').textContent = `Balance · ${stamina.toLocaleString('en-US')} st${drawerReason?.cost ? ` / ${drawerReason.label} needs ${drawerReason.cost.toLocaleString('en-US')}` : ''}`;
  }
  function setAuthMode(mode) {
    authMode=mode;
    const registering=mode==='register';
    document.querySelectorAll('[data-auth]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.auth===mode));
    $('authSubmit').textContent=registering?'Create account':'Sign in';
    $('authLead').textContent=registering?'Create your account to start your story.':'Sign in to meet your companions.';
    $('authConsent').hidden=!registering; $('authTerms').required=registering;
  }
  function lock() {
    document.querySelectorAll('#app dialog[open]').forEach(d=>d.close());
    signedIn=false;
    $('app').classList.remove('meet-signed-in');
    show('auth');
    profileReading=null; threadReturnTo=null;
    $('lightbox').classList.remove('on');
    document.querySelectorAll('#app video,#app audio').forEach(media=>media.pause());
    history.replaceState(null,'');
    form.reset(); setAuthMode('signin');
    syncStamina(); renderMe();
    $('s-auth').scrollTop=0;
  }
  function openStamina(reason=null) {
    if (!signedIn){ show('auth'); return; }
    if (drawer.open) return;
    drawerReason=reason; returnFocus=document.activeElement;
    $('stAgree').checked=false; $('stCheckout').disabled=false; $('staminaError').hidden=true;
    selectPack(pack); refresh();
    document.querySelectorAll('#app video').forEach(video=>video.pause());
    drawer.showModal(); drawer.scrollTop=0;
    $('stBack').focus({preventScroll:true});
  }
  function closeStamina() { if(drawer.open) drawer.close(); }
  drawer.addEventListener('close',()=>{
    drawerReason=null;
    if (signedIn && returnFocus?.isConnected) returnFocus.focus({preventScroll:true});
    returnFocus=null; resumeMeetVideo();
  });
  drawer.addEventListener('click',event=>{
    const box=drawer.getBoundingClientRect();
    if(event.target===drawer && (event.clientY<box.top || event.clientY>box.bottom || event.clientX<box.left || event.clientX>box.right))closeStamina();
  });
  let dragStart=null;
  const handle=drawer.querySelector('.sheet-handle');
  handle.onpointerdown=e=>{dragStart=e.clientY;handle.setPointerCapture(e.pointerId)};
  handle.onpointerup=e=>{if(dragStart!=null && e.clientY-dragStart>60)closeStamina();dragStart=null};
  handle.onpointercancel=()=>{dragStart=null};
  $('stAgree').addEventListener('change',()=>{$('staminaError').hidden=true});
  $('staminaUpgrade').onclick=()=>{closeStamina();show('shop')};
  $('mePlanAction').onclick=()=>show(premium?'plans':'shop');
  $('meBuyStamina').onclick=()=>openStamina();
  $('mePurchaseRecords').onclick=()=>show('records');
  $('previewLogin').onclick=lock;
  document.querySelectorAll('[data-auth]').forEach(button=>button.onclick=()=>setAuthMode(button.dataset.auth));
  form.addEventListener('submit',event=>{
    event.preventDefault();
    if(!form.reportValidity())return;
    // Sample credentials are deliberately never sent, stored or logged.
    const state=authMode==='register'?'free':$('previewAccount').value;
    form.reset(); setPreviewAccount(state); show('meet');
    toast(authMode==='register'?'Demo account created. No real account was registered.':'Signed in to the demo.');
  });
  window.AuthCommerce={openStamina,closeStamina,refresh,lock};
  refresh();
})();
