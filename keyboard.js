// iOS can pan the visual viewport without resizing the fixed app shell.
const viewport=window.visualViewport
const shell=document.querySelector('main')
let frame
function fit(){
 cancelAnimationFrame(frame)
 frame=requestAnimationFrame(()=>{
   const field=document.activeElement
   const editing=field?.matches('textarea,input:not([type=file],[type=checkbox],[type=radio],[type=range])')
   const compact=editing&&viewport.scale===1&&innerHeight-viewport.height>90
   shell.classList.toggle('typing',!!compact)
   if(!compact)return
   shell.style.setProperty('--visible',viewport.height+'px')
   shell.style.setProperty('--pan',viewport.offsetTop+'px')
   const r=field.getBoundingClientRect()
   if(r.bottom>viewport.offsetTop+viewport.height-24||r.top<viewport.offsetTop+12)
     field.scrollIntoView({block:'center',behavior:'instant'})
 })
}
if(viewport){
 viewport.addEventListener('resize',fit)
 viewport.addEventListener('scroll',fit)
 document.addEventListener('focusin',fit)
 document.addEventListener('focusout',fit)
}
