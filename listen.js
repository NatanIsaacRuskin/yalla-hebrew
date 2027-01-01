import {closestTexts} from './practice-pool.js'
import {timings} from './timings.js'
import {attempt} from './journey.js'
import {passages} from './context.js'
import {choose,shuffled,review} from './review.js'
const cues={
 80052:[2,'An elderly lady smiled at her granddaughter.','Who did she smile at?','Her granddaughter','Her daughter','Her neighbor'],
 80053:[2,'The old lady smiled at her granddaughter.','What did the woman do?','Smiled','Waved','Laughed'],
 80055:[1,'You can’t come in because you’re a minor.','Why can’t the listener enter?','Too young','No ticket','The door is locked'],
 230489:[1,'Tom is playing outside.','Where is Tom playing?','Outside','Inside','At school'],
 230507:[1,'I need to help Tom clean his room.','What does Tom need help with?','Cleaning his room','Doing his homework','Cooking dinner'],
 230559:[3,'Let me know immediately when something happens.','When should you tell the speaker?','Right away','Tomorrow','At the end of the week'],
 230565:[2,'Who gave you your nickname?','What is the question about?','A nickname','A phone number','A present'],
 230595:[1,'You have to follow the rules.','What are you expected to do?','Follow the rules','Explain the rules','Write new rules'],
 230596:[1,'I really want to know what’s happening here.','What does the speaker want?','To understand what’s going on','To know the price','To find a place to eat'],
 230666:[1,'Tom is listening to his iPod.','What is Tom doing?','Listening to his iPod','Looking for his iPod','Buying an iPod'],
 230667:[2,'How old were your children when you moved to Boston?','What is the speaker asking about?','The children’s ages','The cost of moving','The size of the house'],
 238618:[1,'Tom has a secret.','What does Tom have?','A secret','An idea','A problem'],
 238619:[1,'Tom has a cute girlfriend.','Who is described as cute?','Tom’s girlfriend','Tom’s sister','Tom’s daughter'],
 238620:[1,'Excuse me, do you know what time it is?','What does the speaker want to know?','The time','The address','The price'],
 238621:[1,'Excuse me, do you know what time it is?','Who is being addressed?','One woman','One man','A group'],
 238622:[1,'It’s hot, so I want to eat something cold.','Why does the speaker want something cold?','It’s hot','The food is spicy','There’s no coffee'],
 238623:[1,'I want to play tennis with you sometime.','What activity is suggested?','Playing tennis','Playing football','Watching tennis'],
 238677:[1,'Tom is listening to his iPod.','Which device do you hear?','An iPod','A phone','A television'],
 238678:[1,'Are you and Tom getting back together?','What is the question about?','A relationship','A work meeting','A trip home']
}
const clips=await fetch('data/audio.json').then(r=>r.json())
const targets={
 80052:'חייכה|smiled|הקשישה|the elderly woman|נכדתה|her granddaughter',
 80053:'הזקנה|the old woman|הנכדה|the granddaughter|חייכה|smiled',
 80055:'להיכנס|to enter|קטין|a minor|משום|because',
 230489:'משחק|plays|בחוץ|outside',
 230507:'לעזור|to help|לנקות|to clean|חדרו|his room',
 230559:'מיד|immediately|קורה|happens|תודיע|let someone know',
 230565:'נתן|gave|הכינוי|the nickname|שלך|your',
 230595:'חייב|must|הכללים|the rules|לפעול|to act',
 230596:'לדעת|to know|כאן|here|רוצה|want',
 230666:'מקשיב|listens|שלו|his|לאייפוד|to the iPod',
 230667:'הילדים|the children|כשעברת|when you moved|לבוסטון|to Boston',
 238618:'יש|has|סוד|secret',
 238619:'חברה|girlfriend|חמודה|cute',
 238620:'סלח|excuse (masculine)|יודע|know (masculine)|השעה|the time',
 238621:'סלחי|excuse (feminine)|יודעת|know (feminine)|השעה|the time',
 238622:'לאכול|to eat|קר|cold|חם|hot',
 238623:'לשחק|to play|איתך|with you|רוצה|want',
 238677:'מאזין|listens|שלו|his|לאייפוד|to the iPod',
 238678:'חוזרים|getting back|השני|the other|אחד|one'
}
export const gaps=clips.flatMap(clip=>{
 const [level,translation]=cues[clip.id]
 const words=targets[clip.id].split('|')
 return words.flatMap((word,i)=>i%2?[]:[{
   id:'audio/'+clip.id+'/'+i,level,translation,text:clip.he,target:words[i],meaning:words[i+1],
   audio:'audio/'+clip.id+'.mp3',human:true
 }])
})
const comprehension=[
 ['What is left in the glass?','Nothing','A little water','Milk'],
 ['What changes color?','Coffee','A shirt','A wall'],
 ['How many cookies remain on the table?','One','Two','None'],
 ['What does the waiter bring?','A menu','A drink','A bill'],
 ['Why is a key needed?','The door is locked','A bike is missing','The car is outside'],
 ['Who is missing?','A man','A woman','A group'],
 ['What causes the return trip?','A forgotten computer','A missing phone','A canceled meeting'],
 ['How long is the wait?','An hour','A minute','Two hours'],
 ['How is the meal paid for?','By card','In cash','By phone']
]
const extended=passages.filter(p=>p.audio).map((p,i)=>({
 id:'scene/'+p.id,he:p.text,audio:p.audio,cue:[p.level,p.translation,...comprehension[i]]
}))
const details={
 80052:['How are the two people related?','Grandmother and granddaughter','Mother and daughter','Two sisters'],
 80053:['Who smiled first in the sentence?','The older woman','The granddaughter','A neighbor'],
 80055:['What is the listener trying to do?','Go inside','Leave the building','Pay the bill'],
 230489:['What is Tom doing?','Playing','Eating','Sleeping'],
 230507:['Whose room needs cleaning?','Tom’s','The speaker’s','A friend’s kitchen'],
 230559:['What should trigger the update?','Something happens','A week passes','The speaker calls first'],
 230565:['Which detail is missing?','Who chose the name','How old the listener is','Where they live'],
 230595:['Which best describes the tone?','An obligation','An invitation','A guess'],
 230596:['Where does the speaker mean?','Here','On the way home','In another city'],
 230666:['Whose iPod is it?','Tom’s','The speaker’s','A friend’s'],
 230667:['When are the children’s ages relevant?','At the move to Boston','At the start of school','Right now'],
 238618:['Who has the secret?','Tom','The speaker','Tom’s sister'],
 238619:['How is she described?','Cute','Tired','Busy'],
 238620:['Who is being addressed?','One man','One woman','A group'],
 238621:['What information is requested?','The time','An address','A price'],
 238622:['What does the speaker want to do?','Eat','Go swimming','Sleep'],
 238623:['When does the speaker want to play?','No day is fixed','Tonight','Saturday morning'],
 238677:['What is Tom doing?','Listening','Reading','Writing'],
 238678:['Who might reunite?','Tom and the listener','Tom and the speaker','Two neighbors']
}
const tracks=[...clips,...extended]
const history=[]
let playing
export function stopAudio(){playing?.pause();playing=null}
export function listening({speak=false,focus=[],level,state,award,slide,hero,prompt,controls,el,btn,tokens}){
 state.listening??={}
 const eligible=tracks.filter(c=>(c.cue||cues[c.id])[0]<=level)
 const available=focus.known?closestTexts(eligible,c=>c.he,focus.known):eligible
 const fresh=available.filter(c=>!history.slice(1-available.length).includes(c.id))
 const pool=fresh.length?fresh:available
 const memory=speak?(state.speaking??={}):state.listening
 const related=focus.known?[]:pool.filter(c=>focus.some(w=>c.he.split(/[^א-ת]+/).includes(w.key)))
 const candidates=related.length&&Math.random()<.65?related:pool
 const clip=choose(candidates,history,{}, {},memory)
 history.push(clip.id)
 if(history.length>tracks.length)history.shift()
 const [,english,...original]=clip.cue||cues[clip.id]
 const [question,...choices]=details[clip.id]&&memory[clip.id]?.last?details[clip.id]:original
 const reps=state.listening[clip.id]?.reps||0
 const label=el('div',speak?'Speak back · Self check':reps>=2?'Listening · Retell':reps?'Listening · Recall':'Listening · Hebrew','label')
 hero.append(label,prompt)
 if(speak)prompt.append(el('p',english),el('small','Say it in Hebrew first. Listen to compare.'))
 prompt.append(soundControls({slide,text:clip.he,src:clip.audio||'audio/'+clip.id+'.mp3',el,btn,ended:()=>{
   if(controls.children.length)return
   if(speak){
     const text=el('div',clip.he,'passage')
     text.lang='he';text.dir='rtl'
     tokens(text,{title:clip.he,story:(clip.cue||cues[clip.id])[0]})
     const row=el('div','','row')
     const answer=right=>{
       right=right&&!slide.captionUsed
       attempt(state,'speak',right,(clip.cue||cues[clip.id])[0],clip.id)
       memory[clip.id]=review(memory[clip.id],right,Date.now())
       slide.leave();award()
       row.replaceWith(el('b',right?'✓ Correct':'Repeat with the speaker, then swipe'))
     }
     row.append(btn('Practice again',()=>answer(false)),btn('I said it',()=>answer(true),'action'))
     const credit=clip.audio?el('small','Yalla · synthetic voice'):Object.assign(el('a','fekundulo · Tatoeba · CC BY-NC 4.0','link'),{href:'audio/credits.html',target:'_blank',rel:'noopener'})
     controls.append(text,el('small','Did you express the same idea? Other wording can work.'),row,credit)
     return
   }
   function reveal(right,assisted=false){
     assisted ||= slide.captionUsed
     const success=right&&!assisted
     if(!assisted)attempt(state,'listen',success,(clip.cue||cues[clip.id])[0],clip.id,Date.now(),reps+1)
     state.listening[clip.id]=review(state.listening[clip.id],success,Date.now())
     slide.leave();award()
     const text=el('div',clip.he,'passage')
     text.lang='he';text.dir='rtl'
     tokens(text,{title:clip.he,story:(clip.cue||cues[clip.id])[0]})
     const source=el('a','fekundulo · Tatoeba · CC BY-NC 4.0','link')
     source.href='audio/credits.html'
     source.target='_blank';source.rel='noopener'
     const meaning=el('div',english)
     meaning.hidden=true
     const toggle=btn('Show English',()=>{
       meaning.hidden=!meaning.hidden
       toggle.textContent=meaning.hidden?'Show English':'Hide English'
     },'link')
     const result=success?'✓ Correct':right?'With help · Try again soon':'Answer · '+choices[0]
     controls.replaceChildren(el('b',result,success?'good':'miss'),text,toggle,meaning,
       clip.audio?el('small','Yalla · synthetic voice'):source)
     label.textContent='Replay and say it back'
   }
   function options(){
     controls.replaceChildren(el('h3',question))
     for(const choice of shuffled(choices))controls.append(btn(choice,()=>reveal(choice===choices[0],reps>0),'option'))
   }
   if(!reps)return options()
   const check=btn('Check what I heard',()=>{
     controls.replaceChildren(el('h3',reps>=2?english:choices[0]),el('small','Did you get the meaning without help?'),
       btn('I got it',()=>reveal(true),'action'),btn('Try again later',()=>reveal(false),'tile'))
   },'action')
   controls.append(el('h3',reps>=2?'Retell the whole sentence in English':question),
     el('small','Say your answer before checking.'),check,btn('Show choices · practice only',options,'link'))
 }}))
}
export function soundControls({slide,src,el,btn,ended,text}){
 const player=new Audio()
 player.preload='none'
 let url
 const prepare=()=>{
   if(url)return
   normal.disabled=slow.disabled=true
   fetch(src).then(r=>{if(!r.ok)throw Error();return r.blob()}).then(blob=>{
     if(!slide.isConnected)return
     url=URL.createObjectURL(new Blob([blob],{type:'audio/mpeg'}))
     player.src=url
   }).catch(()=>{status.textContent='Audio unavailable. Try again online.'}).finally(()=>{normal.disabled=slow.disabled=false})
 }
 slide.activate=prepare
 slide.dispose=()=>{stopHighlight();player.pause();if(url)URL.revokeObjectURL(url)}
 const play=async speed=>{
   stopAudio()
   playing=player
   player.currentTime=0
   player.playbackRate=speed
   try{await player.play()}catch{if(playing===player)status.textContent='Couldn’t play audio. Tap to retry.'}
 }
 const status=el('small','Listen once before you answer.')
 const normal=btn('▶  Listen',()=>play(1),'action')
 const slow=btn('▶  0.75×',()=>play(.75),'tile')
 const row=el('div','','row')
 row.append(normal,slow)
 const box=el('div','','audio-controls')
 box.append(row,status)
 let frame,active
 const captions=el('div','','follow-speech')
 captions.dir='rtl';captions.lang='he';captions.hidden=true
 const starts=timings[src]
 function stopHighlight(){
   cancelAnimationFrame(frame)
   active?.classList.remove('sounding')
   active=null
 }
 function tick(){
   if(player.paused||!slide.isConnected||captions.hidden)return stopHighlight()
   const ms=player.currentTime*1000
   const word=captions.children[starts.findLastIndex(t=>t<=ms)]
   if(word!==active){
     active?.classList.remove('sounding')
     active=word
     active?.classList.add('sounding')
   }
   frame=requestAnimationFrame(tick)
 }
 if(text&&starts){
   for(const w of text.trim().split(/\s+/))captions.append(el('span',w),' ')
   box.append(captions)
   slide.captionMode=show=>{
     captions.hidden=!show
     slide.classList.toggle('captioned',show)
     if(show)slide.captionUsed=true
     stopHighlight()
     if(show)tick()
   }
 }
 player.onpause=stopHighlight
 const leave=slide.leave
 slide.leave=()=>{stopHighlight();if(playing===player)stopAudio();leave?.()}
 player.onplaying=()=>{stopHighlight();tick();normal.textContent='↻ Replay';status.textContent='Listening…'}
 player.onended=()=>{
   stopHighlight()
   status.textContent='Replay as often as you like.'
   ended?.()
 }
 return box
}
