// The deck stores I, he, she, they. Use the inflected stems, never the infinitive.
const subjects=[
 ['I (m)','אֲנִי'],['I (f)','אֲנִי'],['You (m)','אַתָּה'],['You (f)','אַתְּ'],
 ['He','הוּא'],['She','הִיא'],['We (m / mixed)','אֲנַחְנוּ'],['We (f)','אֲנַחְנוּ'],
 ['You all (m / mixed)','אַתֶּם'],['You all (f)','אַתֶּן'],['They (m / mixed)','הֵם'],['They (f)','הֵן']
]
const objects=['אוֹתִי','אוֹתִי','אוֹתְךָ','אוֹתָךְ','אוֹתוֹ','אוֹתָהּ','אוֹתָנוּ','אוֹתָנוּ','אֶתְכֶם','אֶתְכֶן','אוֹתָם','אוֹתָן']
const objectNames=['Me','Me','You','You','Him','Her','Us','Us','You all','You all','Them','Them']
const objectSounds=['o-TI','o-TI','ot-KHA','o-TAKH','o-TO','o-TA','o-TA-nu','o-TA-nu','et-KHEM','et-KHEN','o-TAM','o-TAN']
export function paradigm(c){
 const [,past,future]=c.forms
 const pair=h=>{const tr=c.formSounds.get(h);return [h,/[A-Z]/.test(tr)?tr:tr.toUpperCase()]}
 const [i,he,she,they]=past.map(pair)
 const [will,willHe,willShe,willThey]=future.map(pair)
 const stem=i[0].replace(/ת[ִּ]+י$/u,'')
 const sound=i[1].slice(0,-3)
 const suffix=stem.endsWith('ְ')?'ּ':''
 const gave=i[0]==='נָתַתִּי'
 const youM=[stem+'תָ'+suffix,sound+'-ta']
 const youF=[stem.replace(/([חע])ְ$/,'$1')+'תְ'+(/[חע]ְ$/.test(stem)?'':suffix),sound+'T']
 const we=[gave?'נָתַנּוּ':stem.endsWith('נְ')?stem.slice(0,-2)+'נּוּ':stem+'נוּ',gave?'na-TA-nu':sound.replace(/N$/,'')+'-nu']
 // Everyday spoken pronunciation keeps the singular stem in the plural.
 function plural(f){
   const ending=f?'ן':'ם'
   return [stem+'תֶ'+suffix+ending,sound.toLowerCase()+(f?'-TEN':'-TEM')]
 }
 const prefix=(pair,letter,latin)=>[letter+pair[0].slice(1),latin+pair[1].slice(1)]
 const willWe=prefix(willHe,'נ','n')
 const willYou=prefix(willThey,'תּ','t')
 const willYouF=[willYou[0].replace(/וּ$/, 'ִי'),willYou[1].replace(/U$/,'I').replace(/u$/,'i')]
 return [
   [0,1,0,1,0,1,2,3,2,3,2,3].map(n=>pair(c.present[n])),
   [i,i,youM,youF,he,she,we,we,plural(false),plural(true),they,they],
   [will,will,willShe,willYouF,willHe,willShe,willWe,willWe,willYou,willYou,willThey,willThey]
 ]
}
export function showPronouns(forms,c,el){
 const rows=paradigm(c)
 const groups=[...forms.querySelectorAll('.forms')].filter(row=>row.querySelector('.flabel').textContent.includes('tense'))
 if(groups.length!==3)return
 for(let t=0;t<4;t++){
   const panel=el('details','','persons')
   const label=t===3?'Direct objects':groups[t].querySelector('.flabel').textContent
   panel.append(el('summary',label,'flabel'))
   panel.open=t===0
   if(t===3)panel.append(el('p','Use these when someone receives the action. Some verbs take a preposition instead.'))
   subjects.forEach(([name,pronoun],j)=>{
     if(t===3&&(j===1||j===7))return
     const line=el('div','','person')
     const [word,tr]=t===3?[objects[j],objectSounds[j]]:rows[t][j]
     const text=el('span',t===3?word:pronoun+' '+word,'he')
     text.dir='rtl'
     text.lang='he'
     line.append(el('small',t===3?objectNames[j]+([2,3,8,9,10,11].includes(j)?j%2?' (f)':' (m)':''):name),text,el('span',tr,'tr'))
     panel.append(line)
   })
   if(t===3)forms.append(panel)
   else groups[t].replaceWith(panel)
 }
 forms.querySelector('.forms')?.remove() // Infinitive already heads the card.
}
