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
  // "… Rebuilt from Wix Harmony by Wix." The film credit tells people where the shot comes from.
  const film = item.source?.film, company = item.source?.company;
  const credit = !film ? '' : item.edition === 'Source-themed primitive' ? ` Inspired by ${film}.`
    : ` Rebuilt from ${film}${company && !film.toLowerCase().includes(company.toLowerCase()) ? ' by ' + company : ''}.`;
  return {title:item.name, description:item.description + credit};
}

export default async function Page({params}: PageProps<'/components/[slug]'>) {
  const {slug} = await params;
  const index = registry.components.findIndex(item => item.id === slug);
  const item = registry.components[index];
  if (!item) notFound();
  // Pro pages are preview-only until Pro launches, so none of their props or files reach the browser.
  const api:ComponentAPI = item.tier === 'pro' ? {props:{}, dependencies:[], fileCount:0, prepare:false}
    : JSON.parse(await readFile(join(process.cwd(), '.private/free-component-api.json'), 'utf8'))[slug];
  const previous = registry.components[index - 1], next = registry.components[index + 1];
  return <article className={styles.page}>
    <ComponentDetail key={slug} item={{...item, poster:detailPoster(item.poster)}} api={api}/>
    <nav className={styles.neighbors} aria-label="Adjacent components">
      {previous && <Link href={previous.preview}><ChevronLeft/><span><small>Previous component</small>{previous.name}</span></Link>}
      {next && <Link href={next.preview} rel="next"><span><small>Next component</small>{next.name}</span><ChevronRight/></Link>}
    </nav>
  </article>;
}
