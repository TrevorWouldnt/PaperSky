const $ = selector => document.querySelector(selector)
const nodes = selector => [...document.querySelectorAll(selector)]
const scenes = [
  [0,'Mountain valley','A steam train crosses the viaduct above a kayaker on the river.'],
  [2,'Night forest','An owl and a lantern-lit treehouse beneath the northern lights.'],
  [4,'Snowy mountain','Gondolas pass above a chalet village and skiers carve through the snow.'],
  [3,'Coast','Dolphins surface off the beach as a tug passes the lighthouse.'],
  [8,'Ringed planet','A rotating station and luminous sky rays drift through a meteor shower.'],
  [1,'Desert','A camel caravan crests the dunes as a sandboarder heads downhill.'],
  [5,'Forest stream','A family of ducks floats past the watermill. Watch for jumping trout.'],
  [6,'Moon','An astronaut, a rover and a rocket share a quiet lunar valley.'],
  [7,'Sun','Skimmers race the solar flares above fields of lava geysers.'],
  [9,'Mars','Watch a parachute lander approach a greenhouse on the red planet.']
]
const reduce = matchMedia('(prefers-reduced-motion: reduce)')
const hero = $('#screen')
const popup = $('#cinema')
const film = $('#cinema video')
const motion = $('.motion')
let paused = reduce.matches || !!navigator.connection?.saveData
let inView = true
function sync(){
  const active = !paused && inView && !document.hidden && !popup.open
  const label = paused ? 'Play motion' : 'Pause motion'
  motion.title = label
  motion.setAttribute('aria-label', label)
  $('.motion use').setAttribute('href',paused?'#play':'#pause')
  if(active) {
    if(!hero.hasAttribute('src')) {
      hero.src = 'assets/depth/portraits.mp4'
      hero.addEventListener('loadedmetadata',()=>{hero.currentTime=1.5},{once:true})
    }
    hero.play().catch(err=>{if(err.name==='NotAllowedError'){paused=true;sync()}})
  } else hero.pause()
  const next = 'assets/pip/pip-'+(active?'wave':'classic')+'.webp'
  if($('.friend img').getAttribute('src')!==next) $('.friend img').src = next
}
motion.onclick = () => {paused=!paused;sync()}
reduce.addEventListener('change',()=>{paused=reduce.matches;sync()})
document.addEventListener('visibilitychange',sync)
new IntersectionObserver(([entry])=>{inView=entry.isIntersecting;sync()}).observe(hero)
sync()
nodes('.compare').forEach(panel=>{
  const reveal = panel.querySelector('input')
  const current = panel.querySelector('[data-reveal="100"]').textContent
  const original = panel.querySelector('[data-reveal="0"]').textContent
  function compare() {
    const pct = reveal.valueAsNumber
    panel.style.setProperty('--vivid', pct+'%')
    reveal.setAttribute('aria-valuetext',pct+'% '+current+', '+(100-pct)+'% '+original)
  }
  reveal.addEventListener('input',compare)
  panel.querySelectorAll('[data-reveal]').forEach(button=>button.onclick=()=>{
    reveal.value=button.dataset.reveal
    compare()
  })
  compare()
})
const rail = $('#rail')
function show(src,title,caption='',poster=''){
  $('#filmTitle').textContent = title
  $('#caption').textContent = caption
  const share = $('#cinema [data-share]')
  const file = new URL(src, location.href).pathname.split('/').pop().replace('.mp4','')
  share.dataset.share = '?watch='+encodeURIComponent(file)
  share.dataset.blurb = title+' in PaperSky Live for Android. '+caption
  film.poster = poster
  film.src = src
  film.loop = !!poster
  popup.showModal()
  sync()
  film.play().catch(()=>{})
}
for (const [id,name,desc] of scenes) {
  const card=document.createElement('button')
  card.className='card'
  card.setAttribute('aria-label','Preview '+name)
  card.innerHTML='<img alt="" loading="lazy" src="assets/scenes/card-'+id+'.webp"><svg><use href="#play"/></svg><b>'+name+'</b>'
  card.onclick=()=>show('assets/scenes/'+id+'.mp4', name, desc, 'assets/scenes/'+id+'.webp')
  rail.append(card)
}
function move(direction){
  const distance=rail.children[1].offsetLeft-rail.children[0].offsetLeft
  rail.scrollBy({left:direction*distance*Math.max(1,Math.floor(rail.clientWidth/distance)),behavior:reduce.matches?'instant':'smooth'})
}
function arrows(){
  $('.left').disabled=rail.scrollLeft<2
  $('.right').disabled=rail.scrollWidth-rail.clientWidth-rail.scrollLeft<2
}
$('.left').onclick=()=>move(-1)
$('.right').onclick=()=>move(1)
rail.onscroll=arrows
new ResizeObserver(arrows).observe(rail)
arrows()
nodes('[data-movie]').forEach(a=>a.onclick=e=>{
  if(e.metaKey || e.ctrlKey || e.shiftKey) return
  e.preventDefault()
  show(a.href,a.dataset.movie,a.dataset.caption,a.dataset.poster)
})
$('.close').onclick=()=>popup.close()
popup.onclick=e=>{
  const b=popup.getBoundingClientRect()
  if(e.target===popup && (e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom))popup.close()
}
popup.onclose=()=>{film.pause(); film.removeAttribute('src');film.load();sync()}
nodes('.weather-tabs button').forEach((b,i)=>b.onclick=()=>{
  nodes('.weather-tabs button').forEach(item=>item.setAttribute('aria-pressed',item===b))
  $('.landscape').classList.toggle('fog',i===1)
  $('#weatherArt').alt=i?'Mist drifting across the mountain valley':'Mountain valley in clear weather'
})
nodes('.moods button').forEach(b=>b.onclick=()=>{
  const on=b.getAttribute('aria-pressed')==='false'
  nodes('.moods button').forEach(item=>item.setAttribute('aria-pressed',on&&item===b))
  $('#robot').src='assets/pip/pip-'+(on?b.dataset.action:'classic')+'.webp'
})
function menu(open){$('nav').classList.toggle('open',open);$('.menu').setAttribute('aria-expanded',open)}
$('.menu').onclick=()=>menu(!$('nav').classList.contains('open'))
document.addEventListener('click',e=>{if(!e.target.closest('.menu'))menu(false)})
document.addEventListener('keydown',e=>{if(e.key==='Escape' && $('nav').classList.contains('open')){menu(false);$('.menu').focus()}})

// Only the bundled films can be opened from a shared link.
const requested = new URL(location.href).searchParams.get('watch')
if(requested !== null) {
  const card = scenes.findIndex(([id])=>String(id)===requested)
  const preview = nodes('[data-movie]').find(a=>a.getAttribute('href').split('?')[0]==='assets/'+requested+'.mp4')
  function clearRequest() {
    const url = new URL(location.href)
    url.searchParams.delete('watch')
    history.replaceState(history.state,'',url)
  }
  if(card!==-1 || preview) {
    if(card!==-1) rail.children[card].click()
    else preview.click()
    if(reduce.matches || navigator.connection?.saveData) film.pause()
    popup.addEventListener('close', clearRequest, {once:true})
  } else {
    clearRequest()
  }
}

// Open the setup instructions for deep links as well as taps within the page.
function revealTreeHelp(){
  if(location.hash === '#tree-help' || location.hash === '#trees') $(location.hash).open = true
}
window.addEventListener('hashchange', revealTreeHelp)
$('.delivery-links a[href="#tree-help"]').addEventListener('click', () => { $('#tree-help').open = true })
revealTreeHelp()
