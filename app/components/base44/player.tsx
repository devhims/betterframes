'use client';
import { useEffect, useRef, useState } from 'react';
import { chapters, drawBase44Frame, fps, frameCount } from '../../../components/motion/base44/sequence.ts';
import {loadScene, type MotionScene} from '../../../components/motion/scenes/index.ts';
import { publishedPreview } from '../../../lib/preview-media.ts';
import styles from './player.module.css';
import Link from 'next/link';
import { Transport, usePlayback } from '../playback';

export default function Base44Player() {
  const canvas = useRef<HTMLCanvasElement | null>(null);
  const greeting = useRef<HTMLVideoElement | null>(null);
  const playback = usePlayback(frameCount, fps, chapters[0].hold);
  const { frame, seek } = playback;
  const [reply, setReply] = useState('Let’s go with Lordy!');
  const [prompt, setPrompt] = useState('Connect with Slack');
  const [orbColor, setOrbColor] = useState('#ff8900');
  const chapter = chapters.filter(item => item.frame <= frame).at(-1) ?? chapters[0];
  const [shot, setShot] = useState<MotionScene | null>(null);
  useEffect(() => {
    let active = true;
    if (chapter.editable) loadScene(chapter.id).then(async scene => {
      await scene.prepare?.();
      if (active) setShot(scene);
    }).catch(() => { if (active) setShot(null); });
    return () => { active = false; };
  }, [chapter]);
  const editable = chapter.editable && shot?.component.id === chapter.id;
  useEffect(() => {
    const ctx = canvas.current?.getContext('2d');
    if (ctx && editable && shot) drawBase44Frame(ctx, shot, (frame-chapter.frame)/fps, reply, prompt, orbColor);
  }, [chapter, editable, shot, frame, reply, prompt, orbColor]);

  useEffect(() => {
    const video = greeting.current;
    if (!video) return;
    const time = (frame - chapter.frame) / fps;
    if (!playback.playing || Math.abs(video.currentTime - time) > .12) video.currentTime = time;
    if (playback.playing) video.play().catch(() => {});
    else video.pause();
  }, [chapter.frame, frame, playback.playing, editable]);

  return <div className={'wrap ' + styles.study}>
    <Link className={styles.link} href="/components/">← Component library</Link>
    <h1>Base44 motion components</h1>
    <p>Three shots from <Link className={styles.inlineLink} href="/film/base44-superagent-study/">Lordy Visuals’ Base44 Superagent</Link>. Select a shot to inspect its hold frame.</p>
    <div className={styles.grid}>
      <section aria-label="Motion preview">
        {!editable ? <video key={chapter.id} ref={greeting} className={styles.stage} muted playsInline
          aria-label={chapter.name + ' animation preview'} src={publishedPreview('/component-previews/' + chapter.id + '.mp4')}
          onLoadedMetadata={e => {e.currentTarget.currentTime = (frame - chapter.frame) / fps;}}/>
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
