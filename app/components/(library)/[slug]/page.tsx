import {readFile} from 'node:fs/promises';
import {join} from 'node:path';
import {notFound} from 'next/navigation';
import Link from 'next/link';
import {ChevronLeft, ChevronRight} from 'lucide-react';
import registry from '../../../../public/registry/index.json';
import type {ComponentAPI} from '../../../../lib/catalog-types';
import ComponentDetail from '../component-detail';
import {detailPoster} from '../../../../lib/preview-media.ts';
import styles from '../detail.module.css';

export const dynamicParams = false;
export const generateStaticParams = () => registry.components.map(({id}) => ({slug:id}));

export async function generateMetadata({params}: PageProps<'/components/[slug]'>) {
  const {slug} = await params;
  const item = registry.components.find(item => item.id === slug);
  if (!item) notFound();
  return {title:item.name, description:item.description};
}

export default async function Page({params}: PageProps<'/components/[slug]'>) {
  const {slug} = await params;
  const index = registry.components.findIndex(item => item.id === slug);
  const item = registry.components[index];
  if (!item) notFound();
  const manifest = item.tier === 'pro' ? 'data/pro-component-api.json' : '.private/free-component-api.json';
  const api = JSON.parse(await readFile(join(process.cwd(), manifest), 'utf8'))[slug] as ComponentAPI;
  const previous = registry.components[index - 1], next = registry.components[index + 1];
  return <article className={styles.page}>
    <ComponentDetail key={slug} item={{...item, poster:detailPoster(item.poster)}} api={api}/>
    <nav className={styles.neighbors} aria-label="Adjacent components">
      {previous && <Link href={previous.preview}><ChevronLeft/><span><small>Previous component</small>{previous.name}</span></Link>}
      {next && <Link href={next.preview} rel="next"><span><small>Next component</small>{next.name}</span><ChevronRight/></Link>}
    </nav>
  </article>;
}
