// Included only in the hosted build. The learner's pairing secret stays on device.
;(()=>{
 const keys=['yalla-fresh-v1','wb-db-fresh-v1']
 const snapshot=()=>JSON.stringify(Object.fromEntries(keys.map(k=>[k,localStorage.getItem(k)||'{}'])))
 const tokenKey='yalla-private-code',version='yalla-private-rev'
 let token=localStorage.getItem(tokenKey),rev=Number(localStorage.getItem(version)||0)
 let timer,busy=false,conflict=false,previous='',message=token?'Checking backup…':'Progress saves on this device.'
 const status=text=>{
   message=text
   const node=document.querySelector('#backup-status')
   if(node)node.textContent=text
 }
 async function send(path,body,code=token){
   if(!code)throw Object.assign(Error('Pair under Profile first.'),{status:0})
   const r=await fetch('https://yalla-private.yalla-hebrew.workers.dev/'+path,{
     method:'POST',headers:{Authorization:'Bearer '+code,'Content-Type':'application/json'},
     body:JSON.stringify(body),redirect:'error',credentials:'omit',signal:AbortSignal.timeout?.(30000)
   })
   if(!r.ok)throw Object.assign(Error('Request failed'),{status:r.status})
   return r.json()
 }
 const stamp=n=>{rev=n;localStorage.setItem(version,String(n))}
 const sync=async()=>{
   if(!token||busy||conflict)return
   const data=snapshot()
   if(data===previous)return
   busy=true
   try{
     const result=await send('progress',{rev,snapshot:data})
     stamp(result.rev);previous=data
     status('Backed up · '+new Date().toLocaleTimeString())
   }catch(e){
     conflict=e.status===409
     status(conflict?'Cloud copy changed. Choose a copy below.':e.status===401?'Code expired. Disconnect and pair again.':'Saved locally · backup pending')
   }finally{busy=false}
 }
 function changed(){
   clearTimeout(timer)
   if(token&&!conflict)timer=setTimeout(sync,1500)
 }
 window.yallaSave=changed
 window.yallaTutor=prompt=>send('tutor',{prompt})
 addEventListener('online',sync)
 document.addEventListener('visibilitychange',sync)
 setInterval(sync,30000)
 const xp=data=>Number(JSON.parse(JSON.parse(data)[keys[0]]).xp||0)
 window.yallaProfile=(page,el,btn)=>{
   const panel=el('div','','panel')
   page.append(panel)
   const draw=()=>{
     panel.classList.add('cloud-profile')
     const note=el('p',message)
     note.id='backup-status'
     panel.replaceChildren(el('b',token?'Cloud backup & AI':'Connect backup & AI'),note)
     const code=el('input')
     code.type='password';code.placeholder='Private pairing code';code.autocomplete='off'
     code.autocapitalize='none';code.spellcheck=false;code.autocorrect='off'
     async function connect(){
       if(busy)return
       busy=true
       const key=token||code.value.trim()
       try{
         status('Checking cloud copy…')
         const cloud=await send('progress',{read:true},key)
         token=key;localStorage.setItem(tokenKey,token)
         code.value=''
         if(cloud.rev&&cloud.snapshot!==snapshot()){
           conflict=true
           status('On device · '+xp(snapshot())+' XP   /   Cloud · '+xp(cloud.snapshot)+' XP')
           const restore=btn('Restore cloud copy',()=>{
             if(!confirm('Replace progress on this device with the cloud copy?'))return
             const data=JSON.parse(cloud.snapshot)
             localStorage.setItem('yalla-before-restore',snapshot())
             for(const k of keys)localStorage.setItem(k,data[k]||'{}')
             stamp(cloud.rev)
             location.reload()
           },'action')
           const keep=btn('Use this device instead',()=>{
             if(!confirm('Replace your cloud backup with this device’s progress?'))return
             stamp(cloud.rev);conflict=false;previous='';draw();sync()
           },'link')
           panel.replaceChildren(el('b','Choose which progress to keep'),note,restore,keep)
         }else{
           stamp(cloud.rev);conflict=false;previous=cloud.snapshot||''
           status('Connected · AI ready');draw()
         }
       }catch(e){status(e.status===401?'Check your pairing code.':'Couldn’t connect. Try again online.')}
       finally{busy=false}
       if(token&&!conflict)sync()
     }
     if(!token){
       panel.append(el('small','Paste the private code from your Mac here to enable Claude and back up your progress.'),code,btn('Connect',connect,'action'))
     }else{
       panel.append(btn('Check cloud copy',connect,'tile'),btn('Disconnect',()=>{
         if(busy)return
         token=null;localStorage.removeItem(tokenKey);localStorage.removeItem(version)
         conflict=false;rev=0;previous='';status('Progress saves on this device.');draw()
       },'link'))
     }
   }
   draw()
 }
})();

(function () {
  const KEY = "wb-db-fresh-v1";
  const load = () => { try { return JSON.parse(localStorage.getItem(KEY) || "{}"); } catch (e) { return {}; } };
  const store = load();
  const path = "data/users/local/progress";
  // Fork once. The previous database and the export remain untouched.
  if (!store[path]) {
    const old = JSON.parse(localStorage.getItem("wb-db-v1") || "{}");
    if (old[path]) {
      store[path] = {...old[path],words:{},split1:true};
      store.__seeded = true;
      localStorage.setItem(KEY,JSON.stringify(store));
    }
  }
  const persist = () => { try { localStorage.setItem(KEY, JSON.stringify(store));window.yallaSave() } catch (e) {} };
  const isObj = v => v && typeof v === "object" && !Array.isArray(v);
  const merge = (a, b) => { const o = { ...(a || {}) }; for (const [k, v] of Object.entries(b)) o[k] = isObj(v) && isObj(o[k]) ? merge(o[k], v) : v; return o; };
  const subs = {};
  const snap = p => ({ exists: p in store, data: () => structuredClone(store[p]) });
  const emit = p => (subs[p] || []).forEach(f => { try { f(snap(p)); } catch (e) { console.error(e); } });

  const seeded = Promise.resolve();
  const doc = p => ({
    async get() { await seeded; return snap(p); },
    async set(d) { store[p] = structuredClone(d); persist(); emit(p); },
    async update(d) { store[p] = merge(store[p], d); persist(); emit(p); },
    onSnapshot(cb) { (subs[p] ||= []).push(cb); seeded.then(() => cb(snap(p))); return () => { subs[p] = subs[p].filter(f => f !== cb); }; },
  });

  const sample = {json:prompt=>window.yallaTutor(prompt)};
  const user = { id: async () => "local", isOwner: async () => true };

  window.claude = { use: async name => ({ db: { doc }, sample, user })[name] ?? null };
})();
