 
(function (root) {
  'use strict';
  const base = '/islam/ramadan/family/';
  const integer = (value, low, high) => Number.isSafeInteger(value) && value >= low && value <= high;
  const idOK = value => typeof value === 'string' && /^[A-Za-z0-9_-]{22}$/.test(value);
  const keyOK = value => typeof value === 'string' && /^[A-Za-z0-9_-]{43}$/.test(value);
  const labelOK = value => typeof value === 'string' && value.trim() === value && value.length <= 64 && !/[\u0000-\u001f\u007f]/.test(value);
  function fail(code) { throw new Error(code); }
  function encode(bytes) {
    return btoa(Array.from(bytes, n => String.fromCharCode(n)).join('')).replace(/=/g,'').replace(/\+/g,'-').replace(/\//g,'_');
  }
  function decode(text) { return Uint8Array.from(atob(text.replace(/-/g,'+').replace(/_/g,'/')), c => c.charCodeAt(0)); }
  function random(size) { return encode(crypto.getRandomValues(new Uint8Array(size))); }
  function portion(n, seat) {
    if (!integer(n,2,30) || !integer(seat,0,n-1)) fail('bad-link');
    const first = Math.floor(seat*30/n)+1, last = Math.floor((seat+1)*30/n);
    return {first, last, length:last-first+1};
  }
  function receiptBytes(v) {
    return new TextEncoder().encode(['fawz-family-update-v1',v.id,v.n,v.seat,v.rev,v.done].join('|'));
  }
  function importKey(secret, use) {
    return crypto.subtle.importKey('raw',decode(secret),{name:'HMAC',hash:'SHA-256'},false,[use]);
  }
  function valid(v) {
    if (!v || v.v!==1 || !idOK(v.id) || !integer(v.n,2,30)) fail('bad-link');
    if (v.type==='summary') {
      if (!labelOK(v.name) || !Array.isArray(v.parts) || v.parts.length!==v.n ||
          !v.parts.every((d,i)=>integer(d,0,portion(v.n,i).length))) fail('bad-link');
    } else {
      const scope=portion(v.n,v.seat);
      if (v.type==='invite') {
        if (!labelOK(v.name) || !keyOK(v.key) || v.seat===0 || !integer(v.rev,0,Number.MAX_SAFE_INTEGER) || !integer(v.done,0,scope.length)) fail('bad-link');
      } else if (v.type==='update') {
        if (!integer(v.rev,1,Number.MAX_SAFE_INTEGER) || !integer(v.done,0,scope.length) || !keyOK(v.proof)) fail('bad-link');
      } else fail('bad-link');
    }
    return v;
  }
  function parse(hash) {
    if (!hash) return null;
    try {
      if (!/^#fc=[A-Za-z0-9_-]{1,4096}$/.test(hash)) fail('bad-link');
      return valid(JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(decode(hash.slice(4)))));
    } catch (_) { fail('bad-link'); }
  }
  function link(v) {
    valid(v);
    return location.origin + base + '#fc=' + encode(new TextEncoder().encode(JSON.stringify(v)));
  }
  let database;
  function open() {
    if (database) return database;
    database = new Promise((resolve,reject)=>{
      const req=indexedDB.open('fawz-family-khatma-preview',1);
      req.onupgradeneeded=()=>req.result.createObjectStore('plans',{keyPath:'id'});
      req.onsuccess=()=>{
        const db=req.result;
        db.onversionchange=()=>{db.close();database=null;};
        resolve(db);
      };
      req.onerror=()=>reject(req.error);
    }).catch(err=>{database=null;throw err;});
    return database;
  }
  async function all() {
    const db=await open();
    return new Promise((resolve,reject)=>{
      const req=db.transaction('plans','readonly').objectStore('plans').getAll();
      req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error);
    });
  }
  async function change(id, mutate) {
    const db=await open();
    return new Promise((resolve,reject)=>{
      const tx=db.transaction('plans','readwrite'), store=tx.objectStore('plans'), get=store.get(id);
      let result, reason;
      get.onsuccess=()=>{
        try { result=mutate(get.result);if(result)store.put(result);else store.delete(id); }
        catch(err){reason=err;tx.abort();}
      };
      tx.oncomplete=()=>resolve(result);
      tx.onabort=()=>reject(reason || tx.error || Error('storage'));
      tx.onerror=()=>{};
    });
  }
  function create(name,n) {
    if (!labelOK(name) || !integer(n,2,30)) fail('bad-plan');
    const id=random(16);
    return change(id,existing=>{
      if(existing)fail('changed');
      return {v:1,id,n,name,host:true,seat:0,created:Date.now(),keys:Array.from({length:n},()=>random(32)),
        revisions:Array(n).fill(0),parts:Array(n).fill(0)};
    });
  }
  function invite(plan,seat) {
    if(!plan.host || !integer(seat,1,plan.n-1))fail('bad-plan');
    return link({v:1,type:'invite',id:plan.id,n:plan.n,name:plan.name,seat,key:plan.keys[seat],rev:plan.revisions[seat],done:plan.parts[seat]});
  }
  function join(v) {
    valid(v);if(v.type!=='invite' || v.seat===0)fail('bad-link');
    return change(v.id,old=>{
      if(old){
        if(old.host || old.seat!==v.seat || old.key!==v.key || old.n!==v.n)fail('different-seat');
        if(v.rev>old.rev){old.done=v.done;old.rev=v.rev;}
        return old;
      }
      return {v:1,id:v.id,n:v.n,name:v.name,host:false,seat:v.seat,key:v.key,created:Date.now(),done:v.done,rev:v.rev};
    });
  }
  const revision = p => p.host?p.revisions[p.seat]:p.rev;
  const completed = p => p.host?p.parts[p.seat]:p.done;
  function mark(plan,delta) {
    if (delta!==1 && delta!==-1)fail('bad-plan');
    return change(plan.id,current=>{
      if(!current || current.seat!==plan.seat || revision(current)!==revision(plan))fail('changed');
      const next=completed(current)+delta;
      if(!integer(next,0,portion(current.n,current.seat).length))fail('changed');
      const version=Math.max(Date.now(),revision(current)+1);
      if(current.host){current.parts[current.seat]=next;current.revisions[current.seat]=version;}
      else{current.done=next;current.rev=version;}
      return current;
    });
  }
  async function updateLink(plan) {
    if(plan.host || !plan.rev)fail('bad-plan');
    const v={v:1,type:'update',id:plan.id,n:plan.n,seat:plan.seat,rev:plan.rev,done:plan.done};
    v.proof=encode(new Uint8Array(await crypto.subtle.sign('HMAC',await importKey(plan.key,'sign'),receiptBytes(v))));
    return link(v);
  }
  async function verifyUpdate(plan,v) {
    valid(v);
    if(v.type!=='update' || !plan || !plan.host || plan.id!==v.id || plan.n!==v.n || v.seat===0)fail('organizer');
    const ok=await crypto.subtle.verify('HMAC',await importKey(plan.keys[v.seat],'verify'),decode(v.proof),receiptBytes(v));
    if(!ok)fail('bad-link');
  }
  async function accept(plan,v) {
    await verifyUpdate(plan,v);
    return change(plan.id,current=>{
      if(!current || !current.host || current.keys[v.seat]!==plan.keys[v.seat])fail('changed');
      if(v.rev<current.revisions[v.seat])fail('older');
      if(v.rev===current.revisions[v.seat] && v.done!==current.parts[v.seat])fail('changed');
      current.revisions[v.seat]=v.rev;current.parts[v.seat]=v.done;
      return current;
    });
  }
  function summary(plan) {
    if(!plan.host)fail('organizer');
    return link({v:1,type:'summary',id:plan.id,n:plan.n,name:plan.name,parts:plan.parts.slice()});
  }
  root.FawzFamily={all,create,join,mark,invite,accept,updateLink,verifyUpdate,summary,parse,portion,completed,revision,
    remove:id=>change(id,()=>null),base};
})(window);
