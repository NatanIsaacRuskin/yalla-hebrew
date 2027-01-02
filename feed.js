import {photoPost} from './photos.js'
import {studied,closestTexts} from './practice-pool.js'
import {attempt} from './journey.js'
import {resizingFeed} from './keyboard.js'
import {storyDeck} from './stories.js'
import {gaps,stopAudio} from './listen.js'
import {families} from './families.js'
import {skillStore,followUp,rankContext} from './skills.js'
import {passages,contexts} from './context.js'
import {languageGoals,migrateApplied,prepare,priorSets,wordSets,curriculum,tenses,migrateLevels,upgradeOrder} from './course.js'
import {review,pick,shuffled,choose} from './review.js'
const stream=document.querySelector('#stream')
const stats=document.querySelector('#stats')
import {game} from './game.js'
const bookmark='<svg><path d="M5 4q0-1 1-1h12q1 0 1 1v17l-7-5-7 5z"/></svg>'
const db=await window.claude.use('db')
const doc=db.doc('data/users/local/progress')
const data=(await doc.get()).data()||{}
const stars=data.stars||{}, progress=data.words||{}
const state=JSON.parse(localStorage.getItem('yalla-fresh-v1')||'null')||{reviews:{},best:0}
state.production??={}
state.dictation??={}
state.sentences??={}
state.roots??={}
const track=type=>skillStore(state,type)
if(state.types?.includes('hunt'))state.types=[...new Set(state.types.map(t=>t==='hunt'?'context':t))]
const save=()=>{localStorage.setItem('yalla-fresh-v1',JSON.stringify(state));window.yallaSave?.()}
const cards=await fetch('data/cards.json').then(r=>r.json())
prepare(cards)
const trees=families(cards)
const sets=wordSets(cards)
const locked=c=>c.ids.every(id=>progress[id]?.lk||progress[id]?.s>=3)
if(!state.previousSets){
 const old=priorSets(cards)
 state.previousSets={}
 for(const g of old){
   if(g.words.every(locked))state.previousSets[g.level]=(state.previousSets[g.level]||0)+1
   if(g.id===state.setId)state.setId=sets.find(s=>s.words.some(w=>w.id===(g.words.find(c=>!locked(c))||g.words[0]).id))?.id
 }
}
upgradeOrder(state,cards,sets,locked)
migrateLevels(state,sets,locked)
migrateApplied(state,sets,locked)

const activeLevel=()=>curriculum(state,sets,locked)
let short,pools,reviewPools,stage,windowSize
function updateCourse(){
 const level=activeLevel()
 // Introduce a small group of new sets at every level. Old material stays
 // available for spaced review without opening the entire new level at once.
 const local=sets.filter(g=>g.level===level)
 const firstOpen=local.findIndex(g=>g.words.some(c=>!locked(c)))
 const start=firstOpen<0?local.length:firstOpen
 const seen=c=>locked(c)||state.reviews[c.id]?.reps||state.production[c.id]?.reps
 const familiar=local.slice(start,start+4).filter(g=>g.words.filter(seen).length>=3).length
 const size=start+4+familiar
 const signature=size+'/'+state.setId
 if(stage===level&&windowSize===signature)return
 windowSize=signature
 stage=level
 const allowed=new Set(local.slice(0,size))
 const available=sets.filter(g=>g.level<=stage).flatMap(g=>g.words).filter(c=>c.he.length<24&&c.en.length<=34)
 const first=sets.filter(g=>g.level<=stage).flatMap(g=>g.words.filter(c=>
   g.level<stage||allowed.has(g)||g.id===state.setId||state.reviews[c.id]||state.production[c.id]
 )).filter(c=>c.he.length<24&&c.en.length<=34)
 // Some early bundles contain no verbs. Keep a small present-tense pool.
 const verbs=first.filter(c=>c.forms)
 short=first
pools={
  roots:trees.filter(f=>f.base.level<=stage||f.base.id==='rats.run').flatMap(f=>f.nodes),
  context:available.filter(c=>contexts.some(p=>p.level<=stage&&p.id===c.id)),
  meaning:short,
  produce:short,
  gender:available.filter(c=>c.gender&&!c.gender.includes('·')&&!c.gender.includes(' or ')).slice(0,Math.max(6,first.length-20)),
  flip:short,
  match:short.filter(c=>c.en.length<=16&&c.he.length<=16),
  verb:verbs.length>=4?verbs:available.filter(c=>c.forms).slice(0,4),
  sentence:short.filter(c=>c.sentence[0].length<49&&c.sentence[2].length<65&&c.tokens.every(Boolean)),
  build:short.filter(c=>c.tokens.length>=3&&c.tokens.length<=6&&c.sentence[0].length<39&&c.sentence[2].length<50&&!/[,:;]/.test(c.sentence[0])),
  word:short.filter(c=>c.sentence[0].length<44&&c.sentence[2].length<55)
}
 // Review includes material encountered outside the current feed window.
 const transfer=pools.context.filter(c=>passages.some(p=>p.id===c.id&&p.level<=stage))
 const recorded=transfer.filter(c=>passages.some(p=>p.id===c.id&&p.level<=stage&&p.audio))
 const audioGaps=gaps.filter(g=>g.level<=stage)
 reviewPools={roots:pools.roots,produce:available,flip:available,transfer,context:pools.context,
   gender:pools.gender,build:pools.build,verb:available.filter(c=>c.forms),dictation:[...recorded,...audioGaps]}
 const early=items=>{
   const subset=items.filter(c=>first.includes(c))
   return subset.length>=4?subset:[...new Set([...subset,...items])].slice(0,5)
 }
 pools.context=early(pools.context)
 pools.transfer=early(transfer)
 pools.dictation=[...recorded,...audioGaps]
}
updateCourse()
const labels={verb:'Conjugation',roots:'Root trees',dictation:'Listen & fill',transfer:'Use it again',produce:'English → Hebrew',listen:'Listening',speak:'Speak back',context:'From context',focus:'Set practice',story:'Short stories',grammar:'Grammar lesson',write:'Write in Hebrew',gender:'Which gender?',meaning:'Pick the meaning',flip:'Flashcard',match:'Match four pairs',sentence:'Tap a word',word:'Word break',build:'Build the sentence'}
const mix=['roots','produce','transfer','dictation','listen','speak','context','context','focus','story','grammar','write','story','meaning','meaning','verb','flip','match','gender','build','sentence','word','verb','flip']
if(state.types&&!state.contextAdded&&mix.filter(t=>t!=='context'&&t!=='listen'&&t!=='speak').every(t=>state.types.includes(t)))state.types.push('context')
state.contextAdded=true
if(state.types&&mix.every(t=>t==='focus'||t==='speak'||state.types.includes(t))&&!state.types.includes('focus')&&!state.focusMigrated){
 state.types.push('focus')
}
state.focusMigrated=true
save()
const history=[],types=[]
let mode,current,combo,queue=[],lastIndex=0
const today=()=>new Date().toLocaleDateString('en-CA')
let lastKnown=cards.filter(locked).length
function counters(){
 if(state.day!==today()){state.day=today();state.count=0}
 updateCourse()
 const known=cards.filter(locked).length
 stats.innerHTML='<span>Level '+stage+'</span><b>'+known+(known===1?' word':' words')+' learned</b>'
 const earned=known>lastKnown
 lastKnown=known
 if(earned){
   stats.querySelector('b').classList.add('earned')
   // Three slides can already be mounted when a recall finishes a word.
   if(mode==='feed'&&!sessionType&&current?.isConnected){
     const upcoming=[...stream.children].slice(lastIndex+1)
     for(const slide of upcoming){
       if(!slide.visited&&!slide.scheduled&&slide.targetCard&&locked(slide.targetCard)){
         slide.dispose?.()
         slide.remove()
       }
     }
     if(upcoming.some(s=>!s.isConnected))fill()
   }
 }
}
const button=(text,cls,fn)=>{
 const b=document.createElement('button')
 b.className=cls
 b.textContent=text
 b.onclick=fn
 return b
}
let turn=0,sessionType
const audioTypes=new Set(['listen','dictation','speak'])
let quiet=sessionStorage.getItem('yalla-quiet')==='1'
function enabledTypes(){
 if(sessionType)return [sessionType]
 const selected=mix.filter(t=>state.types?state.types.includes(t):t!=='dictation')
 const allowed=quiet?selected.filter(t=>!audioTypes.has(t)):selected
 // Audio-only settings stay saved while a temporary silent mix is in use.
 return allowed.length?allowed:['meaning','context','focus','story','produce','flip']
}
function schedule(word,right,source,assisted=false){
 if(!assisted)attempt(state,source,right,word.level||stage,word.id)
 if(['produce','transfer'].includes(source)&&!assisted)ui.trackRecall(word,right)
 const stats=track(source)
 const old=stats[word.id]
 stats[word.id]={...review(old,right,Date.now()),visits:(old?.visits||0)+1}
 if(assisted)stats[word.id].assisted=true
 if(mode!=='feed')return
 queue=queue.filter(p=>!p.retry||p.card.id!==word.id||track(p.type)!==stats)
 const enabled=type=>enabledTypes().includes(type)
 if(right){
   if(word.ids&&locked(word))return
   const type=followUp(source,word,enabled,pools,track,Date.now())
   if(type){
     queue=queue.filter(p=>p.type!==type||p.card!==word)
     queue.splice(3+Math.floor(Math.random()*3),0,{type,card:word,retry:true,linked:source})
   }
   return
 }
 const retry=[source==='meaning'?'flip':source,source].find(t=>enabled(t)&&pools[t]?.includes(word))
 if(retry)queue.splice(3+Math.floor(Math.random()*4),0,{type:retry,card:word,retry:true})
}
const nextStory=storyDeck()
let sessionPool
function practicePool(type){
 const known=c=>studied(c,state,locked)
 const available=cards.filter(c=>c.level<=stage)
 const prefer=(items,fallback)=>{
   const familiar=items.filter(known)
   return familiar.length?familiar:fallback
 }
 if(type==='produce')return prefer(available,currentSet()?.words||short.slice(0,5))
 if(type==='verb')return prefer(available.filter(c=>c.forms),pools.verb.slice(0,4))
 if(type==='roots'){
   const knownNodes=pools.roots.filter(n=>known(n.family.base)||state.roots[n.id]?.reps)
   return knownNodes.length?knownNodes:null
 }
 if(type==='context')return reviewPools.context
 if(['transfer','dictation'].includes(type)){
   const source=passages
   const byId=new Map(available.map(c=>[c.id,c]))
   const texts=source.filter(s=>s.level<=stage&&byId.has(s.id)&&(type!=='dictation'||s.audio))
   if(type==='dictation')texts.push(...gaps.filter(g=>g.level<=stage))
   const matches=texts.filter(s=>s.human?ui.familiar(s.target):known(byId.get(s.id)))
   const pool=matches.length?matches:texts
   const ranked=closestTexts(pool,s=>s.text,ui.familiar)
   if(!matches.length&&ranked===pool)return pools[type]
   return ranked.map(s=>s.human?s:byId.get(s.id))
 }
}
function plan(){
 const previous=types.at(-1)
 const enabled=enabledTypes()
 const slot=turn++%10
 if((slot===2||slot===8)&&!sessionType){
   const due=[...weaknesses(),...dueCards()].find(p=>enabled.includes(p.type)&&p.type!==previous&&
     !history.slice(-4).includes(p.card.id)&&!queue.some(q=>q.card===p.card))
   if(due){
     history.push(due.card.id)
     types.push(due.type)
     return due
   }
 }
 // Rotate unfinished skills into one free slot per ten. Audio always waits for a tap.
 const skills=languageGoals(state,stage).filter(g=>!g.complete&&enabled.includes(g.type))
 const application=skills.length?skills[Math.floor((turn-1)/10)%skills.length].type:null
 const variety=['match','build','flip','verb','gender','sentence','meaning','roots','transfer','word'].filter(t=>enabled.includes(t))
 const rotate=variety[Math.floor((turn-1)/10)%variety.length]
 const scheduled=slot===5&&application?application:['context','focus',null,'story','grammar',turn%20>10?'roots':'listen','focus',rotate,null,'focus'][slot]
 const free=enabled.filter(t=>t!=='focus'&&t!=='grammar'&&t!==previous)
 const type=enabled.includes(scheduled)&&previous!==scheduled?scheduled:pick(free)||pick(enabled.filter(t=>t!==previous))||enabled[0]
 types.push(type)
 if(types.length>3)types.shift()
 if(type==='story'){
   const target=sessionType?null:currentSet()
   const card=nextStory(stage,history.slice(-12),ui.familiar,state.storyMemory,target?.words,1)
   if(card.id){history.push(card.id);if(history.length>30)history.shift()}
   return {type,card}
 }
 if(sessionType&&['listen','speak'].includes(type))return {type,card:{known:ui.familiar}}
 if(['listen','speak','focus','grammar','write'].includes(type))return {type}
 let card
 if(type==='context'){
   const pool=sessionPool||pools.context
   const byId=new Map(pool.map(c=>[c.id,c]))
   const focus=new Set((currentSet()?.words||[]).map(c=>c.id))
   const fresh=contexts.filter(p=>p.level<=stage&&byId.has(p.id)&&!history.slice(-Math.min(10,pool.length-1)).includes(p.id))
   const ranked=rankContext(fresh,ui.familiar,id=>studied(byId.get(id),state,locked),track(type),focus,Date.now())
   card=byId.get(pick(ranked.slice(0,3))?.id)||pick(pool)
 }else if(sessionPool?.length){
   const fresh=sessionPool.filter(c=>!history.slice(-Math.min(12,sessionPool.length-1||1)).includes(c.id))
   card=choose(fresh.length?fresh:sessionPool,history,stars,progress,track(type))
 }else if(type==='roots'){
   const last=history.map(id=>pools.roots.find(n=>n.id===id)).filter(Boolean).at(-1)
   const pool=pools.roots.filter(n=>n.family!==last?.family)
   const familiar=pool.filter(n=>locked(n.family.base)||state.production[n.family.base.id]?.reps)
   card=sessionType&&turn===1&&!Object.keys(state.roots).length?pools.roots[1]:
     choose(familiar.length&&Math.random()<.5?familiar:pool,history,stars,progress,state.roots)
 }else{
   const recent=history.slice(-12)
   const pool=pools[type].filter(c=>!(slot<2&&state.production[c.id]?.due<=Date.now())&&!recent.includes(c.id)&&
     (!c.human||!recent.some(id=>id.startsWith(c.id.slice(0,-1)))))
   card=choose(pool.length?pool:pools[type],history,stars,progress,track(type))
 }
 history.push(card.id)
 if(history.length>30)history.shift()
 return {type,card}
}
function spacedGroup(card){
 const list=[card]
 const recent=recentWords()
 while(list.length<4){
   const candidates=pools.match.filter(c=>list.every(a=>a.key!==c.key&&a.he!==c.he&&a.en!==c.en))
   if(!candidates.length)break
   const fresh=candidates.filter(c=>!locked(c)&&!recent.has(c.id))
   list.push(choose(fresh.length?fresh:candidates,history,stars,progress,state.reviews))
 }
 return list
}
function unique(card,pool,count){
 const list=[card]
 for(const c of shuffled(pool)){
   if(list.every(a=>a.key!==c.key&&a.he!==c.he&&a.en!==c.en))list.push(c)
   if(list.length===count)break
 }
 return list
}
function details(c){
 return '<div class="details"><b dir="rtl" lang="he">'+c.sentence[0]+'</b><span class="tr">'+c.sentence[1]+'</span>'+c.sentence[2]+'</div>'
}
function face(c){
 return '<h1 dir="rtl" lang="he" '+(c.he.length>14?'style="font-size:clamp(30px,10vw,50px)"':'')+'>'+c.he+'</h1><div class="tr">'+c.tr+'</div>'
}
function show({card:c,type,group,onMatched,existing}){
 if(type==='focus')return ui.focusCard(!sessionType&&enabledTypes().length!==1)
 if(type==='storyReview')return ui.learningCard(type,c)
 if(['roots','transfer','dictation','listen','speak','story','grammar','write','context'].includes(type))return ui.learningCard(type,c)
 const slide=existing||document.createElement('article')
 slide.dataset.game=type
 slide.dataset.word=c.id
 if(['build','match','sentence','word'].includes(type))slide.className='compact'
 slide.innerHTML='<div class="hero"><div class="label"></div><div class="prompt"></div></div><div class="controls"></div><div class="feedback" aria-live="polite"></div>'
 const find=s=>slide.querySelector('.'+s)
 const prompt=find('prompt'),controls=find('controls'),feedback=find('feedback')
 const label=find('label')
 label.textContent=labels[type]||''
 prompt.innerHTML=face(c)
 let done=false,assisted=false
 if(type==='meaning'||type==='flip'){
   prompt.addEventListener('click',e=>{
     if(e.target.closest('h1 button')&&!done&&!controls.querySelector('.details'))assisted=true
   },true)
 }
 const mark=button('','save',async()=>{
   stars[c.key]=!stars[c.key]
   updateMark()
   await doc.update({stars:{[c.key]:stars[c.key]}})
 })
 mark.innerHTML=bookmark
 function updateMark(){
   mark.classList.toggle('active',!!stars[c.key])
   mark.setAttribute('aria-label',stars[c.key]?'Remove from saved':'Save word')
   mark.setAttribute('aria-pressed',!!stars[c.key])
 }
 slide.updateMark=updateMark
 updateMark()
 if(type!=='match')find('hero').append(mark)
 const next=button('↑   Swipe up for next','next',()=>{
slide.nextElementSibling?.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})
 })
 slide.append(next)
 if(mode==='practice')next.hidden=true
 const root=[c.gender.replace(' · feminine form below',''),c.root].filter(Boolean).join(' · ')
 function grade(correct,explain='',answers=[[c,correct]]){
   if(done)return
   done=true
   counters()
   state.count++
   if(correct!==null){
     combo=correct?combo+1:0
     const before=lastKnown
     const priorGap=state.retained?.[c.id]?.gap||0
     for(const [word,right] of answers){
       schedule(word,right&&!assisted,type,assisted)
       if(type==='verb'&&(!right||assisted))track(type)[word.id].missedForm=slide.formPrompt
     }
     const gap=state.retained?.[c.id]?.gap||0
     const milestone=[30,7,1].find(n=>priorGap<n&&gap>=n)
     const learned=cards.filter(locked).length>before
     const progressNote=type==='produce'?' · Recall '+(state.recalls[c.id]||0)+'/3':
       ['meaning','flip'].includes(type)&&correct?' · Recognition only':''
     const change=learned?' · Word learned!':milestone?' · Remembered after '+gap+(gap===1?' day':' days'):assisted?' · With help':locked(c)?'':progressNote
     feedback.innerHTML=type==='match'?'<b class="good">'+explain+change+'</b>':(correct?'<b class="good">Correct'+change+(combo>1?' · '+combo+' in a row':'')+'</b>':'<b class="miss">Keep practicing'+change+'</b>')+'<span>'+explain+'</span>'
   }
   counters()
   save()
   next.hidden=false
 }
 slide.leave=()=>{if(type==='word'||type==='sentence')grade(null)}
 function options(values,right,explain,he=false){
   const buttons=shuffled(values).map((v,i)=>{
     const b=button('','option',()=>{
       if(done)return
       buttons.forEach((btn,j)=>{
         btn.disabled=true
         if(btn.value===right)btn.classList.add('yes')
         else if(btn===b)btn.classList.add('no')
         btn.firstChild.textContent=btn.value===right?'✓':btn===b?'×':'ABCD'[j]
       })
       grade(v===right,explain)
     })
     b.value=v
     b.innerHTML='<i>'+'ABCD'[i]+'</i><span '+(he?'lang="he" dir="rtl"':'')+'>'+v+'</span>'
     if(he&&c.formSounds?.get(v))b.lastChild.dataset.formSound=c.formSounds.get(v)
     return b
   })
   controls.append(...buttons)
 }
 if(type==='produce'){
   prompt.replaceChildren()
   const title=document.createElement('h2')
   title.textContent=c.en
   prompt.append(title)
   const input=document.createElement('input')
   input.dir='rtl';input.lang='he';input.autocomplete='off';input.placeholder='…'
   const reveal=button('Reveal Hebrew','action',()=>{
     const guess=input.value.trim()
     const normalize=s=>s.replace(/[^א-ת]/g,'')
     const exact=guess&&normalize(guess)===normalize(c.he)
     controls.innerHTML='<div class="details"><b lang="he">'+c.he+'</b><span class="tr">'+c.tr+'</span>'+root+'</div>'
     if(guess){
       const line=document.createElement('small')
       line.textContent='You wrote '+guess
       controls.prepend(line)
     }
     if(guess)grade(exact)
     else{
       const row=document.createElement('div')
       row.className='row'
       const rate=right=>{row.remove();grade(right)}
       row.append(button('Missed it','tile',()=>rate(false)),button('Knew it','action',()=>rate(true)))
       controls.append(row)
     }
   })
   input.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)reveal.click()}
   input.oninput=()=>reveal.textContent=input.value.trim()?'Check Hebrew':'Reveal Hebrew'
   controls.append(input,reveal)
 }else if(type==='meaning'){
   const same=short.filter(a=>a.cat===c.cat)
   options(unique(c,same.length>=6?same:short,4).map(a=>a.en),c.en,root)
 }else if(type==='gender'){
   prompt.innerHTML+='<p>'+c.en+'</p>'
   options(['Masculine','Feminine'],c.gender.startsWith('f')?'Feminine':'Masculine',root)
 }else if(type==='verb'){
   const missed=track('verb')[c.id]?.missedForm
   const tense=missed&&tenses(stage).includes(missed.tense)?missed.tense:pick(tenses(stage)),forms=tense==='Present'?c.present:c.forms[tense==='Past'?1:2]
   const i=missed?.tense===tense?missed.i:pick([0,1,2,3])
   slide.formPrompt={tense,i}
   const people=tense==='Present'?['He','She','They (m)','They (f)']:['I','He','She','They']
   label.textContent=people[i]+' · '+tense
   prompt.innerHTML+='<p>'+c.en+'</p>'
   const other=shuffled([...new Set(forms)].filter(f=>f!==forms[i]))
   options([forms[i],...other.slice(0,2)],forms[i],root,true)
 }else if(type==='flip'){
   controls.append(button('Tap to reveal','action',()=>{
     controls.innerHTML='<div class="details"><b>'+c.en+'</b>'+root+'</div>'+details(c)+'<div class="row"></div>'
     const rate=v=>{if(!done){find('row').remove();grade(v);const r=state.reviews[c.id];feedback.append(' · Next review in '+(r.days?r.days+'d':'1 min'))}}
     find('row').append(button('← Missed','option',()=>rate(false)),button('Knew it →','action',()=>rate(true)))
     let start
     slide.ontouchstart=e=>{start=e.touches[0]}
     slide.ontouchend=e=>{
       const end=e.changedTouches[0],dx=end.clientX-start.clientX
       if(Math.abs(dx)>65&&Math.abs(dx)>2*Math.abs(end.clientY-start.clientY))rate(dx>0)
     }
   }))
 }else if(type==='word'){
   const forms=c.forms
   controls.innerHTML='<div class="details"><b>'+c.en+'</b>'+root+'</div>'+details(c)
   if(forms)controls.innerHTML+='<div class="details">He · '+tenses(stage).join(' / ')+'<b>'+[forms[0],forms[1][1],forms[2][1]].slice(0,stage).map(f=>'<bdi>'+f+'</bdi>').join(' · ')+'</b></div>'
 }else if(type==='sentence'){
   prompt.innerHTML='<div class="reading" lang="he" dir="rtl"></div>'
   c.sentence[0].split(/\s+/).forEach((word,i)=>{
     const t=c.tokens[i]
     find('reading').append(button(word,'',()=>{ui.lookup(word,c,t)}),' ')
   })
   controls.append(button('Reveal translation','action',()=>{
     controls.innerHTML='<div class="details"><span class="tr">'+c.sentence[1]+'</span><b>'+c.sentence[2]+'</b>'+c.he+' · '+root+'</div>'
   }))
 }else if(type==='build'){
   prompt.innerHTML='<h2>'+c.sentence[2]+'</h2>'
   const words=c.sentence[0].replace(/[.!?]/g,'').trim().split(/\s+/)
   controls.innerHTML='<div class="answer" dir="rtl" lang="he"></div><div class="tiles" dir="rtl"></div>'
   const chosen=[]
   const undo=button('Undo','tile',()=>{
     if(!done&&chosen.length){chosen.pop().disabled=false;paint()}
   })
   const paint=()=>find('answer').textContent=chosen.map(b=>b.textContent).join(' ')
   for(const word of shuffled(words)){
     const b=button(word,'tile',()=>{
       if(done)return
       chosen.push(b)
       b.disabled=true
       paint()
       if(chosen.length===words.length){
         const ok=find('answer').textContent===words.join(' ')
         controls.innerHTML=details(c)
         grade(ok,c.he+' · '+root)
         if(!ok)feedback.firstChild.textContent='Target word order'
       }
     })
     find('tiles').append(b)
   }
   controls.append(undo)
   feedback.textContent='Recreate the Word Bank example'
 }else if(type==='match'){
   group=group||spacedGroup(c)
   slide.targets=group.map(word=>word.id)
   const missed=new Set()
   prompt.innerHTML='<h2>0 / '+group.length+'</h2>'
   let first=null,pairs=0
   const columns=[shuffled(group),shuffled(group)]
   controls.classList.add('pairs')
   for(let i=0;i<group.length;i++)columns.forEach((col,side)=>{
     const word=col[i]
     const b=button(side?word.en:word.he,'tile',()=>{
       if(!first||first.side===side){
         first?.b.classList.remove('selected')
         first={b,word,side}
         b.classList.add('selected')
         return
       }
       first.b.classList.remove('selected')
       const ok=first.word===word
       for(const el of [first.b,b]){
         if(ok){el.disabled=true;el.classList.add('yes')}
         else{el.classList.add('no');setTimeout(()=>el.classList.remove('no'),350)}
       }
       if(ok){
         prompt.innerHTML='<h2>'+(++pairs)+' / '+group.length+'</h2>'
         feedback.textContent=word.he+' · '+word.root
         if(pairs===group.length){
           grade(!missed.size,'All pairs matched',group.map(a=>[a,!missed.has(a)]))
           if(onMatched)onMatched(next)
           else if(mode==='practice')ui.afterMatch(next)
         }
       }else{missed.add(word);missed.add(first.word)}
       first=null
     })
     if(!side)b.lang='he'
     controls.append(b)
   })
 }
 ui.attach(slide,c,type)
 if(!existing)stream.append(slide)
 return slide
}
let storyGap=0
// Connect material at render time so a change of active set affects buffered cards.
function currentSet(){
 return sets.find(g=>g.level===stage&&g.id===state.setId&&g.words.some(c=>!locked(c)))||
   sets.find(g=>g.level===stage&&g.words.some(c=>!locked(c)))
}
function recentWords(){
 return new Set([...stream.children].slice(-6).flatMap(s=>s.targets||[s.dataset.word]))
}
function connect(task){
 if(sessionType||!task.card&&task.type!=='listen')return task
 const group=currentSet()
 if(task.type==='listen')return group?{...task,card:group.words}:task
 const {type,card}=task
 if(!card.ids||!pools[type])return task
 if(task.due&&track(type)[card.id]?.due<=Date.now())return task
 if(task.retry&&!locked(card))return task
 const recent=recentWords()
 const open=pools[type].filter(c=>!c.ids||!locked(c))
 const fresh=open.filter(c=>!recent.has(c.id))
 const nearby=fresh.filter(c=>group?.words.includes(c))
 if(!task.due&&!task.retry&&fresh.includes(card)&&(!nearby.length||Math.random()>.4))return task
 const options=nearby.length&&type!=='context'?nearby:fresh.length?fresh:open
 if(!options.length)return task
 return {type,card:choose(options,history,stars,progress,track(type))}
}
function takeNext(){
 // Follow-ups bypass the planner. Check the actual previous activity too.
 const family=t=>t==='produce'?'focus':t
 const last=family(stream.lastElementChild?.dataset.game)
 const i=queue.findIndex(q=>family(q.type)!==last)
 return queue.splice(Math.max(0,i),1)[0]
}
function phrasesOn(){
 return mode==='feed'&&!sessionType&&enabledTypes().includes('grammar')&&enabledTypes().length>1
}
function fill(){
 while(queue.length<20)queue.push(plan())
 while(stream.children.length<lastIndex+4&&queue.length){
   const lesson=phrasesOn()&&ui.phraseBook.take()
   if(lesson){
     ui.phraseCard(lesson)
     continue
   }
   const storiesOn=enabledTypes().includes('story')
   const next=storiesOn&&storyGap>=3&&Object.values(state.storyWords||{})
     .filter(w=>w.level<=stage&&w.due<=Date.now()&&
       ![...stream.children].slice(lastIndex).some(slide=>slide.storyWord===w))
     .sort((a,b)=>a.due-b.due)[0]
   if(next){
     show({type:'storyReview',card:next}).storyWord=next
     storyGap=0
   }else{
     const task=connect(takeNext())
     const photo=task.type==='story'&&!sessionType&&!task.retry&&!task.due&&
       Date.now()-(state.photoLast||0)>12*3600000&&
       !stream.querySelector('.photo-post')
     const slide=photo?photoPost(stream,ui,state,save):show(task)
     slide.dataset.game??=task.type
     if(task.card?.ids){
       slide.dataset.word=task.card.id
       slide.targetCard=task.card
       slide.scheduled=!!task.due
     }
     if(task.due)slide.querySelector('.label')?.classList.add('scheduled-review')
     if(task.type==='transfer'&&task.linked==='context'){
       slide.querySelector('.label').textContent='Same word · New scene'
     }
     storyGap++
   }
 }
}
function scroll(){
 if(resizingFeed()||stream.hidden||mode==='practice'||!current)return
 const index=stream.clientHeight>610?Math.round(stream.scrollTop/stream.clientHeight):
   [...stream.children].findIndex(el=>el.getBoundingClientRect().bottom>stream.clientHeight/2)
 const target=stream.children[index]
 if(!target||target===current)return
 if(phrasesOn())ui.phraseBook.leave(current)
 current.leave?.()
 current=target
 current.visited=true
 if(document.documentElement.dataset.reading!==(state.reading||'tap'))ui.setReading()
 current.updateMark?.()
 current.activate?.()
 lastIndex=index
 if(mode==='feed'&&(sessionPool?.length!==1||sessionType==='verb'))fill()
}
stream.addEventListener('scroll',scroll,{passive:true})
stream.addEventListener('scrollend',()=>{
 if(resizingFeed())return
 scroll()
 if(mode!=='feed'||lastIndex<12||!current)return
 const anchor=current.getBoundingClientRect().top
 while(lastIndex>3){stream.firstChild.dispose?.();stream.firstChild.remove();lastIndex--}
 stream.scrollTop+=current.getBoundingClientRect().top-anchor
})
function message(title,body,action,fn){
 const slide=document.createElement('article')
 slide.innerHTML='<div class="hero"><h2>'+title+'</h2><p>'+body+'</p></div><div class="controls"></div>'
 slide.lastChild.append(button(action,'action',fn))
 stream.append(slide)
}
function dueCards(){
 const now=Date.now()
 return Object.keys(reviewPools).flatMap(type=>reviewPools[type].filter(c=>track(type)[c.id]?.due<=now)
   .map(card=>({type,card,due:track(type)[card.id].due}))).sort((a,b)=>a.due-b.due)
}
function weaknesses(){
 const seen=new Set()
 return dueCards().filter(t=>track(t.type)[t.card.id].misses>=2)
   .sort((a,b)=>track(b.type)[b.card.id].misses-track(a.type)[a.card.id].misses)
   .filter(t=>!seen.has(t.card.id)&&seen.add(t.card.id)).slice(0,5)
}
const learnBack=button('← Learn','link',()=>start('sets'))
const logo=document.querySelector('header strong')
const quietButton=button('','quiet-mode',toggleQuiet)
quietButton.setAttribute('aria-label','Quiet mode')
quietButton.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M11 4 5 9H2v6h3l6 5zM16 9l6 6m0-6-6 6"/></svg><span>Quiet</span>'
logo.after(quietButton)
const notice=document.createElement('div')
notice.className='quiet-note'
notice.setAttribute('role','status')
notice.hidden=true
stream.after(notice)
let noticeTimer
function displayQuiet(){
 const inFeed=mode==='feed'&&!sessionType
 quietButton.hidden=!inFeed
 quietButton.setAttribute('aria-pressed',String(quiet))
 quietButton.title=quiet?'Restore my Feed settings':'Pause listening and speaking in the Feed'
 stream.classList.toggle('quiet',inFeed&&quiet)
 notice.hidden=true
}
function toggleQuiet(){
 scroll()
 quiet=!quiet
 sessionStorage.setItem('yalla-quiet',quiet?'1':'0')
 displayQuiet()
 if(quiet)stopAudio()
 const enabled=enabledTypes()
 queue=queue.filter(t=>t.retry&&enabled.includes(t.type))
 // Keep the current text task, including its draft. Remove audio on both sides
 // so swiping back cannot restart a clip. Never grade a removed task.
 const old=current
 const top=old.getBoundingClientRect().top
 const children=[...stream.children]
 const index=children.indexOf(old)
 for(const [i,slide] of children.entries()){
   if(quiet?audioTypes.has(slide.dataset.game):i>index){
     slide.dispose?.()
     slide.remove()
   }
 }
 const keep=old.isConnected
 lastIndex=children.slice(0,index).filter(n=>n.isConnected).length
 fill()
 current=stream.children[lastIndex]
 stream.scrollTop+=current.getBoundingClientRect().top-top
 if(!keep){
   ui.setReading()
   current.updateMark?.()
   current.activate?.()
 }
 const audioOnly=state.types?.length&&state.types.every(t=>audioTypes.has(t))
 notice.textContent=quiet?(audioOnly?'Quiet mode · Temporary reading mix':'Quiet mode · No listening or speaking'):'Your usual Feed is back'
 notice.hidden=false
 clearTimeout(noticeTimer)
 noticeTimer=setTimeout(()=>{notice.hidden=true},2000)
}
function start(which,target){
 const practicing=(which==='feed'&&!!target)||which==='weak'||which==='photos'
 const drill=which==='practice'||which==='due'||practicing
 learnBack.textContent=practicing?'← Practice':'← Learn'
 learnBack.onclick=()=>start(practicing?'write':'sets')
 logo.hidden=drill
 if(drill)logo.after(learnBack)
 else learnBack.remove()
 sessionType=which==="feed"?target:null
 sessionPool=sessionType?practicePool(sessionType):null
 mode=which
 displayQuiet()
 document.querySelectorAll('nav button').forEach(b=>b.classList.toggle('active',b.dataset.mode===(practicing?'write':['due','grammar','practice','extras','extraRound'].includes(mode)?'sets':mode)))
 current=null
 for(const child of stream.children)child.dispose?.()
 ui.reset()
 stream.replaceChildren()
 storyGap=turn=combo=lastIndex=0
 queue=[]
 counters()
 if(mode==='photos'){
   current=photoPost(stream,ui,state,save,true)
   return
 }
 if(ui.open(mode,target))return
 if(mode==='extraRound'){
   target.forEach((word,i)=>ui.learningCard('extra',{word,n:i+1,total:target.length}))
   message('End of round','Your answers set the next review time.','Extra vocabulary',()=>start('extras'))
   current=stream.firstChild
 }else if(mode==='due'||mode==='weak'){
   const due=mode==='weak'?weaknesses():dueCards()
   for(const [i,task] of due.slice(0,20).entries()){
     const slide=show(task)
     const label=slide.querySelector('.label')
     label.textContent=(task.type==='verb'?label.textContent:labels[task.type])+' · '+(i+1)+' / '+Math.min(due.length,20)
   }
   if(mode==='weak')message('Round complete','Missed words come back after a minute.','Back to feed',()=>start('feed'))
   else if(due.length)message('End of batch','Skipped cards stay due. Missed words return in a minute.','Check due cards',()=>start('due'))
   else message('No cards due','Practice in the feed to build your review deck.','Back to feed',()=>start('feed'))
   current=stream.firstChild
   current.activate?.()
 }else if(mode==='saved'){
   cards.filter(c=>c.level<=stage&&stars[c.key]).forEach(card=>show({card,type:'word'}))
   if(!stream.children.length)message('Save a word','Tap the bookmark on a challenge to review it here.','Back to feed',()=>start('feed'))
   else message('All caught up','Your saved words stay here.','Back to feed',()=>start('feed'))
   current=stream.firstChild
 }else{
   // Keep the next due production prompt out of the opening recognition card.
   const reserve=dueCards().find(p=>p.type==='produce')?.card
   const opening=short.filter(c=>c!==reserve&&!locked(c))
   const card=(state.count||history.length)?choose(opening.length?opening:short,history,stars,progress,state.reviews):cards.find(c=>c.id==='ro-tse.want')
   history.push(card.id)
   types.push('meaning')
   current=show(sessionType||state.types?.length?plan():{type:'meaning',card})
   current.activate?.()
   if(sessionPool?.length===1&&sessionType!=='verb'){
     message('One available prompt','Learn more words to expand this activity.','Continue learning',()=>start('sets'))
   }else fill()
 }
}
document.querySelectorAll('nav button').forEach(b=>b.onclick=()=>start(b.dataset.mode))
const ui=game({trees,weaknesses,dueCards,schedule,sets,locked,activeLevel,state,save,counters,cards,data,progress,stars,doc,start,stream,button,show,labels,mix})
start('feed')
