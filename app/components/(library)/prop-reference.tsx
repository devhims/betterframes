import type {ComponentAPI, DocumentedComponent} from '../../../lib/catalog-types';
import styles from './detail.module.css';

const hints:Record<string, string> = {
  cinematic:'Source-shot timing, content, and artwork overrides.', images:'Image overrides for the scene.',
  variant:'Selects the scene variation.', title:'Title displayed in the scene.', heading:'Heading displayed in the scene.',
  headline:'Main headline text.', prompt:'Text entered into the prompt field.', rows:'Rows displayed in the scene.',
  stagger:'Delay between successive item animations.', seed:'Seed for repeatable variation.', selectedIndex:'Index of the selected item.',
  startColor:'Color at the beginning of the transition.', endColor:'Color at the end of the transition.', label:'Displayed label.',
  frame:'Zero-based frame to render.', fps:'Playback rate in frames per second.', className:'CSS class on the root element.',
  style:'Inline styles on the root element.', preset:'Selects a named variation.', brand:'Palette and typography overrides.',
  content:'Text and content slots for this scene.', data:'Structured data used by the scene.', ink:'Foreground text color.',
  accent:'Accent color used for emphasis.', background:'Background fill.', timeScale:'Multiplier for the scene clock.',
  offsetSeconds:'Time offset in seconds.', assetBase:'Public path to the scene assets.', logoSrc:'URL of the logo image.',
  media:'Maps media slots to asset URLs.', embedded:'Renders within a parent scene.', reducedMotion:'Requests a reduced-motion rendering.',
};

function Value({text}: {text:string}) {
  if (text.length <= 74) return <code>{text}</code>;
  return <details><summary>View value</summary><pre>{text}</pre></details>;
}
export default function PropReference({item, api}: {item:DocumentedComponent; api:ComponentAPI}) {
  const defaults = {...item.defaults, frame:0} as Record<string, unknown>;
  if (api.props.timeScale) defaults.timeScale ??= 1;
  if (api.props.offsetSeconds) defaults.offsetSeconds ??= 0;
  const timingOrder = (name:string) => name === 'frame' ? 0 : name === 'fps' ? 1 : 2;
  const rows = Object.entries(api.props).sort(([a], [b]) => timingOrder(a) - timingOrder(b));
  return <section id="props" className={styles.section}>
    <div className={styles.sectionHead}><h2>Props</h2><small>React API</small></div>
    {rows.length === 0 ? <p>This component takes no props. Mount it directly and edit the installed source to customize it.</p> : <>
      <p>{api.required?.length ? 'Required props are marked below.' : 'All props are optional.'}{item.tier === 'pro' && ' The installed source includes the component defaults.'}</p>
      <div className={styles.tableWrap}><table><thead><tr><th scope="col">Prop</th><th scope="col">Type</th>{item.tier === 'free' && <th scope="col">Default</th>}</tr></thead>
        <tbody>{rows.map(([name, type]) => <tr key={name}><th scope="row"><code>{name}</code>{api.required?.includes(name) && <small>Required</small>}{hints[name] && <small>{hints[name]}</small>}</th>
          <td><Value text={type}/></td>{item.tier === 'free' && <td><Value text={Object.hasOwn(defaults, name) ? JSON.stringify(defaults[name], null, 2) : name === 'fps' ? 'Renderer default' : '—'}/></td>}</tr>)}</tbody>
      </table></div>
    </>}
  </section>;
}
