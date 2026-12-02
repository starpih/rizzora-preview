/* First visit after a simulated sign-in, matching the Android v3 review flow. */
(() => {
const SIGNS = [
  { name:"Capricorn", typical:"Most Capricorns keep their feelings under lock and key",
    pts:[[40,80],[110,66],[200,58],[262,92],[212,192],[118,172]], edges:[[0,1],[1,2],[2,3],[3,4],[4,5],[5,0]] },
  { name:"Aquarius", typical:"Most Aquarians stay a little cool and independent",
    pts:[[40,92],[92,58],[142,102],[194,66],[248,110],[202,196]], edges:[[0,1],[1,2],[2,3],[3,4],[2,5]] },
  { name:"Pisces", typical:"Most Pisces drift into dreams and feel everything",
    pts:[[42,58],[92,122],[150,198],[204,142],[252,90],[270,48]], edges:[[0,1],[1,2],[2,3],[3,4],[4,5]] },
  { name:"Aries", typical:"Most Aries charge in first and think later",
    pts:[[50,140],[110,100],[180,88],[232,110],[252,156],[150,192]], edges:[[0,1],[1,2],[2,3],[3,4],[1,5]] },
  { name:"Taurus", typical:"Most Tauruses take their time and hold steady",
    pts:[[40,60],[100,108],[150,140],[202,108],[262,60],[150,204]], edges:[[0,1],[1,2],[2,3],[3,4],[2,5]] },
  { name:"Gemini", typical:"Most Geminis keep things light and always moving",
    pts:[[84,42],[92,122],[100,204],[200,42],[208,122],[216,204]], edges:[[0,1],[1,2],[3,4],[4,5],[0,3],[1,4]] },
  { name:"Cancer", typical:"Most Cancers protect their feelings behind a soft shell",
    pts:[[150,52],[150,128],[80,200],[222,200],[70,72],[232,82]], edges:[[0,1],[1,2],[1,3],[0,4],[0,5]] },
  { name:"Leo", typical:"Most Leos love the spotlight and lead with confidence",
    pts:[[70,82],[108,48],[156,66],[146,120],[222,150],[262,104]], edges:[[0,1],[1,2],[2,3],[3,4],[4,5],[5,2]] },
  { name:"Virgo", typical:"Most Virgos notice every detail and keep things careful",
    pts:[[40,82],[100,104],[152,90],[204,130],[256,108],[172,204]], edges:[[0,1],[1,2],[2,3],[3,4],[3,5]] },
  { name:"Libra", typical:"Most Libras look for balance and keep the peace",
    pts:[[150,48],[86,112],[214,112],[66,192],[234,192],[150,152]], edges:[[0,1],[0,2],[1,3],[2,4],[1,5],[2,5]] },
  { name:"Scorpio", typical:"Most Scorpios feel deeply but let very few people in",
    pts:[[48,62],[92,92],[132,122],[162,172],[212,204],[262,168]], edges:[[0,1],[1,2],[2,3],[3,4],[4,5]] },
  { name:"Sagittarius", typical:"Most Sagittarians chase freedom and the next adventure",
    pts:[[62,152],[112,108],[172,96],[226,128],[196,196],[112,192]], edges:[[0,1],[1,2],[2,3],[3,4],[4,5],[5,0],[1,4]] }
];
const signsByName = new Map(SIGNS.map(sign => [sign.name, sign]));
const SIGN_RANGE = { capricorn:"Dec 22 – Jan 19", aquarius:"Jan 20 – Feb 18", pisces:"Feb 19 – Mar 20", aries:"Mar 21 – Apr 19", taurus:"Apr 20 – May 20", gemini:"May 21 – Jun 20",
  cancer:"Jun 21 – Jul 22", leo:"Jul 23 – Aug 22", virgo:"Aug 23 – Sep 22", libra:"Sep 23 – Oct 22", scorpio:"Oct 23 – Nov 21", sagittarius:"Nov 22 – Dec 21" };
const GENDERS = [["Woman", "Female"], ["Man", "Male"], ["Non-binary", "Non-binary"], ["Prefer not to say", null]];
let OB, accountKey, completeEntry;
const profiles = new Map();
const gated = new Set();
function signSkySVG(s){
  const r = rng(hash(s.name.toLowerCase())), dust = Array.from({ length:34 }, () => `<circle class="dust${r() > .5 ? " tw" : ""}" cx="${(r() * 300).toFixed(1)}" cy="${(r() * 250).toFixed(1)}" r="${(.4 + r() * .9).toFixed(2)}" fill="#fff" opacity="${(.15 + r() * .45).toFixed(2)}" style="animation-delay:${(r() * 3).toFixed(2)}s"/>`).join("");
  const lines = s.edges.map(([a, b], i) => `<line class="ob-ln" style="animation-delay:${(i * .12).toFixed(2)}s" x1="${s.pts[a][0]}" y1="${s.pts[a][1]}" x2="${s.pts[b][0]}" y2="${s.pts[b][1]}"/>`).join("");
  const stars = s.pts.map(([x, y], i) => `<g class="ob-st" style="animation-delay:${(.2 + i * .1).toFixed(2)}s"><circle cx="${x}" cy="${y}" r="13" fill="url(#obHalo)"/><circle cx="${x}" cy="${y}" r="3" fill="#fff"/></g>`).join("");
  return `<svg viewBox="0 0 300 250" aria-hidden="true"><defs><radialGradient id="obHalo"><stop offset="0" stop-color="#FFE3F4" stop-opacity=".9"/><stop offset=".4" stop-color="#EA4EB8" stop-opacity=".4"/><stop offset="1" stop-color="#EA4EB8" stop-opacity="0"/></radialGradient></defs>${dust}${lines}${stars}</svg>`;
}
/* English month / day / year pickers: the phone's own date control follows the system language */
const MONTHS = ["January","February","March","April","May","June","July","August","September","October","November","December"];
function dateSelHTML(pre, v){
  const [y, m, d] = (v || "").split("-").map(Number), now = new Date().getFullYear();
  const opt = (val, txt, on) => `<option value="${val}"${on ? " selected" : ""}>${txt}</option>`;
  return `<div class="ob-date" role="group" aria-label="Your birthday">
    <select id="${pre}M" aria-label="Month">${opt("", "Month")}${MONTHS.map((n, i) => opt(i + 1, n, m === i + 1)).join("")}</select>
    <select id="${pre}D" aria-label="Day">${opt("", "Day")}${Array.from({ length:31 }, (_, i) => opt(i + 1, i + 1, d === i + 1)).join("")}</select>
    <select id="${pre}Y" aria-label="Year">${opt("", "Year")}${Array.from({ length:100 }, (_, i) => opt(now - i, now - i, y === now - i)).join("")}</select></div>`;
}
/* returns "YYYY-MM-DD" once all three are picked (a day past the month's end is pulled back), else "" */
function dateSelValue(pre){
  const m = +$(pre + "M").value, d = +$(pre + "D").value, y = +$(pre + "Y").value;
  if (!m || !d || !y) return "";
  const last = new Date(y, m, 0).getDate(), dd = Math.min(d, last);
  if (dd !== d) $(pre + "D").value = dd;
  return `${y}-${String(m).padStart(2, "0")}-${String(dd).padStart(2, "0")}`;
}
function dateSelBind(pre, fn){ ["M", "D", "Y"].forEach(k => $(pre + k).onchange = () => fn(dateSelValue(pre))); }
function obAge(value){
  if (!value) return null;
  const [year,month,day] = value.split("-").map(Number);
  const now = new Date(), currentMonth = now.getMonth()+1;
  const beforeBirthday = currentMonth < month || (currentMonth === month && now.getDate() < day);
  return now.getFullYear()-year-Number(beforeBirthday);
}
function obRender(){
  const b = $("obBody"), dots = $("obDots");
  dots.innerHTML = [0, 1, 2].map(i => `<i class="${i === OB.step ? "on" : i < OB.step ? "done" : ""}"></i>`).join("");
  dots.hidden = OB.step > 2;
  if (OB.step === 0){
    b.innerHTML = `<h2 class="ob-h">When’s your birthday?</h2>
      <p class="ob-p">Awww is for adults 18 and over. Your birthday also draws your very own constellation.</p>
      ${dateSelHTML("obB", OB.bday)}
      <p class="ob-fine">Please use your real birthday. It can’t be changed later.</p>
      <div id="obSign"></div>
      <button class="ob-go" id="obNext" ${OB.sign ? "" : "disabled"}>Continue</button>`;
    const show = v => {
      const age = obAge(v); OB.bday = v; const zodiac = zodiacOf(v);
      OB.sign = age !== null && zodiac ? {...signsByName.get(zodiac.name), ...zodiac} : null;
      $("obSign").innerHTML = OB.sign ? `<div class="ob-sign"><div class="ob-sky">${signSkySVG(OB.sign)}</div>
        <b>${OB.sign.sym} ${OB.sign.name}</b><small>${SIGN_RANGE[OB.sign.name.toLowerCase()]}</small>
        <p>${OB.sign.typical}. Let’s find out what kind of ${OB.sign.name} you really are.</p></div>` : "";
      $("obNext").disabled = !OB.sign;
    };
    dateSelBind("obB", show);
    if (OB.bday) show(OB.bday);
    $("obNext").onclick = () => { if (obAge(OB.bday) < 18){ remember({blocked:true}); OB.step = 9; obRender(); return; } OB.step = 1; obRender(); };
  } else if (OB.step === 1){
    b.innerHTML = `<h2 class="ob-h">What should they call you?</h2>
      <p class="ob-p">This is the name they’ll use when they talk to you.</p>
      <label class="ob-ava" aria-label="Add a profile photo">${OB.photo ? `<img src="${esc(OB.photo)}" alt="">` : `<span>${esc((OB.name || "?")[0].toUpperCase())}</span>`}<em>${OB.photo ? "Change" : "Add photo"}</em><input type="file" accept="image/*" id="obPhoto"></label>
      <input class="ob-in" id="obName" maxlength="30" value="${esc(OB.name)}" placeholder="Your name" autocomplete="nickname" aria-label="Your name">
      <p class="ob-err" id="obErr" role="alert"></p>
      <button class="ob-go" id="obNext">Continue</button><button class="ob-back" id="obBack">Back</button>`;
    $("obName").oninput = () => { OB.name = $("obName").value; $("obErr").textContent = ""; const sp = b.querySelector(".ob-ava span"); if (sp) sp.textContent = (OB.name.trim()[0] || "?").toUpperCase(); };
    $("obPhoto").onchange = loadPhoto;
    $("obNext").onclick = () => { if (!OB.name.trim()){ $("obErr").textContent = "Tell us what to call you."; $("obName").focus(); return; } OB.step = 2; obRender(); };
    $("obBack").onclick = () => { OB.step = 0; obRender(); };
  } else if (OB.step === 2){
    b.innerHTML = `<h2 class="ob-h">How do you identify?</h2>
      <p class="ob-p">So they know how to talk to you. It stays private.</p>
      <div class="ob-opts" role="radiogroup" aria-label="Gender">${GENDERS.map(([t], i) => `<button role="radio" aria-checked="${OB.gender === i}" class="${OB.gender === i ? "on" : ""}" data-i="${i}">${t}</button>`).join("")}</div>
      <p class="ob-err" id="obErr" role="alert"></p>
      <button class="ob-go" id="obNext">Continue</button><button class="ob-back" id="obBack">Back</button>`;
    b.querySelectorAll(".ob-opts button").forEach(x => x.onclick = () => { OB.gender = +x.dataset.i; obRender(); });
    $("obNext").onclick = () => { if (OB.gender == null){ $("obErr").textContent = "Pick the one that fits you best."; return; } showDisclosure(); };
    $("obBack").onclick = () => { OB.step = 1; obRender(); };
  } else {
    /* under 18: no way forward; the product locks the account so the birthday can't simply be re-entered */
    b.innerHTML = `<div class="ob-hearts" aria-hidden="true">🌙</div>
      <h2 class="ob-h">Come back when you’re 18</h2>
      <p class="ob-p">Awww is made for adults, so we can’t let you in just yet. We’ll still be here when you turn 18.</p>
      <p class="ob-fine">For your safety, this account can’t continue.</p>
      <button class="ob-back" id="obDemo">Return to sign in</button>`;
    $("obDemo").onclick = reset;
  }
  b.scrollTop = 0;
}
async function loadPhoto(event){
  const field = event.currentTarget, file = field.files[0];
  if (!file) return;
  const next = $("obNext");
  if (!file.type.startsWith("image/") || file.size > 8e6){
    $("obErr").textContent = "Choose an image under 8 MB.";
    return;
  }
  next.disabled = true;
  const url = URL.createObjectURL(file);
  try {
    const image = new Image();
    image.src = url;
    await image.decode();
    if (!field.isConnected) return;
    const size = Math.min(320, image.naturalWidth, image.naturalHeight);
    const crop = Math.min(image.naturalWidth,image.naturalHeight);
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = size;
    canvas.getContext("2d").drawImage(image,(image.naturalWidth-crop)/2,(image.naturalHeight-crop)/2,crop,crop,0,0,size,size);
    OB.photo = canvas.toDataURL("image/jpeg",.86);
    obRender();
  } catch {
    if (field.isConnected) $("obErr").textContent = "This photo couldn't be opened. Please choose another.";
  } finally {
    URL.revokeObjectURL(url);
    next.disabled = false;
  }
}
function remember(profile){
  profiles.set(accountKey,profile);
  try { localStorage.setItem(accountKey,JSON.stringify(profile)); } catch {}
}
function readProfile(){
  if (profiles.has(accountKey)) return profiles.get(accountKey);
  try { return JSON.parse(localStorage.getItem(accountKey)); } catch { return null; }
}
function applyProfile(profile){
  $("fName").value = profile.name;
  document.querySelectorAll(".pf-name, .acct-name").forEach(el => el.textContent = profile.name);
  avatarSrc = profile.photo || null;
  setAvatarAll(avatarSrc,profile.name);
  $("fBirth").value = profile.bday;
  $("fBirth").readOnly = true;
  syncZodiac();
  document.querySelectorAll('#s-settings [data-k="gender"] button').forEach(button => {
    const selected = button.dataset.v === GENDERS[profile.gender][1];
    button.classList.toggle("on",selected);
    button.setAttribute("aria-checked",String(selected));
  });
}
function gate(){
  for (const el of $("app").children){
    if (!el.inert){ gated.add(el); el.inert = true; }
  }
}
function reset(){
  $("ob")?.remove();
  $("aiNote")?.remove();
  $("app").classList.remove("showing-ai");
  for (const el of gated) el.inert = false;
  gated.clear();
  OB = null;
}
function showDisclosure(){
  $("ob").remove();
  $("app").classList.add("showing-ai");
  $("app").insertAdjacentHTML("beforeend", `<section class="ai-note" id="aiNote" role="dialog" aria-modal="true" aria-labelledby="aiT">
    <div class="ob-card"><div class="ob-hearts" aria-hidden="true">💗</div>
      <h2 class="ob-h" id="aiT">Before you meet them…</h2>
      <p class="ob-p">Everyone on Awww is an <b>AI character</b>, created just for you. They’ll flirt with you, remember the little things you share, and be here whenever you want to talk. They may feel surprisingly real, but they’re fictional, and so is everything they say.</p>
      <p class="ob-fine">By continuing, you confirm you’re 18 or over, understand that all characters and chats are AI-generated fiction, and agree to our Terms and Privacy Policy.</p>
      <button class="ob-go" id="aiOk">I understand, they’re AI 💗</button></div></section>`);
  $("aiOk").focus({preventScroll:true});
  $("aiOk").onclick = () => {
    const profile = {name:OB.name.trim(), bday:OB.bday, gender:OB.gender, photo:OB.photo, confirmed:true};
    remember(profile);
    applyProfile(profile);
    reset();
    completeEntry();
  };
}
function start(identity, initialName, enterMeet){
  reset();
  accountKey = "awww.android.first-entry.v1." + identity;
  completeEntry = enterMeet;
  const profile = readProfile();
  if (profile?.confirmed){
    applyProfile(profile);
    enterMeet();
    return;
  }
  OB = {step:profile?.blocked ? 9 : 0, bday:"", sign:null, name:initialName, photo:null, gender:null};
  gate();
  $("app").insertAdjacentHTML("beforeend", `<section class="ob" id="ob" role="dialog" aria-modal="true" aria-label="Welcome to Awww">
      <div class="ob-top"><span class="ob-brand">Awww</span><div class="ob-dots" id="obDots" aria-hidden="true"></div></div>
      <div class="ob-body" id="obBody"></div></section>`);
  obRender();
}
$("saveProfile").addEventListener("click",() => {
  if (!accountKey || !readProfile()?.confirmed || !$("fName").value.trim()) return;
  const choice = document.querySelector('#s-settings [data-k="gender"] .on')?.dataset.v;
  const gender = GENDERS.findIndex(([,value]) => value === (choice || null));
  remember({...readProfile(), name:$("fName").value.trim(), gender:gender >= 0 ? gender : 3, photo:avatarSrc});
});
window.FirstEntry = {start};
})();
