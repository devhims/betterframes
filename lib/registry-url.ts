// Free components install straight from their registry JSON, so no components.json entry is needed.
// The URL points at the registry Worker on media.betterframes.dev directly. betterframes.dev/r/*
// still proxies there through Vercel for components.json files that already use it, but that path
// adds a redirect and a proxy hop that occasionally stall installs.
export const freeRegistryUrl = (id: string) => 'https://media.betterframes.dev/r/' + id + '.json';
