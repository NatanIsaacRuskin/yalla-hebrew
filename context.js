import {cases} from './hunt.js'
import {neighborhood} from './neighborhood.js'
// Only the story and inflected target are visible until the learner commits.
export const passages=[
 [1,'sho-te.drink','אני שם מים בכוס. אני צמא, אז אני שותה את כל המים. עכשיו הכוס ריקה.','שותה','drink','The water moves from a full glass to an empty one because I’m thirsty.','I put water in a glass. I’m thirsty, so I drink all the water. Now the glass is empty.'],
 [1,'kha-lav.milk','הקפה שלי שחור. אני מוסיף קצת חלב מהמקרר. עכשיו הקפה בצבע חום בהיר.','חלב','milk','Something cold turns black coffee light brown.','My coffee is black. I add a little milk from the fridge. Now the coffee is light brown.'],
 [1,'lo-ke-akh.take','יש שתי עוגיות על השולחן. אני לוקח אחת ושם אותה בתיק. עכשיו יש רק אחת על השולחן.','לוקח','take','One cookie moves from the table to my bag.','There are two cookies on the table. I take one and put it in my bag. Now there’s only one on the table.'],
 [1,'mel-tsar.waiter','אנחנו יושבים במסעדה. המלצר מביא לנו תפריט ושואל מה אנחנו רוצים לאכול.','המלצר','the waiter','The person brings menus and takes orders.','We’re sitting in a restaurant. The waiter brings us a menu and asks what we want to eat.'],
 [1,'ma-yim.water','אני צמא. אני פותח את הברז וממלא את הבקבוק במים.','במים','with water','The tap and the empty bottle tell you what goes inside.','I’m thirsty. I turn on the tap and fill the bottle with water.'],
 [1,'tsa-rikh.need','אני רוצה להיכנס הביתה, אבל הדלת נעולה. אני צריך מפתח.','צריך','need','The key is necessary to get through the locked door.','I want to go inside, but the door is locked. I need a key.'],
 [2,'mo-tse.find','לפני יומיים חיפשנו אותו בשוק, אבל לא מצאנו אותו. אתה יודע איפה הוא?','מצאנו','we found','They looked for him and still have to ask where he is. The negative comes before the verb.','Two days ago we looked for him at the market, but we didn’t find him. Do you know where he is?'],
 [2,'me-kha-pes.look','איבדתי את המפתח. חיפשתי אותו בתיק, בכיסים ומתחת למיטה. בסוף הוא היה בדלת.','חיפשתי','I looked for','The list of places comes between losing the key and locating it.','I lost my key. I looked for it in my bag, in my pockets and under the bed. It was in the door all along.'],
 [2,'sho-khe-akh.forget','הגעתי לעבודה בלי המחשב. שכחתי אותו בבית, אז חזרתי לקחת אותו.','שכחתי','I forgot','I went back because the computer was still at home.','I got to work without my computer. I forgot it at home, so I went back to get it.'],
 [2,'me-kha-ke.wait','הגעתי לתחנה בשמונה. האוטובוס הגיע רק בתשע. חיכיתי שם שעה.','חיכיתי','I waited','I stayed at the stop between eight and nine.','I got to the stop at eight. The bus only came at nine. I waited there an hour.'],
 [2,'me-sha-lem.pay','אחרי הארוחה ביקשתי חשבון. שילמתי בכרטיס וקיבלתי קבלה.','שילמתי','I paid','The card and receipt tell you what happened after the bill arrived.','After the meal I asked for the bill. I paid by card and got a receipt.'],
 [3,'ko-ne.buy','אין לחם בבית. מחר אלך למכולת ואקנה שתי כיכרות.','ואקנה','and I’ll buy','The shop is where I’ll get the bread.','There’s no bread at home. Tomorrow I’ll go to the grocery store and buy two loaves.'],
 [3,'ma-gi-a.arrive','הרכבת יוצאת מחיפה בשמונה. היא תגיע לתל אביב בתשע. אני אחכה לך בתחנה.','תגיע','will arrive','One time is for departure and the other is for reaching the destination.','The train leaves Haifa at eight. It will arrive in Tel Aviv at nine. I’ll wait for you at the station.']
].map(([level,id,text,target,meaning,clue,translation],i)=>({audio:[4,7,11,12].includes(i)?null:"audio/he/"+i+".mp3",level,id,text,target,meaning,clue,translation})).concat(neighborhood,cases)

export function contextCard({item,c,hero,prompt,controls,el,btn,lookup,grade}){
 const text=el('div','','passage')
 text.dir='rtl';text.lang='he'
 const [before,after]=item.text.split(item.target)
 text.append(before,el('mark',item.target),after)
 hero.append(el('div','From context','label'),prompt)
 let helped=false
 text.querySelector('mark').addEventListener('click',()=>helped=true,true)
 prompt.append(text)
 const input=el('input')
 input.placeholder='Your guess in English (optional)'
 input.maxLength=100
 input.autocomplete='off'
 input.spellcheck=false
 const reveal=btn('Reveal meaning',()=>{
   controls.replaceChildren()
   if(input.value.trim())controls.append(el('small','Your guess · '+input.value.trim()))
   controls.append(btn(item.target+' · '+item.meaning,()=>lookup(item.target,c,{e:item.meaning},c),'answer-key'),el('small',item.clue))
   const rate=right=>{
     grade(right&&!helped,helped)
     controls.replaceChildren(btn(c.he+' · '+c.en,()=>lookup(c.he,c,{e:c.en,t:c.tr},c),'answer-key'),el('small',c.root),el('div',item.translation),el('b',helped?'With help · Try again later':right?'✓ Correct':'Back for another try',right?'good':'miss'))
   }
   const row=el('div','','row')
   row.append(btn('Missed it',()=>rate(false)),btn(helped?'With help':'Got it',()=>rate(true),'action'))
   controls.append(row)
 },'action')
 controls.append(el('h3','What does the highlighted word mean?'),input,reveal)
}

// Present-tense examples pair inference with a different sentence for recall.
const links=[
 ['gam.also','אני רוצה קפה. דנה רוצה גם קפה.','גם','also','Both people want coffee.','I want coffee. Dana also wants coffee.','אני גר פה. הוא ___ גר פה.','I live here. He also lives here.'],
 ['a-val.but','אני רוצה לבוא, אבל אין לי זמן.','אבל','but','What I want conflicts with the time I have.','I want to come, but I have no time.','יש לי כסף, ___ אין לי זמן.','I have money, but I have no time.'],
 ['ki.because','אני שותה מים כי אני צמא.','כי','because','Being thirsty explains the drink.','I drink water because I’m thirsty.','אני בבית ___ אני עייף.','I’m home because I’m tired.'],
 ['o.or','מה אתה רוצה, תה או קפה? רק אחד.','או','or','You have to choose one drink.','What do you want, tea or coffee? Just one.','אתה גר פה ___ שם?','Do you live here or there?'],
 ['im.if','אם יש לי זמן, אני בא. אין לי זמן היום.','אם','if','Coming depends on having time.','If I have time, I come. I have no time today.','אני בא ___ אתה בא.','I’m coming if you’re coming.'],
 ['az.so','אין קפה, אז אני שותה תה.','אז','so','No coffee leads to a change of drink.','There’s no coffee, so I’m drinking tea.','יש לי זמן, ___ אני בא.','I have time, so I’m coming.'],
 ['bli.without','אני לא רוצה חלב. קפה בלי חלב, בבקשה.','בלי','without','The speaker wants the milk left out.','I don’t want milk. Coffee without milk, please.','תה ___ סוכר, בבקשה.','Tea without sugar, please.'],
 ['kmo.like','דנה רוצה תה. גם אני רוצה תה, כמו דנה.','כמו','like','The drinks are the same.','Dana wants tea. I want tea too, like Dana.','אני רוצה קפה ___ שלך.','I want coffee like yours.'],
 ['a-fi-lu.even','כולם פה, אפילו דני! הוא תמיד בבית.','אפילו','even','Danny is the surprise guest.','Everyone is here, even Danny! He’s always at home.','אין לי ___ דקה.','I don’t have even a minute.'],
 ['big-lal.because','יש גשם חזק. אני בבית בגלל הגשם.','בגלל','because of','The rain explains why I’m home.','There’s heavy rain. I’m home because of the rain.','אני עייף ___ העבודה.','I’m tired because of work.'],
 ['la-khen.so','אני עייף, לכן אני לא בא.','לכן','therefore','Staying away is the result of being tired.','I’m tired, therefore I’m not coming.','אין לי זמן, ___ אני הולך.','I have no time, therefore I’m leaving.'],
 ['bish-vil.for','זה לא שלי. זה בשביל דנה. זה שלה.','בשביל','for','Dana is the intended recipient.','This isn’t for me. It’s for Dana. It’s hers.','הקפה הזה ___ מי?','Who is this coffee for?'],
 ['ke-dei.in','אני רוצה לדבר עברית. אני לומד כדי לדבר.','כדי','in order to','Speaking is the goal of studying.','I want to speak Hebrew. I study in order to speak.','אני עובד ___ לקנות בית.','I work in order to buy a house.'],
 ['lif-nei.before','קודם קפה, אחר כך עבודה. קפה לפני העבודה.','לפני','before','Coffee comes first.','First coffee, then work. Coffee before work.','אני אוכל ___ העבודה.','I eat before work.'],
 ['a-kha-rei.after','קודם עבודה, אחר כך ים. אני הולך לים אחרי העבודה.','אחרי','after','Work comes first.','First work, then the beach. I go to the beach after work.','אני בבית ___ העבודה.','I’m home after work.'],
 ['ad.until','אני עובד מתשע עד חמש. בחמש אני הולך הביתה.','עד','until','Five is the end of the shift.','I work from nine until five. At five I go home.','אני פה ___ שש.','I’m here until six.'],
 ['ta-mid.always','כל יום אני פה. אני תמיד פה.','תמיד','always','It happens every day.','Every day I’m here. I’m always here.','אני ___ שותה קפה בבוקר.','I always drink coffee in the morning.']
]
for(const [id,text,target,meaning,clue,translation,line,gloss] of links){
 passages.push({level:1,id,text,target,meaning,clue,translation,transfer:[line,gloss]})
}
