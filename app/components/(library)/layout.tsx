import type {ReactNode} from 'react';
import registry from '../../../public/registry/index.json';
import LiquidPage from '../../../components/mockups/liquid/liquid-page';
import LibrarySidebar from './library-sidebar';
import styles from './detail.module.css';

const entries = registry.components.map(({id, name, category, tier}) => ({id, name, category, tier}));

export default function ComponentLayout({children}: {children:ReactNode}) {
  return <LiquidPage homepage softEntrance>
    <div className={styles.shell}>
      <LibrarySidebar entries={entries}/>
      {children}
    </div>
  </LiquidPage>;
}
