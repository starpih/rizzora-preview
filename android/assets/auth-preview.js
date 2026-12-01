/* Preview-only code flow. Real OTP issuance and verification belong on the server. */
(function(root,factory){
  const api=factory();
  if(typeof module==='object' && module.exports)module.exports=api;
  else root.AuthPreview=api;
})(typeof globalThis!=='undefined'?globalThis:this,function(){
  const CODE='123456', COOLDOWN=30000, TTL=300000;
  const normalize=email=>String(email).trim().toLowerCase();
  function create(){
    let challenge=null;
    const cooldowns=new Map();
    return {
      issue(email,now=Date.now()){
        email=normalize(email);
        if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))return {ok:false,reason:'email'};
        const until=cooldowns.get(email)||0;
        if(until>now){
          if(challenge?.email===email && now<challenge.expires)return {ok:true,resumed:true};
          return {ok:false,reason:'cooldown',seconds:Math.ceil((until-now)/1000)};
        }
        challenge={email,expires:now+TTL};
        cooldowns.set(email,now+COOLDOWN);
        return {ok:true,resumed:false};
      },
      remaining(email,now=Date.now()){return Math.max(0,Math.ceil(((cooldowns.get(normalize(email))||0)-now)/1000))},
      verify(code,now=Date.now()){
        if(!challenge)return {ok:false,reason:'missing'};
        if(now>=challenge.expires)return {ok:false,reason:'expired'};
        if(!/^\d{6}$/.test(String(code)))return {ok:false,reason:'format'};
        if(code!==CODE)return {ok:false,reason:'code'};
        challenge=null; return {ok:true};
      },
      invalidate(){challenge=null},
      reset(){challenge=null;cooldowns.clear()}
    };
  }
  return {create,CODE,COOLDOWN,TTL};
});
