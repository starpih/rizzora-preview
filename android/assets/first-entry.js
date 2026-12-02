/* Profile setup artwork and accessible controls. Stars and edges remain vector overlays. */
(() => {
  const SIGNS = {
    Aries:['Mar 21 – Apr 19','courageous','quick to begin',[[18,65],[31,53],[48,48],[63,39],[76,22],[86,27]],[[0,1,2,3,4,5]]],
    Taurus:['Apr 20 – May 20','grounded','steady when it counts',[[10,18],[35,40],[51,59],[64,48],[80,28],[90,12]],[[0,1,2,3,4,5]]],
    Gemini:['May 21 – Jun 20','curious','always looking for the next question',[[24,16],[69,16],[37,42],[64,38],[29,75],[78,69]],[[0,2,4],[1,3,5],[2,3],[0,1]]],
    Cancer:['Jun 21 – Jul 22','caring','good at noticing the little things',[[45,16],[51,31],[51,49],[32,64],[16,81],[76,77]],[[0,1,2,3,4],[2,5]]],
    Leo:['Jul 23 – Aug 22','radiant','unafraid to be seen',[[24,68],[16,43],[33,27],[48,35],[60,56],[88,65]],[[0,1,2,3,4,5,0]]],
    Virgo:['Aug 23 – Sep 22','thoughtful','careful with the details',[[20,42],[39,41],[52,31],[69,18],[57,60],[74,83]],[[0,1,2,3],[1,4,5]]],
    Libra:['Sep 23 – Oct 22','gracious','drawn to balance',[[23,26],[56,18],[74,47],[38,48],[15,74],[83,81]],[[0,1,2,3,0],[3,4],[2,5]]],
    Scorpio:['Oct 23 – Nov 21','perceptive','drawn to what goes unspoken',[[19,21],[35,29],[50,44],[59,66],[78,76],[90,49]],[[0,1,2,3,4,5]]],
    Sagittarius:['Nov 22 – Dec 21','adventurous','ready to look beyond the familiar',[[12,50],[35,28],[59,32],[74,52],[58,73],[28,72]],[[0,1,2,3,4,5,0],[1,5],[2,4]]],
    Capricorn:['Dec 22 – Jan 19','warm-hearted','quietly determined',[[12,29],[29,46],[44,70],[65,66],[88,28],[66,39]],[[0,1,2,3,4,5,0]]],
    Aquarius:['Jan 20 – Feb 18','independent','fond of a different perspective',[[12,43],[30,22],[44,31],[57,51],[70,38],[89,72]],[[0,1,2,3,4],[3,5]]],
    Pisces:['Feb 19 – Mar 20','imaginative','open to possibility',[[16,24],[28,37],[50,65],[68,51],[79,37],[86,17]],[[0,1,2,3,4,5]]],
    Unknown:['Birthday not set','curious','still writing your story',[[15,52],[31,28],[51,42],[68,20],[86,44],[73,72]],[[0,1,2,3,4,5]]]
  };
  const camera='<svg viewBox="0 0 32 32" fill="none" aria-hidden="true"><path d="M6 9.5h4.5l2.1-3h6.8l2.1 3H26a3 3 0 0 1 3 3v12a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3v-12a3 3 0 0 1 3-3Z" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><circle cx="16" cy="18.5" r="4.5" stroke="currentColor" stroke-width="2"/></svg>';
  const moon='<svg viewBox="0 0 64 64" fill="none" aria-hidden="true"><defs><linearGradient id="setupMoon" x2="1" y2="1" gradientUnits="objectBoundingBox"><stop stop-color="#fff1ac"/><stop offset="1" stop-color="#edaf57"/></linearGradient></defs><path d="M35 8c13 4 20 14 20 25a23 23 0 0 1-44 10c5 4 14 6 20 2 13-6 17-24 4-37Z" fill="url(#setupMoon)"/><path d="M14 19v8m-4-4h8M49 8v6m-3-3h6" stroke="#e9b8da" stroke-linecap="round" opacity=".8"/></svg>';
  const axes={
    Woman:'<circle cx="15.5" cy="12" r="7" fill="#a346a7"/><path d="M15.5 19v9m-4.5-4h9" stroke="#e9a0cb"/><path d="M11.5 10a4.3 4.3 0 0 1 6-2" stroke="#efa4c9" opacity=".85"/>',
    Man:'<circle cx="13.5" cy="18" r="7" fill="#7066ac"/><path d="m19 12 8-8m-7 0h7v7" stroke="#b0a8e6"/><path d="M10 16a4.3 4.3 0 0 1 6-2" stroke="#b0a8e6"/>',
    'Non-binary':'<circle cx="16" cy="22" r="6.8" fill="#8461ab" stroke="#b999d7"/><path d="M16 4v8m-3.5-6 7 4m0-4-7 4" stroke="#dba3d3"/>',
    'Prefer not to say':'<path d="M16 3.8 27 8v7.2c0 6.3-4.7 10.6-11 13.3-6.3-2.7-11-7-11-13.3V8L16 3.8Z" fill="#936f9b" stroke="#d3a8c9"/><path d="M16 4v23.8c5.7-2.6 10.6-6.8 10.6-12.5V8L16 4Z" fill="#b588ac" opacity=".65"/><path d="M12 15.5h8" stroke="#f0cade"/>'
  };
  const icon=name=>'<svg width="48" height="48" viewBox="0 0 32 32" fill="none" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+axes[name]+'</svg>';
  let seed=1813;
  const random=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
  const skyDots=Array.from({length:52},(_,i)=>{
    const x=3+random()*164, y=3+random()*86, radius=.20+random()*.50;
    return `<circle class="setup-ambient" cx="${x.toFixed(2)}" cy="${y.toFixed(2)}" r="${radius.toFixed(2)}" style="--delay:-${(i%11)*.59}s;--period:${3+i%5}s"/>`;
  }).join('');
  function sky(sign){
    const [name,range]=sign||[];
    const map=SIGNS[name];
    const pts=map?.[3]?.map(([x,y])=>[x*1.18+26,y*.76+7]);
    const lines=pts?map[4].flatMap(chain=>chain.slice(1).map((p,i)=>[pts[chain[i]],pts[p]])):[];
    return `<svg class="setup-sky-drawing" viewBox="0 0 170 92" aria-hidden="true">
      <g class="setup-ambient-field">${skyDots}</g>${lines.map(([[x1,y1],[x2,y2]],i)=>{
        const length=Math.ceil(Math.hypot(x2-x1,y2-y1)*100)/100+.01;
        return `<line class="setup-star-line" x1="${x1}" x2="${x2}" y1="${y1}" y2="${y2}" style="--edge-length:${length.toFixed(2)};--delay:${i*55}ms"/>`;
      }).join('')}
      ${(pts||[]).map(([x,y],i)=>`<g class="setup-star" style="--delay:-${i*.49}s"><circle cx="${x}" cy="${y}" r="3.4" class="setup-star-glow"/><circle cx="${x}" cy="${y}" r="1.28"/></g>`).join('')}</svg>
      ${map?`<div class="setup-sign-copy"><strong>${name}</strong><small>${range}</small><p>Often described as ${map[1]} and ${map[2]}. Your own story is still yours to write.</p></div>`:''}`;
  }
  function avatarImage(file){
    if(!file||!/^image\/(png|jpeg|webp|heic|heif|avif)$/.test(file.type)||file.size>24e6)return Promise.reject(Error('Choose a photo under 24 MB in a supported image format.'));
    return new Promise((resolve,reject)=>{
      const url=URL.createObjectURL(file),img=new Image();
      img.onload=()=>{
        try{
          const canvas=document.createElement('canvas'),size=Math.min(512,img.naturalWidth,img.naturalHeight);
          canvas.width=canvas.height=size;
          const edge=Math.min(img.naturalWidth,img.naturalHeight);
          if(!edge)throw Error();
          canvas.getContext('2d').drawImage(img,(img.naturalWidth-edge)/2,(img.naturalHeight-edge)/2,edge,edge,0,0,size,size);
          resolve(canvas.toDataURL('image/jpeg',.88));
        }catch{reject(Error('That photo could not be opened. Try a JPG or PNG.'));}
        finally{URL.revokeObjectURL(url);}
      };
      img.onerror=()=>{URL.revokeObjectURL(url);reject(Error('That photo could not be opened. Try a JPG or PNG.'));};
      img.src=url;
    });
  }
  function iris(){
    if(window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
    const app=$('app'),layer=document.createElement('div');layer.className='setup-iris';layer.setAttribute('aria-hidden','true');
    app.append(layer);
    layer.addEventListener('animationend',()=>layer.remove(),{once:true});
    setTimeout(()=>layer.remove(),850);
  }
  window.AwwwOnboardingArt={camera,moon,icon,sky,avatarImage,iris};
})();

/* Local account state for the Android preview. The replay button clears only the active demo registration. */
(() => {
 let key = null, data = {};
 const cache = new Map();
 const now = () => Date.now();
 function write(){
   cache.set(key,data);
   try { localStorage.setItem(key,JSON.stringify(data)); } catch {}
 }
 function saved(){
   if (cache.has(key)) return cache.get(key);
   let item;
   try { item=JSON.parse(localStorage.getItem(key)); } catch {}
   if (item?.confirmed) return {aiAccepted:true,profile:{name:item.name,birthday:item.bday,avatar:item.photo,gender:['Woman','Man','Non-binary','Prefer not to say'][item.gender]}};
   if (item?.blocked) return {ageBlocked:true};
   return item||{};
 }
function ageOnDate(b,t=Date.now()){
  if(!/^\d{4}-\d{2}-\d{2}$/.test(b||''))return null;
  const [y,m,d]=b.split('-').map(Number),candidate=new Date(y,m-1,d),today=new Date(t);
  if(candidate.getFullYear()!==y||candidate.getMonth()+1!==m||candidate.getDate()!==d||candidate.getTime()>t)return null;
  return today.getFullYear()-y-((today.getMonth()+1<m||(today.getMonth()+1===m&&today.getDate()<d))?1:0);
}
 const months=['January','February','March','April','May','June','July','August','September','October','November','December'];
 const signs=[
 ['Capricorn','Dec 22 – Jan 19'],['Aquarius','Jan 20 – Feb 18'],['Pisces','Feb 19 – Mar 20'],['Aries','Mar 21 – Apr 19'],['Taurus','Apr 20 – May 20'],['Gemini','May 21 – Jun 20'],['Cancer','Jun 21 – Jul 22'],['Leo','Jul 23 – Aug 22'],['Virgo','Aug 23 – Sep 22'],['Libra','Sep 23 – Oct 22'],['Scorpio','Oct 23 – Nov 21'],['Sagittarius','Nov 22 – Dec 21']
 ];
 const signCuts=[20,19,21,20,21,21,23,23,23,23,22,22];
 const picked={month:'',day:'',year:''};
 let step=0, draft={name:'',avatar:null};
 const options=(entries,current,label)=>`<option value="">${label}</option>${entries.map(([v,label])=>`<option value="${v}"${String(current)===String(v)?' selected':''}>${label}</option>`).join('')}`;
 const years=()=>Array.from({length:111},(_,i)=>new Date(now()).getFullYear()-i);
 function zodiac(birth){
   if(!birth)return null;
   const [,m,d]=birth.split('-').map(Number);return signs[(m-1)+(d>=signCuts[m-1]?1:0)]||signs[0];
 }
 const birthday=()=>`${picked.year}-${String(picked.month).padStart(2,'0')}-${String(picked.day).padStart(2,'0')}`;
 function sky(){
   const b=birthday(),valid=ageOnDate(b,now())!==null;
   $('v2BirthNext').disabled=!valid;
   const panel=$('v2BirthSign'),sign=valid?zodiac(b):null;
   if(panel.dataset.sign!==(sign?.[0]||'')){
     panel.dataset.sign=sign?.[0]||'';
     panel.innerHTML=window.AwwwOnboardingArt.sky(sign);
   }
 }
 const setupDialog=document.createElement('dialog');
 setupDialog.id='v2SetupDialog';setupDialog.className='chat-overlay setup-dialog';
 setupDialog.setAttribute('aria-labelledby','v2SetupTitle');
 $('app').append(setupDialog);
 new ResizeObserver(()=>fitChatOverlay(setupDialog)).observe($('app'));
 function showSetupDialog(mode,label,content){
   fitChatOverlay(setupDialog);setupDialog.dataset.mode=mode;setupDialog.setAttribute('aria-label',label);
   setupDialog.innerHTML=`<div class="setup-dialog-scrim" aria-hidden="true"></div><section class="setup-dialog-card">${content}</section>`;
   const scrim=setupDialog.firstElementChild;let pressed=false;
   if(mode==='photo'){
     scrim.onpointerdown=()=>{pressed=true;};
     scrim.onclick=()=>{if(pressed)setupDialog.close();pressed=false;};
   }
   if(!setupDialog.open)setupDialog.showModal();
 }
 setupDialog.addEventListener('cancel',e=>{if(setupDialog.dataset.mode==='disclosure')e.preventDefault();});
 function persistProfile(){
   data.profile=draft;
   write();
   applyProfile();show('meet');showDisclosure();
 }
 function applyProfile(){
   if(!data.profile)return;
   const {name,avatar,birthday,gender}=data.profile;
   document.querySelectorAll('.pf-name,.acct-name').forEach(el=>el.textContent=name);
   $('fName').value=name;$('fBirth').value=birthday;$('fBirth').readOnly=true;
   const genders=[...document.querySelectorAll('#s-settings .chips2')].find(group=>[...group.children].some(x=>/woman|female/i.test(x.textContent)));
   if(genders){
     for(const b of genders.querySelectorAll('button')){
       const text=b.textContent.trim(), on=text===gender||(gender==='Woman'&&text==='Female')||(gender==='Man'&&text==='Male');
       b.classList.toggle('on',on);b.setAttribute('aria-checked',String(on));
     }
   }
   avatarSrc=avatar||null;setAvatarAll(avatarSrc,name);syncZodiac();
 }
 function onboarding(){
   if(!signedIn)return;
   show('onboarding');
   const pane=$('v2Onboard');
   const titles=['When’s your birthday?','What should they call you?','How do you identify?'];
   const subtitles=[
     'Awww is for adults 18 and over. Your birthday also draws your very own constellation.',
     'This is the name they’ll use when they talk to you.',
     'So they know how to talk to you. It stays private.'
   ];
   const art=window.AwwwOnboardingArt;
   pane.dataset.stage=data.ageBlocked?'locked':['birthday','name','identity'][step];
   const steps=`<div class="v2-steps" aria-label="Step ${step+1} of 3">${[0,1,2].map(i=>`<i class="${i<=step?'on':''}"></i>`).join('')}</div>`;
   const head=`<header class="v2-onboard-head">${steps}<h1>${titles[step]}</h1><p>${subtitles[step]}</p></header>`;
   const back='<button class="setup-back" type="button" data-prev>Back</button>';
   const footer=(id,caption,disabled,hasBack)=>`<footer class="setup-actions"><button type="button" class="btn wide premium" id="${id}" ${disabled?'disabled':''}>${caption}</button>${hasBack?back:''}</footer>`;
   if(data.ageBlocked){
     pane.innerHTML=`<div class="setup-age-message">${art.moon}<h1>Come back when you’re 18</h1><p>Awww is made for adults, so we can’t let you in just yet. We’ll still be here when you turn 18.</p><small>For your safety, this account can’t continue.</small></div>`+footer('v2AgeLeave','Back to sign-in',false,false);
     $('v2AgeLeave').onclick=()=>AuthCommerce.lock();
     return;
   }
   if(step===0){
     pane.innerHTML=head+`<div class="setup-birthday-main"><div class="v2-birth-sign" id="v2BirthSign" aria-live="polite"></div><div class="setup-dob-fields"><div class="v2-dob"><select aria-label="Month" id="v2Month">${options(months.map((x,i)=>[i+1,x]),picked.month,'Month')}</select><select aria-label="Day" id="v2Day">${options(Array.from({length:31},(_,i)=>[i+1,i+1]),picked.day,'Day')}</select><select aria-label="Year" id="v2Year">${options(years().map(y=>[y,y]),picked.year,'Year')}</select></div><p>Please use your real birthday. It can’t be changed later.</p></div></div>`+footer('v2BirthNext','Continue',true,false);
     for(const t of ['Month','Day','Year'])$('v2'+t).onchange=e=>{picked[t.toLowerCase()]=e.target.value;sky();};
     $('v2BirthNext').onclick=()=>{
       const b=birthday(),age=ageOnDate(b,now());
       if(age===null)return;
       if(age<18){data.ageBlocked=true;write();onboarding();return;}
       draft.birthday=b;step=1;onboarding();
     };sky();
   }else if(step===1){
     pane.innerHTML=head+`<div class="setup-name-main"><button class="setup-avatar" id="v2AvatarInitial" type="button" aria-label="Change profile photo" aria-haspopup="dialog">${art.camera}</button><input hidden id="v2AvatarAlbum" type="file" accept="image/*"><input hidden id="v2AvatarCamera" type="file" accept="image/*" capture="user"><p id="v2AvatarError" role="status"></p><label class="setup-name-label"><span class="setup-visually-hidden">Your name</span><input id="v2Name" maxlength="30" autocomplete="nickname" placeholder="Your name" value="${esc(draft.name)}"></label></div>`+footer('v2NameNext','Next',!draft.name.trim(),true);
     const avatar=$('v2AvatarInitial'),name=$('v2Name'),error=$('v2AvatarError');
     let lastSelection=0;
     const draw=()=>{
       avatar.style.backgroundImage=draft.avatar?`url("${draft.avatar}")`:'';
       avatar.innerHTML=draft.avatar?'':art.camera;
       $('v2NameNext').disabled=!name.value.trim();
     };
     draw();name.oninput=draw;
     avatar.onclick=()=>{
       showSetupDialog('photo','Change profile photo',`<div class="sheet-handle" aria-hidden="true"></div><h2 id="v2SetupTitle">Profile photo</h2><button id="v2AlbumPick" type="button">Choose from album</button><button id="v2CameraPick" type="button">Take a photo</button><button id="v2ResetAvatar" type="button">Reset avatar</button>`);
       $('v2AlbumPick').onclick=()=>{setupDialog.close();$('v2AvatarAlbum')?.click();};
       $('v2CameraPick').onclick=()=>{setupDialog.close();$('v2AvatarCamera')?.click();};
       $('v2ResetAvatar').onclick=()=>{++lastSelection;draft.avatar=null;error.textContent='';draw();setupDialog.close();};
     };
     const choose=async e=>{
       const file=e.currentTarget.files[0];e.currentTarget.value='';if(!file)return;
       const selection=++lastSelection;error.textContent='';
       try{
         const image=await art.avatarImage(file);
         if(selection!==lastSelection||!avatar.isConnected||!signedIn)return;
         draft.avatar=image;draw();
       }catch(reason){
         if(selection===lastSelection&&avatar.isConnected&&signedIn)error.textContent=reason.message;
       }
     };
     $('v2AvatarAlbum').onchange=choose;$('v2AvatarCamera').onchange=choose;
     $('v2NameNext').onclick=()=>{draft.name=name.value.trim();if(!draft.name)return;step=2;onboarding();};
   }else{
     const identities=['Woman','Man','Non-binary','Prefer not to say'];
     pane.innerHTML=head+`<div class="v2-gender" role="radiogroup" aria-label="How do you identify?">${identities.map(i=>`<button type="button" class="v2-option" role="radio" aria-checked="${draft.gender===i}" data-gender="${i}">${art.icon(i)}<span>${i}</span></button>`).join('')}</div>`+footer('v2Finish','Meet them',!draft.gender,true);
     const radios=[...pane.querySelectorAll('[data-gender]')];
     const select=b=>{draft.gender=b.dataset.gender;radios.forEach(x=>x.setAttribute('aria-checked',String(x===b)));$('v2Finish').disabled=false;};
     radios.forEach((b,i)=>{
       b.onclick=()=>select(b);
       b.onkeydown=e=>{
         const move={ArrowRight:1,ArrowLeft:-1,ArrowDown:2,ArrowUp:-2}[e.key];
         if(!move)return;
         e.preventDefault();const item=radios[(i+move+4)%4];select(item);item.focus();
       };
     });
     $('v2Finish').onclick=()=>{if(draft.gender)persistProfile();};
   }
   pane.querySelector('[data-prev]')?.addEventListener('click',()=>{if($('v2Name'))draft.name=$('v2Name').value;step--;onboarding();});
 }
 function showDisclosure(){
   if(data.aiAccepted)return;
   showSetupDialog('disclosure','Before you meet them…',`<div class="setup-disclosure-heart" aria-hidden="true">💗</div><h2 id="v2SetupTitle">Before you meet them…</h2><p>Everyone on Awww is an <strong>AI character</strong>, created just for you. They’ll flirt with you, remember the little things you share, and be here whenever you want to talk. They may feel surprisingly real, but they’re fictional, and so is everything they say.</p><small>By continuing, you confirm you’re 18 or over, understand that all characters and chats are AI-generated fiction, and agree to our <button type="button" data-preview-legal="Terms">Terms</button> and <button type="button" data-preview-legal="Privacy Policy">Privacy Policy</button>.</small><p id="v2SetupLegalNote" role="status" hidden></p><button type="button" class="btn wide premium" id="v2AcceptAI">I understand, they’re AI 💗</button>`);
   setupDialog.querySelectorAll('[data-preview-legal]').forEach(b=>b.onclick=()=>{
     const note=$('v2SetupLegalNote');note.hidden=false;note.textContent=b.dataset.previewLegal+' is not included in this preview.';
   });
   $('v2AcceptAI').focus({preventScroll:true});
   $('v2AcceptAI').onclick=()=>{
     if(data.aiAccepted)return;
     data.aiAccepted=true;write();setupDialog.close();
     window.AwwwOnboardingArt.iris();
   };
 }
 function afterSignIn(){
   if(data.profile&&!data.ageBlocked){applyProfile();show('meet');showDisclosure();}
   else onboarding();
 }

 function start(identity){
   key='awww.android.first-entry.v1.'+identity;
   data=saved();
   step=0;
   draft={name:'',avatar:null};
   for (const part of Object.keys(picked)) picked[part]='';
   setPreviewAccount($('previewAccount').value);
   afterSignIn();
 }
 function replay(){
   if(key){
     cache.delete(key);
     try { localStorage.removeItem(key); } catch {}
   }
   data={};key=null;
   AuthCommerce.lock();
 }
 $('saveProfile').addEventListener('click',()=>{
   if(!data.profile||!$('fName').value.trim())return;
   data.profile.name=$('fName').value.trim();
   data.profile.avatar=avatarSrc;
   const selected=document.querySelector('#s-settings [data-k="gender"] .on')?.dataset.v;
   data.profile.gender=({Female:'Woman',Male:'Man'})[selected]||selected||'Prefer not to say';
   write();
 });
 $('previewLogin').onclick=replay;
 window.FirstEntry={start,needsSetup:()=>!!key&&(!data.profile||data.ageBlocked)};
})();
