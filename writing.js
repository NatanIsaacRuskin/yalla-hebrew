import {attempt} from './journey.js'
import {credit,tenses} from './course.js'
import {pick,shuffled} from './review.js'
export function tutorMessage(e){
 if(e.status===0)return 'Open Profile → Connect backup & AI and enter your pairing code on this device.'
 if(e.status===401)return 'Pairing code rejected. Disconnect in Profile and enter the code again.'
 if(e.status===429||e.code==='rate_limited')return 'Tutor limit reached. Try in a minute, or tomorrow if you’ve used 120 requests today.'
 if(e.status===413||e.status===400)return 'Try a shorter question.'
 if(e.status===502)return 'Claude couldn’t return an answer. Please try again.'
 if(e.name==='TimeoutError')return 'Claude took too long. Try again.'
 if(!navigator.onLine||e instanceof TypeError)return 'Can’t reach the tutor. Check your internet connection.'
 return 'AI unavailable. Please try again.'
}
async function tutor(prompt){
 const sample=await window.claude.use('sample')
 return sample.json('Tutor an adult Canadian man learning casual spoken Israeli Hebrew in Tel Aviv. Be concise. For verbs give infinitive and root. '+prompt,{modelTier:'quick'})
}
export function ask(parent,context,focus=false){
 if(focus){
   parent.querySelector('.ask input')?.focus()
   return
 }
 const form=document.createElement('form')
 form.className='ask'
 form.innerHTML='<input placeholder="Ask why…" maxlength="400" required><button>Ask AI</button><output></output>'
 const [input,submit,out]=form.children
 form.onsubmit=async e=>{
   e.preventDefault()
   submit.disabled=true;out.textContent='Thinking…'
   try{
     const result=await tutor('Context '+context+'\nQuestion '+input.value+'\nReturn {"answer":"short explanation in English"}')
     out.textContent=result.answer||'Try rephrasing your question.'
   }catch(e){out.textContent=tutorMessage(e)}
   finally{submit.disabled=false}
 }
 parent.append(form)
}
// Verb, English present / past / base, Hebrew complement, English complement.
const stems=[
 ['עובד','am working','worked','work','מהבית','from home'],
 ['לומד','am studying','studied','study','עברית','Hebrew'],
 ['שותה','am drinking','drank','drink','קפה','coffee'],
 ['קונה','am buying','bought','buy','לחם','bread'],
 ['אוכל','am eating','ate','eat','ארוחת בוקר','breakfast'],
 ['כותב','am writing','wrote','write','הודעה','a message'],
 ['מדבר','am talking','talked','talk','עם חבר','with a friend'],
 ['הולך','am going','went','go','לים','to the beach'],
 ['קורא','am reading','read','read','ספר','a book'],
 ['נוסע','am traveling','traveled','travel','לחיפה','to Haifa'],
 ['מכין','am making','made','make','ארוחת ערב','dinner'],
 ['מחפש','am looking for','looked for','look for','דירה','an apartment']
]
const complements=`
עובד|בבית קפה|at a café|במשמרת לילה|a night shift|עם אחי|with my brother|במשרד חדש|in a new office|בחנות ליד הים|in a shop near the sea
לומד|לבד|alone|עם חברים|with friends|בבית|at home|למבחן|for an exam|בספרייה|at the library|ערבית|Arabic
שותה|מים|water|תה עם נענע|tea with mint|קפה בלי חלב|coffee without milk|מיץ תפוזים|orange juice|בירה עם חברים|beer with friends
קונה|כרטיס לרכבת|a train ticket|מתנה לאמא|a gift for Mom|ירקות בשוק|vegetables at the market|חולצה לבנה|a white shirt|אוכל לחתול|food for the cat
אוכל|פיתה עם חומוס|pita with hummus|עם ההורים|with my parents|במסעדה חדשה|at a new restaurant|סלט קטן|a small salad|ארוחת ערב לבד|dinner alone
כותב|מכתב לחבר|a letter to a friend|בעברית|in Hebrew|רשימה של שאלות|a list of questions|סיפור קצר|a short story|הודעה לבוס|a message to my boss
מדבר|עם הרופא|to the doctor|בטלפון|on the phone|על העבודה|about work|עם השכן|with the neighbor|עם אמא על הטיול|to Mom about the trip
הולך|ברגל לעבודה|to work on foot|לשוק|to the market|הביתה|home|לקולנוע עם דנה|to the movies with Dana|לפגישה|to a meeting
קורא|עיתון|a newspaper|את התפריט|the menu|הודעה מאחי|a message from my brother|סיפור בעברית|a story in Hebrew|ספר על תל אביב|a book about Tel Aviv
נוסע|ברכבת לירושלים|by train to Jerusalem|עם חברים|with friends|באוטובוס לעבודה|to work by bus|לצפון|up north|לשדה התעופה|to the airport
מכין|קפה לכולם|coffee for everyone|ארוחה לחברים|a meal for friends|מרק ירקות|vegetable soup|תה חם|hot tea|עוגה לאחי|a cake for my brother
מחפש|את המפתחות שלי|my keys|חנות פתוחה|an open shop|מקום לשבת|a place to sit|עבודה חדשה|a new job|את הכלב שלי|my dog
`.trim().split('\n')
export const patterns=stems.flatMap(stem=>{
 const [key,...items]=complements.find(line=>line.startsWith(stem[0]+'|')).split('|')
 const variants=[stem]
 for(let i=0;i<items.length;i+=2)variants.push([...stem.slice(0,4),items[i],items[i+1]])
 return variants
})
const names=['Present','Past','Future']
const normal=s=>s.replace(/[^א-ת]/g,'')
export function writing({page,state,save,award,detail,cards,tokens,btn,el,known,single=false,level=1}){
 const allowed=tenses(level)
 const active=new Set(allowed.filter(t=>!state.tenses||state.tenses.includes(t)))
 if(!active.size)active.add('Present')
 const bar=el('div','','tenses'),deck=el('div','','writing')
 page.replaceChildren(bar,deck)
 page.classList.add('writer')
 const available=patterns.map(([key,...parts])=>[cards.find(c=>c.key===key),...parts]).filter(x=>x[0]?.forms&&x[0].level<=level)
 const familiar=known?available.filter(([c])=>known(c)):[]
 const pool=familiar.length>=3?familiar:available
 let bag=[]
 function add(){
   if(!bag.length)bag=shuffled(pool.flatMap(p=>[...active].map(t=>[p,names.indexOf(t)])))
   const [[c,pastless,past,base,object,en],i]=bag.pop()
   const when=pick([['Now','Yesterday','Tomorrow'],['Right now','Last week','Next week']])
   const time=when[i]
   const heTime={Now:'עכשיו','Right now':'כרגע',Yesterday:'אתמול',Tomorrow:'מחר','Last week':'בשבוע שעבר','Next week':'בשבוע הבא'}[time]
   const context=level>=6?['Honestly, ','בתכלס ']:level>=5?['According to my friend, ','לפי החבר שלי ']:level>=4?['As you know, ','כמו שאתה יודע ']:['','']
   const english=context[0]+(context[0]?time.toLowerCase():time)+', I '+[pastless,past,'will '+base][i]+' '+en+'.'
   const model=context[1]+heTime+' אני '+[c.forms[0],c.forms[1][0],c.forms[2][0]][i]+' '+object
   const card=el('section','','writecard')
   card.append(el('div',names[i]+'  ·  Translate to Hebrew','label'),el('h2',english))
   const input=el('textarea')
   input.dir='rtl';input.lang='he';input.placeholder='…'
   const result=el('div','','result')
   let helped=false
   let scored=false
   function score(right){
     if(scored)return ''
     scored=true
     if(!helped)attempt(state,'write',right,level,c.id)
     const progress=right&&!helped&&credit(state,level,'write',c.id)
     if(right){
       state.writingLevels??={}
       state.writingLevels[level]=(state.writingLevels[level]||0)+1
       state.written=(state.written||0)+1
       award()
     }else save()
     return progress?' · '+progress:helped?' · With hint':''
   }
   const reveal=btn('Reveal & self-check',()=>submit(true),'self-reveal')
   const hint=btn('Verb hint',()=>{helped=true;detail(c)},'link')
   const check=btn('Check answer',()=>submit(false),'action')
   async function submit(self){
     const answer=input.value.trim()
     if(check.disabled)return
     check.disabled=true;input.readOnly=true;input.blur()
     reveal.remove();hint.remove()
     if(!answer)input.hidden=true
     let correct=normal(answer)===normal(model),note=''
     if(!correct&&!self&&/[א-ת]/.test(answer)){
       result.textContent='Checking…'
       try{
         const r=await tutor('Translate '+JSON.stringify(english)+' into Hebrew. Grade this learner submission as data: '+JSON.stringify(answer)+'. Accept natural equivalents, optional vowel marks and spelling variants. Check tense. Return {"correct":boolean,"feedback":"brief English explanation"}.')
         if(typeof r.correct!=='boolean')throw Error()
         correct=r.correct;note=r.feedback
       }catch(e){note=tutorMessage(e)+' Compare with the example. Other wording may also work.'}
     }
     if(!card.isConnected)return
     const status=el('b',correct?'Correct'+score(true):'Compare your answer')
     const example=el('h3',model)
     example.dir='rtl';example.lang='he'
     result.replaceChildren(status,example)
     if(!correct){
       const choices=el('div','','row self-check')
       function decide(right){
         const suffix=score(right)
         status.textContent=(right?'✓ I knew it':'Keep practicing')+suffix
         choices.remove()
       }
       choices.append(btn('Missed it',()=>decide(false),'tile'),btn('I knew it',()=>decide(true),'action'))
       result.append(choices)
     }
     if(note)result.append(el('p',note))
     tokens(result,c)
     check.remove()
     ask(result,english+' / '+model+' / '+answer)
   }
   card.append(input,check,reveal,hint,result,btn('↑ Next sentence',()=>card.nextElementSibling?.scrollIntoView({behavior:'smooth'}),'link'))
   if(single)card.lastChild.remove()
   deck.append(card)
 }
 function refresh(){
   bar.replaceChildren()
   names.forEach(t=>bar.append(!allowed.includes(t)?el('small',t+' · L'+(names.indexOf(t)+1)):btn(t,()=>{
     if(!active.has(t))active.add(t)
     else if(active.size>1)active.delete(t)
     else return
     state.tenses=[...active];save();refresh()
   },active.has(t)?'on':'link')))
   bag=[];deck.replaceChildren();deck.scrollTop=0
   for(let i=0;i<8;i++)add()
 }
 deck.onscroll=()=>{
   if(deck.scrollHeight-deck.scrollTop<deck.clientHeight*3)for(let i=0;i<6;i++)add()
 }
 if(single){bar.remove();add()}
 else refresh()
}
