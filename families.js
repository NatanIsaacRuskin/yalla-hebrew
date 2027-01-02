import {shuffled} from './review.js'

// Explicit relatives keep homographs and weak roots out of string matching.
const rows=[
 ['rats.run','Pa’al','The ו can disappear. Final ץ is the same letter as צ.',
 ['רִיצָה','ri-TSA','a run','noun · f','אני יוצא לריצה בפארק.','I’m going for a run in the park.','a walk','a swim'],
 ['לְהָרִיץ','le-ha-RITS','to run a program','Hif’il','אני רוצה להריץ את התוכנה במחשב.','I want to run the software on the computer.','to install a program','to delete a program'],
 ['לְהִתְרוֹצֵץ','le-hit-ro-TSETS','to run around','Hitpa’el','יש לי המון סידורים. אני צריך להתרוצץ בכל העיר.','I have tons of errands. I need to run all over town.','to slow down','to rest']],
 ['ho-lekh.go','Pa’al','The middle ל stays visible even when the first ה drops out.',
 ['הֲלִיכָה','ha-li-KHA','a walk','noun · f','אנחנו יוצאים להליכה ברגל אחרי האוכל.','We go for a walk after eating.','a drive','a meal'],
 ['הוֹלֵךְ רֶגֶל','ho-LEKH RE-gel','pedestrian','noun · m','כל הולך רגל חוצה כאן את הכביש ברגל.','Every pedestrian crosses the road here on foot.','driver','cyclist'],
 ['תַּהֲלִיךְ','ta-ha-LIKH','process','noun · m','יש כמה שלבים בתהליך של קבלת ויזה.','There are several steps in the visa process.','passport','appointment']],
 ['sho-el.ask','Pa’al','Asking a question and asking to borrow something share the same root.',
 ['שְׁאֵלָה','she-e-LA','question','noun · f','יש לי שאלה ואני מחכה לתשובה.','I have a question and I’m waiting for an answer.','answer','excuse'],
 ['שְׁאֵלוֹן','she-e-LON','questionnaire','noun · m','אני ממלא שאלון עם עשר שאלות.','I’m filling out a questionnaire with ten questions.','receipt','calendar'],
 ['לְהַשְׁאִיל','le-hash-IL','to lend','Hif’il','אתה יכול להשאיל לי עט עד סוף השיעור?','Can you lend me a pen until the end of class?','to sell','to break']],
 ['me-vin.understand','Hif’il','The middle י can disappear while ב and נ remain.',
 ['הֲבָנָה','ha-va-NA','understanding','noun · f','אני לא מבין. יש כאן אי הבנה.','I don’t understand. There’s a misunderstanding here.','memory','answer'],
 ['מוּבָן','mu-VAN','understandable','adjective · m','ההסבר פשוט ומובן לכולם.','The explanation is simple and clear to everyone.','confusing','hidden'],
 ['תְּבוּנָה','tvu-NA','wisdom','noun · f','דנה פועלת בתבונה וחושבת לפני כל החלטה.','Dana acts with wisdom and thinks before every decision.','haste','anger']],
 ['yo-de-a.know','Pa’al','Hif’il here means making information known.',
 ['יֶדַע','YE-da','knowledge','noun · m','יש לו ידע רחב בהיסטוריה. הוא יודע המון.','He has broad knowledge of history. He knows a lot.','doubt','mistake'],
 ['הוֹדָעָה','ho-da-A','message','noun · f','יש לי הודעה חדשה בוואטסאפ.','I have a new message on WhatsApp.','keyboard','alarm'],
 ['לְהוֹדִיעַ','le-ho-DI-a','to notify','Hif’il','אני צריך להודיע לבוס שאני חולה.','I need to notify my boss that I’m sick.','to deny','to forget']],
 ['kho-shev.think','Pa’al','Thinking and calculating share this root.',
 ['מַחְשָׁבָה','makh-sha-VA','thought','noun · f','יש לי מחשבה חדשה בראש.','I have a new thought in my head.','bill','computer'],
 ['מַחְשֵׁב','makh-SHEV','computer','noun · m','אני מחבר מקלדת ועכבר למחשב.','I connect a keyboard and mouse to the computer.','desk','calculator'],
 ['לְחַשֵּׁב','le-kha-SHEV','to calculate','Pi’el','אני צריך לחשב כמה זה עשרים אחוז ממאה.','I need to calculate twenty percent of a hundred.','to remember','to spend']],
 ['me-sa-khek.play','Pi’el','The same root connects games and acting.',
 ['מִשְׂחָק','mis-KHAK','game','noun · m','יש משחק כדורגל בין שתי קבוצות הערב.','There’s a soccer game between two teams tonight.','practice','lesson'],
 ['שַׂחְקָן','sakh-KAN','actor','noun · m','הוא שחקן בסרט ומשחק את אבא שלי.','He’s an actor in the movie and plays my father.','director','writer'],
 ['שַׂחְקָנִית','sakh-ka-NIT','player','noun · f','דנה שחקנית כדורסל בקבוצה של בית הספר.','Dana is a basketball player on the school team.','coach','referee']],
 ['po-te-akh.open','Pa’al','The root connects an opening and the instrument that opens a lock.',
 ['מַפְתֵּחַ','maf-TE-akh','key','noun · m','הדלת נעולה. אני צריך מפתח.','The door is locked. I need a key.','bell','window'],
 ['פֶּתַח','PE-takh','opening','noun · m','יש פתח קטן בקיר והחתול עובר דרכו.','There’s a small opening in the wall and the cat goes through it.','lock','picture'],
 ['לְהִיפָּתַח','le-hi-pa-TE-akh','to open','Nif’al','החנות צריכה להיפתח בשמונה בבוקר.','The shop is supposed to open at eight in the morning.','to relocate','to close']],
 ['sho-mer.keep','Pa’al','Guarding, preserving and taking care share this root.',
 ['שׁוֹמֵר','sho-MER','guard','noun · m','בכניסה יש שומר שבודק תיקים.','At the entrance a guard checks bags.','customer','cashier'],
 ['שְׁמִירָה','shmi-RA','guard duty','noun · f','הלילה אני בשמירה בכניסה לבניין.','Tonight I’m on guard duty at the building entrance.','vacation','training'],
 ['לְהִישָּׁמֵר','le-hi-sha-MER','to beware','Nif’al','צריך להישמר מהשמש החזקה בצהריים.','You need to beware of the strong midday sun.','to enjoy','to look for']],
 ['zo-kher.remember','Pa’al','Hif’il lets you prompt someone else to remember.',
 ['זִכָּרוֹן','zi-ka-RON','memory','noun · m','יש לה זיכרון מצוין והיא זוכרת כל שם.','She has an excellent memory and remembers every name.','camera','notebook'],
 ['תִּזְכֹּרֶת','tiz-KO-ret','reminder','noun · f','אני שם תזכורת בטלפון כדי לא לשכוח את הפגישה.','I set a reminder on my phone so I don’t forget the meeting.','photo','password'],
 ['לְהַזְכִּיר','le-haz-KIR','to remind','Hif’il','אפשר להזכיר לי את השם שלך? אני לא זוכר.','Can you remind me of your name? I don’t remember.','to spell','to hide']],
 ['o-hev.love','Pa’al','These relatives describe affection from different sides.',
 ['אַהֲבָה','a-ha-VA','love','noun · f','הם זוג כבר שנים ויש ביניהם אהבה גדולה.','They’ve been a couple for years and share a great love.','distance','anger'],
 ['אָהוּב','a-HUV','beloved','adjective · m','הזמר הזה אהוב על כולם. כל הקהל שר איתו.','Everyone loves this singer. The whole audience sings along.','unknown','forgotten'],
 ['לְהִתְאַהֵב','le-hit-a-HEV','to fall in love','Hitpa’el','הוא מתחיל להתאהב בה וחושב עליה כל היום.','He’s starting to fall in love with her and thinks of her all day.','to apologize','to get bored']],
 ['ro-tse.want','Pa’al','The root’s final ה often drops out.',
 ['רָצוֹן','ra-TSON','desire','noun · m','יש לי רצון חזק ללמוד ואני ממש רוצה להצליח.','I have a strong desire to learn and really want to succeed.','fear','excuse'],
 ['רָצוּי','ra-TSUY','advisable','adjective · m','זה לא חובה, אבל רצוי להזמין מקום מראש.','It’s optional, but booking ahead is advisable.','forbidden','impossible'],
 ['מְרוּצֶה','me-ru-TSE','satisfied','adjective · m','הכול מצוין ואני מרוצה מהשירות.','Everything is excellent and I’m happy with the service.','disappointed','confused']],
 ['no-se-a.travel','Pa’al','Hif’il here means taking someone else somewhere.',
 ['נְסִיעָה','ne-si-A','journey','noun · f','הנסיעה ברכבת לחיפה נמשכת שעה.','The train journey to Haifa takes an hour.','ticket','platform'],
 ['נוֹסֵעַ','no-SE-a','passenger','noun · m','כל נוסע באוטובוס צריך לשלם על הנסיעה.','Each passenger on the bus has to pay for the trip.','driver','inspector'],
 ['לְהַסִּיעַ','le-ha-SI-a','to give a ride','Hif’il','יש לך אוטו? אפשר להסיע אותי לתחנה?','Do you have a car? Can you give me a ride to the station?','to meet','to follow']],
 ['me-sha-lem.pay','Pi’el','The idea of making something whole also appears in settling a bill.',
 ['תַּשְׁלוּם','tash-LUM','payment','noun · m','אחרי התשלום בקופה מקבלים קבלה.','After payment at the checkout you get a receipt.','discount','queue'],
 ['שָׁלֵם','sha-LEM','whole','adjective · m','אני רוצה אבטיח שלם ולא חצי.','I want a whole watermelon, not half.','ripe','cheap'],
 ['לְהַשְׁלִים','le-hash-LIM','to complete','Hif’il','חסרות שתי מילים. צריך להשלים את המשפט.','Two words are missing. You need to complete the sentence.','to erase','to repeat']],
 ['maz-min.order','Hif’il','The same verb covers inviting someone and ordering something.',
 ['זְמַן','ZMAN','time','noun · m','יש לי זמן פנוי של שעה לפני הרכבת.','I have an hour of free time before the train.','ticket','seat'],
 ['הַזְמָנָה','haz-ma-NA','reservation','noun · f','יש לנו הזמנה לשני אנשים במסעדה בשמונה.','We have a restaurant reservation for two at eight.','recipe','tip'],
 ['זָמִין','za-MIN','available','adjective · m','אני פנוי עכשיו וזמין לשיחה.','I’m free now and available for a call.','busy','asleep']],
 ['bo-dek.check','Pa’al','A check can involve a person, a medical test or a verified fact.',
 ['בְּדִיקָה','bdi-KA','test','noun · f','הרופא רוצה לעשות בדיקה כדי להבין למה כואב לי.','The doctor wants to run a test to understand why I’m in pain.','meal','promise'],
 ['בּוֹדֵק','bo-DEK','inspector','noun · m','בכניסה יש בודק ביטחוני שמסתכל בתיקים.','There’s a security inspector checking bags at the entrance.','guest','passenger'],
 ['בָּדוּק','ba-DUK','verified','adjective · m','זה מידע בדוק. שני מקורות מאשרים אותו.','This information is verified. Two sources confirm it.','secret','false']],
 ['sho-le-akh.send','Pa’al','Notice how the person, the package and the sending action differ.',
 ['שָׁלִיחַ','sha-LI-akh','courier','noun · m','יש שליח בדלת עם הפיצה שלנו.','There’s a courier at the door with our pizza.','chef','customer'],
 ['מִשְׁלוֹחַ','mish-LO-akh','delivery','noun · m','אני מזמין אוכל עם משלוח עד הבית.','I’m ordering food with home delivery.','dessert','discount'],
 ['שְׁלִיחָה','shli-KHA','sending','noun · f','לפני שליחה של הודעה אני בודק את הכתובת.','Before sending a message I check the address.','reading','deletion']],
 ['ko-ne.buy','Pa’al','The final ה is often replaced or dropped in related nouns.',
 ['קוֹנֶה','ko-NE','buyer','noun · m','המוכר נותן לקונה את המפתחות אחרי התשלום.','The seller gives the buyer the keys after payment.','landlord','driver'],
 ['קְנִיָּה','kni-YA','purchase','noun · f','אחרי הקנייה אני שומר את הקבלה של המוצר.','After the purchase I keep the receipt for the product.','sale price','repair'],
 ['קַנְיוֹן','kan-YON','shopping mall','noun · m','אנחנו בקניון ויש כאן הרבה חנויות תחת גג אחד.','We’re at the mall and there are many shops under one roof.','warehouse','market stall']],
 ['lo-med.learn','Pa’al','Pi’el shifts the role from learner to teacher here.',
 ['לְלַמֵּד','le-la-MED','to teach','Pi’el','אני רוצה ללמד את אחי עברית.','I want to teach my brother Hebrew.','to test','to understand'],
 ['תַּלְמִיד','tal-MID','student','noun · m','כל תלמיד בכיתה מקבל מחברת.','Every student in class gets a notebook.','teacher','parent'],
 ['לִמּוּדִים','li-mu-DIM','studies','noun · m pl','הלימודים באוניברסיטה מתחילים היום.','University studies start today.','vacations','payments']],
 ['ko-tev.write','Pa’al','Look for כ, ת and ב inside each longer word.',
 ['מִכְתָּב','mikh-TAV','letter','noun · m','אני שם את המכתב במעטפה.','I put the letter in an envelope.','pen','notebook'],
 ['כַּתָּב','ka-TAV','reporter','noun · m','הכתב מראיין את ראש העיר לחדשות.','The reporter interviews the mayor for the news.','reader','publisher'],
 ['לְהִתְכַּתֵּב','le-hit-ka-TEV','to exchange messages','Hitpa’el','אנחנו אוהבים להתכתב בוואטסאפ.','We like messaging each other on WhatsApp.','to publish','to print']],
 ['o-ved.work','Pa’al','The same root can name the job, worker or employer.',
 ['עֲבוֹדָה','a-vo-DA','work','noun · f','אני מחפש עבודה עם משכורת טובה.','I’m looking for a job with good pay.','employee','office'],
 ['עוֹבֵד','o-VED','employee','noun · m','כל עובד בחברה מקבל משכורת.','Every employee in the company gets paid.','customer','visitor'],
 ['לְהַעֲבִיד','le-ha-a-VID','to make someone work','Hif’il','אסור להעסיק ילדים קטנים ולהעביד אותם במפעל.','You can’t hire little children and make them work in a factory.','to train someone','to fire someone']],
 ['sho-me-a.hear','Pa’al','Hif’il can mean causing someone else to hear.',
 ['לְהַשְׁמִיעַ','le-hash-MI-a','to play a sound','Hif’il','אפשר להשמיע לך שיר חדש?','Can I play you a new song?','to record','to write'],
 ['שְׁמִיעָה','shmi-A','hearing','noun · f','אני לא שומע טוב. אני צריך בדיקת שמיעה.','I don’t hear well. I need a hearing test.','vision','memory'],
 ['שְׁמוּעָה','shmu-A','rumor','noun · f','כולם מדברים על זה, אבל זו רק שמועה.','Everyone is talking about it, but it’s only a rumor.','promise','fact']],
 ['o-khel.eat','Pa’al','Hif’il makes someone else the eater.',
 ['אֹכֶל','O-khel','food','noun · m','אני רעב. יש אוכל במקרר?','I’m hungry. Is there food in the fridge?','hunger','money'],
 ['לְהַאֲכִיל','le-ha-a-KHIL','to feed','Hif’il','החתול רעב. אני צריך להאכיל אותו.','The cat is hungry. I need to feed him.','to wash','to walk'],
 ['מַאֲכָל','ma-a-KHAL','dish','noun · m','פלאפל הוא המאכל האהוב עליי.','Falafel is my favorite dish.','cook','restaurant']],
 ['me-da-ber.speak','Pi’el','The root connects speech, speakers and spoken words.',
 ['דִּבּוּר','di-BUR','speech','noun · m','בשיעור עברית אנחנו מתרגלים דיבור בקול.','In Hebrew class we practice speaking aloud.','spelling','listening'],
 ['דּוֹבֵר','do-VER','spokesperson','noun · m','הדובר של החברה עונה לשאלות העיתונאים.','The company spokesperson answers reporters’ questions.','translator','journalist'],
 ['לְהִדָּבֵר','le-hi-da-VER','to hold talks','Nif’al','שני הצדדים רוצים להידבר כדי לפתור את הבעיה.','The two sides want to talk to resolve the problem.','to argue','to remain silent']]
]
// Unpointed spelling sometimes restores a vowel letter.
const spelling={'קְנִיָּה':'קנייה','הוֹלֵךְ רֶגֶל':'הולך רגל','זִכָּרוֹן':'זיכרון','תִּזְכֹּרֶת':'תזכורת','לִמּוּדִים':'לימודים','דִּבּוּר':'דיבור','אֹכֶל':'אוכל','לְהִדָּבֵר':'להידבר'}
export function families(cards){
 return rows.map(([id,pattern,note,...branches])=>{
   const base=cards.find(c=>c.id===id)
   const family={base,pattern,note}
   family.nodes=branches.map(([he,tr,en,kind,line,translation,...wrong])=>({id:id+'/'+he,gap:line.replace(spelling[he]||he.replace(/[^א-ת]/g,''),'___'),he,tr,en,kind,line,translation,wrong,family}))
   return family
 })
}

export function familyGame({node,reverse,hero,prompt,controls,el,btn,detail,grade}){
 const {base,nodes,pattern,note}=node.family
 const label=el('div','Root tree · Guess the branch','label')
 const tree=el('div','','branches')
 const line=el('div','','passage')
 line.dir='rtl';line.lang='he'
 const tag=el('small')
 const anchor=btn(base.he,()=>detail(base),'anchor')
 hero.append(label,prompt)
 prompt.classList.add('family')
 prompt.append(anchor,el('small',base.en+' · '+pattern),el('b',base.root,'stem'),tree,tag,line)
 let active=node,solved=false,exploring=false
 const tabs=nodes.map(n=>btn(n.he,()=>{
   if(solved||exploring)return explore(n)
   if(reverse)return answer(n===node)
   if(active!==n)quiz(n)
 },'branch'))
 tree.append(...tabs)
 function select(n){
   tabs.forEach((b,i)=>b.setAttribute('aria-pressed',nodes[i]===n))
   line.textContent=n.line
   tag.textContent=n.kind.includes(' · ')?n.kind:'Verb · '+n.kind
 }
 function explore(n){
   exploring=true
   if(!solved)label.textContent='Explore · Tap a branch'
   select(n)
   controls.replaceChildren(el('b',n.en,'good'),el('span',n.tr,'tr'),el('div',n.translation),el('small',note))
   if(!solved)controls.append(btn('Back to question',()=>quiz(active),'link'))
 }
 function answer(ok){
   if(solved||exploring)return
   solved=true
   grade(ok,active)
   explore(active)
   label.textContent=ok?'✓ Correct · Tap a branch':'Try again later · Tap a branch'
 }
 function quiz(n){
   active=n
   exploring=false
   select(n)
   controls.replaceChildren()
   if(reverse){
     label.textContent='Root tree · Complete the sentence'
     tabs.forEach(b=>b.setAttribute('aria-pressed','false'))
     tag.textContent='Choose a branch above'
     line.textContent=n.gap
     controls.append(el('h3',n.en),el('div',n.translation))
   }else{
     label.textContent='Root tree · Guess the branch'
     controls.append(el('h3','What does '+n.he+' mean here?'))
     for(const choice of shuffled([n.en,...n.wrong])){
       controls.append(btn(choice,()=>answer(choice===n.en),'option'))
     }
   }
   controls.append(btn('Explore the tree',()=>explore(n),'link'))
 }
 quiz(node)
}
