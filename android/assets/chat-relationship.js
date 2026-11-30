/* UI bindings for the editable Ardot relationship header and bottom drawer. */
const relationships = RelationshipRules.create({ getItem: store.get, setItem: store.set });
const HEART_SVG = '<svg class="heart-symbol" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21 3 12a5.5 5.5 0 0 1 9-6 5.5 5.5 0 0 1 9 6Z"/></svg>';
const relationshipIcons = {
  sun:'<circle cx="12" cy="12" r="4"/><path d="M12 1v3M12 20v3M1 12h3M20 12h3M4 4l2 2M18 18l2 2M4 20l2-2M18 6l2-2"/>',
  chat:'<path d="M21 11a9 8 0 0 1-14 7l-4 2 1-5a9 8 0 1 1 17-4Z"/>',
  mic:'<rect x="9" y="2" width="6" height="13" rx="3"/><path d="M5 10v2a7 7 0 0 0 14 0v-2M12 19v3"/>',
  heart:'<path d="M12 21 3 12a5.5 5.5 0 0 1 9-6 5.5 5.5 0 0 1 9 6Z"/>',
  touch:'<path d="M9 13V4a2 2 0 0 1 4 0v6l5 1a3 3 0 0 1 3 3l-2 7H9l-6-7a2 2 0 0 1 3-2l3 3"/>',
  gift:'<rect x="3" y="8" width="18" height="5" rx="1"/><path d="M5 13v8h14v-8M12 8v13M12 8C3 8 6 0 10 4ZM12 8c9 0 6-8 2-4Z"/>',
  card:'<rect x="5" y="2" width="14" height="20" rx="2"/><path d="m12 6 2 4 4 1-3 3 1 4-4-2-4 2 1-4-3-3 4-1Z"/>'
};
const pendingHeartGains = new Map();
const relationshipDialog = document.createElement('dialog');
relationshipDialog.id = 'relationshipDialog';
relationshipDialog.className = 'chat-overlay';
relationshipDialog.setAttribute('aria-label', 'Relationship');
$('app').append(relationshipDialog);
const chatMenuDialog = document.createElement('dialog');
chatMenuDialog.id = 'chatMenuDialog';
chatMenuDialog.className = 'chat-overlay';
chatMenuDialog.setAttribute('aria-label', 'More interactions');
$('app').append(chatMenuDialog);

function fitChatOverlay(dialog) {
  const rect = $('app').getBoundingClientRect();
  Object.assign(dialog.style, { left:rect.left+'px', top:rect.top+'px', width:rect.width+'px', height:rect.height+'px', margin:'0', right:'auto', bottom:'auto' });
}
new ResizeObserver(() => [relationshipDialog,chatMenuDialog].forEach(fitChatOverlay)).observe($('app'));
window.addEventListener('resize', () => [relationshipDialog,chatMenuDialog].forEach(fitChatOverlay));

function relationshipHeaderHTML(cid) {
  const s = relationships.get(cid), level = RelationshipRules.level(s.hearts);
  return `<button class="relationship-button" id="relationshipButton" aria-haspopup="dialog" aria-expanded="false" aria-label="Relationship with ${esc(firstName(byId(cid)))}: level ${level.number}, ${s.hearts} Heartbeat">
    <span class="relationship-level">Lv${level.number} ${level.name}</span>
    <span class="relationship-track" role="progressbar" aria-label="Progress to Closer" aria-valuemin="0" aria-valuemax="300" aria-valuenow="${Math.min(300,s.hearts)}"><i style="width:${Math.min(100,s.hearts/3)}%"></i></span>
    <span class="relationship-count">${HEART_SVG}<span>${s.hearts}</span></span></button>`;
}
function updateRelationshipHeader(cid) {
  const button = $('relationshipButton');
  if (activeThread !== cid || !button) return;
  const s = relationships.get(cid), level = RelationshipRules.level(s.hearts);
  button.querySelector('.relationship-level').textContent = `Lv${level.number} ${level.name}`;
  button.querySelector('.relationship-count span').textContent = s.hearts;
  const track = button.querySelector('.relationship-track');
  track.setAttribute('aria-valuenow', Math.min(300,s.hearts));
  track.setAttribute('aria-label', level.number === 1 ? 'Progress to Closer' : 'Closer reached');
  track.firstElementChild.style.width = Math.min(100,s.hearts/3)+'%';
  button.setAttribute('aria-label', `Relationship with ${firstName(byId(cid))}: level ${level.number}, ${s.hearts} Heartbeat`);
}
function showHeartbeatGain(delta, anchor, leveledUp=false) {
  if (!delta || !$('s-thread').classList.contains('on')) return;
  const host = $('thread'), box = host.getBoundingClientRect();
  host.querySelectorAll('.heartbeat-gain').forEach(el => el.remove());
  const rect = (anchor || $('relationshipButton')).getBoundingClientRect();
  const gain = document.createElement('span');
  gain.className = 'heartbeat-gain';
  gain.setAttribute('role','status');
  gain.setAttribute('aria-label', `${delta} Heartbeat gained${leveledUp ? '. Level 2, Closer reached' : ''}`);
  gain.innerHTML = `${HEART_SVG}<span>+${delta}</span>`;
  gain.style.left = Math.max(12,Math.min(box.width-100,rect.right-box.left-90))+'px';
  gain.style.top = Math.max(84,rect.top-box.top-38)+'px';
  host.append(gain);
  setTimeout(() => gain.remove(),1500);
  if (leveledUp) toast('Lv2 · Closer — a little closer to each other.');
}
function heartAward(cid, action, options={}, anchor=null) {
  if (!signedIn) return {delta:0};
  const result = relationships.award(cid, action, options);
  updateRelationshipHeader(cid);
  if (result.delta) {
    if (activeThread === cid && $('s-thread').classList.contains('on')) showHeartbeatGain(result.delta,anchor,result.leveledUp);
    else pendingHeartGains.set(cid,(pendingHeartGains.get(cid)||0)+result.delta);
  }
  return result;
}
function bindRelationshipHeader(cid) {
  $('relationshipButton').onclick = () => openRelationshipDrawer(cid);
  $('thMore').onclick = () => openChatMenu(cid);
  $('thCrown').onclick = () => show('plans');
  const pending = pendingHeartGains.get(cid)||0;
  pendingHeartGains.delete(cid);
  const visit = relationships.award(cid,'visit');
  updateRelationshipHeader(cid);
  if (pending+visit.delta) requestAnimationFrame(() => { if(activeThread===cid) showHeartbeatGain(pending+visit.delta,null,visit.leveledUp); });
}
function messageUid(m, i, cid) { return m.uid || `${cid}:${m.t}:${i}:${m.type}`; }
function messageLikeHTML(m, i, cid) {
  if(m.from==='me') return '';
  const liked = !!relationships.get(cid).likes[messageUid(m,i,cid)];
  return `<button class="message-like" type="button" data-like="${i}" aria-label="${liked?'Unlike':'Like'} message" aria-pressed="${liked}">${HEART_SVG}</button>`;
}
function likeChatMessage(m, i, button) {
  const message = m.msgs[i];
  if(!signedIn || !message || message.from==='me') return;
  const uid = messageUid(message,i,m.id), result = relationships.toggleLike(m.id,uid);
  const liked = !!result.state.likes[uid];
  button.setAttribute('aria-pressed',liked);
  button.setAttribute('aria-label',`${liked?'Unlike':'Like'} message`);
  updateRelationshipHeader(m.id);
  showHeartbeatGain(result.delta,button,result.leveledUp);
}

function openChatMenu(cid) {
  const entries = [['video','Video call','Coming soon'],['voice','Voice call','Coming soon'],['game','Game · Moments',`Play with ${firstName(byId(cid))}`],['drama','Interactive drama','Coming soon']];
  chatMenuDialog.innerHTML = `<div class="chat-overlay-scrim"></div><div class="chat-menu">${entries.map(([tool,title,sub]) => {
    const svg = $('chrisTools').content.querySelector(`[data-tool="${tool}"]`).innerHTML;
    return `<button type="button" data-tool="${tool}">${svg}<span><strong>${title}</strong><small>${esc(sub)}</small></span></button>`;
  }).join('')}</div>`;
  fitChatOverlay(chatMenuDialog);
  chatMenuDialog.showModal();
  $('thMore').setAttribute('aria-expanded','true');
  chatMenuDialog.querySelector('.chat-overlay-scrim').onclick = () => chatMenuDialog.close();
  chatMenuDialog.querySelector('.chat-menu').onclick = event => {
    const button = event.target.closest('[data-tool]');
    if(!button) return;
    const game = button.dataset.tool === 'game';
    chatMenuDialog.close();
    if(game) openGacha('thread'); else toast('Coming soon');
  };
  chatMenuDialog.onkeydown = event => {
    if(!['ArrowDown','ArrowUp','Home','End'].includes(event.key)) return;
    event.preventDefault();
    const buttons = [...chatMenuDialog.querySelectorAll('button')], index = buttons.indexOf(document.activeElement);
    buttons[event.key==='Home'?0:event.key==='End'?buttons.length-1:(index+(event.key==='ArrowDown'?1:-1)+buttons.length)%buttons.length].focus();
  };
}
chatMenuDialog.addEventListener('close', () => $('thMore')?.setAttribute('aria-expanded','false'));
relationshipDialog.addEventListener('close', () => $('relationshipButton')?.setAttribute('aria-expanded','false'));

function relationshipMeter(value,max,label) {
  return `<div class="relationship-meter" role="progressbar" aria-label="${label}" aria-valuemin="0" aria-valuemax="${max}" aria-valuenow="${Math.min(max,value)}"><i style="width:${Math.min(100,100*value/max)}%"></i></div>`;
}
function openRelationshipDrawer(cid, view='progress') {
  const c = byId(cid), s = relationships.get(cid), first = firstName(c), level = RelationshipRules.level(s.hearts);
  let body;
  if(view==='progress') {
    const today = relationships.earnedToday(s);
    body = `<div class="heartbeat-score">${HEART_SVG}<strong>${s.hearts}</strong><span>Heartbeat</span></div>
      ${relationshipMeter(s.hearts,300,'Progress to Closer')}
      <div class="relationship-scale"><span>0</span><b>${s.hearts<300?`${300-s.hearts} ♥ to Closer`:'Lv2 · Closer reached'}</b><span>300</span></div>
      <div class="relationship-daily"><b>TODAY</b><b>${today} / 120 ♥</b></div>${relationshipMeter(today,120,'Daily Heartbeat')}
      <div class="relationship-tasks">${Object.entries(RelationshipRules.rules).map(([key,r]) => {
        const earned=s.earned[key]||0;
        return `<div class="relationship-task${earned>=r.cap?' complete':''}" data-reward="${key}"><span class="relationship-task-icon"><svg viewBox="0 0 24 24" aria-hidden="true">${relationshipIcons[r.icon]}</svg></span><div class="relationship-task-label">${r.label}<small>${key==='draw'?'R +2 · SR +5 · SSR +20':`+${r.reward} each`}</small></div><b>${earned>=r.cap?'✓ ':''}${earned}/${r.cap}</b></div>`;
      }).join('')}</div><div class="relationship-cooling">Miss 2 days and nothing changes. From the 3rd missed day it cools by 60 ♥ a day, never more than one level, and ${esc(first)} will remind you the day before.</div>`;
  } else if(view==='story') {
    const m = matches.find(x=>x.id===cid), cards = gBuildPool().filter(card=>card.cid===cid && gOwned[card.id]);
    body = `<div class="relationship-story"><h3>Your first hello</h3><p>${new Date(s.firstAt).toLocaleDateString('en-US',{month:'long',day:'numeric',year:'numeric'})}<br>${esc(m?.msgs.find(msg=>msg.from==='them' && msg.type==='text')?.text || c.opener)}</p><h3>Getting to know each other</h3><p>${s.counts.text||0} text messages · ${s.counts.voice||0} voice messages<br>${Object.values(s.likes).filter(Boolean).length} messages liked · ${s.hearts} Heartbeat</p><h3>Shared moments</h3>${cards.length?cards.map(card=>`<button class="story-card" data-story-card="${esc(card.id)}"><img src="${card.src}" alt=""><span>${esc(card.title||'A moment with '+first)} · ${card.rar}</span></button>`).join(''):'<p>Your collected Moments will appear here.</p>'}</div>`;
  } else {
    body = `<div class="relationship-story"><h3>A little closer, every day</h3><p>Earn up to 120 Heartbeat each day. Each activity also has its own daily limit. If a reward reaches a limit, you receive only the remaining amount.</p><h3>Your relationship</h3><p>300 Heartbeat unlocks Lv2 · Closer. Heartbeat belongs to this relationship; it is separate from Moments exchange points. Daily progress resets at midnight in your local time.</p><h3>Staying in touch</h3><p>Miss 2 days and nothing changes. From the 3rd missed day: −60 per day, losing at most one level during one absence. A reminder appears in your notifications the day before cooling starts.</p><h3>A little heart</h3><p>You earn Heartbeat once for each message you like. Unliking and liking it again won’t earn it twice.</p></div>`;
  }
  relationshipDialog.innerHTML = `<div class="chat-overlay-scrim"></div><section class="relationship-sheet"><div class="sheet-handle" aria-hidden="true"></div><header class="relationship-sheet-head">${avatar(c)}<div><h2 id="relationshipTitle">${view==='progress'?`You & ${esc(first)}`:view==='story'?'Our story':'How heartbeat works'}</h2><span class="relationship-level">Lv${level.number} ${level.name}</span></div><button class="sheet-close" aria-label="Close relationship">×</button></header><div class="relationship-body">${body}</div><footer class="relationship-footer">${view==='progress'?'<button data-view="story">Our story</button><button data-view="rules">How it works ⓘ</button>':'<button data-view="progress">Back to progress</button>'}</footer></section>`;
  relationshipDialog.setAttribute('aria-labelledby','relationshipTitle');
  fitChatOverlay(relationshipDialog);
  if(!relationshipDialog.open) relationshipDialog.showModal();
  $('relationshipButton')?.setAttribute('aria-expanded','true');
  relationshipDialog.querySelector('.sheet-close').onclick = () => relationshipDialog.close();
  relationshipDialog.querySelector('.chat-overlay-scrim').onclick = () => relationshipDialog.close();
  relationshipDialog.querySelectorAll('[data-view]').forEach(button=>button.onclick=()=>openRelationshipDrawer(cid,button.dataset.view));
  relationshipDialog.querySelectorAll('[data-story-card]').forEach(button=>button.onclick=()=>{const card=cardsForStory(cid,button.dataset.storyCard);if(card){relationshipDialog.close();gZoom(card,false);}});
  // Pulling the handle down dismisses without disturbing the chat underneath.
  const handle=relationshipDialog.querySelector('.sheet-handle');let startY=null;
  handle.onpointerdown=event=>{startY=event.clientY;handle.setPointerCapture(event.pointerId)};
  handle.onpointerup=event=>{if(startY!==null && event.clientY-startY>60)relationshipDialog.close();startY=null};
  handle.onpointercancel=()=>{startY=null};
  relationshipDialog.querySelector('.sheet-close').focus({preventScroll:true});
}
function cardsForStory(cid,id) { return gBuildPool().find(card=>card.id===id && card.cid===cid && gOwned[id]); }
function checkRelationshipReminders() {
  if(!signedIn) return;
  for(const cid of relationships.reminders()) {
    const c=CHARACTERS.find(c=>c.id===cid);
    if(c) notify({kind:'message',cid,title:firstName(c),body:'I miss our little chats. Come say hello — our Heartbeat starts cooling tomorrow.',go:'thread'});
  }
}
document.addEventListener('visibilitychange',()=>{if(!document.hidden)checkRelationshipReminders()});
setInterval(checkRelationshipReminders,60000);
