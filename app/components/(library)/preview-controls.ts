export type PreviewValues = Record<string,string | number>;
type Field =
  | {key:string; label:string; type:'text' | 'color'; initial:string}
  | {key:string; label:string; type:'range'; initial:number; min:number; max:number};

export interface PreviewLayout {
  fields:Field[];
  tile:[number,number,number,number];
  rect:[number,number,number,number];
  tint?:string;
  scale?:{key:string; base:number};
  line?:{cues:number[]; size:number; width:number; x:number; drift?:[number,number]; baseline:number;
    tracking:number; ink?:string; caretUntil?:number; caretHeight?:number; caretGap?:number};
}

export const hasPlayground = (id:string) => ['orb-greeting','liquid-orb','gradient-type-panel'].includes(id);
