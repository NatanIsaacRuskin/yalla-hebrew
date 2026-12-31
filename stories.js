import {neighborhoodStories} from './neighborhood.js'
import {shuffled} from './review.js'
// Each entry includes the decisive clue and a natural translation. The first
// choice is the answer in the source only. Choices shuffle for every play.
export const stories=[
 [1,'אני בבית קפה. אני רוצה קפה, אבל אין לי כסף. דנה משלמת גם על הקפה שלי.',
  'Why does Dana pay for both coffees?',['I have no money','She works at the café','I don’t want coffee'],
  'I can’t pay. Dana covers my coffee too.',"I’m at a café. I want coffee, but I have no money. Dana pays for my coffee too."],
 [1,'חם בחוץ. יואב רוצה ללכת לים. אני רוצה לשבת בבית עם המזגן.',
  'What’s the disagreement?',['Where to spend a hot day','Who pays for lunch','When to go to work'],
  'Yoav wants the beach. I prefer the air conditioning.',"It’s hot outside. Yoav wants to go to the beach. I want to sit at home with the AC on."],
 [1,'אני מחכה ליד הבית של דנה. היא מחכה ליד הבית שלי. אנחנו מדברים בטלפון וצוחקים.',
  'Why are we laughing?',['We’re at each other’s homes','We’re both late for work','We’re watching a show'],
  'Each of us is waiting outside the other person’s place.',"I’m waiting by Dana’s house. She’s waiting by mine. We’re talking on the phone and laughing."],
 [1,'אני עובד מהבית. השכן עושה רעש. אני לוקח את המחשב והולך לבית קפה.',
  'Why am I leaving home?',['I need a quieter place to work','My computer is broken','I’m meeting the neighbor'],
  'The noise sends me looking for another place to work.',"I work from home. The neighbor is making noise. I take my computer and go to a café."],
 [1,'דנה שותה קפה בלי חלב. אני שותה קפה עם חלב. יש רק כוס אחת עם חלב על השולחן.',
  'Whose coffee is on the table?',['Mine','Dana’s','There’s no coffee there'],
  'Only my coffee has milk.',"Dana drinks coffee without milk. I drink it with milk. There’s just one cup with milk on the table."],
 [1,'אני מחפש את הטלפון שלי בכל הבית. פתאום אני שומע אותו בתיק שלי.',
  'Where is the phone?',['In my bag','On the table','In the car'],
  'The sound comes from inside my bag.',"I’m looking for my phone all over the house. Suddenly I hear it in my bag."],
 [2,'אתמול יצאתי מוקדם לעבודה. חיכיתי לאוטובוס חצי שעה ובסוף הלכתי ברגל.',
  'How did I get to work?',['I walked','I caught the bus','I took a taxi'],
  'Waiting for the bus was only the first part.',"Yesterday I left early for work. I waited half an hour for the bus and ended up walking."],
 [2,'קניתי לחם בדרך הביתה. בבית ראיתי שגם דנה קנתה לחם. עכשיו יש לנו יותר מדי.',
  'What went wrong?',['We both bought bread','We forgot to buy bread','The shop was closed'],
  'Two people did the same shopping.',"I bought bread on my way home. At home I saw that Dana had bought bread too. Now we have too much."],
 [2,'רציתי לראות סרט עם חבר. הוא היה עייף, אז הזמנו אוכל ונשארנו בבית.',
  'Why did the plan change?',['My friend was tired','The film was sold out','I had to work late'],
  'My friend’s energy changed the plan.',"I wanted to see a movie with a friend. He was tired, so we ordered food and stayed home."],
 [3,'מחר ניפגש בשוק בשמונה. דנה תגיע רק בתשע, אז נשתה קפה עד שהיא תגיע.',
  'What will happen before Dana arrives?',['We’ll have coffee','We’ll go home','We’ll meet her at the station'],
  'We have an hour to wait.',"Tomorrow we’ll meet at the market at eight. Dana won’t arrive until nine, so we’ll drink coffee until she gets there."],
 [3,'אני אקנה את האוכל. אתה תביא את השתייה. אחרי העבודה ניפגש בפארק.',
  'What’s your job?',['Bring the drinks','Buy the food','Pick me up at work'],
  'I’m handling food. You’re handling drinks.',"I’ll buy the food. You’ll bring the drinks. After work we’ll meet in the park."],
 [3,'הרכבת האחרונה יוצאת בעשר. הסרט ייגמר בעשר וחצי. ניקח מונית הביתה.',
  'Why will we take a taxi?',['The film ends after the last train','We’re late for the film','The train is expensive'],
  'The last train leaves half an hour too early.',"The last train leaves at ten. The movie will finish at ten thirty. We’ll take a taxi home."],
 [4,'אם ירד גשם, נישאר בבית. אם לא, נלך לים. עכשיו יש שמש, אבל השמיים קצת אפורים.',
  'What determines our plans?',['Whether it rains','Whether the beach is crowded','How much time we have'],
  'The two plans depend on the rain.',"If it rains, we’ll stay home. Otherwise we’ll go to the beach. It’s sunny now, but the sky is a little grey."],
 [4,'הדירה ליד הים יפה יותר, אבל היא יקרה מדי. בחרנו בדירה הקטנה כי היא קרובה לעבודה.',
  'What helped us decide?',['The short commute','The ocean view','The extra space'],
  'The smaller place is close to work.',"The apartment by the sea is prettier but too expensive. We chose the small apartment because it’s close to work."],
 [4,'לפני שיצאתי מהבית בדקתי שיש לי מפתח. רק באוטובוס שמתי לב שזה המפתח של המשרד.',
  'What did I realize on the bus?',['I took the wrong key','I missed my stop','I left my bag at home'],
  'I had a key, but it belonged to the office.',"Before leaving home I checked that I had a key. Only on the bus did I notice it was the office key."],
 [5,'בעל הדירה אמר שהתיקון על חשבונו. שילמתי לטכנאי, ובערב בעל הדירה החזיר לי את הכסף.',
  'Who ultimately paid for the repair?',['The landlord','The tenant','The technician'],
  'I paid first and was reimbursed.',"The landlord said the repair was on him. I paid the technician, and that evening the landlord paid me back."],
 [5,'אחותי ביקשה ממני את האופניים שלי. נתתי לה אותם, ועכשיו אני צריך לבקש ממנה טרמפ.',
  'Why do I need a ride?',['My sister has my bike','My sister lost her keys','My bike is broken'],
  'I lent my own transport to my sister.',"My sister asked me for my bike. I gave it to her, and now I need to ask her for a ride."],
 [6,'כתוב שהכניסה אסורה, אבל חבר שלי אומר לי ״עזוב, כולם נכנסים מפה״. אני מעדיף לחפש כניסה אחרת.',
  'What do I decide to do?',['Respect the sign','Follow my friend inside','Wait for everyone to leave'],
  'I choose another entrance despite my friend’s advice.',"The sign says entry is forbidden, but my friend says, “Forget it, everyone goes in here.” I’d rather look for another entrance."],
 [6,'דנה כתבה ״אני כבר יורדת״. אחרי רבע שעה היא שאלה אם ראיתי את המפתחות שלה. בקיצור, אני עדיין מחכה.',
  'What’s the narrator getting at?',['Dana is taking longer than expected','Dana has already left','The narrator found the keys'],
  'The missing keys explain the delay.',"Dana texted, “I’m coming down now.” Fifteen minutes later she asked if I’d seen her keys. Long story short, I’m still waiting."]
].map(([level,text,question,choices,clue,translation])=>({level,text,question,choices,clue,translation})).concat(neighborhoodStories)

export function storyDeck(){
 let bag=[],last,stage
 return (level,recent=[])=>{
   if(!bag.length||stage!==level){
     stage=level
     bag=shuffled(stories.filter(s=>s.level<=level))
     const first=bag.findIndex(s=>s.level===level&&s!==last)
     if(first>=0)bag.push(...bag.splice(first,1))
   }
   const i=bag.findLastIndex(s=>!recent.includes(s.id))
   return last=bag.splice(i,1)[0]
 }
}
export const glossary={
 משלמת:'pays (she)',יואב:'Yoav',המזגן:'the air conditioner',הבית:'the house',בטלפון:'on the phone',וצוחקים:'and laugh',השכן:'the neighbor',רעש:'noise',המחשב:'the computer',והולך:'and go',לבית:'to a house',בכל:'all over',בתיק:'in the bag',יצאתי:'I left',לעבודה:'to work',חיכיתי:'I waited',לאוטובוס:'for the bus',ובסוף:'and in the end',הלכתי:'I walked',ברגל:'on foot',קניתי:'I bought',בדרך:'on the way',שגם:'that also',קנתה:'she bought',רציתי:'I wanted',לראות:'to see',הזמנו:'we ordered',ונשארנו:'and we stayed',תגיע:'she will arrive',נשתה:'we will drink',שהיא:'that she',אקנה:'I will buy',השתייה:'the drinks',בפארק:'in the park',האחרונה:'the last (f)',יוצאת:'leaves (f)',בעשר:'at ten',ייגמר:'will end',וחצי:'and a half',ניקח:'we will take',נישאר:'we will stay',השמיים:'the sky',אפורים:'grey (plural)',בחרנו:'we chose',בדירה:'in the apartment',הקטנה:'the small one',קרובה:'near (f)',שיצאתי:'that I left',שיש:'that there is',שמתי:'I put',לב:'heart / attention',שזה:'that this is',המשרד:'the office',שהתיקון:'that the repair',חשבונו:'his account',שילמתי:'I paid',לטכנאי:'to the technician',ובערב:'and in the evening',הכסף:'the money',אחותי:'my sister',ביקשה:'she asked',האופניים:'the bike',ועכשיו:'and now',לבקש:'to ask for',ממנה:'from her',כתוב:'written',שהכניסה:'that entry',אסורה:'forbidden (f)',עזוב:'forget it',כולם:'everyone',נכנסים:'go in',מעדיף:'prefer',לחפש:'to look for',כניסה:'entrance',כתבה:'she wrote',המפתחות:'the keys'
}
