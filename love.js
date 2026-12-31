const $ = selector => document.querySelector(selector)
const pages = [...document.querySelectorAll('section')]
const audio = $('audio')
const candles = [...document.querySelectorAll('.candles button')]
let current = 0
let manual = false

audio.volume = .45
function musicState(){
  const label = audio.paused ? 'Play music' : 'Pause music'
  $('#play span').textContent = label
  $('#play').setAttribute('aria-label',label)
}
audio.onplay = audio.onpause = musicState
function startMusic(){
  audio.play().catch(musicState)
}
$('#play').onclick = () => {
  manual = true
  audio.paused ? startMusic() : audio.pause()
}
$('#mute').onclick = () => {
  audio.muted = !audio.muted
  $('#mute').setAttribute('aria-label',audio.muted ? 'Unmute music' : 'Mute music')
  $('#waves').setAttribute('d',audio.muted ? 'M16 9l6 6m0-6l-6 6' : 'M16 9q3 3 0 6m3-9q6 6 0 12')
}

const reasons = [
  ['Your smile','Tum muskurati ho toh mera poora din ban jaata hai.'],
  ['Your kindness','The little ways you care for me stay with me all day.'],
  ['Your laughter','Tumhari hansi meri favourite awaaz hai.'],
  ['Your heart','You make it easy for me to tell you even the difficult things.'],
  ['Your company','Tum saath ho toh khamoshi bhi achhi lagti hai.'],
  ['Our tomorrows','I love the future I can picture with you, right down to our grey hair.']
]
const secrets = [
  'One forehead kiss, redeemable right now. ♡',
  'Tumhari woh ek nazar… aur main phir se tumhara.',
  'Meri favourite jagah? Tumhari baahon mein.',
  'Agli date meri taraf se. Tum bas mera haath thaam lena.'
]
function choice(group, title, action){
  const button = document.createElement('button')
  button.textContent = title
  button.setAttribute('aria-pressed','false')
  button.onclick = () => {
    const on = button.getAttribute('aria-pressed') !== 'true'
    button.setAttribute('aria-pressed',String(on))
    action(button,on)
  }
  $(group).append(button)
  return button
}
reasons.forEach(([title,note]) => choice('.cards',title,(button,on) => {
  button.textContent = on ? note : title
}))
secrets.forEach((note,i) => choice('.hearts','♥',(button,on) => {
  document.querySelectorAll('.hearts button').forEach(b => b.setAttribute('aria-pressed',String(on && b===button)))
  $('#secret').textContent = on ? note : ''
}).setAttribute('aria-label','Secret '+(i+1)))

candles.forEach(candle => candle.onclick = () => {
  candle.disabled = true
  if(candles.every(c => c.disabled)){
    $('#wish').textContent = 'Allah tumhari har dua qabool kare. Ameen. ❤️'
    celebrate()
  }
})
function show(index){
  if(current===0 && !manual) startMusic()
  pages[current].hidden = true
  current = index % pages.length
  if(!current){
    kissIndex = 0
    promise.innerHTML = originalPromise
    candles.forEach(c => c.disabled=false)
    $('#wish').textContent = 'Meri har dua mein tum ho. ❤️'
    document.querySelectorAll('[aria-pressed=true]').forEach(b => b.click())
    audio.pause()
    audio.currentTime = 0
    manual = false
  }
  $('#back').hidden = current===0
  const page = pages[current]
  page.hidden = false
  const heading = page.querySelector('h1,h2')
  heading.tabIndex = -1
  heading.focus({preventScroll:true})
  window.scrollTo(0,0)
  if(current===1 || current===pages.length-1) celebrate()
}
document.querySelectorAll('.next,.gift').forEach(b => b.onclick = () => show(current+1))
$('#back').onclick = () => show(current-1)

const random = Math.random
for(let i=0;i<105;i++){
  const petal = i<15
  const el = document.createElement(petal?'i':'b')
  const size = petal ? 10+random()*25 : i%9 ? 3+random()*7 : 14+random()*9
  const x = petal ? random()*29+(i%2?67:0) : random()*100
  el.style.left = x+'%'
  el.style.animationDelay = -random()*22+'s'
  if(petal){
    el.style.width = size+'px'
    el.style.height = size*.65+'px'
    el.style.animationDuration = 12+random()*12+'s'
    el.style.opacity = .35+random()*.55
    if(i%3===0) el.style.filter='blur(3px)'
  }else{
    el.style.top = random()*100+'%'
    el.style.fontSize = size+'px'
    el.textContent = i%9 ? '•' : '✦'
  }
  $('#sky').append(el)
}

const canvas = $('canvas')
const ctx = canvas.getContext('2d')
let frame
function celebrate(){
  if(matchMedia('(prefers-reduced-motion: reduce)').matches) return
  cancelAnimationFrame(frame)
  const w = canvas.width = innerWidth
  const h = canvas.height = innerHeight
  const colors = ['#ffd087','#ff86b2','#ff4269','#fff5e0']
  const particles = Array.from({length:350},(_,i) => {
    const group = Math.floor(i/55)
    const angle = random()*Math.PI*2
    const speed = 38+random()*Math.min(200,w*.28)
    return {
      kind:i<220?'spark':i<320?'confetti':'heart',
      x:i<220?w*(group%2?.82:.18):random()*w,
      y:i<220?h*(.22+.09*group):i<320?-10:h+15,
      dx:Math.cos(angle)*speed,dy:Math.sin(angle)*speed,
      delay:i<220?group*.45:random()*1.6,
      color:colors[i%4],size:13+random()*21
    }
  })
  const start = performance.now()
  function draw(now){
    const elapsed = (now-start)/1000
    ctx.clearRect(0,0,w,h)
    for(const p of particles){
      const t = elapsed-p.delay
      if(t<0) continue
      ctx.fillStyle = p.color
      if(p.kind==='spark'){
        if(t>1.3) continue
        ctx.globalAlpha = 1-t/1.3
        ctx.fillRect(p.x+p.dx*t,p.y+p.dy*t+60*t*t,3,3)
      }else{
        ctx.globalAlpha = .78
        const x = p.x+25*Math.sin(t*3+p.size)
        if(p.kind==='heart'){
          ctx.font = p.size+'px Georgia'
          ctx.fillText('♥',x,p.y-t*(h+80)/4)
        }else{
          ctx.fillRect(x,p.y+t*(h+40)/3,5,10*Math.cos(p.size+t*7))
        }
      }
    }
    if(elapsed<6) frame=requestAnimationFrame(draw)
  }
  frame=requestAnimationFrame(draw)
}


const promise = $('#promise')
const originalPromise = promise.innerHTML
const kisses = [
  'Zara paas aao, Begum… ek kiss toh banti hai. 💋',
  'Aur paas. Itni door se kaise doon? ❤️',
  'Ab phone side pe rakho. Baaki kisses mere paas hain. 💋'
]
let kissIndex = 0
$('#kiss').onclick = () => {
  promise.textContent = kisses[kissIndex++ % kisses.length]
  celebrate()
}
