// Menu icons use the same strokes as the main navigation.
const icons={
 sets:'M3 7l9-4 9 4-9 4zM3 12l9 4 9-4M3 17l9 4 9-4',
 grammar:'M12 6C9 4 6 4 2 5v14c4-1 7-1 10 1 3-2 6-2 10-1V5c-4-1-7-1-10 1v14',
 listen:'M3 15v-3a9 9 0 0118 0v3M3 13h4v7H5a2 2 0 01-2-2zM21 13h-4v7h2a2 2 0 002-2z',
 review:'M3 11a9 9 0 119 10 9 9 0 01-8-5M3 5v6h6M12 7v5l3 2',
 story:'M5 3h11l4 4v14H5zM15 3v5h5M9 12h7M9 16h5',
 context:'M17 10a7 7 0 11-14 0 7 7 0 1114 0zM15 15l6 6M7 10h6',
 transfer:'M4 16L17 3l4 4L8 20l-5 1zM14 6l4 4M14 20h7',
 dictation:'M2 10v4M6 6v12M10 3v18M14 7v10M18 5v14M22 10v4',
 speak:'M9 5a3 3 0 016 0v7a3 3 0 01-6 0zM5 11a7 7 0 0014 0M12 18v4M9 22h6',
 produce:'M5 6h14a2 2 0 012 2v10a2 2 0 01-2 2H5a2 2 0 01-2-2V8a2 2 0 012-2zM7 3h10M9 13h6',
 verb:'M3 7h17l-4-4M21 17H4l4 4',
 roots:'M12 8v5M5 17v-4h14v4M9 3h6v5H9zM2 17h6v5H2zM16 17h6v5h-6z',
 settings:'M3 7h3m4 0h11M3 17h11m4 0h3M10 7a2 2 0 11-4 0 2 2 0 114 0M18 17a2 2 0 11-4 0 2 2 0 114 0',
 saved:'M6 3h12v18l-6-4-6 4z',
 photos:'M3 4h18v16H3zM3 17l6-6 5 5 3-3 4 4M17 9a1 1 0 11-2 0 1 1 0 112 0',
 songs:'M9 17V6l11-3v12M9 17a3 3 0 11-6 0 3 3 0 116 0M20 15a3 3 0 11-6 0 3 3 0 116 0'
}
export function withIcon(button,name,tone='mint'){
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg')
 svg.setAttribute('viewBox','0 0 24 24')
 svg.setAttribute('aria-hidden','true')
 svg.classList.add('menu-icon')
 svg.dataset.tone=tone
 svg.innerHTML='<path d="'+icons[name]+'"/>'
 button.prepend(svg)
 return button
}

// Run feedback only on committed taps, so a scroll never triggers a splash.
const still=matchMedia('(prefers-reduced-motion: reduce)')
document.addEventListener('click',e=>{
 if(still.matches)return
 const b=e.target.closest('button:is(.action,.list,.tile,.option,.branch,.step-link,.road-task)')
 if(!b||b.disabled)return
 const r=b.getBoundingClientRect()
 b.style.setProperty('--touch-x',e.detail?e.clientX-r.left+'px':'50%')
 b.style.setProperty('--touch-y',e.detail?e.clientY-r.top+'px':'50%')
 b.classList.add('splash')
 setTimeout(()=>b.classList.remove('splash'),450)
},true)
