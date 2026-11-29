export interface SourcePackage {
  name:string;
  files:{path:string; content:string}[];
  docs?:string;
}

export function readSourcePackage(item:SourcePackage, id:string):SourcePackage {
  if (item?.name !== id || !Array.isArray(item.files) ||
    !item.files.every(file => typeof file?.path === 'string' && typeof file.content === 'string') ||
    !item.files.some(file => file.path === id + '.tsx')) throw Error('Choose the registry JSON for ' + id + '.');
  return item;
}

export async function installerSource(id:string):Promise<SourcePackage> {
  const response = await fetch('/r/' + id + '.json');
  if (!response.ok) throw Error('Could not load the source files. Try again.');
  return readSourcePackage(await response.json(), id);
}
