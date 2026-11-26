import styles from '../app/components/base44/player.module.css';

export default function ComponentTier({tier,presets}: {tier:string; presets?: {tier?:string}[]}) {
  return <span className={styles.tier} data-tier={tier}>{presets?.some(p=>p.tier!==tier) ? 'Free & Pro' : tier === 'pro' ? 'Pro' : 'Free'}</span>;
}
