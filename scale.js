// Source data and the verification commands are linked alongside the panel.
;(()=>{
  const root=document.getElementById('benchmarks')
  const read=id=>root.querySelector('[data-scale="'+id+'"]')
  const data=JSON.parse(read('data').textContent)
  function render(){
    const choice=read('choice').value
    const group=data.groups[choice]
    const metric=read('metric')?.value||'ms'
    const count=read('count')?.value||'all'
    const results=group.series[count]
    const numbers=results.map(row=>row[metric])
    const largest=Math.max(...numbers),rate=metric==='rps'
    const digits=rate?0:metric==='ms'?3:2
    const fmt=n=>n.toLocaleString('en-US',{minimumFractionDigits:digits,maximumFractionDigits:digits})
    const unit=rate?'req/s':'ms'
    const label=data.metrics[metric]
    const change=100*(rate?numbers[0]/numbers[1]-1:1-numbers[0]/numbers[1])
    read('label').textContent=label
    read('value').textContent=fmt(numbers[0])+' '+unit
    read('delta').textContent=Math.abs(change).toFixed(1)+'% '+(rate?(change>=0?'higher':'lower'):(change>=0?'lower':'higher'))+' than '+results[1].name
    read('detail').textContent=group.detail
    read('direction').textContent=rate?'Higher is better':'Lower is better'
    read('note').textContent=group.note
    const lines=results.map(({name},i)=>{
      const row=document.createElement('div')
      row.className='scale-row'+(i===0?' ours':'')
      row.setAttribute('role','listitem')
      const title=document.createElement('div'),track=document.createElement('div')
      const fill=document.createElement('div'),value=document.createElement('div')
      title.textContent=name
      track.className='scale-track'
      track.setAttribute('aria-hidden','true')
      fill.className='scale-fill'
      fill.style.width=(numbers[i]/largest*100)+'%'
      track.append(fill)
      value.className='scale-number'
      value.textContent=fmt(numbers[i])+' '+unit
      row.append(title,track,value)
      return row
    })
    read('rows').replaceChildren(...lines)
  }
  for(const input of root.querySelectorAll('select'))input.addEventListener('change',render)
  render()
})()
