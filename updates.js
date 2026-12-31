const build=47
const sw=navigator.serviceWorker
const banner=document.querySelector('#update-ready')
let ready=false
let status=''
function report(text){
 status=text
 const output=document.querySelector('#release-status')
 if(output)output.textContent=text
}
function available(){
 ready=true
 banner.hidden=false
 report('New version ready')
}
banner.onclick=()=>location.reload()
let registration
async function check(){
 if(!sw)return report('Updates require HTTPS')
 if(ready)return
 if(!navigator.onLine)return report('Offline · check again online')
 report('Checking…')
 try{
   const reg=await registration
   if(!reg)throw Error()
   await reg.update()
   const pending=reg.installing||reg.waiting
   if(pending){
     report('Downloading update…')
     pending.addEventListener('statechange',()=>{
       if(pending.state==='redundant'&&!ready)report('Download failed · try again')
     })
   }else if(!ready)report('Up to date')
 }catch{if(!ready)report('Couldn’t check · try again')}
}
if(sw){
 const initial=sw.controller
 sw.addEventListener('controllerchange',()=>{
   if(first)available()
   else if(!ready)report('Ready offline')
   first=sw.controller
 })
 let first=initial

 sw.addEventListener('message',e=>{if(e.data?.build>build)available()})
 registration=sw.register('sw.js',{updateViaCache:'none'}).then(reg=>{
   reg.active?.postMessage('build')
   return reg
 }).catch(()=>null)
 if(initial)check()
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)check()})
 window.addEventListener('online',check)
}
export function releaseInfo(el,btn){
 const box=el('div','','release')
 const version=el('div')
 const output=el('small',status)
 output.id='release-status'
 version.append(el('b','Yalla v'+build),output)
 box.append(version,btn('Check for updates',check,'link'))
 return box
}
