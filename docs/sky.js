const $ = selector => document.querySelector(selector)
const nodes = selector => [...document.querySelectorAll(selector)]
// IDs 0–9 are the original single-orientation places. Each newer place has
// two different recordings, one for each orientation, and a single gallery card.
const places = [
  [30, 'Homecoming', 'Pip lights the cottage porch. Look for a visitor by the garden path.', 'Pip rides the garden swing under the moon.'],
  [10, 'Floating Island', 'Pip waves from the tree above the waterfall.', 'Pip rides the airship past the lookout.'],
  [28, 'Neon Square', 'A yellow cab stops beneath the glowing billboards.', 'Watch the billboards change above the crosswalk.'],
  [16, 'Koi Garden', 'Pip lights the shrine lanterns as petals drift over the pond.', 'Pip shakes a blossom branch above the koi.'],
  [18, 'Kelp Reef', 'Pip tends the coral while the sea turtle swims by.', 'Pip pilots the little submarine above the reef.'],
  [24, 'Town Square Bakery', 'Pip warms up at the bakery window.', 'Pip catches the delivery bike on its rounds.'],
  [22, 'Twilight City', 'Pip catches a train above the river.', 'The beacon sweeps over the water as a ferry passes.'],
  [26, 'Hillside Village', 'Pip rings the bell over the village postbox.', 'Pip visits the sheep below the bell tower.'],
  [12, 'Canal Avenue', 'Pip cruises along the canal below the old bridge.', 'Pip lights the bridge beside the window gardens.'],
  [14, 'Firefly Marsh', 'Listen for the frog as Pip explores the lily pads.', 'Pip lights the lotus as the fireflies gather.'],
  [20, 'Aegean Harbor', 'Pip greets the cat by the harbor steps.', 'Pip sails past white houses and blue domes.']
]
const classics = [
  [0,'Mountain valley','Pip spins the windmill above the river.'],
  [2,'Night forest','Pip lights the treehouse under the northern lights.'],
  [4,'Snowy mountain','Pip rides a gondola past the chalet village.'],
  [3,'Coast','Pip signals from the lighthouse as the tug passes.'],
  [8,'Ringed planet','Pip joins the orbiting station above the valley.'],
  [1,'Desert','Pip stops by the campfire beneath the dunes.'],
  [5,'Forest stream','Pip turns the waterwheel as the ducks swim past.'],
  [6,'Moon','Pip visits the observatory above the lunar valley.'],
  [7,'Sun','Pip races a skimmer past the solar flares.'],
  [9,'Mars','Pip tends a greenhouse in the Martian outpost.']
]
const scenes = [...places.flatMap(([id, name, tall, wide]) =>
  [[id, name, tall], [id+1, name, wide]]), ...classics]
const sceneById = new Map(scenes.map(scene => [scene[0], scene]))
const gallery = [...places.map(([id])=>sceneById.get(id)), ...classics]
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
const otherView = $('#other-view')
function showScene(id) {
  const [, name, caption] = sceneById.get(id)
  show('assets/scenes/'+id+'.mp4', name, caption, 'assets/scenes/'+id+'.webp', id >= 10)
  if (id >= 10) {
    otherView.textContent = id % 2 === 0 ? 'Watch in landscape' : 'Watch in portrait'
    otherView.onclick = () => showScene(id ^ 1)
  }
}
function show(src,title,caption='',poster='',paired=false){
  otherView.hidden = !paired
  $('#filmTitle').textContent = title
  $('#caption').textContent = caption
  const share = $('#cinema [data-share]')
  const file = new URL(src, location.href).pathname.split('/').pop().replace('.mp4','')
  share.dataset.share = '?watch='+encodeURIComponent(file)
  share.querySelector('span').textContent = 'Share'
  share.dataset.blurb = title+' in PaperSky Live for Android. '+caption
  if (poster) film.poster = poster
  else film.removeAttribute('poster')
  film.src = src
  film.loop = !!poster
  if (!popup.open) popup.showModal()
  if (new URL(location.href).searchParams.has('watch')) {
    const link = new URL(location.href)
    link.searchParams.set('watch', file)
    history.replaceState(history.state, '', link)
  }
  sync()
  film.play().catch(()=>{})
}
for (const [id,name] of gallery) {
  const card=document.createElement('button')
  card.className='card'
  card.setAttribute('aria-label','Preview '+name)
  card.innerHTML='<img alt="" loading="lazy" src="assets/scenes/card-'+id+'.webp"><svg><use href="#play"/></svg><b>'+name+'</b>'
  card.onclick=()=>showScene(id)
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
nodes('[data-scene]').forEach(a=>a.addEventListener('click',event=>{
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
  event.preventDefault()
  showScene(Number(a.dataset.scene))
}))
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
    if(card!==-1) showScene(scenes[card][0])
    else preview.click()
    if(reduce.matches || navigator.connection?.saveData) film.pause()
    popup.addEventListener('close', clearRequest, {once:true})
  } else {
    clearRequest()
  }
}

// Open the setup instructions for deep links as well as taps within the page.
function revealTreeHelp(){
  if(['#tree-help','#trees','#world-help','#download-help','#cottage-help'].includes(location.hash)) $(location.hash).open = true
}
window.addEventListener('hashchange', revealTreeHelp)
$('#world a[href="#world-help"]').addEventListener('click',()=>{ $('#world-help').open=true })
$('.delivery-links a[href="#tree-help"]').addEventListener('click', () => { $('#tree-help').open = true })
revealTreeHelp()
