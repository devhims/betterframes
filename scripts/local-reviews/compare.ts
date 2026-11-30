// Bind one original film and one standalone module only while its comparison is open.
export function enableComparisons(root: HTMLElement) {
  let active;
  const click = event => {
    const trigger=event.target.closest('button[data-compare]');
    if(!trigger)return;
    if(active?.trigger===trigger){active.close();return;}
    active?.close();
    const {component,film,start,end,frames,fps}=JSON.parse(trigger.dataset.compare);
    const panel=document.createElement('section');
    panel.className='comparison';
    panel.innerHTML='<div class="pair"><figure><figcaption>Original film</figcaption><video muted playsinline preload="auto"></video></figure><figure><figcaption>Reusable component</figcaption><iframe title="Reusable component comparison"></iframe></figure></div><div class="controls"><button type="button" data-action="play">Play</button><button type="button" data-action="prev" aria-label="Previous frame">−1 frame</button><button type="button" data-action="next" aria-label="Next frame">+1 frame</button><input type="range" min="0" step="1" aria-label="Comparison frame"><output aria-live="off"></output></div><p role="status"></p>';
    trigger.parentElement.after(panel);trigger.setAttribute('aria-expanded','true');
    const video=panel.querySelector('video')!,iframe=panel.querySelector('iframe')!,slider=panel.querySelector('input')!,
      play=panel.querySelector<HTMLButtonElement>('[data-action=play]')!,info=panel.querySelector('output')!,status=panel.querySelector('[role=status]')!;
    let playing=false,ready=false,current=0,last=-1,token=0;
    // Retimed primitives traverse the verified film interval over their own frame count.
    const span=end-start,rate=span*fps/frames;
    slider.max=String(frames-1);
    function enableControls(){
      const loading=!ready || video.readyState<1;
      for(const control of panel.querySelectorAll<HTMLInputElement | HTMLButtonElement>('.controls button,.controls input'))control.disabled=loading;
      status.textContent=loading?'Loading comparison…':'';
    }
    enableControls();
    function display(n,force=false){
      current=Math.min(frames-1,Math.max(0,n));
      if(current===last&&!force)return;
      last=current;slider.value=String(current);
      info.textContent='Frame '+(current+1)+' / '+frames+' · '+(start+span*current/frames).toFixed(3)+' s';
      if(ready)iframe.contentWindow?.postMessage({type:'seek',frame:current},location.origin);
    }
    function pause(){
      playing=false;token++;video.pause();play.textContent='Play';
    }
    function seek(n){
      pause();display(n);video.currentTime=start+span*current/frames+.00001;
    }
    function arrive(e){
      if(e.origin===location.origin&&e.source===iframe.contentWindow&&e.data?.type==='module-ready'){
        ready=true;display(current,true);enableControls();
      }
    }
    window.addEventListener('message',arrive);
    iframe.src='/registry/modules/player.html#id='+encodeURIComponent(component);
    video.onloadedmetadata=()=>{seek(0);enableControls();};
    video.onerror=()=>{pause();status.textContent='The original film could not be loaded.'};
    video.onended=()=>{pause();seek(frames-1);play.textContent='Replay'};
    video.src=film;
    function tick(clock){
      if(!playing)return;
      if(clock>=end-1e-6 || video.ended){seek(frames-1);play.textContent='Replay';return;}
      display(Math.floor((clock-start)*frames/span+1e-4));
      const turn=token;
      // The display clock advances even if the source contains a single held frame.
      requestAnimationFrame(()=>{if(turn===token)tick(video.currentTime)});
    }
    play.onclick=async()=>{
      if(playing){pause();return;}
      if(current===frames-1)seek(0);
      try{
        if(!ready){status.textContent='The component is loading.';return;}
        status.textContent='';playing=true;play.textContent='Pause';const turn=++token;
        // Browser playback rates are bounded. Stepping remains exact for every duration.
        video.playbackRate=Math.max(.25,Math.min(4,rate));await video.play();
        if(turn===token)tick(video.currentTime);
      }catch(error){if(!(error instanceof Error) || error.name!=='AbortError'){pause();status.textContent='Playback failed. You can still step through the frames.';}}
    };
    slider.oninput=()=>seek(Number(slider.value));
    panel.querySelector<HTMLButtonElement>('[data-action=prev]')!.onclick=()=>seek(current-1);
    panel.querySelector<HTMLButtonElement>('[data-action=next]')!.onclick=()=>seek(current+1);
    active={trigger,close(){pause();window.removeEventListener('message',arrive);video.removeAttribute('src');video.load();panel.remove();trigger.setAttribute('aria-expanded','false');active=undefined;}};
    display(0,true);
  };
  root.addEventListener('click', click);
  return () => {
    root.removeEventListener('click', click);
    active?.close();
  };
}
