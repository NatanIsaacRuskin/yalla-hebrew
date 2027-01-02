import {withIcon} from './ui.js'
import {phraseQueue,tappedPhrase} from './phrases.js'
import {contextReadings} from './context.js'
import {memoryStage,skillSummary} from './skills.js'
import {studied} from './practice-pool.js'
import {attempt,journey,questsPanel} from './journey.js'
import {installExtra,extraMenu,extraCard,extraSource} from './extra.js'
import {storyTurns} from './stories.js'
import {wordButtons,enableWords,resolveWord,choiceLookup} from './lookup.js'
import {songs} from './songs.js'
import {releaseInfo} from './updates.js'
import {familyGame} from './families.js'
import {adaptiveCard} from './adaptive.js'
import {exercise} from './practice.js'
import {gaps,soundControls,listening,stopAudio} from './listen.js'
import {contextCard,passages,contexts} from './context.js'
import {glossary} from './stories.js'
import {conversation} from './conversation.js'
import {lessonsAt,path,checkpoint,coreLessons} from './course.js'
import {shuffled,pick,review} from './review.js'
import {writing,ask} from './writing.js'
import {showPronouns,references,installReferences} from './pronouns.js'
import {temple,nextTask} from './temple.js'
const clean=s=>s.replace(/[^א-ת]/g,'')
const $=s=>document.querySelector(s)
const page=$('#page'),sheet=$('#sheet'),content=$('#content')
const el=(tag,text='',cls='')=>{
 const node=document.createElement(tag)
 node.textContent=text
 node.className=cls
 return node
}
const load=name=>fetch('data/'+name+'.json').then(r=>r.json())
const [dictionary,course,extras]=await Promise.all([load('dictionary'),load('lessons'),load('extended')])
installExtra(extras,dictionary)
export function game({trees,weaknesses,dueCards,schedule,sets,locked,activeLevel,state,save,counters,cards,data,progress,stars,doc,start,stream,button,show,labels,mix}){
 const known=c=>studied(c,state,locked)
 const hooks=data.hooks||{}
 const pronunciation=button('?','inspect',()=>{
   const mode=document.documentElement.dataset.reading
   const active=stream.hidden?null:[...stream.children].find(n=>{
     const r=n.getBoundingClientRect(),mid=stream.getBoundingClientRect().top+stream.clientHeight/2
     return r.top<=mid&&r.bottom>mid
   })
   const next=mode==='always'?'tap':mode==='niqqud'?'always':'niqqud'
   state.reading=next
   save()
   setReading(next)
   active?.captionMode?.(next!=='tap')
 })
 $('header').insertBefore(pronunciation,$('#stats'))
 function setReading(mode=state.reading||'tap'){
   document.documentElement.dataset.reading=mode
   pronunciation.setAttribute('aria-pressed',mode==='always'||mode==='niqqud')
   pronunciation.title=mode==='always'?'Hide reading hints':mode==='niqqud'?'Show transliteration':'Show niqqud'
   pronunciation.setAttribute('aria-label',pronunciation.title)
   for(const root of [stream,page])renderReadingText(root)
   if(mode==='always')annotate()
 }
 state.recalls??={}
 const award=()=>{save();counters()}
 const index=new Map(),sounds=new Map(),pointed=new Map()
 const relatives=new Map(trees.flatMap(f=>f.nodes.map(n=>[n.he,n])))
 for(const c of cards){
   const table=el('div')
   table.innerHTML=c.table
   for(const form of table.querySelectorAll('.he')){
     const key=clean(form.textContent)
     if(!index.has(key))index.set(key,c)
     if(!pointed.has(key))pointed.set(key,form.textContent)
     const sound=form.parentElement.querySelector('.tr')?.textContent
     if(sound&&!sounds.has(key))sounds.set(key,sound)
   }
   pointed.set(clean(c.he),c.he)
   sounds.set(clean(c.he),c.tr)
 }
 for(const c of cards){
   if(c.key.startsWith('noun:'))index.set(c.key,c)
   else for(const name of [c.he,c.key])index.set(clean(name),c)
 }
 installReferences(index,dictionary)
 const storyIndex=new Map()
 function familiar(key){
   if(state.extraReviews?.[key]?.reps)return true
   if(!storyIndex.has(key))storyIndex.set(key,resolveWord(key,index,dictionary,glossary).card)
   const c=storyIndex.get(key)
   return !!c&&!c.reference&&known(c)
 }
 // Keep the source spelling on each text node. Reading help must never
 // rewrite answer values or replace buttons and their event handlers.
 const originals=new WeakMap()
 const vowels=/[\u0591-\u05bd\u05bf\u05c1\u05c2\u05c4\u05c5\u05c7]/u
 const plain=s=>s.replace(/[\u0591-\u05bd\u05bf\u05c1\u05c2\u05c4\u05c5\u05c7]/gu,'')
 const readingForms=new Map(contextReadings.map(w=>[plain(w),w]))
 function markWord(word){
   if(vowels.test(word))return word
   const entry=resolveWord(word,index,dictionary,glossary).word
   return [entry?.p,pointed.get(word),dictionary[word]?.p,readingForms.get(word)]
     .find(v=>v&&vowels.test(v)&&plain(v)===word)||word
 }
 function renderReadingText(root){
   if(!root.isConnected)return
   const mode=document.documentElement.dataset.reading
   function render(n){
     if(!/[א-ת]/.test(n.data)||n.parentElement?.closest('input,textarea,select,[contenteditable=true],.tr,.tf'))return
     const source=originals.get(n)??n.data
     const value=mode==='niqqud'||mode==='always'||n.parentElement.closest('[data-game=verb]')
       ?source.replace(/[א-ת][א-ת֑-ׇ]*/gu,markWord):plain(source)
     if(value!==n.data){originals.set(n,source);n.data=value}
   }
   if(root.nodeType===3)return render(root)
   const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT)
   while(walker.nextNode())render(walker.currentNode)
 }
 function annotate(){
   const selector='.token,.reading button,.branch,.anchor,.big,.pairs [lang=he],.option [lang=he],.tiles .tile,.tile.he,.option'
   for(const node of (page.hidden?stream:page).querySelectorAll(selector)){
     if(node.closest('h1')||node.querySelector('[lang=he]')||!/[א-ת]/.test(node.textContent))continue
     const text=node.textContent.trim()
     const sound=node.dataset.formSound||relatives.get(text)?.tr||text.split(/\s+/).map(w=>{
       const k=clean(w)
       if(!k)return ''
       return resolveWord(k,index,dictionary,glossary).word?.t||sounds.get(k)||'…'
     }).join(' ')
     if(sound&&sound!=='…')node.dataset.sound=sound
     else delete node.dataset.sound
   }
 }
 enableWords([stream,page],lookup)
 let pending=false
 const reader=new MutationObserver(records=>{
   for(const r of records)for(const node of r.addedNodes)renderReadingText(node)
   if(document.documentElement.dataset.reading!=='always'||pending)return
   pending=true
   queueMicrotask(()=>{pending=false;annotate()})
 })
 for(const root of [stream,page])reader.observe(root,{childList:true,subtree:true})
 setReading()
 const phraseBook=phraseQueue(state,save)
 let tapped,lastTokenTap
 function clearPhrase(){
   document.querySelectorAll('.phrase-hit').forEach(n=>n.classList.remove('phrase-hit'))
   tapped=null
 }
 for(const root of [stream,page])root.addEventListener('click',e=>{
   clearPhrase()
   const token=e.target.closest('.token')
   lastTokenTap=token?{x:e.clientX,y:e.clientY,time:e.timeStamp}:null
   tapped=tappedPhrase(token)
   if(tapped)phraseBook.encounter(tapped,true)
   setTimeout(()=>{tapped=null},0)
 },true)
 let preview
 function close(){clearPhrase();preview=null;sheet.classList.remove('quick');sheet.hidden=true;content.replaceChildren()}
 for(const root of [stream,page])choiceLookup(root,lookup)
 stream.addEventListener('scroll',()=>{if(preview)close()})
 document.addEventListener('click',e=>{
   if(preview&&!e.target.closest('[data-inspecting],.glass-shade')&&!sheet.contains(e.target)&&!e.target.closest('.token,.reading button,.answer-key,.big,.anchor,.branch,.study,.daily,.family-link,.word-link'))close()
 },true)
 $('.glass-shade').onclick=e=>{
   // A quick second tap can land on the shade as the card moves to center.
   const tap=lastTokenTap
   if(preview&&tap&&e.timeStamp-tap.time<450&&Math.hypot(e.clientX-tap.x,e.clientY-tap.y)<24){
     content.querySelector('.lookup-summary')?.click()
   }else close()
 }
 $('#close').onclick=close
 document.addEventListener('keydown',e=>{if(e.key==='Escape')close()})
 let stopSong
 function reset(){setReading();stopSong?.();stopSong=null;rootRound=0;stopAudio();close();page.classList.remove('writer');page.hidden=true;page.replaceChildren();stream.hidden=false}
 function screen(title,sub){
   stream.hidden=true;page.hidden=false;page.scrollTop=0
   page.replaceChildren(el('div',sub,'label'),el('h2',title))
 }
 const btn=(text,fn,cls='tile')=>button(text,cls,fn)
 function tokens(node,context){
   const walker=document.createTreeWalker(node,NodeFilter.SHOW_TEXT)
   const nodes=[]
   while(walker.nextNode())nodes.push(walker.currentNode)
   for(const n of nodes){
     if(n.parentElement.closest('button,textarea'))continue
     wordButtons(n,part=>btn(part,()=>lookup(part,context),'token'))
   }
 }
 function phraseNote(p){
   const note=el('div','','phrase-note')
   const title=el('bdi',p.id.replace('-','־'))
   title.dir='rtl'
   note.append(title,' · '+p.meaning,el('small',p.rule))
   return note
 }
 function phraseCard({phrase:p,example}){
   const slide=el('article','','learning phrase-card')
   slide.dataset.game='phrase'
   const hero=el('div','','hero'),controls=el('div','','controls')
   const line=el('div',example,'passage')
   line.dir='rtl';line.lang='he'
   tokens(line,{title:example})
   const heading=el('h2',p.id.replace('-','־'))
   heading.dir='rtl'
   hero.append(el('div','Phrase you just saw','label'),heading,el('div',p.sound,'tr'),el('h3',p.meaning),el('div',p.rule,'phrase-rule'))
   if(example!==p.id)hero.append(line)
   const later=btn('Review later',()=>{
     controls.replaceChildren(el('b','Saved for later · Swipe up'))
   },'link')
   controls.append(btn('Got it',()=>{
     phraseBook.learn(p.id)
     controls.replaceChildren(el('b','✓ Phrase learned · Swipe up','good'))
   },'action'),later)
   slide.append(hero,controls)
   stream.append(slide)
   return slide
 }
 // Reference reading is independent of the quiz hint setting.
 function lookupFace(word,t){
   if(vowels.test(word))return word
   return t?.p&&vowels.test(t.p)&&clean(t.p)===clean(word)?t.p:markWord(word)
 }
 const openWord=c=>lookup(c.he,c,{e:c.en,t:c.tr},c)
 function lookup(word,context,t,known){
   const key=clean(word)
   const relative=relatives.get(word)
   const {card:c,word:entry}=known?{card:known,word:t}:relative?{card:index.get(key)?.he===word?index.get(key):null,word:{e:relative.en,t:relative.tr,parts:relative.kind,root:relative.family.base.root}}:resolveWord(key,index,dictionary,glossary,t)
   // A listening target has a translation tied to this exact sentence.
   const target=gaps.find(g=>g.text===context?.title&&g.target===key)
   const reading=c?.persons?.flat().find(([he])=>he===word)
   const meaningHere=reading&&word==='סָלַח'?{p:word,t:reading[1],e:'he forgave',parts:'Past tense · masculine singular'}:
     target?{...entry,e:target.meaning}:entry
   const phrase=tapped?.phrase
   const expand=()=>{
     detail(c,word,meaningHere,context,true)
     if(phrase)content.prepend(phraseNote(phrase))
   }
   if(preview===key)return expand()
   preview=key
   sheet.classList.add('quick')
   const summary=btn('',expand,'lookup-summary')
   const face=el('b',word)
   face.lang='he';face.dir='rtl'
   summary.append(face,el('span',meaningHere?.e||c?.en||'No local translation'))
   const extra=[document.documentElement.dataset.reading==='off'?'':entry?.t||sounds.get(key)||c?.tr,entry?.root||c?.root].filter(Boolean)
   if(extra.length)summary.append(el('small',extra.join(' · ')))
   if(key==='ולהעביד')summary.append(el('small','Standard u- before a shva · often ve- in speech'))
   summary.append(el('strong',c?'Full card & forms  ›':'Word details  ›'))
   content.replaceChildren(summary)
   if(phrase)content.prepend(phraseNote(phrase))
   const meaning=meaningHere?.e||c?.en
   if((context?.story||context?.song)&&meaning){
     const deck=state.storyWords??={}
     const key=word+'|'+context.title
     const toggle=btn('',()=>{
       if(deck[key])delete deck[key]
       else deck[key]={word,meaning,text:context.title,level:context.story||activeLevel(),song:!!context.song,...(context.photo?{photo:context.photo}:{}),due:Date.now()}
       save()
       refresh()
     },'link story-save')
     function refresh(){toggle.textContent=deck[key]?(context.song?'✓ In review · Remove':'✓ In story review · Remove'):'＋ Quiz me later'}
     refresh()
     content.append(toggle)
   }
   face.textContent=lookupFace(word,meaningHere)
   sheet.hidden=false;sheet.scrollTop=0
 }
 function detail(c,word='',t=null,context,expanded=false){
   preview=null;sheet.classList.remove('quick')
   sheet.hidden=false
   content.replaceChildren()
   if(word){
     content.append(el('h2',lookupFace(word,t)),el('p',[document.documentElement.dataset.reading==='off'?'':t?.t,t?.e,t?.parts,t?.root].filter(Boolean).join(' · ')||c?.en||'No local entry for this form.'))
   }
   if(t?.related){
     const related=el('div','','panel')
     for(const [he,en] of t.related)related.append(btn(he+' · '+en,()=>lookup(he,context,{e:en,root:t.root}),'word-link'))
     content.append(related)
   }
   if(t?.level&&t?.pos)content.append(extraSource(t,el))
   if(c){
     const title=el('div','','entry')
     title.append(el('h2',c.he),el('span',c.tr,'tr'),el('h3',c.en),el('p',[c.gender.replace(' · feminine form below',''),c.root].filter(Boolean).join(' · ')))
     if(!c.reference)title.append(el('small',locked(c)?'Learned':(state.recalls[c.id]||0)+' / 3 recalls','mastery-stage'))
     const skills=c.reference?[]:skillSummary(state,c.id)
     if(skills.length){
       const progress=el('details','','word-progress')
       progress.append(el('summary',memoryStage(state,c.id)))
       for(const [name,due] of skills){
         const row=el('div')
         row.append(el('span',name),el('small',due))
         progress.append(row)
       }
       title.append(progress)
     }
     const example=el('div','','panel')
     const sentence=c.commands&&clean(word)==='סלחי'
       ?['סִלְחִי לִי, אַתְּ יוֹדַעַת מָה הַשָּׁעָה?','sil-KHI li, at yo-DA-at ma ha-sha-A?',c.sentence[2]]
       :c.sentence
     example.append(el('h3',sentence[0].replace(/[א-ת][א-ת֑-ׇ]*/gu,markWord)),el('small',sentence[1],'tr'),el('p',sentence[2]))
     tokens(example,c)
     const forms=el('div')
     forms.innerHTML=c.table
     if((expanded||c.reference)&&c.forms)showPronouns(forms,c,el)
     for(const row of forms.querySelectorAll('.forms')){
       const label=row.querySelector('.flabel')?.textContent
       if(!expanded&&(label==='Future tense'&&activeLevel()<3||label==='Past tense'&&activeLevel()<2))row.remove()
     }
     if(!expanded&&c.level>activeLevel())example.hidden=true
     const hook=el('textarea')
     hook.placeholder='Your memory hook'
     hook.value=hooks[c.key]||c.hook
     const store=btn('Save hook',async()=>{
       hooks[c.key]=hook.value.trim()
       await doc.update({hooks:{[c.key]:hooks[c.key]}})
       store.textContent='Saved ✓'
     })
     hook.oninput=()=>store.textContent='Save hook'
     if(c.binyan)title.append(el('b','Verb family · '+c.binyan,'label'))
     if(c.key==='מפתח')title.append(el('p','מַפְתֵּחַ (key) · מַפְתְּחוֹת (keys) · masculine'))
     const root=c.root?.match(/^[א-ת](?:-[א-ת]){2,3}/)?.[0]
     if(c.commands){
       title.append(el('p','סְלִיחָה (sorry, excuse me) is the related noun. You can say it to anyone.'))
       if(clean(word)==='סלח')title.append(el('p','Same spelling without vowels. סְלַח (SLAKH) means “forgive!” and סָלַח (sa-LAKH) means “he forgave.”'))
       const commands=el('div','','panel')
       commands.append(el('b','How to say “excuse me”'))
       for(const [he,tr,who] of c.commands){
         const row=el('div','','person')
         row.append(el('small',who),el('span',he+' לִי','he'),el('span',tr+' li','tr'))
         commands.append(row)
       }
       title.append(commands,example)
     }
     const connected=[...cards,...references].filter(other=>root&&other!==c&&other.root?.split(' ')[0]===root)
     const family=trees.find(f=>f.base===c||connected.includes(f.base))
     if(family||connected.length){
       const panel=el('details','','panel root-links')
       panel.open=expanded
       panel.append(el('summary','Explore root · '+c.root))
       if(family)panel.append(el('p',family.note))
       const seen=new Set([clean(c.he)])
       for(const other of connected){
         if(seen.has(clean(other.he)))continue
         seen.add(clean(other.he))
         panel.append(btn(other.he+' · '+other.en+(other.binyan?' · '+other.binyan:''),()=>detail(other,'',null,context,true),'word-link'))
       }
       for(const n of family?.nodes||[]){
         if(seen.has(clean(n.he)))continue
         panel.append(btn(n.he+' · '+n.en+' · '+n.kind,()=>detail(null,n.he,{e:n.en,t:n.tr,parts:n.kind,root:c.root,example:n},context,true),'word-link'))
       }
       title.append(panel)
     }
     if(c.level>activeLevel())title.append(el('small','Reference · Practice starts at Temple level '+c.level))
     content.append(title,forms)
     if(!c.commands)content.append(example)
     content.append(el('h4','Memory hook'),hook,store)
   }
   if(t?.example){
     const n=t.example
     content.append(el('h3',n.line),el('p',n.translation),btn('← '+n.family.base.he+' · '+n.family.base.en,()=>detail(n.family.base,'',null,context,true),'link'))
   }
   const info=[word,t?.e,c?.he,c?.en,c?.root,context?.sentence?.[0],context?.title].filter(Boolean).join(' • ')
   if(!c)content.prepend(btn('Ask why',()=>ask(content,info,true),'link'))
   ask(content,info)
   if(word&&!t?.e&&!c){
     const input=content.querySelector('.ask input')
     input.value='What does this word mean here? Show its base form and explain the prefixes.'
   }
   sheet.scrollTop=0
 }
 function attach(slide,c,type){
   const head=slide.querySelector('h1')
   if(head){
     const word=btn(c.he,()=>{
       lookup(c.he,c,{e:c.en,t:c.tr},c)
     },'token')
     head.replaceChildren(word)
   }
   const controls=slide.querySelector('.controls')
   const decorate=()=>{
     for(const node of controls.querySelectorAll('.details'))tokens(node,c)
   }
   decorate()
   new MutationObserver(decorate).observe(controls,{childList:true})
   slide.addEventListener('click',e=>{
     const target=e.target.closest('.option,.tile')
     if(target?.lang==='he'&&target.disabled&&type==='match')lookup(target.textContent,c)
   },true)
 }
 function levels(selected,onChange){
   const bar=el('div','','level-tabs')
   for(const s of path.slice(0,activeLevel())){
     const b=btn('L'+s.level,()=>onChange(s.level),s.level===selected?'on':'link')
     b.setAttribute('aria-pressed',s.level===selected)
     bar.append(b)
   }
   page.append(bar,el('h3',path[selected-1].topic))
 }
 let group
 const mastered=c=>state.recalls[c.id]>=3
 const count=g=>g.words.filter(locked).length
 function learn(){
   const step=path[activeLevel()-1]
   const {done,read,groups:list,group,target,study:words,passed,skill,goals:skills}=nextTask(step,state,sets,locked)
   screen('Learn','Level '+step.level+' · '+step.topic)
   const hub=el('section','','learn-hub')
   const next=el('section','','goals next-goal')
   next.append(el('small',passed?'Course complete':skill?'Up next · Apply your Hebrew':words?'Up next · Set '+(list.indexOf(group)+1):'Up next · Grammar','road-label'))
   if(passed)next.append(btn('Review due words',()=>start('due'),'action'))
   else if(skill)next.append(el('h3',skill.title),el('p',skill.tip),btn('Practice now →',()=>start('feed',skill.type),'action'))
   else if(words){
     const remaining=group.words.length-count(group)
     const fresh=group.words.filter(c=>!known(c)&&!state.production[c.id])
     const introduce=fresh.length&&!state.intros?.[group.id]
     const info=introduce?fresh.length+(fresh.length===1?' new word':' new words')+' · Read first, then recall':remaining+(remaining===1?' word left':' words left')+' · Recall each three times'
     next.append(el('h3',group.title),el('p',info),btn('Continue learning →',()=>introduce?study(group):adaptive(group),'action'))
   }else next.append(el('h3',course.find(l=>l.id===target).title),btn('Continue learning →',()=>grammar(target,false,false,true),'action'))
   hub.append(next)
   function row(label,stat,action,icon,tone){
     const b=btn('',action,'step-link')
     b.append(el('span',label),el('small',stat+' ›'))
     hub.append(withIcon(b,icon,tone))
   }
   hub.append(el('h3','Your course'))
   row('Word sets',done+' / '+list.length,()=>groups(step.level),'sets')
   row('Grammar',read+' / '+step.lessons.length,()=>grammar(step.level),'grammar','purple')
   if(!passed)row('Listening, speaking & writing',skills.filter(g=>g.complete).length+' / 3',()=>start('temple'),'listen','blue')
   const due=dueCards().length
   if(due){
     row('Daily review',due+' due',()=>start('due'),'review','gold')
     hub.append(el('small','Optional catch-up. The Feed also mixes in due practice.','review-empty'))
   }
   else hub.append(el('small','Daily review · Nothing due right now','review-empty'))
   const tools=el('details','','learn-more')
   tools.append(el('summary','Word of the day & roots'))
   const menu=el('details')
   menu.append(el('summary','Browse root families'))
   for(const f of trees)menu.append(btn(f.base.he+' · '+f.base.en,()=>openWord(f.base),'family-link'))
   const available=cards.filter(c=>c.level<=activeLevel())
   const pool=activeLevel()===1?sets.slice(0,Math.min(18,8+done)).flatMap(s=>s.words):available
   const day=new Date()
   const daily=pool[Math.floor(Date.UTC(day.getFullYear(),day.getMonth(),day.getDate())/86400000)%pool.length]
   tools.append(menu,btn('Word of the day   ·   '+daily.he+'   ›',()=>openWord(daily),'daily'))
   hub.append(tools,btn('Extra vocabulary  ›',()=>start('extras'),'link'))
   page.append(hub)
 }
 function groups(selected){
   if(typeof selected==='string')return study(sets.find(g=>g.id===selected))
   if(typeof selected!=='number')return learn()
   const list=sets.filter(g=>g.level===selected)
   screen('Word sets','Level '+selected)
   page.append(btn('← Learn',learn,'link'),el('p','Recall each word three times in a row. English → Hebrew and unaided sentence blanks both count. Matching and picking a meaning are practice.'))
   levels(selected,groups)
   list.forEach((g,i)=>{
     const b=btn((i+1)+'.  '+g.title,()=>study(g),'list')
     b.append(el('small',count(g)+' / '+g.words.length))
     page.append(b)
   })
 }
 function study(g){
   group=g;state.setId=g.id;save()
   screen(g.title,'Study')
   page.append(btn('Start recall practice →',()=>{
     state.intros??={};state.intros[g.id]=true;save();adaptive(g)
   },'action'))
   page.append(btn('← All sets',()=>groups(g.level),'link'),el('p','Tap a word for its meaning. Tap again for forms, examples and your hook.'))
   for(const c of g.words){
     const b=btn('',()=>openWord(c),'study')
     b.append(el('small',locked(c)?'Learned':(state.recalls[c.id]||0)+'/3 recalls'),el('h2',c.he),el('span',c.tr,'tr'),el('h3',c.en),el('small',[c.gender.replace(' · feminine form below',''),c.root].filter(Boolean).join(' · ')))
     if(hooks[c.key]||c.hook)b.append(el('p',hooks[c.key]||c.hook))
     page.append(b)
   }
   page.append(btn('Match this set',match),btn('Start recall',()=>recall(true)))
   $('#close').onclick=()=>{close();if(page.querySelector('.study')){const y=page.scrollTop;study(g);page.scrollTop=y}}
 }
 function match(){
   start('practice')
   const words=shuffled(group.words)
   const slide=show({type:'match',card:words[0],group:words})
   slide.querySelector('.label').textContent='Match the set'
   slide.classList.add('training')
 }
 function afterMatch(next){
   next.replaceWith(btn('Match again',match,'link'),btn('Start recall →',()=>recall(true),'link'))
 }
 let bag=[]
 function recall(fresh=false){
   if(fresh)bag=[]
   if(!bag.length)bag=shuffled(group.words.filter(c=>!mastered(c)))
   screen(group.title,'Recall')
   if(!bag.length){
     page.append(el('h2','Set complete!'),el('p','You recalled each word three times in a row. They’ll come back for spaced review.'),
      btn('Continue learning →',learn,'action'),
      btn('Practice again',()=>{for(const c of group.words)state.recalls[c.id]=0;save();recall(true)}))
     return
   }
   const c=bag.pop()
   const panel=el('div','','panel center')
   panel.append(el('small',count(group)+' complete · '+(state.recalls[c.id]||0)+' / 3 for this word'),el('h2',c.en),el('p','Say or think the Hebrew first.'))
   const reveal=btn('Reveal Hebrew',()=>{
     reveal.remove()
     panel.append(btn(c.he,()=>openWord(c),'big'),el('p',c.tr,'tr'),el('p',c.root),el('p',hooks[c.key]||c.hook))
     const rate=ok=>{
       recordRecall(c,ok)
       recall()
     }
     panel.append(btn('Missed it',()=>rate(false)),btn('Knew it',()=>rate(true),'action'))
   },'action')
   panel.append(reveal)
   page.append(panel,btn('Back to study',()=>study(group),'link'))
 }
 function settings(){
   screen('Feed settings','Choose your games')
   const themes=el('div','','reading-options themes')
   function renderTheme(){
     for(const control of themes.children){
       const selected=control.value===document.documentElement.dataset.theme
       control.className=selected?'on':'link'
       control.setAttribute('aria-pressed',selected)
     }
   }
   for(const name of ['Light','Dark']){
     const control=btn(name,()=>{
       window.applyTheme(control.value)
       localStorage.setItem('yalla-theme',control.value)
       renderTheme()
     })
     control.value=name.toLowerCase()
     themes.append(control)
   }
   renderTheme()
   page.append(el('h3','Appearance'),themes)
   const readings=el('div','','reading-options aids')
   function renderReading(){
     readings.replaceChildren()
     for(const [value,text] of [['tap','Plain'],['niqqud','Niqqud'],['always','Both'],['off','Off']]){
       const selected=(state.reading||'tap')===value
       const control=btn(text,()=>{
         state.reading=value;save();setReading();renderReading()
       },selected?'on':'link')
       control.setAttribute('aria-pressed',selected)
       readings.append(control)
     }
   }
   renderReading()
   const help=el('details','','reading-help')
   help.append(el('summary','How reading help works'),
     el('p','Tap ? once for niqqud, twice for transliteration and again for plain Hebrew. Your choice stays on across sessions.'),
     el('p','Niqqud and Both show listening captions. Off also hides pronunciation on word cards.'),
     el('p','Tap a word for its meaning, then tap the card for forms and Ask AI. Hold an answer choice to look it up.'))
   page.append(el('h3','Reading help'),readings,help,el('h3','Question types'))
   const choices=[...new Set(mix)]
   const active=new Set(state.types||choices.filter(t=>t!=='dictation'))
   function redraw(){
     list.replaceChildren()
     choices.forEach(t=>{
       const row=el('div','','setting')
       const label=labels[t]||'Conjugation'
       const toggle=btn((active.has(t)?'✓  ':'○  ')+label,()=>{
         if(!active.has(t))active.add(t)
         else if(active.size>1)active.delete(t)
         persist()
       },active.has(t)?'on':'link')
       toggle.setAttribute('aria-pressed',active.has(t))
       row.append(toggle,btn('Only',()=>{active.clear();active.add(t);persist()},'link'))
       list.append(row)
     })
   }
   function persist(){state.types=[...active];save();redraw()}
   const list=el('div')
   redraw()
   page.append(btn('Play these games',()=>start('feed'),'action'),list,btn('Enable all',()=>{choices.forEach(t=>active.add(t));persist()},'link'))
 }
 function nextReading(){
   const step=path[activeLevel()-1]
   const {pending,preview}=checkpoint(step,state,sets,locked)
   const id=pending[0]||preview
   if(!id)return null
   return lessonsAt(course,preview?step.level+1:step.level).find(l=>l.id===id)
 }
 function recordRecall(c,ok){
   attempt(state,'produce',ok,c.level,c.id)
   trackRecall(c,ok)
   state.production[c.id]=review(state.production[c.id],ok,Date.now())
   counters();state.count++;award()
 }
 function trackRecall(c,ok){
   state.lastRecall=c.id
   state.recalls[c.id]=ok?Math.min(3,(state.recalls[c.id]||0)+1):0
   if(mastered(c)&&!locked(c)){
     const words={}
     for(const id of c.ids)words[id]=progress[id]={...progress[id],lk:true,s:Math.max(3,progress[id]?.s||0)}
     doc.update({words})
   }
 }
 function adaptive(g){
   state.setId=g.id;save()
   start('practice')
   const slide=el('article','','learning focus')
   stream.append(slide)
   adaptiveCard({slide,g,state,locked,el,btn,detail:openWord,hooks,recordRecall,save,done:finished=>finished?start('sets'):adaptive(g),match:()=>{group=g;match()}})
 }
 let focusVisits=0
 function focusCard(introduce){

   const slide=el('article','','learning focus')
   stream.append(slide)
   slide.dataset.game="focus"
   // Resolve the step when it reaches the screen, after previous answers.
   slide.activate=()=>{
     slide.activate=null
     const available=sets.filter(g=>g.level===activeLevel()&&g.words.some(c=>!locked(c)))
     const active=available.find(g=>g.id===state.setId)||available[0]
     const nearby=available.slice(0,3)
     const rotate=introduce&&nearby.length>1&&focusVisits++%4===3
     const g=rotate?nearby[(nearby.indexOf(active)+1)%nearby.length]:active||pick(sets.filter(g=>g.level===activeLevel()))
     slide.dataset.set=g.id
     const words=g.words
     state.setId=g.id
     state.intros??={}
     if(introduce&&!state.intros[g.id]&&words.some(c=>!locked(c)&&!state.production[c.id])){
       state.intros[g.id]=true
       save()
       const hero=el('div','','hero')
       hero.append(el('div','Meet your set','label'),el('h2',g.title))
       const list=el('div','','set-preview')
       for(const c of words){
         const row=btn('',()=>openWord(c),'preview-row')
         const he=el('b',c.he)
         he.lang='he';he.dir='rtl'
         row.append(el('span',c.en),he)
         list.append(row)
       }
       hero.append(list,el('small','Tap for forms or a memory hook. These words return in the feed.'))
       slide.append(hero,btn('Start practice ↑',()=>slide.nextElementSibling?.scrollIntoView(),'next'))
       return
     }
     adaptiveCard({slide,g,state,locked,el,btn,detail:openWord,hooks,recordRecall,save,match:()=>{
       slide.className='compact training'
       show({type:'match',card:words[0],group:shuffled(words),existing:slide,onMatched:button=>{
         button.textContent='Back to practice · Swipe up ↑'
       }})
       slide.querySelector('.label').textContent='Set · Match'
     }})
   }
   return slide
 }


 let lastLesson
 let rootRound=0
 function learningCard(type,card){
   const slide=el('article','','learning')
   slide.dataset.game=type
   const hero=el('div','','hero'),prompt=el('div','','prompt'),controls=el('div','','controls')
   const next=btn('↑   Swipe up for next',()=>slide.nextElementSibling?.scrollIntoView({behavior:'smooth'}),'next')
   slide.append(hero,controls,next)
   stream.append(slide)
   let counted=false
   slide.leave=()=>{if(!counted){counted=true;counters();state.count++;save();counters()}}
   if(type==='listen'||type==='speak'){
     slide.classList.add('story','listen')
     listening({speak:type==='speak',focus:card,level:activeLevel(),state,award,slide,hero,prompt,controls,el,btn,tokens})
     return slide
   }
   if(['dictation','transfer'].includes(type)){
     const item=card.human?card:passages.find(p=>p.id===card.id)
     slide.classList.add('story','context','drill')
     exercise({type,slide,item,c:card,hero,prompt,controls,el,btn,detail:openWord,grade:(right,helped)=>{
       slide.leave()
       const wasKnown=type==='transfer'&&locked(card)
       if(!right||!helped)schedule(card,right,type,helped)
       if(type==='transfer'&&!helped&&!wasKnown){
         hero.append(el('small',locked(card)?'Word learned ✓':'Recall '+(state.recalls[card.id]||0)+'/3','good'))
       }
       award()
     }})
     return slide
   }
   if(type==='roots'){
     slide.classList.add('story','hunt','root-game')
     familyGame({node:card,reverse:rootRound++%2===1,hero,prompt,controls,el,btn,detail:openWord,grade:(right,branch)=>{
       slide.leave()
       schedule(branch,right,type)
       award()
     }})
     return slide
   }
   if(type==='context'){
     const choices=contexts.filter(p=>p.id===card.id&&p.level<=activeLevel())
     const item=choices[(state.inference?.[card.id]?.visits||0)%choices.length]
     slide.dataset.word=card.id
     slide.classList.add('story','context','inference')
     slide.activate=contextCard({item,state,save,c:card,hero,prompt,controls,el,btn,lookup,grade:(right,helped)=>{
       slide.leave()
       schedule(card,right,'context',helped)
       award()
       if(!item.audio)return
       const sound=soundControls({slide,text:item.text,src:item.audio,el,btn})
       sound.querySelector('small').textContent=''
       prompt.append(sound)
       slide.activate()
     }})
     return slide
   }
   if(type==='extra'){
     slide.classList.add('story','extra-round')
     extraCard({slide,hero,prompt,controls,el,btn,lookup,state,award,item:card})
     return slide
   }
   if(type==='storyReview'){
     slide.classList.add('story','story-review')
     const {word,text,meaning}=card
     const key=word+'|'+text
     const label=el('div',card.photo?'From your photos':card.song?'From your songs':'From your stories','label')
     const face=el('h2',word)
     face.lang='he'
     hero.append(label,prompt)
     prompt.append(face)
     const passage=el('div',text,'passage')
     passage.lang='he';passage.dir='rtl'
     let helped=false
     face.replaceChildren(btn(word,()=>{
       helped=true
       lookup(word,{title:text},card.photo?{e:meaning,t:card.photo.t}:undefined)
     },'token'))
     if(card.photo){
       const {name,i,x,y}=card.photo
       const scene=el('div','','photo-memory')
       scene.style.backgroundImage=name==='aviv'?'url(aviv.webp)':'url(dana.webp)'
       scene.style.backgroundPosition=(i%3*50)+'% '+(i<3?0:100)+'%'
       const pin=el('span')
       pin.style.left=x+'%'
       pin.style.top=y+'%'
       scene.append(pin)
       passage.prepend(scene)
     }
     const hint=btn(card.photo?'Show photo':'Show original story',()=>{
       helped=true
       hint.remove()
       prompt.append(passage)
     },'link')
     const reveal=btn('Reveal meaning',()=>{
       face.replaceChildren(btn(word,()=>lookup(word,{title:text},card.photo?{e:meaning,t:card.photo.t}:undefined),'token'))
       prompt.append(passage)
       tokens(passage,{title:text})
       const row=el('div','','row')
       const answer=(right)=>{
         if(state.storyWords[key]!==card){controls.replaceChildren(el('p','Removed from story review'));return}
         const success=right&&!helped
         const result=review(card.progress,success,Date.now())
         if(!helped){
           const found=resolveWord(clean(word),index,dictionary,glossary)
           attempt(state,'flip',success,card.level,found.card?.id||(found.word?.key?'extra/'+found.word.key:null))
         }
         Object.assign(card,{progress:result,due:result.due})
         slide.leave()
         award()
         controls.replaceChildren(el('h3',meaning),el('small',success?
           'Review in '+result.days+(result.days===1?' day':' days'):'Try again in a minute'))
         controls.append(btn('Remove from story review',()=>{
           if(state.storyWords[key]===card)delete state.storyWords[key]
           save()
           controls.replaceChildren(el('p','Removed from story review'))
         },'link'))
       }
       row.append(btn('Again',()=>answer(false)),btn(helped?'Got it with help':'I knew it',()=>answer(true),'tile primary'))
       controls.replaceChildren(el('h3',meaning),row)
     },'tile primary')
     controls.append(el('h3','What does this word mean?'),hint,reveal)
     slide.activate=()=>{
       if(state.storyWords[key]!==card){
         controls.replaceChildren(el('p','Removed from story review'))
         return
       }
       if(card.due>Date.now())return
       card.due=Date.now()+60000
       save()
     }
     return slide
   }
   if(type==='story'){
     slide.classList.add('story')
     const s=card
     hero.append(el('div','Short story · Level '+s.level,'label'),prompt)
     const text=el('div','','passage')
     const turns=storyTurns(s.text)
     if(turns){
       text.classList.add('dialogue')
       turns.forEach((turn,i)=>{
         const bubble=el('div',turn,'turn')
         bubble.dataset.speaker=i%2?'B':'A'
         bubble.setAttribute('aria-label','Speaker '+bubble.dataset.speaker)
         text.append(bubble)
       })
     }else text.textContent=s.text
     text.dir='rtl'
     text.lang='he'
     tokens(text,{title:s.text,story:s.level})
     for(const word of text.querySelectorAll('.token')){
       const after=word.nextSibling
       if(after?.nodeType===3&&/^[.,!?״]/.test(after.data)){
         word.append(after.data[0])
         after.deleteData(0,1)
       }
     }
     prompt.append(text)
     controls.append(el('h3',s.question))
     const answers=shuffled(s.choices).map(choice=>{
       const b=btn(choice,()=>{
         const correct=choice===s.choices[0]
         for(const a of answers){
           a.disabled=true
           if(a.textContent===s.choices[0])a.classList.add('yes')
         }
         if(!correct)b.classList.add('no')
         attempt(state,'story',correct,s.level,s.text)
         state.storyMemory??={}
         state.storyMemory[s.text]=review(state.storyMemory[s.text],correct,Date.now())
         slide.leave()
         save()
         if(correct){
           state.stories??={}
           state.stories[s.text]=true
           award()
         }
         const reveal=btn('Show translation',()=>{
           content.replaceChildren(el('h3',s.text),el('p',s.translation),el('p',s.clue))
           tokens(content,{title:s.text,story:s.level});ask(content,s.text);sheet.hidden=false;sheet.scrollTop=0
         },'link')
         controls.append(el('small',(correct?'✓ Correct · ':'')+s.clue),reveal)
       },'option')
       return b
     })
     controls.append(...answers)
     return slide
   }
   if(type==='write'){
     const host=el('div','','inline-write')
     hero.append(host)
     writing({page:host,level:activeLevel(),state,save,award,detail,cards,tokens,btn,el,single:true})
     host.querySelector('.writecard').classList.add('prompt')
     controls.hidden=true
     return slide
   }
   const lessons=lessonsAt(course,activeLevel())
   const candidates=lessons.filter(l=>l.id!==lastLesson&&l.blocks.some(b=>b.includes('ctbl cex')))
   const focus=candidates.filter(l=>l.level===activeLevel())
   const required=nextReading()
   const l=required||pick(focus.filter(l=>!state.read?.[l.id]))||pick(candidates.filter(l=>!state.read?.[l.id]))||pick(candidates)
   lastLesson=l.id
   const table=el('div')
   table.innerHTML=l.blocks.find(b=>b.includes('ctbl cex'))||l.blocks.find(b=>b.startsWith('<table'))
   formatLesson(table)
   const rows=[...table.querySelectorAll('tr')].filter(r=>r.querySelector('.hf .he')&&r.querySelector('.pl'))
   const row=pick(rows)
   const rule=l.blocks.find(b=>!b.startsWith('<')&&b.length>25&&b.length<210)
   hero.append(el('div',(required?'Core lesson':'Grammar')+' · Level '+l.level,'label'),prompt)
   prompt.append(el('h2',l.title),el('p',rule||l.unit))
   if(row){
     const he=row.querySelector('.hf .he').textContent
     const tr=row.querySelector('.tf')?.textContent
     const label=row.querySelector('.pl').textContent
     controls.append(el('h2',he),el('span',tr||'','tr'),el('span',label))
     tokens(controls,l)
   }
   tokens(prompt,l)
   const readButton=btn('Read lesson & practice',()=>grammar(l.id,()=>{
     readButton.textContent='✓ Read · Swipe up to continue'
     readButton.onclick=()=>next.click()
   }),'action')
   controls.append(readButton)
   return slide
 }
 function formatLesson(root){
   for(const he of root.querySelectorAll('.hf .he'))he.dir='rtl'
   for(const sub of root.querySelectorAll('.pl small')){
     const cell=sub.parentElement
     const gender=cell.firstChild.textContent.trim()
     if(['m','f','m pl','f pl'].includes(gender))cell.textContent='('+gender+') '+sub.textContent
   }
 }
 function grammar(id,fromFeed=false,fromTemple=false,guided=false){
   const browse=level=>grammar(level,false,fromTemple)
   const back=()=>fromTemple?btn('← Temple',()=>start('temple'),'link'):btn('← Learn',()=>start('sets'),'link')
   let selected=typeof id==='number'?id:activeLevel()
   if(typeof id!=='string')id=null
   screen('Grammar','Lessons')
   const lessons=lessonsAt(course,activeLevel())
   const preview=nextReading()
   const intro=path[activeLevel()]?.lessons[0]
   if(id&&activeLevel()<3&&id===intro&&(preview?.id===id||state.read?.[id]))lessons.push(lessonsAt(course,activeLevel()+1).find(l=>l.id===id))
   function lesson(l){
     screen(l.title,l.unit)
     page.append(btn('← Lessons',()=>browse(Math.min(l.level,activeLevel())),'link'))
     if(!fromFeed)page.append(back())
     if(fromFeed)page.append(btn('Back to feed',()=>{page.hidden=true;stream.hidden=false},'link'))
     for(const text of l.blocks){
       const b=el('div','','rule')
       if(text.startsWith('<table'))b.innerHTML=text
       else b.textContent=text
       formatLesson(b)
       tokens(b,l);page.append(b)
     }
     const rows=[...page.querySelectorAll('tr')].filter(r=>r.querySelector('.hf .he')&&r.querySelector('.pl'))
     const practice=el('div','','panel')
     practice.append(el('h3','Optional practice'))
     const questions=shuffled(rows).slice(0,3)
     function question(i){
       const row=questions[i]
       if(!row){practice.replaceChildren(el('b','Practice complete ✓'));return}
       const target=row.querySelector('.hf .he').textContent
       const label=row.querySelector('.pl').innerText.replace(/\n/g,' · ')
       const other=shuffled([...new Set(rows.filter(r=>r.closest('table')===row.closest('table')).map(r=>r.querySelector('.hf .he').textContent))].filter(x=>x!==target)).slice(0,2)
       const heading=row.closest('.rule').previousElementSibling?.textContent
       let sub=row.previousElementSibling
       while(sub&&!sub.matches('.sub'))sub=sub.previousElementSibling
       practice.replaceChildren(el('small','Optional practice · '+(i+1)+' / '+questions.length),el('h3',[sub&&heading,sub?.textContent,label].filter(Boolean).join(' · ')))
       for(const text of shuffled([target,...other])){
         const choice=btn(text,()=>{
           for(const b of practice.querySelectorAll('button')){
             b.disabled=true
             if(b.textContent===target)b.classList.add('yes')
           }
           attempt(state,'grammar',text===target,l.level,l.id+'/'+target);save()
           if(text===target){award();practice.append(el('p','Correct'))}
           else choice.classList.add('no')
           practice.append(btn('Continue practice',()=>question(i+1),'link'))
         })
         practice.append(choice)
       }
       practice.scrollIntoView({block:'nearest'})
     }
     practice.append(btn('Try '+questions.length+' questions',()=>question(0)))
     ask(page,l.title+' '+l.blocks.filter(t=>!t.startsWith('<')).join(' ').slice(0,800))
     page.append(practice,btn(fromFeed?'Mark read & return to feed':l.level>selected?'Mark read & return to Temple':'Mark read & continue →',()=>{
       state.read={...state.read,[l.id]:true};save();counters()
       if(fromFeed){page.hidden=true;stream.hidden=false;fromFeed();return}
       if(l.level>selected)return start('temple')
       if(guided)return learn()
       const next=lessons[lessons.indexOf(l)+1]
       if(next?.level===l.level)lesson(next)
       else start('temple')
     },'action'))
   }
   if(id)return lesson(lessons.find(l=>l.id===id))
   page.append(back())
   levels(selected,browse)
   let unit
   for(const l of lessons.filter(l=>l.level===selected)){
     if(unit!==l.unit){unit=l.unit;page.append(el('h3',unit))}
     page.append(btn((state.read?.[l.id]?'✓  ':'')+(coreLessons(path[l.level-1]).includes(l.id)?'Core · ':'')+l.title,()=>lesson(l),'list'))
   }
 }
 function open(mode,target){
   if(mode==='practice')return true
   if(mode==='journey')journey({state,cards,openWord,page,el,btn,start,screen})
   else if(mode==='extras')extraMenu({words:extras,state,activeLevel,screen,page,el,btn,lookup,start})
   else if(mode==='sets')groups(target)
   else if(mode==='grammar')grammar(target,false,true)
   else if(mode==='temple'){
     screen('Your Temple','Learning path')
     temple(page,state,cards,locked,sets,course,start)
     const progress=el('div')
     progress.append(btn('My vocabulary  ›',()=>start('journey'),'action'),questsPanel(state,el))
     page.append(progress)
   }else if(mode==='more'){
     screen('Profile','Your Hebrew')
     const profileRow=(title,action,icon,tone)=>withIcon(btn(title,action,'list profile-row'),icon,tone)
     page.append(releaseInfo(el,btn),profileRow('My vocabulary',()=>start('journey'),'sets'))
     window.yallaProfile?.(page,el,btn)
     page.append(profileRow('Feed settings',settings,'settings','blue'),profileRow('Saved',()=>start('saved'),'saved','gold'))
     const search=el('input')
     search.placeholder='Search English or Hebrew'
     const results=el('div')
     const update=()=>{
       const q=search.value.trim().toLowerCase().replace(/[\u0591-\u05c7]/g,"")
       results.replaceChildren()
       const seen=new Set()
       if(q)for(const [key,t] of Object.entries(dictionary)){
         if(t.pos&&t.key&&key!==t.key)continue
         if(key!==q&&t.p?.replace(/[^א-ת]/g,'')!==q&&!t.e?.toLowerCase().includes(q))continue
         const c=index.get(t.base||key)
         if(c&&!c.reference&&(clean(c.he)===key||c.key===key))continue
         if(seen.has(key))continue
         seen.add(key)
         results.append(btn(key+' · '+t.e,()=>lookup(key,null,t),'list word-link'))
       }
       for(const c of sets.flatMap(g=>g.words)){
         if(q&&!clean(c.he).includes(q)&&!c.en.toLowerCase().includes(q)&&!c.key.includes(q)&&!c.plural?.includes(q))continue
         results.append(btn(c.he+' · '+c.en+' · L'+c.level,()=>openWord(c),'list word-link'))
       }
       if(!results.children.length)results.append(el('p','No matches'))
     }
     const dictionaryPanel=el('details','','panel')
     dictionaryPanel.append(el('summary','Dictionary'),search,results)
     const credits=Object.assign(el('a','Listening credits ↗','link'),{href:'audio/credits.html',target:'_blank',rel:'noopener'})
     page.append(dictionaryPanel,credits)
     search.oninput=update
     dictionaryPanel.ontoggle=()=>{
       if(dictionaryPanel.open&&!results.childElementCount)update()
     }
   }else if(mode==='write'){
     screen('Practice','Level '+activeLevel())
     const level=target||activeLevel()
     const switcher=el('div','','reading-options modes')
     const body=el('div','','mode-body')
     const tabs=['Read','Listen','Write','Convo','Drills']
     const learned=cards.filter(c=>c.level<=level&&known(c))
     function change(tab){
       stopSong?.();stopSong=null
       switcher.replaceChildren(...tabs.map(t=>btn(t,()=>change(t),t===tab?'on':'link')))
       body.replaceChildren()
       body.className='mode-body'
       if(tab==='Convo')conversation({body,level,tokens,btn,el,state,award,known:learned.slice().sort((a,b)=>(state.production[b.id]?.last||0)-(state.production[a.id]?.last||0)).slice(0,20).map(c=>c.he)})
       else if(tab==='Write')writing({page:body,known,state,save,award,detail,cards,tokens,btn,el,level})
       else{
         const read=tab==='Read',drills=tab==='Drills'
         const modes=drills?['produce','verb','roots']:read?['story','context','transfer']:['listen','dictation','speak']
         body.append(el('h2',drills?'Recall & forms':read?'Read for clues':'Train your ear'))
         const description=drills?'Recall words, change verb forms and explore related words.':read?'Use familiar words to figure out new ones.':'Listen for familiar words at normal or slow speed.'
         body.append(el('p',learned.length?description:'Try a starter round or visit Learn to build your vocabulary.'))
         const hints={verb:learned.some(c=>c.forms)?'Change a familiar verb to fit the subject':'Starter verbs in unlocked tenses',roots:'Connect a verb to words from its family',speak:'Say it aloud, listen and compare',context:'Work out a word from the sentence',story:'Read a scene and answer a question',transfer:'Fill a gap in a new sentence',produce:learned.length?learned.length+' familiar '+(learned.length===1?'word':'words')+' to recall':'Start with your first set',listen:'Answer a question by ear',dictation:'Listen for the word hidden in the text'}
         body.classList.add('practice-menu')
         const weak=weaknesses()
         if(drills&&weak.length){
           const row=btn('',()=>start('weak'),'list')
           const copy=el('div')
           copy.append(el('b','Trouble spots · '+weak.length),el('small','Repeated misses · '+[...new Set(weak.map(w=>labels[w.type]))].join(' · ')))
           row.append(copy)
           body.append(row)
         }
         for(const t of modes){
           const row=btn('',()=>start('feed',t),'list')
           const copy=el('div')
           copy.append(el('b',t==='speak'?'Speak back':labels[t]),el('small',hints[t]))
           row.append(copy,el('span','›'))
           body.append(withIcon(row,t,['mint','blue','purple'][modes.indexOf(t)]))
         }
         if(read)body.append(withIcon(btn('Photo stories · Dana & Aviv  ›',()=>start('photos'),'list'),'photos','gold'))
         if(tab==='Listen')body.append(withIcon(btn('Songs',()=>{stopSong=songs(body,el,btn,()=>change('Listen'),familiar)},'list'),'songs','gold'))
       }
       state.practiceTab=tab;save()
     }
     page.replaceChildren(switcher,body)
     page.classList.add('writer')
     change(target?'Write':tabs.includes(state.practiceTab)?state.practiceTab:tabs[0])
   }else return false
   return true
 }
 return {phraseBook,phraseCard,setReading,trackRecall,familiar,focusCard,learningCard,open,reset,attach,lookup,award,afterMatch}
}
