import {neighborhood} from './neighborhood.js'
import {shuffled} from './review.js'

// Each scene contains both offered fragments. Only one resolves the ambiguity.
export const scenes=[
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
 line.append(before,el('mark',s.target),after)
 hero.append(label,prompt)
 prompt.append(line)
 function ask(title,choices,answer){
   controls.replaceChildren(el('h3',title))
   for(const choice of shuffled(choices))controls.append(btn(choice,()=>answer(choice),'option'))
 }
 ask('What does the highlighted word mean?',[s.meaning,s.a,s.b],guess=>{
   label.textContent='Clue hunt · 2 / 2'
   ask('Which part gives it away?',[s.proof,s.other],proof=>{
     const ok=guess===s.meaning&&proof===s.proof
     grade(ok)
     label.textContent=ok?'Solved · +10 XP':'Review the clues'
     controls.replaceChildren(btn(s.target+' · '+s.meaning,()=>lookup(s.target,c,{e:s.meaning},c),'answer-key'),
       el('b',s.proof,'he'),el('div',s.why),el('small',c.he+' · '+c.root))
     if(!ok)controls.append(el('small','Your picks · '+guess+' · '+proof))
   })
 })
}
