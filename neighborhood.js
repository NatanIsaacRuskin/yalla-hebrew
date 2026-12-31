// Each target has a scene, two exact evidence spans and a second production context.
const data=`
le-khem.bread|לחם|bread|cheese|butter|אני במאפייה. אני קונה לחם וחותך שתי פרוסות לכריך.|שתי פרוסות לכריך|אני קונה|I’m at the bakery. I buy bread and cut two slices for a sandwich.|אין ___ בבית, אז אני אוכל פיתה.|There’s no bread at home, so I eat a pita.
ya-yin.wine|יין|wine|juice|coffee|אנחנו במסעדה. אני מזמין יין אדום והמלצר פותח בקבוק עם חולץ פקקים.|חולץ פקקים|אנחנו במסעדה|We’re at a restaurant. I order red wine and the waiter opens a bottle with a corkscrew.|לארוחה אני מביא ___ לבן.|I’m bringing white wine to dinner.
kos.glass|כוס|glass|plate|spoon|אני צמא. יש בקבוק אחד על השולחן וכל אחד מוזג מים לתוך כוס משלו.|מוזג מים לתוך|על השולחן|I’m thirsty. There’s one bottle on the table and everyone pours water into their own glass.|אפשר ___ מים בבקשה?|Can I have a glass of water please?
sa-lat.salad|סלט|salad|soup|bread|אני במטבח. אני חותך מלפפון ועגבנייה, מוסיף שמן ולימון ויש לי סלט מוכן בלי בישול.|בלי בישול|אני במטבח|I’m in the kitchen. I chop a cucumber and tomato, add oil and lemon, and the salad is ready without cooking.|אני רוצה ___ קטן ליד המנה.|I want a small salad on the side.
bei-tsa.egg|ביצה|egg|onion|apple|בבוקר אני שובר ביצה מעל המחבת. באמצע יש חלמון צהוב.|חלמון צהוב|בבוקר|In the morning I crack an egg over the frying pan. There’s a yellow yolk in the middle.|יש לי ___ קשה בתיק.|I have a hard-boiled egg in my bag.
pe-rot.fruit|פירות|fruit|vegetables|sweets|אני בשוק עם דנה. היא קונה פירות כמו תפוחים, אגסים ובננות.|תפוחים, אגסים ובננות|עם דנה|I’m at the market with Dana. She buys fruit like apples, pears and bananas.|אנחנו אוכלים ___ אחרי הארוחה.|We eat fruit after the meal.
ye-ra-kot.vegetables|ירקות|vegetables|fruit|herbs|ביום שישי אני קונה ירקות למרק. בסל יש גזר, בצל ותפוחי אדמה.|גזר, בצל ותפוחי אדמה|ביום שישי|On Friday I buy vegetables for soup. There are carrots, onions and potatoes in the basket.|יש במקרר הרבה ___ טריים.|There are lots of fresh vegetables in the fridge.
ba-sar.meat|בשר|meat|milk|sugar|דנה צמחונית. במסעדה היא מבקשת מנה בלי בשר ומזמינה פסטה עם גבינה.|דנה צמחונית|במסעדה|Dana is vegetarian. At the restaurant she asks for a dish without meat and orders pasta with cheese.|אני לא אוכל ___ כל יום.|I don’t eat meat every day.
ka-fe.coffee|קפה|coffee|tea|soup|בדרך לעבודה אני שותה קפה. הבריסטה טוחן פולים ומכין לי אספרסו.|אספרסו|בדרך לעבודה|On my way to work I stop for coffee. The barista grinds beans and makes me an espresso.|אני שותה ___ רק בבוקר.|I drink coffee only in the morning.
ma-na.dish|מנה|dish|table|drink|אני רעב במסעדה. אני מזמין מנה אחת של פסטה וחולק אותה עם חבר.|של פסטה|אני רעב|I’m hungry at a restaurant. I order one pasta dish and share it with a friend.|יש כאן ___ בלי גלוטן?|Is there a gluten-free dish here?
mish-pa-kha.family|משפחה|family|team|class|ביום שישי יש כאן מפגש משפחה. ההורים, האחים והסבים יושבים יחד לאכול.|ההורים, האחים והסבים|ביום שישי|On Friday the whole family is here. Parents, brothers and grandparents sit down to eat together.|יש לי ___ גדולה בקנדה.|I have a big family in Canada.
akh.brother|אח|brother|uncle|cousin|לי ולדני יש אותם הורים. הוא אח שלי והוא גר בחיפה.|אותם הורים|בחיפה|Danny and I have the same parents. He’s my brother and he lives in Haifa.|יש לך ___ קטן?|Do you have a little brother?
bos.boss|בוס|boss|customer|neighbor|אני במשרד. בוס חדש מחליט מי עובד מחר ומאשר לי יום חופש.|מאשר לי יום חופש|אני במשרד|I’m at the office. My boss decides who works tomorrow and approves my day off.|יש לנו ___ חדש בעבודה.|We have a new boss at work.
ye-led.kid|ילד|child|teacher|father|אני ליד הגן. ילד בן ארבע רץ לאמא שלו עם ציור ביד.|בן ארבע|עם ציור ביד|I’m by the preschool. A four-year-old boy runs to his mother with a drawing in his hand.|יש להם ___ אחד בבית.|They have one child at home.
a-na-shim.people|אנשים|people|cars|chairs|יש תור ארוך בחוץ. עשרים אנשים עומדים ומדברים בטלפון.|מדברים בטלפון|בחוץ|There’s a long line outside. Twenty people are standing and talking on the phone.|כמה ___ באים הערב?|How many people are coming tonight?
bo-ker.morning|בוקר|morning|evening|night|עכשיו בוקר בתל אביב. השמש עולה ואני קם מהמיטה.|השמש עולה|בתל אביב|It’s morning in Tel Aviv. The sun is rising and I get out of bed.|כל ___ אני עושה ספורט.|Every morning I exercise.
e-rev.evening|ערב|evening|noon|morning|עכשיו ערב בים. השמש שוקעת ואנחנו הולכים לאכול במסעדה.|השמש שוקעת|בים|It’s evening at the beach. The sun is setting and we’re going to eat dinner.|אני בבית כל ___.|I’m home every evening.
she-kel.shekel|שקל|shekel|gram|minute|אני בקיוסק. המסטיק עולה שקל אחד ואני משלם במטבע.|משלם במטבע|בקיוסק|I’m at the kiosk. The gum costs one shekel and I pay with a coin.|חסר לי ___ אחד לכרטיס.|I’m one shekel short for the ticket.
kha-mi-shim.fifty|חמישים|fifty|forty|sixty|אנחנו בקופה עם חמישים שקלים. יש לנו חמישה שטרות של עשרה שקלים.|חמישה שטרות של עשרה|בקופה|We’re at the checkout with fifty shekels. We have five ten-shekel notes.|בכיתה יש ___ כיסאות.|There are fifty chairs in the classroom.
ar-ba-im.forty|ארבעים|forty|thirty|twenty|באולם יש ארבעים כיסאות. אני רואה ארבע שורות של עשרה כיסאות.|ארבע שורות של עשרה|באולם|The hall has forty chairs. I see four rows of ten chairs.|הנסיעה עולה ___ שקלים.|The ride costs forty shekels.
shlo-shim.thirty|שלושים|thirty|twenty|sixty|יש לי שלושים דקות עד הרכבת. זה בדיוק חצי שעה.|חצי שעה|עד הרכבת|I have thirty minutes until the train. That’s exactly half an hour.|אחי בן ___.|My brother is thirty.
ma-tai.when|מתי|when|where|why|אני בתחנה ושואל מתי האוטובוס מגיע. הנהג אומר לי בשמונה בדיוק.|בשמונה בדיוק|הנהג אומר לי|I’m at the stop asking when the bus arrives. The driver tells me at eight sharp.|___ אתה חוזר הביתה?|When are you coming home?
ei-fo.where|איפה|where|when|why|אני שואל איפה המפתחות. דנה מצביעה על השולחן בסלון.|מצביעה על השולחן|אני שואל|I ask where the keys are. Dana points to the table in the living room.|___ אפשר לקנות כרטיס?|Where can I buy a ticket?
mi.who|מי|who|when|how|יש דפיקה בדלת. אני שואל מי שם וקול עונה לי, זה דני.|זה דני|בדלת|There’s a knock at the door. I ask who’s there and a voice answers, it’s Danny.|___ רוצה עוד קפה?|Who wants more coffee?
la-ma.why|למה|why|when|where|דנה שואלת למה אני בבית. אני מסביר לה שאני חולה ולכן אני לא עובד.|אני חולה ולכן|דנה שואלת|Dana asks why I’m home. I explain that I’m sick, so I’m not working.|___ אתה צוחק?|Why are you laughing?
ka-ma.how|כמה|how much|where|when|אני שואל את המוכר כמה עולה התיק. הוא אומר מאה שקל.|מאה שקל|את המוכר|I ask the seller how much the bag costs. He says a hundred shekels.|___ זה עולה ביחד?|How much does it cost altogether?
me-ei-fo.from|מאיפה|from where|with whom|how often|חבר חדש שואל אותי מאיפה אני. אני אומר לו שאני מקנדה.|מקנדה|חבר חדש|A new friend asks where I’m from. I tell him I’m from Canada.|___ אתה מגיע היום?|Where are you coming from today?
le-an.to|לאן|where to|how long|with whom|אני נכנס למונית. הנהג שואל לאן ואני נותן לו את הכתובת של המלון.|הכתובת של המלון|אני נכנס|I get into a taxi. The driver asks where to and I give him the hotel address.|___ אתם נוסעים עכשיו?|Where are you traveling to now?
o-ved.work|עובד|work|sleep|study|אני עובד בחנות ליד הים. בסוף החודש אני מקבל משכורת על המשמרות שלי.|משכורת על המשמרות|ליד הים|I work in a shop by the beach. At the end of the month I get paid for my shifts.|ביום ראשון אני ___ מהבית.|On Sunday I work from home.
lo-med.learn|לומד|study|teach|forget|אני לומד עברית באולפן בתל אביב. המורה נותנת לי שיעורי בית.|המורה נותנת לי שיעורי בית|בתל אביב|I study Hebrew at an ulpan in Tel Aviv. The teacher gives me homework.|אני ___ למבחן בספרייה.|I study for the exam at the library.
gar.live|גר|live|work|perform|אני גר ביפו. הבית שלי שם ואני חוזר אליו כל לילה.|הבית שלי שם|ביפו|I live in Jaffa. My home is there and I return to it every night.|אני ___ ליד השוק.|I live near the market.
ro-e.see|רואה|see|hear|smell|אני עומד ליד החלון ואני רואה את הים. כשאני עוצם עיניים הכול שחור.|עוצם עיניים|אני עומד|I stand by the window and see the sea. When I close my eyes everything goes black.|אני ___ את הבית שלך מכאן.|I see your house from here.
sho-el.ask|שואל|ask|answer|forget|אני שואל את דנה מה השעה. היא עונה לי שעכשיו שלוש.|היא עונה לי|דנה|I ask Dana what time it is. She answers that it’s three.|אני ___ את הנהג על המחיר.|I ask the driver about the price.
o-ne.answer|עונה|answer|ask|ignore|בכיתה המורה שואלת מה בירת צרפת. אני עונה בקול, פריז!|פריז|בכיתה|In class the teacher asks what the capital of France is. I answer out loud, Paris!|אני ___ לכל הודעה.|I answer every message.
no-ten.give|נותן|give|sell|borrow|ביום ההולדת של דנה אני נותן לה ספר במתנה. היא אומרת תודה.|במתנה|ספר|On Dana’s birthday I give her a book as a gift. She says thanks.|אני ___ לחבר שלי מפתח.|I give my friend a key.
me-vin.understand|מבין|understand|speak|write|אני מבין את השאלה של דנה. אני יודע בדיוק מה היא רוצה לדעת, אבל אין לי תשובה.|יודע בדיוק מה היא רוצה לדעת|דנה|I understand Dana’s question. I know exactly what she wants to know, but I have no answer.|אני לא ___ את המילה הזאת.|I don’t understand this word.
`
export const neighborhood=data.trim().split('\n').map(row=>{
 const [id,target,meaning,a,b,text,proof,other,translation,gap,gloss]=row.split('|')
 return {id,target,meaning,a,b,text,proof,other,translation,transfer:[gap,gloss],level:1,why:translation,clue:translation}
})

// Comprehension questions ask for a different fact from the vocabulary target.
const prompts=`
What is being made?|A sandwich|A cake|A salad
What does the waiter need?|A corkscrew|A spoon|A receipt
What is shared?|A bottle|A single glass|A straw
What step can you skip?|Cooking|Chopping|Adding lemon
Where is breakfast being prepared?|Over a frying pan|In the oven|On a grill
Where are the friends shopping?|A market|A bakery|A mall
What’s on the menu?|Soup|A sandwich|Pasta
Which dish works for Dana?|Pasta with cheese|Beef stew|Chicken soup
Where is the speaker headed?|Work|Home|The beach
How many pasta dishes do they order?|One|Two|Three
Who joins the meal?|Three generations|Only parents|Only siblings
Where does Danny live?|Haifa|Jaffa|Jerusalem
What does the speaker get permission for?|Time off|A raise|A transfer
Who gets the drawing brought to her?|His mother|His teacher|His sister
What are the people doing as they wait?|Talking on the phone|Reading|Eating
What signals the start of the day?|Sunrise|An alarm|A phone call
What do they plan to do next?|Eat out|Go swimming|Go to work
How does the customer pay?|A coin|A credit card|A banknote
How many banknotes do they have?|Five|Ten|Two
How many chairs are in each row?|Ten|Four|Twenty
What leaves in half an hour?|A train|A bus|A plane
What time does the driver give?|Eight sharp|Eight thirty|Seven sharp
Where should the speaker look?|Living room table|Kitchen counter|Bedroom floor
Who is outside?|Danny|Dana|The neighbor
Why is the speaker off work?|Illness|Holiday|A family visit
What is for sale?|A bag|A shirt|A phone
Which country is mentioned?|Canada|France|Israel
What destination does the passenger give?|A hotel|A station|A restaurant
When does the speaker get paid?|At month’s end|After each shift|Every Friday
What does the teacher give the speaker?|Homework|A grade|A job
How often does the speaker return home?|Every night|Every weekend|Once a month
What is visible through the window?|The sea|The mountains|A garden
What time is it?|Three|Two|Four
Which country is the class discussing?|France|Canada|Spain
What is the occasion?|A birthday|A wedding|A new job
What’s missing?|An answer|A question|A teacher
`.trim().split('\n')
export const neighborhoodStories=neighborhood.map((s,i)=>{
 const [question,...choices]=prompts[i].split('|')
 return {...s,question,choices,clue:s.translation}
})
