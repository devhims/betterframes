import {ArrowUpRight} from 'lucide-react';
import styles from './detail.module.css';

export const proAccountURL = 'https://api.betterframes.dev/pro/account';

// Shown on Pro component pages in place of installation and usage until Pro launches.
export default function ProAccess() {
  return <section id="pro-access" className={styles.section}>
    <div className={styles.sectionHead}><h2>Pro access</h2></div>
    <p>This is a Pro component. You can preview it here. Installation opens when Pro launches, soon.</p>
    <p>Create a free Better Frames account now, and it will be ready for Pro on launch day.</p>
    <a className={styles.smallButton + ' ' + styles.proSignup} href={proAccountURL}>Sign up for Better Frames <ArrowUpRight size={14}/></a>
  </section>;
}
