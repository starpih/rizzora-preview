/* Shared preview entitlement rules. Purchases and authentication are simulated. */
(function(root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.AccountPolicy = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function() {
  const MONTHLY_STAMINA = 6000;
  function balance(buckets, now = Date.now()) {
    return buckets.reduce((sum, b) => sum + ((b.exp == null || b.exp > now) ? Math.max(0, b.left) : 0), 0);
  }
  function consume(buckets, cost, now = Date.now()) {
    if (!Number.isSafeInteger(cost) || cost <= 0 || balance(buckets, now) < cost) return false;
    const eligible = buckets.filter(b => b.left > 0 && (b.exp == null || b.exp > now))
      .sort((a, b) => (a.exp ?? Infinity) - (b.exp ?? Infinity));
    for (const b of eligible) {
      const take = Math.min(b.left, cost); b.left -= take; cost -= take;
      if (!cost) break;
    }
    return true;
  }
  function renewAt(cycle, start = Date.now()) {
    const date = new Date(start), day = date.getDate();
    date.setDate(1);
    date.setMonth(date.getMonth() + ({monthly:1, quarterly:3, yearly:12}[cycle] || 1));
    const lastDay = new Date(date.getFullYear(), date.getMonth()+1, 0).getDate();
    date.setDate(Math.min(day, lastDay));
    return date.getTime();
  }
  return {MONTHLY_STAMINA, balance, consume, renewAt};
});
