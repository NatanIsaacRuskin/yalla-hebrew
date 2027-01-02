import {dailyScenes} from './daily-scenes.js'
import {shuffled} from './review.js'
import {cases,scenes} from './hunt.js'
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

export function contextCard({item,c,hero,prompt,controls,el,btn,lookup,grade,state,save}){
 const line=el('div','','passage')
 line.dir='rtl';line.lang='he'
 const [before,after]=item.text.split(item.target)
 const mark=el('mark',item.target)
 let helped=false,done=false
 mark.addEventListener('click',()=>helped=true,true)
 line.append(before,mark,after)
 const label=el('div','From context','label')
 const scene=el("section","","context-scene")
 scene.append(label,line)
 prompt.append(scene)
 hero.append(prompt)
 const key=()=>btn(item.target+' · '+item.meaning,()=>lookup(item.target,c,{e:item.meaning},c),'answer-key')
 function finish(right,guess){
   if(done)return
   done=true
   label.textContent=helped?'With help':right?'Correct':'Review'
   line.classList.toggle('solved',right)
   controls.replaceChildren(key())
   if(guess&&!right)controls.append(el('small','You chose “'+guess+'”'))
   const translation=item.translation||item.why||item.clue
   if(translation)controls.append(el('div',translation))
   controls.append(el('small',[c.he,c.root].filter(Boolean).join(' · ')))
   grade(right&&!helped,helped)
 }
 const reveal=btn('Reveal meaning',()=>{
   revealed=true
   const row=el('div','','row')
   row.append(btn('Missed it',()=>finish(false)),btn(helped?'With help':'Got it',()=>finish(true),'action'))
   const guess=controls.querySelector('input')?.value.trim()
   controls.replaceChildren(key(),row)
   if(guess)controls.prepend(el('small','Your guess · '+guess))
 },'link')
 let rendered,revealed=false
 function render(){
   const hidden=state.hideContextChoices
   rendered=hidden
   const toggle=btn(hidden?'Show choices':'Guess without choices',()=>{
     state.hideContextChoices=!hidden
     save();render()
   },'link')
   controls.replaceChildren(el('h3','What does the highlighted word mean?'))
   if(hidden){
     const input=el('input')
     input.placeholder='Your guess in English (optional)'
     input.autocomplete='off';input.maxLength=100
     input.onkeydown=e=>{if(e.key==='Enter')reveal.click()}
     reveal.className='action'
     controls.append(input,reveal)
   }else{
     for(const choice of shuffled([item.meaning,item.a,item.b]))
       controls.append(btn(choice,()=>finish(choice===item.meaning,choice),'option'))
   }
   controls.append(toggle)
 }
 render()
 return ()=>{if(!done&&!revealed&&rendered!==state.hideContextChoices)render()}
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

passages.push(...dailyScenes)
// Only passages with a second sentence participate in gap-fill drills.
export const contexts=[...passages,...scenes.filter(s=>!passages.some(p=>p.text===s.text))]

// Alternatives for the original open-response exercises.
const alternatives={
 שותה:['spill','pour'],חלב:['juice','tea'],לוקח:['leave','lose'],המלצר:['the driver','the doctor'],
 במים:['with milk','with coffee'],צריך:['offer','refuse'],מצאנו:['we lost','we sold'],
 חיפשתי:['I hid','I gave away'],שכחתי:['I broke','I bought'],חיכיתי:['I drove','I arrived'],
 שילמתי:['I cooked','I ordered'],ואקנה:['and I’ll bake','and I’ll sell'],תגיע:['will leave','will wait'],
 גם:['only','never'],אבל:['because','before'],כי:['although','until'],או:['without','after'],
 אם:['until','without'],אז:['but','before'],בלי:['with','after'],כמו:['against','without'],
 אפילו:['except','only'],בגלל:['despite','without'],לכן:['although','before'],בשביל:['from','before'],
 כדי:['instead of','after'],לפני:['after','during'],אחרי:['before','until'],עד:['from','after'],תמיד:['rarely','never']
}
for(const item of contexts)if(!item.a)[item.a,item.b]=alternatives[item.target]

const translations={
 'sha-khen.neighbor':'I live on the third floor. Dani lives in the apartment next door. He’s my neighbor.',
 'shu-taf.roommate':'I’m in Tel Aviv with a roommate. We have two bedrooms and share one kitchen.',
 'khesh-bon.bill':'We’re at a restaurant by the sea. I ask for the bill to see how much to pay.',
 'taf-rit.menu':'We’re at a café. I open the menu to decide what to eat.',
 'sho-me-a.hear':'I’m at home with my eyes closed. I hear music from the street.',
 'ko-tev.write':'I’m sitting next to Dana. I’m writing her a note with pen and paper.',
 'ro-fe.doctor':'I have a fever. I go to a doctor on Dizengoff Street and he checks my throat.',
 'bli.without':'I order coffee without sugar. I like bitter coffee and don’t want anything sweet.',
 'mas-pik.enough':'There are four of us at the beach. There are four chairs, one for each of us. That’s enough.',
 'mit-ka-sher.call':'I’m at the stop. I call Dana, her phone rings and she answers.',
 'mo-tse.find':'Yesterday we looked for the keys at the beach. In the end we found them in the bag and now we can open the door.',
 'sho-khe-akh.forget':'Yesterday I was at the store. I forgot my wallet at home and couldn’t pay.',
 'ma-gi-a.arrive':'Dana is on the train now. She’ll arrive in Haifa at eight and I’ll wait for her at the station.'
}
for(const item of contexts)item.translation??=translations[item.id]

// Full-spelling forms for reading help. Keep the original letters for lookup.
export const contextReadings=`בְּכוֹס הַמַּיִם עַכְשָׁיו הַכּוֹס מוֹסִיף מֵהַמְּקָרֵר בְּצֶבַע בָּהִיר עוּגִיּוֹת הַשּׁוּלְחָן וְשָׂם בַּתִּיק בַּמִּסְעָדָה הַמֶּלְצַר וְשׁוֹאֵל לֶאֱכוֹל הַבֶּרֶז וּמְמַלֵּא הַבַּקְבּוּק בְּמַיִם הַדֶּלֶת נְעוּלָה
חִיפַּשְׂנוּ מָצָאנוּ אִיבַּדְתִּי חִיפַּשְׂתִּי בַּכִּיסִים וּמִתַּחַת לַמִּיטָּה בַּדֶּלֶת לָעֲבוֹדָה הַמַּחְשֵׁב לַתַּחֲנָה חִיכִּיתִי בִּיקַּשְׁתִּי שִׁילַּמְתִּי וְקִיבַּלְתִּי קַבָּלָה לַמַּכּוֹלֶת וְאֶקְנֶה כִּיכָּרוֹת מֵחֵיפָה לְתֵל בַּתַּחֲנָה בַּמַּאֲפִיָּיה וְחוֹתֵךְ פְּרוּסוֹת לַכָּרִיךְ אָדוֹם וְהַמֶּלְצַר בַּקְבּוּק חוֹלֵץ פְּקָקִים וְכָל מוֹזֵג לְתוֹךְ מִשֶּׁלּוֹ
בַּמִּטְבָּח חוֹתֵךְ וְעַגְבָנִיָּיה וְלִימוֹן וְיֵשׁ בִּישּׁוּל בַּבּוֹקֶר שׁוֹבֵר הַמַּחֲבַת בָּאֶמְצַע חֶלְמוֹן צָהוֹב פֵּירוֹת אֲגָסִים וּבָנָנוֹת לַמָּרָק בַּסַּל וְתַפּוּחֵי צִמְחוֹנִית וּמַזְמִינָה פַּסְטָה בַּדֶּרֶךְ הַבָּרִיסְטָה טוֹחֵן פּוֹלִים וּמֵכִין אֶסְפְּרֶסוֹ וְחוֹלֵק מִפְגָּשׁ הַהוֹרִים הָאַחִים וְהַסָּבִים יַחַד וּלְדָנִי וְהוּא וּמְאַשֵּׁר
חוֹפֶשׁ הַגַּן לְאִמָּא שֶׁלּוֹ צִיּוּר בַּיָּד תּוֹר וּמְדַבְּרִים בַּטֶּלֶפוֹן בּוֹקֶר בְּתֵל הַשֶּׁמֶשׁ מֵהַמִּיטָּה שׁוֹקַעַת וַאֲנַחְנוּ בַּקִּיוֹסְק הַמַּסְטִיק בְּמַטְבֵּעַ בַּקּוּפָּה חֲמִישִּׁים חֲמִישָּׁה שְׁטָרוֹת בָּאוּלָם כִּיסְאוֹת שׁוּרוֹת הַנֶּהָג הַמַּפְתְּחוֹת מַצְבִּיעָה בַּסָּלוֹן דְּפִיקָה וְקוֹל דָּנִי וְלָכֵן הַמּוֹכֵר לַמּוֹנִית הַמָּלוֹן
בַּחֲנוּת הַחוֹדֶשׁ מַשְׂכּוֹרֶת הַמִּשְׁמָרוֹת בָּאוּלְפָּן הַמּוֹרָה שִׁיעוּרֵי הַחַלּוֹן כְּשֶׁאֲנִי עוֹצֵם עֵינַיִים הַכּוֹל שֶׁעַכְשָׁיו בַּכִּיתָּה בִּירַת צָרְפַת בְּקוֹל פָּרִיז הַהוּלֶּדֶת בְּמַתָּנָה הַשְּׁאֵלָה תְּשׁוּבָה בַּמְּקָרֵר בַּקְבּוּקִים בָּאַרְנָק בָּרְחוֹב וּמִטְבָּח כּוּלָּם חָזָק עָיֵיף קוֹדֶם מִתֵּשַׁע תִּיק בָּרֶגֶל הַשֵּׁם דָּן וְזֶהוּ הַתִּינוֹק בַּמִּיטָּה בַּפַּארְק קִילוֹמֶטְרִים בְּעֶשְׂרִים אוֹפַנַּיִים וְלֹא הָעֵינַיִים וּשְׁמוֹנֶה מַעֲלוֹת סְוֶודֶרִים וַעֲדַיִין הַמְּעִיל לְשָׁלוֹשׁ
מִיטּוֹת וְגַם לַסַּפָּה הַמָּקוֹם וְהַדֶּלֶת וְנֵלֵךְ בְּמִסְפָּר וְדָנָה בְּאוֹתוֹ בְּבָתִּים שׁוֹנִים מֵהַתִּיק הַמְּנַהֵל וְכוּלָּם רַב קַו בַּקּוֹמָה בַּדִּירָה לְיָדִי חַדְרֵי שֵׁינָה חוֹלְקִים הַתַּפְרִיט עֲצוּמוֹת מוּזִיקָה מֵהָרְחוֹב פֶּתֶק עֵט וּנְיָיר לָרוֹפֵא דִּיזֶנְגּוֹף הַגָּרוֹן סוּכָּר מַר מָתוֹק לְכָל לְדָנָה מְצַלְצֵל וְהִיא וְעַכְשָׁיו הָאַרְנָק יָכוֹלְתִּי בָּרַכֶּבֶת לְחֵיפָה`.split(/\s+/)
