// Match the live player's seek and ready messages for recorded Pro comparisons.
export async function playRecording(id, params, record) {
  const video = document.createElement('video');
  video.muted = true;
  video.playsInline = true;
  video.style.width = '100%';
  document.querySelector('#root').append(video);
  const presets = params.get('presets') === '1' ? record.presets : undefined;
  const defaultClip = presets ? Object.values(presets)[0] : record.clip;
  let clip;
  let frame = Number(params.get('frame')) || 0;
  function seek(next, props = {}) {
    frame = Math.max(0, next);
    const src = presets?.[props.preset] || defaultClip;
    if (clip !== src) {
      clip = src;
      video.src = src;
    }
    if (video.readyState >= 1) video.currentTime = Math.min(frame / record.fps,video.duration);
  }
  const ready = () => parent.postMessage({type:'study-ready',id},location.origin);
  video.addEventListener('loadedmetadata', () => {
    video.currentTime = Math.min(frame / record.fps,video.duration);
    ready();
    if (params.has('loop')) { video.loop = true; video.play().catch(()=>{}); }
  });
  video.addEventListener('error', () => {document.querySelector('#error').textContent = 'Could not load preview.';});
  window.addEventListener('message', event => {
    if (event.origin !== location.origin || event.source !== parent) return;
    if (event.data?.type === 'seek') seek(event.data.frame,event.data.props);
    if (event.data?.type === 'study-handshake' && video.readyState >= 1) ready();
  });
  window.seekComponent = seek;
  seek(frame);
}
