// Free components install straight from their registry JSON, so no components.json entry is needed.
// The URLs point at the registry Worker on media.betterframes.dev directly. betterframes.dev/r/*
// still proxies there through Vercel for components.json files that already use it, but that path
// adds a redirect and a proxy hop that occasionally stall installs.
export const freeRegistryTemplate = 'https://media.betterframes.dev/r/{name}.json';
export const freeRegistryUrl = (id: string) => freeRegistryTemplate.replace('{name}', id);
