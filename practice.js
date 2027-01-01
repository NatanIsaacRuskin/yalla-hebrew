import {passages} from "./context.js"
import {soundControls} from './listen.js'

// A new sentence for each target. The original passage stays in the listening deck.
const transfer=[
 ['בבוקר אני ___ קפה בלי סוכר.','In the morning I drink coffee without sugar.'],
 ['יש במקרר ___ לקפה?','Is there milk in the fridge for coffee?'],
 ['כשאני יוצא אני ___ את הטלפון שלי.','When I go out, I take my phone.'],
 ['אני רוצה לשלם. איפה ___?','I want to pay. Where’s the waiter?'],
 ['הוא ממלא את הכוס ___ קרים.','He fills the glass with cold water.'],
 ['אני לא מבין. אני ___ עזרה.','I don’t understand. I need help.'],
 ['אחרי שעה ___ מקום לשבת.','After an hour we found a place to sit.'],
 ['אתמול ___ דירה ליד הים.','Yesterday I looked for an apartment near the sea.'],
 ['היום ___ את השם שלו.','Today I forgot his name.'],
 ['אתמול ___ לך ליד הקפה.','Yesterday I waited for you by the café.'],
 ['כבר ___ על האוכל.','I already paid for the food.'],
 ['מחר אלך לשוק ___ פירות.','Tomorrow I’ll go to the market and buy fruit.'],
 ['דנה ___ הביתה בשש.','Dana will arrive home at six.']
]
const consonants=s=>s.normalize('NFC').replace(/[^א-ת]/g,'')
export function exercise({type,slide,hero,prompt,controls,el,btn,item,c,detail,grade}){
 const index=passages.indexOf(item)
 const audio=type==='dictation'
 const [changed,gloss]=audio?[]:item.transfer||transfer[index]
 const line=audio?item.text.replace(item.target,'___'):changed
 const text=el('div',line,'passage')
 text.dir='rtl';text.lang='he'
 const input=el('input')
 input.dir='rtl';input.lang='he';input.placeholder='…';input.autocomplete='off';input.spellcheck=false
 hero.append(el('div',audio?'Listen & fill':'Use it again','label'),prompt)
 const hint=el('small',audio?'Write the missing word you hear.':'Type the word or say it and tap Reveal.')
 let assisted=false,finished=false
 const result=el('div','','exercise-result')
 function finish(){
   if(finished)return
   const guess=input.value.trim()
   finished=true
   const right=consonants(guess)===consonants(item.target)
   assisted ||= !!slide.captionUsed
   if(right)grade(true,assisted)
   text.textContent=line.replace('___',item.target)
   const label=right?(assisted?'✓ Correct with help':'✓ Correct'):guess?'Check your spelling':'Compare your answer'
   controls.replaceChildren(el('b',label,right?'good':''),item.human?el('b',item.target+' · '+item.meaning,'answer-key'):btn(item.target+' · '+item.meaning,()=>detail(c),'answer-key'))
   if(!right){
     if(guess)controls.append(el('small','You wrote '+guess))
     const choices=el('div','','row self-check')
     let graded=false
     function decide(knew){
       if(graded)return
       graded=true
       const result=controls.firstChild
       result.textContent=knew?(assisted?'✓ Knew it with help':'✓ Knew it'):'Review again soon'
       result.className=knew?'good':'miss'
       choices.remove()
       grade(knew,assisted)
     }
     choices.append(btn('Missed it',()=>decide(false),'tile'),btn('I knew it',()=>decide(true),'action'))
     controls.append(choices)
   }
   controls.append(el('div',audio?item.translation:gloss),item.human?Object.assign(el('a','fekundulo · Tatoeba · CC BY-NC 4.0','link'),{href:'audio/credits.html',target:'_blank'}):el('small',c.he+' · '+c.root))
 }
 const check=btn('Check',finish,'action')
 input.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)check.click()}
 const actions=el('div','','row')
 actions.append(btn('Reveal',finish),check)
 const showGap=()=>{
   if(controls.querySelector(".intro"))controls.replaceChildren();else if(controls.children.length)return
   prompt.append(text)
   if(!audio)prompt.append(el('p',gloss))
   else{
     let revealed=false
     const hintButton=btn('Read along',()=>{
       if(finished)return
       assisted=true
       revealed=!revealed
       text.textContent=revealed?item.text:line
       hintButton.textContent=revealed?'Hide text':'Read along'
     },'link')
     result.append(hintButton)
   }
   controls.append(hint,input,actions,result)
 }
 if(audio){
   const player=soundControls({slide,text:item.text,src:item.audio,el,btn,ended:showGap})
   prompt.append(player)
   controls.append(el('small','Listen first. Then fill the gap from memory.'))
   controls.firstChild.className='intro'
 }else showGap()
}
