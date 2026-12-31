// One owner for the Home Screen shell and the keyboard's visible viewport.
const viewport=window.visualViewport
const shell=document.querySelector('main')
const standalone=navigator.standalone||matchMedia('(display-mode: standalone)').matches
if(standalone){
 document.documentElement.style.height=document.body.style.height='100lvh'
 shell.style.height='var(--visible, max(100%, 100lvh))'
}
let frame
function fit(){
 cancelAnimationFrame(frame)
 frame=requestAnimationFrame(()=>{
   const field=document.activeElement
   const editing=field?.matches('textarea,input:not([type=file],[type=checkbox],[type=radio],[type=range])')
   const compact=editing&&viewport.scale===1&&
     (field.closest('.songs')||Math.max(innerHeight,document.body.offsetHeight)-viewport.height>90)
   shell.classList.toggle('typing',!!compact)
   if(!compact){
     shell.style.removeProperty('--visible')
     return
   }
   shell.style.setProperty('--visible',viewport.height+'px')
   shell.style.setProperty('--pan',viewport.offsetTop+'px')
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
