import type {NextConfig} from 'next';
import {catalogMedia} from './lib/preview-media.ts';
import {PHASE_DEVELOPMENT_SERVER} from 'next/constants.js';

const config = (phase: string): NextConfig => ({
  ...(phase !== PHASE_DEVELOPMENT_SERVER && {output:'export'}),
  ...(phase === PHASE_DEVELOPMENT_SERVER && {
    rewrites: async () => ({beforeFiles:[], afterFiles:[{
      source:'/api/film-tracker/', destination:'https://api.betterframes.dev/api/film-tracker/',
    }], fallback:[{
      source:'/r/:id([a-z0-9-]+).json', destination:'https://media.betterframes.dev/r/:id.json',
    }]}),
    redirects: async () => Object.entries(catalogMedia).map(([source,record]) => ({
      source, destination:record.url, permanent:false,
    })),
  }),
  trailingSlash: true,
  devIndicators: false,
});

export default config;
