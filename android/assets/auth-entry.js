/* These flows simulate authentication only. No OAuth request or email is sent. */
(() => {
  const flow=AuthPreview.create();
  let step='welcome', email='';
  const error=$('authError'), terms=$('authTerms');
  const consentHint = $('authConsentHint');
  const previewNote = $('authPreviewNote');
  let shakeAnimation;

  function clearError() {
    error.hidden = true;
    consentHint.hidden = true;
    previewNote.hidden = false;
    terms.removeAttribute('aria-invalid');
    terms.removeAttribute('aria-describedby');
    shakeAnimation?.cancel();
    $('authEmail').removeAttribute('aria-invalid');
    $('authCode').removeAttribute('aria-invalid');
  }
  function fail(message,field){
    error.textContent=message;error.hidden=false;
    if(field){field.setAttribute('aria-invalid','true');field.focus({preventScroll:true})}
  }
  function consent() {
    if (terms.checked) return true;
    previewNote.hidden = true;
    consentHint.hidden = false;
    terms.setAttribute('aria-invalid', 'true');
    terms.setAttribute('aria-describedby', 'authConsentHint');
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      shakeAnimation?.cancel();
      shakeAnimation = terms.animate(
        [0, -4, 4, -3, 2, 0].map(x => ({transform: `translateX(${x}px)`})),
        {duration: 320, easing: 'ease-in-out'}
      );
    }
    return false;
  }
  function tick(){
    const seconds=flow.remaining(email);
    $('authResend').disabled=seconds>0;
    $('authResend').textContent=seconds?`Resend in ${seconds}s`:'Resend code';
  }
  function view(next){
    step=next;clearError();
    $('authWelcome').hidden=next!=='welcome';$('authEmailForm').hidden=next!=='email';$('authCodeForm').hidden=next!=='code';
    $('authBack').hidden=next==='welcome';
    $('authBack').setAttribute('aria-label',next==='code'?'Back to email':'Back to login methods');
    const heading = $('authHeading');
    heading.hidden = next === 'welcome';
    heading.textContent = {welcome:'', email:'What’s your email?', code:'Check your inbox.'}[next];
    const lead=$('authLead');
    lead.hidden = next === 'welcome';
    lead.textContent=next==='email'?'We’ll send you a code to sign in or create your account.':'';
    if(next==='code'){const name=document.createElement('strong');name.textContent=email;lead.replaceChildren('Code for ',name)}
    $('authPreviewNote').textContent=next==='code'?`Preview code: ${AuthPreview.CODE} · No email is sent.`:next==='email'?'Preview mode · no email will be sent.':'Preview mode · no real account is connected.';
    document.querySelector('.auth-body').scrollTop=0; tick();
  }
  function complete(provider){
    const identity = provider === 'Email' ? email : provider;
    const initialName = provider === 'Email' ? email.split('@')[0] : 'Maya';
    reset();
    FirstEntry.start(identity, initialName, () => {
      setPreviewAccount($('previewAccount').value);
      show('meet');
    });
  }
  function reset(){flow.reset();email='';terms.checked=false;$('authEmailForm').reset();$('authCodeForm').reset();view('welcome')}
  $('authEmailStart').onclick = () => {
    clearError();
    if (consent()) view('email');
  };
  $('authBack').onclick=()=>view(step==='code'?'email':'welcome');
  $('authChangeEmail').onclick=()=>view('email');
  document.querySelectorAll('[data-auth-provider]').forEach(button=>button.onclick=()=>{
    clearError();if(consent())complete(button.dataset.authProvider);
  });
  $('authEmail').addEventListener('input',()=>{
    clearError();if($('authEmail').value.trim().toLowerCase()!==email)flow.invalidate();
  });
  $('authCode').addEventListener('input',clearError);
  terms.addEventListener('change',clearError);
  $('authEmailForm').onsubmit=event=>{
    event.preventDefault();clearError();
    if (!consent()) return;
    const input=$('authEmail');
    if(!input.validity.valid || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.value.trim())){fail('Enter a valid email address.',input);return}
    const result=flow.issue(input.value);
    if(!result.ok){fail(result.reason==='cooldown'?`Please wait ${result.seconds}s before requesting another code.`:'Enter a valid email address.',input);return}
    email=input.value.trim().toLowerCase();$('authCode').value='';view('code');
  };
  $('authResend').onclick=()=>{
    clearError();if(!consent() || flow.remaining(email)>0)return;
    flow.issue(email);$('authCode').value='';tick();
    $('authPreviewNote').textContent=`Preview code refreshed: ${AuthPreview.CODE} · No email is sent.`;
  };
  $('authCodeForm').onsubmit=event=>{
    event.preventDefault();clearError();if(!consent())return;
    const result=flow.verify($('authCode').value.trim());
    if(!result.ok){fail({missing:'Please request a new code for this email.',expired:'This preview code expired. Request a new code.',format:'Enter the 6-digit verification code.',code:'That code doesn’t match. Please try again.'}[result.reason],$('authCode'));return}
    complete('Email');
  };
  document.querySelectorAll('[data-auth-legal]').forEach(button=>button.onclick=()=>{
    clearError();
    fail(`${button.dataset.authLegal} is not included in this preview. The final document will open here.`);
  });
  setInterval(()=>{if(!signedIn && step==='code')tick()},1000);
  window.AuthEntry={reset};view('welcome');
})();
