'use client';

export default function PreviewDownload({url, filename}) {
  async function download(event) {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    try {
      const response = await fetch(url);
      if (!response.ok) throw Error('Preview unavailable');
      const blob = URL.createObjectURL(await response.blob());
      const link = document.createElement('a');
      link.href = blob;
      link.download = filename;
      link.click();
      setTimeout(() => URL.revokeObjectURL(blob), 60000);
    } catch {
      window.location.assign(url);
    }
  }
  return <a href={url} download={filename} onClick={download}>Download preview</a>;
}
