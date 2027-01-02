// One owner for the Home Screen shell and the keyboard's visible viewport.
const viewport=window.visualViewport
const shell=document.querySelector('main')
const standalone=navigator.standalone||matchMedia('(display-mode: standalone)').matches
if(standalone){
 document.documentElement.classList.add("standalone")
 document.documentElement.style.height=document.body.style.height='100lvh'
 shell.style.height='var(--visible, max(100%, 100lvh))'
}
// During keyboard animation the browser may retain a pixel offset belonging
// to the smaller cards. Hold the actual article until the viewport settles.
const stream=document.querySelector('#stream')
let anchor,releaseTimer,alignment
function release(){
 clearTimeout(releaseTimer)
 cancelAnimationFrame(alignment)
 anchor=null
}
export function resizingFeed(){
 return !!anchor?.isConnected&&!stream.hidden
}
function align(){
 if(!resizingFeed())return
 const delta=anchor.getBoundingClientRect().top-stream.getBoundingClientRect().top
 if(Math.abs(delta)>1)stream.scrollTop+=delta
}
function settle(){
 if(!resizingFeed())return release()
 align()
 cancelAnimationFrame(alignment)
 alignment=requestAnimationFrame(align)
 clearTimeout(releaseTimer)
 releaseTimer=setTimeout(()=>{align();release()},350)
}
function hold(field){
 const article=field?.closest('#stream > article')
 if(!article)return
 anchor=article
 settle()
}
for(const event of ['touchstart','touchmove','pointerdown','wheel'])
 stream.addEventListener(event,release,{passive:true,capture:true})
stream.addEventListener('scroll',align,{passive:true})
stream.addEventListener('keydown',e=>{
 if(e.key!=='Enter'||e.isComposing||!e.target.matches('input'))return
 hold(e.target)
 if(e.target.onkeydown)e.preventDefault()
 fit()
},true)
stream.addEventListener('focusin',e=>{
 if(e.target.matches('textarea,input:not([type=range])'))hold(e.target)
})
stream.addEventListener('focusout',e=>{
 if(shell.classList.contains('typing'))hold(e.target)
})
let frame
function fit(){
 cancelAnimationFrame(frame)
 frame=requestAnimationFrame(()=>{
   const field=document.activeElement
   const editing=field?.matches('textarea,input:not([type=file],[type=checkbox],[type=radio],[type=range])')
   const compact=editing&&viewport.scale===1&&
     (field.closest('.songs')||Math.max(innerHeight,document.body.offsetHeight)-viewport.height>90)
   if(compact&&(!shell.classList.contains('typing')||shell.clientHeight!==Math.round(viewport.height)))hold(field)
   shell.classList.toggle('typing',!!compact)
   if(!compact){
     shell.style.removeProperty('--visible')
     settle()
     return
   }
   shell.style.setProperty('--visible',viewport.height+'px')
   shell.style.setProperty('--pan',viewport.offsetTop+'px')
   settle()
   const r=field.getBoundingClientRect()
   if(r.bottom>viewport.offsetTop+viewport.height-24||r.top<viewport.offsetTop+12)
     field.scrollIntoView({block:'center',behavior:'instant'})
 })
}
if(viewport){
 for(const event of ['resize','scroll'])viewport.addEventListener(event,fit)
 for(const event of ['focusin','focusout'])document.addEventListener(event,fit)
 window.addEventListener('pageshow',fit)
 window.addEventListener('resize',fit)
}
