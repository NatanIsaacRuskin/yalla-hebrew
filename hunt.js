import {neighborhood} from './neighborhood.js'
import {shuffled} from './review.js'

// Each scene contains both offered fragments. Only one resolves the ambiguity.
const originals=[
 ['sha-khen.neighbor','אני גר בקומה שלוש. דני גר בדירה לידי. הוא שכן שלי.','שכן','neighbor','roommate','cousin','בדירה לידי','בקומה שלוש','He lives in the apartment next door. A roommate would share yours.'],
 ['shu-taf.roommate','אני בתל אביב עם שותף. יש לנו שני חדרי שינה ואנחנו חולקים מטבח אחד.','שותף','roommate','landlord','neighbor','חולקים מטבח אחד','בתל אביב','They share one kitchen in the same home.'],
 ['khesh-bon.bill','אנחנו במסעדה ליד הים. אני מבקש חשבון כדי לדעת כמה לשלם.','חשבון','bill','menu','table','כמה לשלם','ליד הים','The meal is over and you need the amount to pay.'],
 ['taf-rit.menu','אנחנו בבית קפה. אני פותח את התפריט כדי לבחור מה לאכול.','התפריט','the menu','the bill','the fridge','לבחור מה לאכול','בבית קפה','You open it to choose a meal at a café.'],
 ['sho-me-a.hear','אני בבית עם עיניים עצומות. אני שומע מוזיקה מהרחוב.','שומע','hear','play','write','מהרחוב','אני בבית','The music comes from outside. You’re the listener.'],
 ['ko-tev.write','אני יושב ליד דנה. אני כותב לה פתק עם עט ונייר.','כותב','write','read','fold','עט ונייר','ליד דנה','A pen and paper are the tools for writing a note.'],
 ['ro-fe.doctor','יש לי חום. אני הולך לרופא ברחוב דיזנגוף והוא בודק לי את הגרון.','לרופא','to the doctor','to the barber','to the pharmacist','בודק לי את הגרון','ברחוב דיזנגוף','He examines your throat because you have a fever.'],
 ['bli.without','אני מזמין קפה בלי סוכר. אני אוהב קפה מר ולא רוצה שום דבר מתוק.','בלי','without','with extra','instead of','לא רוצה שום דבר מתוק','אני מזמין קפה','You want nothing sweet in the coffee.'],
 ['mas-pik.enough','אנחנו ארבעה חברים בים. יש ארבעה כיסאות, אחד לכל אחד. זה מספיק.','מספיק','enough','too many','too few','אחד לכל אחד','בים','Everyone gets exactly one chair.'],
 ['mit-ka-sher.call','אני בתחנה. אני מתקשר לדנה, הטלפון שלה מצלצל והיא עונה לי.','מתקשר','call','text','wave','הטלפון שלה מצלצל','אני בתחנה','Her phone rings and she answers.'],
 ['mo-tse.find','אתמול חיפשנו את המפתחות בחוף. בסוף מצאנו אותם בתיק ועכשיו אפשר לפתוח את הדלת.','מצאנו','we found','we lost','we borrowed','עכשיו אפשר לפתוח את הדלת','בחוף','After searching, we have the keys again.',2],
 ['sho-khe-akh.forget','אתמול הייתי בחנות. שכחתי את הארנק בבית ולא יכולתי לשלם.','שכחתי','I forgot','I opened','I bought','לא יכולתי לשלם','אתמול','The wallet stayed at home, leaving you unable to pay.',2],
 ['ma-gi-a.arrive','דנה עכשיו ברכבת. היא תגיע לחיפה בשמונה ואני אחכה לה שם בתחנה.','תגיע','will arrive','will return home','will leave','אחכה לה שם בתחנה','בשמונה','Someone will be waiting at her destination.',3]
].map(([id,text,target,meaning,a,b,proof,other,why,level=1])=>({id,text,target,meaning,a,b,proof,other,why,level})).concat(neighborhood)

export function hunt({c,hero,prompt,controls,el,btn,lookup,grade}){
 const s=scenes.find(x=>x.id===c.id)
 const label=el('div','Clue hunt · 1 / 2','label')
 const line=el('div','','passage')
 line.lang='he';line.dir='rtl'
 const [before,after]=s.text.split(s.target)
 let helped=false
 const target=el('mark',s.target)
 target.addEventListener('click',()=>{helped=true},true)
 line.append(before,target,after)
 hero.append(label,prompt)
 prompt.append(line)
 function ask(title,choices,answer){
   controls.replaceChildren(el('h3',title))
   if(title.startsWith('Which'))label.classList.add('evidence')
   for(const choice of shuffled(choices))controls.append(btn(choice,()=>answer(choice),'option'))
 }
 ask('What does the highlighted word mean?',[s.meaning,s.a,s.b],guess=>{
   label.textContent='Clue hunt · 2 / 2'
   ask('Which part gives it away?',[s.proof,s.other],proof=>{
     const ok=guess===s.meaning&&proof===s.proof
     line.classList.toggle('solved',ok)
     grade(ok&&!helped,helped)
     label.textContent=ok?(helped?'Solved with help':'Solved · +10 XP'):'Review the clues'
     controls.replaceChildren(btn(s.target+' · '+s.meaning,()=>lookup(s.target,c,{e:s.meaning},c),'answer-key'),
       el('b',s.proof,'he'),el('div',s.why),el('small',c.he+' · '+c.root))
     if(!ok)controls.append(el('small','Your picks · '+guess+' · '+proof))
   })
 })
}
const cases=`
ro-tse.want|רוצה|want|sell|make|אני במסעדה. אני לא רעב, אבל אני צמא. אני רוצה רק מים.|אני צמא|אני במסעדה|Thirst explains the request for water.|I’m at a restaurant. I’m not hungry, but I’m thirsty. I only want water.|אני ___ עוד קפה בבקשה.|I want another coffee, please.
yesh.there|יש|there is|there isn’t|where is|אנחנו בבית. יש חלב במקרר. אני רואה שם שני בקבוקים.|שני בקבוקים|אנחנו בבית|Two bottles confirm the milk is there.|We’re home. There’s milk in the fridge. I see two bottles there.|___ פה מקום אחד.|There is one spot here.
ein.there|אין|there is no|there is more|give me|אני בבית קפה. אין לי כסף. דנה משלמת גם על הקפה שלי.|דנה משלמת|בבית קפה|Dana pays my share because I have no money.|I’m at a café. I have no money. Dana pays for my coffee too.|___ פה מים, רק חלב.|There’s no water here, only milk.
po.here|פה|here|tomorrow|far away|אני ליד הבית. דנה מחפשת אותי. אני אומר לה, אני פה, ליד הדלת!|ליד הדלת|דנה מחפשת|The speaker points to his own location by the door.|I’m near the house. Dana is looking for me. I tell her I’m here by the door!|יש ___ מקום?|Is there space here?
ke-sef.money|כסף|money|time|space|אני בחנות. כמה כסף יש לי בארנק? רק עשרה שקלים.|עשרה שקלים|אני בחנות|Shekels tell you what I’m counting.|I’m in the shop. How much money is in my wallet? Only ten shekels.|אני צריך ___ לאוטובוס.|I need money for the bus.
zman.time|זמן|time|cash|food|אני בעבודה. אין לי הרבה זמן. יש לי רק חמש דקות.|חמש דקות|אני בעבודה|Minutes are the unit that matters.|I’m at work. I don’t have much time. I only have five minutes.|יש לך ___ לקפה?|Do you have time for coffee?
ha-yom.today|היום|today|tomorrow|yesterday|אני בבית. מחר אני בעבודה, אבל היום אני פה כל הזמן, גם עכשיו.|גם עכשיו|אני בבית|Now is part of the day being described.|I’m home. Tomorrow I’m at work, but today I’m here the whole time, including now.|מה אתה עושה ___?|What are you doing today?
ba-yit.home|בית|house|ticket|meal|אני ברחוב שלי. זה בית קטן עם שני חדרים ומטבח.|שני חדרים ומטבח|אני ברחוב שלי|Rooms and a kitchen describe a home.|I’m on my street. This is a small house with two rooms and a kitchen.|יש לנו ___ ליד הים.|We have a house near the sea.
`.trim().split('\n').map(line=>{
 const [id,target,meaning,a,b,text,proof,other,clue,translation,change,gloss]=line.split('|')
 return {id,target,meaning,a,b,text,proof,other,clue,why:clue,translation,transfer:[change,gloss],level:1}
})
export {cases}

export const scenes=[...originals,...cases]
