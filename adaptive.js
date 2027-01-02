import {shuffled} from './review.js'

// Select on arrival, since the feed plans ahead of the learner's answers.
export function nextPrompt(g,state,locked,mixed=false){
 const remaining=g.words.filter(c=>!locked(c))
 const pool=remaining.length?remaining:g.words
 const recent=state.recentPractice||[]
 const rank=c=>{
   const i=recent.indexOf(c.id)
   if(i!==-1)return -100+i
   if(state.support?.[c.id])return 10
   if(state.production[c.id]?.due<=Date.now())return 8
   return 4-(state.recalls[c.id]||0)
 }
 // Interpose a maintenance review when only one tricky word is left.
 if(!mixed&&remaining.length===1&&recent[0]===remaining[0].id&&g.words.length>1){
   const others=g.words.filter(locked)
   return {c:others.find(w=>!recent.includes(w.id))||others[0],support:false}
 }
 const c=pool.slice().sort((a,b)=>rank(b)-rank(a))[0]
 return {c,support:!!state.support?.[c.id]}
}

export function adaptiveCard({slide,g,state,locked,el,btn,detail,hooks,recordRecall,save,done,match}){
 const {c,support}=nextPrompt(g,state,locked,!!slide.dataset.set)
 slide.dataset.word=c.id
 const hero=el('div','','hero'),prompt=el('div','','prompt recall-prompt'),controls=el('div','','controls')
 const label=el('div',support?'With support':'Recall','label')
 const next=done?btn('Back to Learn',()=>done(true),'next'):btn('↑   Swipe up for next',()=>slide.nextElementSibling?.scrollIntoView({behavior:'smooth'}),'next')
 hero.append(label,prompt)
 slide.replaceChildren(hero,controls,next)
 state.recentPractice=[c.id,...(state.recentPractice||[]).filter(id=>id!==c.id)].slice(0,2)
 save()
 const title=()=>el('small',g.title+' · '+g.words.filter(locked).length+'/'+g.words.length+' locked')
 const hook=hooks[c.key]||c.hook
 prompt.append(title(),el('h2',c.en))
 const complete=(ok,guided)=>{
   state.support??={}
   state.support[c.id]=!ok
   const priorGap=state.retained?.[c.id]?.gap||0
   const known=locked(c)
   if(!guided)recordRecall(c,ok)
   else save()
   const finished=g.words.every(locked)
   const result=guided?(ok?'Good. Try without help next time.':'Let’s revisit this one.'):(finished?'Set locked ✓':ok?'✓ Correct · '+state.recalls[c.id]+' / 3':'Review again soon')
   label.textContent=guided?'Guided practice':'Recall'
   prompt.replaceChildren(title(),btn(c.he,()=>detail(c),'big'),el('div',c.tr,'tr'),el('div',c.en))
   controls.replaceChildren(el('b',result,ok?'good':'miss'),el('small',c.root))
   if(!known&&locked(c))controls.prepend(el('b','Word learned ✓','good'))
   const gap=state.retained?.[c.id]?.gap||0
   if(gap>priorGap)controls.append(el('small','Remembered after '+gap+(gap===1?' day':' days'),'good'))
   if(!ok&&hook)controls.append(el('small',hook))
   controls.append(el('div',c.sentence[0],'he'),el('small',c.sentence[2]))
   if(done)next.replaceWith(btn(finished?'Back to Learn':'Continue →',()=>done(finished),'next'))
 }
 if(support){
   prompt.append(el('p','Pick the Hebrew. This step gives you a hint without counting toward a lock.'))
   for(const word of shuffled([c,...shuffled(g.words.filter(x=>x.he!==c.he&&x.en!==c.en)).slice(0,2)])){
     controls.append(btn(word.he,()=>complete(word===c,true),'tile he'))
   }
   return
 }
 const input=el('input')
 input.dir='rtl';input.lang='he';input.autocomplete='off';input.spellcheck=false
 input.placeholder='…'
 prompt.append(el('p','Recall it silently or type it in Hebrew.'))
 const reveal=btn('Reveal Hebrew',()=>{
   const value=input.value.trim()
   const norm=s=>s.replace(/[^א-ת]/g,'')
   if(value){
     const right=norm(c.he)===norm(value)
     complete(right,false)
     if(!right)controls.prepend(el('small','You wrote '+value))
     return
   }
   controls.replaceChildren(btn(c.he,()=>detail(c),'big'),el('small',c.root))
   const row=el('div','','row')
   row.append(btn('Missed it',()=>complete(false,false)),btn('Knew it',()=>complete(true,false),'action'))
   controls.append(row)
 },'action')
 input.oninput=()=>reveal.textContent=input.value.trim()?'Check Hebrew':'Reveal Hebrew'
 input.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)reveal.click()}
 controls.append(input,reveal,btn('Teach me',()=>complete(false,false),'link'))
 if(match)controls.append(btn('Match these words',match,'link'))
}
