const version='yalla-feed-75'
const assets=["./","index.html","feed.css","feed.js","ui.js","ui.css","phrases.js","photos.js","dana.webp","aviv.webp","updates.js","game.js","pronouns.js","journey.js","extra.js","extra-license.txt","data/extended.json","lookup.js","songs.js","video.js","song-store.js","transcribe.js","karaoke.js","keyboard.js","companion.js","course.js","stories.js","context.js","hunt.js","daily-scenes.js","skills.js","neighborhood.js","families.js","adaptive.js","practice.js","practice-pool.js","audio/he/0.mp3","audio/he/1.mp3","audio/he/10.mp3","audio/he/2.mp3","audio/he/3.mp3","audio/he/5.mp3","audio/he/6.mp3","audio/he/8.mp3","audio/he/9.mp3","listen.js","timings.js","data/audio.json","audio/credits.html","audio/80052.mp3","audio/80053.mp3","audio/80055.mp3","audio/230489.mp3","audio/230507.mp3","audio/230559.mp3","audio/230565.mp3","audio/230595.mp3","audio/230596.mp3","audio/230666.mp3","audio/230667.mp3","audio/238618.mp3","audio/238619.mp3","audio/238620.mp3","audio/238621.mp3","audio/238622.mp3","audio/238623.mp3","audio/238677.mp3","audio/238678.mp3","conversation.js","game.css","light.css","temple.js","writing.js","data/dictionary.json","data/lessons.json","review.js","shore.svg","data/cards.json","claude-shim.js","manifest.webmanifest","icon-192.png","icon-512.png","icon-180.png"]
self.addEventListener('install',e=>e.waitUntil(caches.open(version).then(cache=>cache.addAll(assets.map(path=>new Request(new URL(path,self.registration.scope),{cache:'reload'})))).then(()=>self.skipWaiting())))
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(const key of await caches.keys())if(key.startsWith('yalla-feed-')&&key!==version)await caches.delete(key)
 await self.clients.claim()
})()))
self.addEventListener('fetch',e=>{
 if(e.request.method!=='GET'||new URL(e.request.url).origin!==self.location.origin)return
 e.respondWith(caches.open(version).then(async cache=>await cache.match(e.request)||fetch(e.request)))
})

self.addEventListener('message',e=>{if(e.data==='build')e.source?.postMessage({build:Number(version.split('-').pop())})})
