async function load(url){
  const response=await fetch(url)
  if(!response.ok)throw Error('Cannot load the library')
  return response.arrayBuffer()
}

export async function execute(input,read=load){

  const groups=new Map(),skipped=[]
  const full=[]
  for(const [index,line] of input.log.split(/\r?\n/).entries()){
    if(!line.trim())continue
    let e
    try{e=JSON.parse(line)}catch{skipped.push(index+1);continue}
    if(e?.event!=='access'||!Number.isSafeInteger(e.worker_pid)||e.worker_pid<=0||
      !Number.isFinite(e.duration_ms)||e.duration_ms<0||
      !['complete','disconnect','error','rejected'].includes(e.outcome)||
      !(e.status===null||(Number.isInteger(e.status)&&e.status>=100&&e.status<=599))){
      skipped.push(index+1);continue
    }
    const pid=e.worker_pid
    if(!groups.has(pid))groups.set(pid,[])
    groups.get(pid).push(e)
    full.push(e)
  }
  if(!full.length)throw Error('No valid access events. Check the log format.')
  function summarize(worker,events){
    const sorted=events.map(e=>e.duration_ms).sort((a,b)=>a-b)
    const percentile=q=>sorted[Math.ceil(q*sorted.length)-1]
    return {worker,requests:events.length,p50_ms:percentile(.5),p95_ms:percentile(.95),
      slow:events.filter(e=>e.duration_ms>=input.slow).length,
      failures:events.filter(e=>e.status>=500||e.outcome==='error'||e.outcome==='rejected').length,
      disconnected:events.filter(e=>e.outcome==='disconnect').length}
  }
  const rows=Array.from(groups,([pid,events])=>summarize(pid,events))
  const total=summarize('all',full)
  return {stats:{Requests:total.requests,'P95 (ms)':total.p95_ms,Failures:total.failures,Skipped:skipped.length},
    rows:[total,...rows],report:{total,workers:rows,thresholdMs:input.slow,skippedLines:skipped},
    message:'Failures include rejected requests, application errors and HTTP 5xx. Disconnects are counted separately.'}
}
