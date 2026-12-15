// Read only the two bundled scene IDs from a shared link. The app stays untouched.
{
  const picks = [$('#pair-portrait'), $('#pair-landscape')]
  const views = nodes('.pair-device')
  const sharing = $('#pair-share')
  const choices = picks.map((pick, side) => {
    const group = scenes.filter(([id]) => id % 2 === side)
    for (const [id, name] of group) pick.add(new Option(name, id))
    views[side].addEventListener('click', event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
      event.preventDefault()
      const [id, name, description] = scenes.find(([id]) => id === Number(pick.value))
      show('assets/scenes/'+id+'.mp4', name, description, 'assets/scenes/'+id+'.webp')
    })
    return group.map(([id]) => id)
  })
  const combinations = choices[0].flatMap(p => choices[1].map(l => p + '-' + l))
  const requestedPair = new URL(location.href).searchParams.get('pair')
  let upcoming = []
  function selectPair(value, update) {
    const names = value.split('-').map((choice, side) => {
      const pick = picks[side]
      pick.value = choice
      const name = pick.selectedOptions[0].text
      const view = views[side]
      const pic = view.querySelector('img')
      const path = 'assets/scenes/'+choice+'.webp'
      if (pic.getAttribute('src') !== path) pic.src = path
      pic.alt = name + (side === 0 ? ' in portrait' : ' in landscape')
      view.href = '?watch='+choice
      view.setAttribute('aria-label', 'Play '+name)
      return name
    })
    const title = names[0]+' in portrait and '+names[1]+' in landscape'
    sharing.dataset.share = '?pair='+value+'#pair'
    sharing.dataset.blurb = title+' in PaperSky Live for Android.'
    if (update) {
      const address = new URL(location.href)
      address.searchParams.set('pair',value)
      address.hash='pair'
      history.replaceState(history.state, '', address)
      $('#pair .pair-status').textContent = title
    }
  }
  selectPair(combinations.includes(requestedPair) ? requestedPair : '4-3', false)
  const selected = () => picks.map(pick => pick.value).join('-')
  for (const pick of picks) pick.addEventListener('change', () => {
    upcoming = []
    selectPair(selected(), true)
  })
  $('#pair-next').addEventListener('click', () => {
    if (!upcoming.length) upcoming = combinations.filter(pair => pair !== selected())
    const index = Math.floor(Math.random() * upcoming.length)
    selectPair(upcoming.splice(index, 1)[0], true)
  })
  $('#pair .pair-fields').hidden = false
  $('#pair .pair-buttons').hidden = false
}
