import type {NextConfig} from 'next';
import previewMedia from './data/preview-media.json' with {type:'json'};
import {PHASE_DEVELOPMENT_SERVER} from 'next/constants.js';

const config = (phase: string): NextConfig => ({
  ...(phase !== PHASE_DEVELOPMENT_SERVER && {output:'export'}),
  ...(phase === PHASE_DEVELOPMENT_SERVER && {
    redirects: async () => Object.entries(previewMedia).map(([source,record]) => ({
      source, destination:record.url, permanent:false,
    })),
  }),
  trailingSlash: true,
  devIndicators: false,
});

export default config;
