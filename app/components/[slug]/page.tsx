import { notFound } from 'next/navigation';
import Link from 'next/link';
import registry from '../../../public/registry/index.json';
import ProPreview from './pro-preview';
import StudyPreview from './study-preview';
import ComponentPreview from './preview';
import ComponentTier from '../../../components/component-tier';
import styles from '../base44/player.module.css';

export const dynamicParams = false;
export const generateStaticParams = () => registry.components.map(({id})=>({slug:id}));

export async function generateMetadata({params}: PageProps<'/components/[slug]'>) {
  const { slug } = await params;
  const item = registry.components.find(item => item.id === slug);
  if (!item) notFound();
  return {title:item.name, description:item.description};
}

export default async function Page({params}: PageProps<'/components/[slug]'>) {
  const { slug } = await params;
  const item = registry.components.find(item => item.id === slug);
  if (!item) notFound();
  return <div className={'wrap ' + styles.study}>
    <Link className={styles.link} href="/components/">← Component library</Link>
    <div className={styles.componentHeading}><h1>{item.name}</h1><ComponentTier tier={item.tier} presets={item.presets}/></div>
    <p>{item.description}</p>
    {item.presetReview&&<p><a className={styles.link} href={item.presetReview}>Watch the presets in Field Notes Press</a></p>}
    {item.reuseReview && <p><a className={styles.link} href={item.reuseReview}>Watch this component in a new edit</a></p>}
    {item.tier === 'pro' ? <ProPreview key={slug} item={item}/> : item.format === 'react' ? <StudyPreview key={slug} item={item}/> : <ComponentPreview key={slug} id={slug} sources={item.sources} clip={item.clip} poster={item.poster} presets={item.presets}/>}
  </div>;
}
