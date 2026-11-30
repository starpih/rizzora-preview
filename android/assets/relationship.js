/* Relationship Heartbeat. Values come from the supplied relationship drawer.
   This ledger is independent from the Moments exchange-point wallet. */
(function (root) {
  'use strict';
  const rules = {
    visit: { label: 'First visit of the day', reward: 10, cap: 10, icon: 'sun' },
    text: { label: 'Text message', reward: 2, cap: 40, icon: 'chat' },
    voice: { label: 'Voice message', reward: 4, cap: 20, icon: 'mic' },
    like: { label: 'Like his message', reward: 3, cap: 15, icon: 'heart' },
    touch: { label: 'Touch interaction', reward: 1, cap: 10, icon: 'touch' },
    present: { label: 'Daily present', reward: 5, cap: 5, icon: 'gift' },
    gift: { label: 'Send a gift', reward: 20, cap: 60, icon: 'gift' },
    draw: { label: 'Draw his card', reward: { R: 2, SR: 5, SSR: 20 }, cap: 40, icon: 'card' }
  };
  const dailyCap = 120, closerAt = 300;
  // Calendar days, not elapsed 24-hour windows, so daylight saving is harmless.
  function dayNumber(now) {
    const d = new Date(now);
    return Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000);
  }
  function level(hearts) { return hearts >= closerAt ? { number: 2, name: 'Closer' } : { number: 1, name: 'Be friend' }; }
  function create(storage, clock = Date.now) {
    const key = 'awww.relationships.v1';
    let ledger;
    try { ledger = JSON.parse(storage.getItem(key) || '{}'); } catch { ledger = {}; }
    if (!ledger || typeof ledger !== 'object' || Array.isArray(ledger)) ledger = {};
    const save = () => { try { storage.setItem(key, JSON.stringify(ledger)); } catch {} };
    function get(cid) {
      const day = dayNumber(clock());
      let s = ledger[cid];
      if (!s || !Number.isFinite(s.hearts) || !s.earned || !s.seen || !s.likes || !s.counts) {
        s = ledger[cid] = { hearts: 0, day, earned: {}, seen: {}, likes: {}, counts: {}, firstAt: clock(), lastActive: day, decayedThrough: day, reminded: null };
      }
      if (s.day !== day) { s.day = day; s.earned = {}; }
      const coolingDays = Math.max(0, day - Math.max(s.lastActive + 2, s.decayedThrough));
      if (coolingDays) {
        // Only Lv1 and Lv2 are defined. Their one-level loss floor is Lv1 / 0.
        s.hearts = Math.max(0, s.hearts - coolingDays * 60);
        s.decayedThrough = day;
      }
      save();
      return s;
    }
    function earnedToday(s) { return Object.values(s.earned).reduce((a, b) => a + b, 0); }
    function award(cid, action, { token, rarity } = {}) {
      const r = rules[action];
      if (!r) return { delta: 0 };
      const s = get(cid), previousLevel = level(s.hearts).number;
      if (action === 'visit') token = 'visit:' + s.day;
      if (token && s.seen[token]) return { delta: 0, state: s };
      if (token) s.seen[token] = true;
      const amount = action === 'draw' ? (r.reward[rarity] || 0) : r.reward;
      if (!amount) { save(); return { delta: 0, state: s }; }
      const delta = Math.max(0, Math.min(amount, r.cap - (s.earned[action] || 0), dailyCap - earnedToday(s)));
      s.hearts += delta;
      s.earned[action] = (s.earned[action] || 0) + delta;
      s.counts[action] = (s.counts[action] || 0) + 1;
      s.lastActive = s.day;
      s.decayedThrough = s.day;
      save();
      return { delta, state: s, leveledUp: level(s.hearts).number > previousLevel };
    }
    function toggleLike(cid, uid) {
      const s = get(cid);
      s.likes[uid] = !s.likes[uid];
      save();
      return s.likes[uid] ? award(cid, 'like', { token: 'like:' + uid }) : { delta: 0, state: s };
    }
    function reminders() {
      const result = [];
      for (const cid of Object.keys(ledger)) {
        const s = get(cid);
        if (s.hearts > 0 && s.day - s.lastActive === 2 && s.reminded !== s.day) {
          s.reminded = s.day;
          result.push(cid);
        }
      }
      save();
      return result;
    }
    return { get, award, toggleLike, earnedToday, reminders };
  }
  const api = { rules, dailyCap, closerAt, dayNumber, level, create };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.RelationshipRules = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
