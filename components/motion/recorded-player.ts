// Match the live player's seek and ready messages for recorded Pro comparisons.
export async function playRecording(id: string, params: URLSearchParams, record: {
  fps: number;
  clip: string;
  presets?: Record<string, string>;
}) {
  const video = document.createElement('video');
  video.muted = true;
  video.playsInline = true;
  video.style.width = '100%';
  const root = document.querySelector('#root');
  if (!root) throw new Error('Missing preview root');
  root.append(video);
  const presets = params.get('presets') === '1' ? record.presets : undefined;
  const defaultClip = presets ? Object.values(presets)[0] : record.clip;
  let clip: string | undefined;
  let frame = Number(params.get('frame')) || 0;
  function seek(next: number, props: Record<string,unknown> = {}) {
    frame = Math.max(0, next);
    const src = (typeof props.preset === 'string' && presets?.[props.preset]) || defaultClip;
    if (clip !== src) {
      clip = src;
      video.src = src;
    }
    if (video.readyState >= 1) video.currentTime = Math.min(frame / record.fps,video.duration);
  }
  const ready = () => parent.postMessage({type:'module-ready',id},location.origin);
  video.addEventListener('loadedmetadata', () => {
    video.currentTime = Math.min(frame / record.fps,video.duration);
    ready();
    if (params.has('loop')) { video.loop = true; video.play().catch(()=>{}); }
  });
  video.addEventListener('error', () => {
    const message = document.querySelector('#error');
    if (message) message.textContent = 'Could not load preview.';
  });
  window.addEventListener('message', event => {
    if (event.origin !== location.origin || event.source !== parent) return;
    if (event.data?.type === 'seek') seek(event.data.frame,event.data.props);
    if (event.data?.type === 'module-handshake' && video.readyState >= 1) ready();
  });
  window.seekComponent = seek;
  seek(frame);
}
