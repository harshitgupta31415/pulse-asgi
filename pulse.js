// A projected (2,3) torus knot. Each filament follows a moving normal frame.
const canvas = document.querySelector('canvas'), ctx = canvas.getContext('2d')
const pause = document.querySelector('#pause'), reduced = matchMedia('(prefers-reduced-motion: reduce)')
const {sin, cos, PI, hypot} = Math, tau = 2*PI
let time = 0, last = 0, playing = !reduced.matches, visible = true, frame
function spine(t) {
  const r = 1.9 + .81*cos(3*t)
  return [r*cos(2*t), r*sin(2*t), 1.15*sin(3*t)]
}
const N = 240, M = 34
const pieces = Array.from({length:N}, (_,i) => {
  const t = i*tau/N, p = spine(t), q = spine(t+.001)
  const [dx,dy,dz] = q.map((x,k)=>x-p[k])
  const n = hypot(dx,dy), l = hypot(dx,dy,dz)
  return {p, t, normal:[dy/n,-dx/n,0], binormal:[dx*dz/(n*l),dy*dz/(n*l),-n/l]}
})
function draw() {
  const width = canvas.width, unit = width/7.5, tilt = .4 + sin(time*.39)*.21
  const roll = -.54 + time*.13, a=cos(roll), b=sin(roll), c=cos(tilt), d=sin(tilt)
  ctx.setTransform(1,0,0,1,0,0)
  ctx.clearRect(0,0,width,width)
  ctx.translate(width*.5,width*.49)
  const strips = pieces.map(({p,t,normal,binormal},i)=>{
    const ring=[], pulse = Math.pow(Math.max(0,cos(t*3-time*2.4)),15)
    const radius = .42 + .065*sin(6*t-time*1.5) + pulse*.14
    const twist = 2*t + .28*sin(3*t+time) + time*.32
    for(let j=0;j<M;j++){
      const v = tau*j/M + twist
      const r = radius*(1+.05*sin(v*5+t*8))
      const u = r*cos(v), w = r*sin(v)
      const x = p[0]+u*normal[0]+w*binormal[0]
      const y = p[1]+u*normal[1]+w*binormal[1]
      const z = p[2]+u*normal[2]+w*binormal[2]
      const h = b*x+a*y, depth = h*d+z*c, scale = unit*11/(11-depth)
      ring.push([(a*x-b*y)*scale,(h*c-z*d)*scale,depth])
    }
    return {ring,i,z:(b*p[0]+a*p[1])*d+p[2]*c,pulse}
  })
  const order = [...strips].sort((a,b)=>a.z-b.z)
  // Opaque core and reflected filaments in painter's order.
  ctx.lineCap='round'
  for (let {ring,i,z,pulse} of order) {
    const next=strips[(i+1)%N].ring
    const front = ring.map((p,j)=>[p,j]).sort(([p],[q])=>p[2]-q[2])
    for (const [p,j] of front){
      const q=next[j], h=(p[2]-z+.55)/1.1
      const light=Math.max(0,Math.min(1,h*.6+.17+z*.105))
      const spark=(j%7===0?.2:0)+pulse*.32
      const red=98+light*168, green=4+light*31+spark*220, blue=4+light*14+spark*100
      ctx.strokeStyle='rgb('+red+','+green+','+blue+')'
      ctx.lineWidth=unit*(.012+.011*light+(j%7===0?.014:0))
      ctx.beginPath();ctx.moveTo(p[0],p[1]);ctx.lineTo(q[0],q[1]);ctx.stroke()
    }
  }
  // Independent orbiting embers with depth-dependent parallax.
  for(let i=0;i<210;i++){
    const u=sin(i*17)*PI+time*.12, r=1.6+1.9*Math.abs(sin(i*65))
    ctx.fillStyle='rgba(255,82,39,'+(.38+.3*sin(time*2+i))+')'
    ctx.beginPath();ctx.arc(unit*r*cos(u),unit*r*sin(u),unit*(.003+.01*(i%5)/5),0,tau);ctx.fill()
  }
}
function animate(t) {
  if(!playing||!visible) return
  if (t-last>40) {time+=Math.min(.08,(t-last)/1000);last=t;draw()}
  frame=requestAnimationFrame(animate)
}
function reset() {
  cancelAnimationFrame(frame)
  pause.textContent=playing?'Ⅱ':'▶'
  pause.setAttribute('aria-label',playing?'Pause animation':'Play animation')
  if(playing&&visible)frame=requestAnimationFrame(animate)
}
pause.onclick=()=>{playing=!playing;reset()}
reduced.onchange=()=>{playing=!reduced.matches;reset()}
new ResizeObserver(()=>{
  canvas.width=canvas.height=Math.min(1300,Math.round(canvas.clientWidth*Math.min(2,devicePixelRatio)))
  draw()
}).observe(canvas)
new IntersectionObserver(([e])=>{visible=e.isIntersecting;reset()}).observe(canvas)
document.querySelectorAll('[data-copy],[data-install]').forEach(btn=>{
  const purpose=btn.hasAttribute('data-install') ? 'wheel install command' : 'launch command';
  btn.onclick=async()=>{
    try{
      await navigator.clipboard.writeText(btn.dataset.copy||document.querySelector('#install').textContent)
      btn.textContent='Copied'
      btn.setAttribute('aria-label','Copied '+purpose)
    }catch{
      btn.textContent='Select text'
      btn.setAttribute('aria-label','Select text for '+purpose)
    }
    setTimeout(()=>{
      btn.textContent='Copy'
      btn.setAttribute('aria-label','Copy '+purpose)
    },1800)
  }
})
const byId = id => document.getElementById(id)
const install = byId('install'), baseCommand = install.textContent
function selectWheel(){
  const version = byId('python').value
  const tag = 'cp' + version.replace('.', '')
  install.textContent = baseCommand.replaceAll('cp312', tag)
  byId('wheel-status').textContent = 'CPython '+version+' · '+tag+' · Linux x86-64 · glibc 2.34+'
}
byId('python').onchange = selectWheel
selectWheel()
const study = byId('study'), route = byId('route')
const clients = byId('clients'), round = byId('round'), results = byId('results')
const rules = {
  'grouped-hosted': ['Pulse a5', 'GitHub runner · Shared flush · FastAPI mixed traffic.'],
  'grouped-local': ['Pulse a5', 'Local WSL2 host · Shared flush · FastAPI mixed traffic.'],
  hosted: ['Direct', 'Earlier direct-write experiment on its own GitHub runner.'],
  local: ['Direct', 'Earlier direct-write experiment on the local WSL2 host.'],
  components: ['Direct', 'Earlier direct-write experiment · One two-second local window per route and load.'],
  'second-hosted': ['Timer', 'Earlier per-connection timer experiment on its own GitHub runner.'],
  'replay-local': ['Timer', 'Complete local rerun of the per-connection timer experiment with no concurrent soak.'],
  'second-local': ['Timer', 'Excluded from selection. A soak overlapped part of the first two local rounds.']
}
function cell(kind, value, className='') {
  const node = document.createElement(kind)
  node.textContent = value
  node.className = className
  return node
}
function options(input, values, preferred, format=String) {
  const chosen = values.find(v => String(v) === input.value) ?? preferred
  input.replaceChildren(...values.map(v => new Option(format(v), v)))
  input.value = String(values.includes(chosen) ? chosen : values[0])
}
function chart(row) {
  const mode = row.study
  const scores = row.scores
  const servers = [rules[mode][0], "Pulse a3", "Pulse a4", "Uvicorn", "Granian", "Hypercorn"]
  const peak = Math.max(...scores.map(r => r[0]))
  const header = cell('div', '', 'bar axis')
  for (const name of ['Server', '', 'Req/s', 'p99 (ms)', 'Clients']) header.append(cell('div',name))
  results.replaceChildren(header)
  scores.forEach(([rate,p99,n],i)=>{
    const bar = cell('div', '', 'bar '+(i===0?'pulse':i<3?'old':''))
    const track = cell('div', '', 'track')
    const fill = cell('b','')
    fill.style.width = 100*rate/peak+'%'
    track.append(fill)
    bar.append(cell('div',servers[i]), track, cell('code', rate.toLocaleString('en-US',{minimumFractionDigits:1,maximumFractionDigits:1})),
               cell('code',p99.toFixed(3)), cell('code',n))
    results.append(bar)
  })
  const [p,a3,,u,g] = scores
  const comparison = [[a3,'alpha 3'],[u,'Uvicorn'],[g,'Granian']]
  const label = row.round===0 && mode!=='components' ? 'On the medians, ' : 'In this window, '
  const wins = comparison.filter(([r])=>p[0]>r[0] && p[1]<=r[1] && !p[3] && !r[3])
  const verdict = mode==='second-local'
    ? 'Excluded run. A concurrent soak affected this trial. Select Timer · Local rerun for the replacement data.'
    : wins.length===3
      ? label+servers[0]+' beat alpha 3, Uvicorn and Granian at equal or lower p99.'
      : label+servers[0]+' met the win rule against '+wins.length+' of 3 targets.'
  results.append(cell('p',verdict,'verdict'))
  const delta = cell('div','','deltas')
  for (const [i,other] of scores.slice(1).entries()) {
    const rate = other[0] > 0 ? 100*(p[0]/other[0]-1) : null
    const latency = p[1]-other[1]
    const signed = (n,digits) => (n>0?'+':'')+n.toFixed(digits)
    const pair = cell('div','')
    pair.append(cell('small','VS '+servers[i+1].toUpperCase()),
                cell('code',rate===null?'No rate baseline':signed(rate,2)+'% req/s',rate<0?'loss':''),
                cell('code',signed(latency,3)+' ms p99',latency>0?'loss':''))
    delta.append(pair)
  }
  results.append(delta)
  let note = rules[mode][1]
  if (mode!=='components') note += ' '+(row.clients===64?'Five':'Two')+' seconds per window.'
  if (mode!=='components') note += row.round===0
    ? ' Rates and p99s are separate medians of six rounds.'
    : ' Showing one paired round of six.'
  byId('rule').textContent = note+' Deltas compare '+servers[0]+' to each row. Higher req/s and lower p99 are better.'
}
fetch('results.json').then(response=>{
  if (!response.ok) throw Error('No measurements')
  return response.json()
}).then(rows=>{
  function refresh() {
    const data = rows.filter(r=>r.study===study.value)
    const unique = key => [...new Set(data.map(r=>r[key]))]
    options(route,unique('route'),'Mixed traffic')
    options(clients,unique('clients'),64)
    options(round,unique('round'),0,v=>v?'Round '+v:'Median')
    byId('route-label').hidden = unique('route').length===1
    byId('count').hidden = unique('clients').length===1
    byId('round-label').hidden = unique('round').length===1
    chart(data.find(r=>r.route===route.value && r.clients===Number(clients.value) && r.round===Number(round.value)))
  }
  study.onchange = refresh
  const choose = () => chart(rows.find(r=>r.study===study.value && r.route===route.value &&
    r.clients===Number(clients.value) && r.round===Number(round.value)))
  for(const input of [route,clients,round]) input.onchange = choose
  refresh()
}).catch(()=>results.textContent='Open the full comparison below to see the measurements.')
