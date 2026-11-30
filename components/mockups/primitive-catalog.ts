import tiers from '../../data/component-tiers.json' with {type:'json'};
const releases: Record<string,string> = tiers;
export const components = [
  { slug: 'split-text', name: 'Split Letter Rise', category: 'Text', blurb: 'Letters lift from below the baseline in sequence, hold as a word, then fade upward.' },
  { slug: 'blur-in', name: 'Word Blur Reveal', category: 'Text', blurb: 'A short headline comes into focus one word at a time before blurring out again.' },
  { slug: 'typewriter', name: 'Looping Typewriter', category: 'Text', blurb: 'A monospace greeting types onto the screen beside a blinking caret, then resets for the next loop.' },
  { slug: 'number-ticker', name: 'Rolling Number Ticker', category: 'Text', blurb: 'Columns of digits roll vertically and stop on a formatted number with a fixed thousands separator.' },
  { slug: 'prompt-box', name: 'Prompt Input Loop', category: 'Interface', blurb: 'A launch brief types into a compact prompt field above its video settings and send control.' },
  { slug: 'cursor-click', name: 'Cursor Click Ripple', category: 'Interface', blurb: 'An arrow cursor moves onto a Publish button and triggers an expanding click ring.' },
  { slug: 'sliding-tab-indicator', name: 'Sliding Tab Indicator', category: 'Interface', pro: true, blurb: 'A pill-shaped selection indicator slides between three navigation tabs.' },
  { slug: 'card-fan', name: 'Fanning Card Stack', category: 'Layout', blurb: 'Three overlapping cards rotate outward from a stack to reveal a fan.' },
  { slug: 'stacked-panel-reveal', name: 'Stacked Panel Reveal', category: 'Layout', pro: true, blurb: 'The top panel lifts away from a layered stack to expose the card underneath.' },
  { slug: 'logo-marquee', name: 'Looping Logo Marquee', category: 'Layout', blurb: 'A horizontal row of geometric brand marks scrolls across the frame in a repeating loop.' },
  { slug: 'ribbon-path-draw', name: 'Ribbon Path Draw', category: 'Transitions', pro: true, blurb: 'A thick ribbon traces an S-shaped curve from one side of the frame to the other.' },
  { slug: 'mask-wipe', name: 'Before and After Mask Wipe', category: 'Transitions', blurb: 'A moving mask uncovers the second panel inside a rounded comparison frame.' },
  { slug: 'nested-frame-zoom', name: 'Nested Frame Zoom', category: 'Transitions', pro: true, blurb: 'A sequence of outlined frames scales toward the viewer in a looping camera push.' },
  { slug: 'light-sweep', name: 'Surface Light Sweep', category: 'Backgrounds', blurb: 'A band of light travels across a flat surface to create a passing reflection.' },
  { slug: 'perspective-device-tilt', name: 'Perspective Device Tilt', category: '3D', pro: true, blurb: 'A device mockup tilts in perspective, exposing its depth as it turns.' },
  { slug: 'collage-drop', name: 'Falling Card Collage', category: 'Collage', blurb: 'Three cutout cards drop in at staggered intervals and settle at different angles.' },
].map(item => ({...item, pro:releases[item.slug] ? releases[item.slug] === 'pro' : !!item.pro}));
