'use client';
import { useEffect, useRef, useState } from 'react';
import { chapters, defaultCopy, drawBase44Frame, firstSourceFrame, fps, frameCount } from '../../../components/motion/base44/sequence.ts';
import { prepare } from '../../../components/motion/fluid/orb.mjs';
import styles from './player.module.css';
import Link from 'next/link';
import { Transport, usePlayback } from '../playback';

export default function Base44Player() {
  const canvas = useRef<HTMLCanvasElement | null>(null);
  const greeting = useRef<HTMLVideoElement | null>(null);
  const playback = usePlayback(frameCount, fps, chapters[0].hold);
  const { frame, seek } = playback;
  const [reply, setReply] = useState(defaultCopy.reply);
  const [prompt, setPrompt] = useState(defaultCopy.prompt);
  const [orbColor, setOrbColor] = useState('#ff8900');
  const [prepared, setPrepared] = useState(false);
  useEffect(() => { let active = true; prepare().then(ok => { if (active) setPrepared(ok); }); return () => { active = false; }; }, []);
  const chapter = chapters.filter(item => item.frame <= frame).at(-1) ?? chapters[0];

  useEffect(() => {
    const ctx = canvas.current?.getContext('2d');
    if (ctx) drawBase44Frame(ctx, frame, { copy: { reply, prompt }, orbColor });
  }, [frame, reply, prompt, orbColor, prepared]);

  useEffect(() => {
    const video = greeting.current;
    if (!video) return;
    const time = (firstSourceFrame + frame) / fps;
    if (!playback.playing || Math.abs(video.currentTime - time) > .12) video.currentTime = time;
    if (playback.playing) video.play().catch(() => {});
    else video.pause();
  }, [frame, playback.playing]);

  return <div className={'wrap ' + styles.study}>
    <Link className={styles.link} href="/components/">← Component library</Link>
    <h1>Base44 motion components</h1>
    <p>Three shots from <Link className={styles.inlineLink} href="/film/base44-superagent-study/">Lordy Visuals’ Base44 Superagent</Link>. Select a shot to inspect its hold frame.</p>
    <div className={styles.grid}>
      <section aria-label="Motion preview">
        {chapter === chapters[0] ? <video ref={greeting} className={styles.stage} muted playsInline
          aria-label="AI Orb Greeting animation preview" src="/reference-films/base44-superagent.mp4"
          onLoadedMetadata={e => {e.currentTarget.currentTime = (firstSourceFrame + frame) / fps;}}/>
          : <canvas ref={canvas} width="1280" height="720" className={styles.stage} role="img" aria-label={chapter.name + ' animation preview'} />}
        <Transport {...playback} />
      </section>
      <section className={styles.settings} aria-label="Component preview settings">
        <h2>Shots</h2>
        {chapters.map(item => <button key={item.frame} aria-pressed={chapter === item} onClick={() => seek(item.hold)}>{item.name}</button>)}
        <Link className={styles.link} href={'/components/' + chapter.id + '/'}>Use {chapter.name.toLowerCase()} →</Link>
        <label>Orb color<input type="color" value={orbColor} onChange={e => {setOrbColor(e.target.value);seek(chapters[1].hold);}}/></label>
        <label>Reply<input value={reply} onChange={e => {setReply(e.target.value);seek(chapters[1].hold);}}/></label>
        <label>Prompt<input value={prompt} onChange={e => {setPrompt(e.target.value);seek(chapters[2].hold);}}/></label>
      </section>
    </div>
  </div>;
}
