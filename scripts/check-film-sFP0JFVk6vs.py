"""Measure screen-space cues in decoded RGB frames. Python 3, NumPy and ffmpeg."""
import argparse
import json
import subprocess
from pathlib import Path
import numpy as np

def check(cue, frames):
    kind=cue['kind']
    seq=cue['frames']
    x,y,w,h=cue['rect']
    crops=[frames[k][y:y+h,x:x+w].astype(float) for k in seq]
    if any(a.shape!=(h,w,3) for a in crops):
        raise ValueError("Invalid measurement rectangle")
    values=[]
    for a in crops:
        if kind=='greenX':
            r,g,b=a.transpose(2,0,1)
            weights=np.maximum(0,g-b-4)*((g-r)>33)
            values.append(x+float(np.average(np.arange(w),weights=weights.sum(0))) if weights.sum() else None)
        elif kind in ('headerWidth','headerTop'):
            mask=a.min(2)>cue.get('threshold',200)
            cols=(mask.mean(0)>.18) if kind=='headerWidth' else (mask.mean(1)>.5)
            steps=np.diff(np.r_[0,cols,0])
            runs=list(zip(np.flatnonzero(steps==1),np.flatnonzero(steps==-1)))
            l,r=max(runs,key=lambda lr:lr[1]-lr[0],default=(0,0))
            values.append(int(r-l if kind=='headerWidth' else y+l) if r>l else None)
        elif kind=='edgeStep':
            values.append(float(np.linalg.norm(np.diff(a.mean(0),axis=0),axis=1).max()))
        elif kind=='mean':
            values.append(float(a[:,:,cue['channel']].mean()))
        elif kind=='backtrack':
            # Compare every sampled position with the most advanced prior
            # position. Several small reversed steps accumulate into one fault.
            positions=[]
            for frame in crops:
                hits=np.flatnonzero((frame.min(2)>cue['threshold']).mean(0)>.17)
                if not hits.size: break
                positions.append(int(hits[-1]))
            if len(positions)!=len(crops):
                values=[None]
            else:
                direction=cue['direction']
                if direction not in [-1,1]: raise ValueError('Invalid direction')
                travel=direction*np.array(positions)
                values=[float((np.maximum.accumulate(travel)-travel).max())]
            break
        elif kind=='brightness':
            values.append(float(a.mean()))
        elif kind=='bandDip':
            # Local trough relative to equally sized strips on both sides.
            top,center,bottom=np.split(a,3,axis=0)
            values.append(max(0.,float((top.mean()+bottom.mean())/2-center.mean())))
        elif kind=='change':
            factor=cue.get('areaFactor',1)
            if not isinstance(factor,int) or factor<1 or w%factor or h%factor:
                raise ValueError('areaFactor must divide both dimensions')
            if factor>1:
                crops=[a.reshape(h//factor,factor,w//factor,factor,3).mean((1,3)) for a in crops]
            for first,second in zip(crops,crops[1:]):
                values.append(float(abs(first-second).mean()))
            break
        elif kind=='wrap':
            values=[float(abs(crops[0]-crops[-1]).mean())]
            break
        else: raise ValueError(kind)
    target=cue['target']
    if not len(values)==len(target) or not values: raise ValueError("Missing cue targets")
    passed=all(v is not None and abs(v-t)<=cue['tolerance'] for v,t in zip(values,target))
    return {'name':cue['name'],'status':'Pass' if passed else 'Needs refinement','values':values,'frames':seq,'target':target}

def scan(path,cues):
    if not cues: raise ValueError('No measurements')
    needed=sorted({f for cue in cues for f in cue['frames']})
    if not needed or needed[0]<0: raise ValueError('Invalid frames')
    filt='select='+'+'.join('eq(n\\,'+str(f)+')' for f in needed)+',scale=1920:1080:flags=area'
    proc=subprocess.Popen(['ffmpeg','-v','error','-i',str(path),'-vf',filt,'-frames:v',str(len(needed)),'-fps_mode','passthrough','-an','-pix_fmt','rgb24','-f','rawvideo','-'],stdout=subprocess.PIPE)
    frames={}
    try:
        for i in needed:
            raw=proc.stdout.read(1920*1080*3)
            if len(raw)!=1920*1080*3: raise ValueError('Missing frame '+str(i))
            frames[i]=np.frombuffer(raw,np.uint8).reshape(1080,1920,3)
    finally:
        proc.stdout.close()
        proc.wait()
    if proc.returncode: raise RuntimeError('Decode failed')
    return [check(cue,frames) for cue in cues]

# Run with the directory containing <component-id>.mp4 or its hashed download.
if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('directory', type=Path)
    folder = parser.parse_args().directory
    cues = json.loads(r'''{
  "account-brief-to-personalized-deck": [
    {
      "kind": "brightness",
      "name": "Reviewed detail at frame 22",
      "frames": [
        22
      ],
      "rect": [
        1680,
        720,
        120,
        90
      ],
      "target": [
        211.75
      ],
      "tolerance": 1.2
    },
    {
      "kind": "brightness",
      "name": "Reviewed detail at frame 130",
      "frames": [
        130
      ],
      "rect": [
        480,
        540,
        120,
        90
      ],
      "target": [
        205.792
      ],
      "tolerance": 1.2
    },
    {
      "kind": "brightness",
      "name": "Reviewed detail at frame 204",
      "frames": [
        204
      ],
      "rect": [
        1320,
        180,
        120,
        90
      ],
      "target": [
        231.333
      ],
      "tolerance": 1.2
    }
  ],
  "brand-swatch-coordinate-grid": [
    {
      "kind": "brightness",
      "name": "Reviewed detail at frame 18",
      "frames": [
        18
      ],
      "rect": [
        1440,
        810,
        120,
        90
      ],
      "target": [
        159.063
      ],
      "tolerance": 1.2
    },
    {
      "kind": "brightness",
      "name": "Reviewed detail at frame 54",
      "frames": [
        54
      ],
      "rect": [
        600,
        810,
        120,
        90
      ],
      "target": [
        149.552
      ],
      "tolerance": 1.2
    },
    {
      "kind": "brightness",
      "name": "Reviewed detail at frame 55",
      "frames": [
        55
      ],
      "rect": [
        600,
        810,
        120,
        90
      ],
      "target": [
        149.508
      ],
      "tolerance": 1.2
    }
  ],
  "brief-to-branded-slide-rail": [
    {
      "kind": "brightness",
      "name": "Reviewed detail at frame 5",
      "frames": [
        5
      ],
      "rect": [
        1200,
        450,
        120,
        90
      ],
      "target": [
        253.556
      ],
      "tolerance": 1.2
    },
    {
      "kind": "brightness",
      "name": "Reviewed detail at frame 132",
      "frames": [
        132
      ],
      "rect": [
        0,
        360,
        120,
        90
      ],
      "target": [
        41.997
      ],
      "tolerance": 1.2
    },
    {
      "kind": "brightness",
      "name": "Reviewed detail at frame 146",
      "frames": [
        146
      ],
      "rect": [
        120,
        360,
        120,
        90
      ],
      "target": [
        44.165
      ],
      "tolerance": 1.2
    }
  ],
  "feature-chapter-tile-boards": [
    {
      "kind": "brightness",
      "name": "Reviewed detail at frame 34",
      "frames": [
        34
      ],
      "rect": [
        1800,
        180,
        120,
        90
      ],
      "target": [
        244.324
      ],
      "tolerance": 1.2
    },
    {
      "kind": "brightness",
      "name": "Reviewed detail at frame 112",
      "frames": [
        112
      ],
      "rect": [
        720,
        90,
        120,
        90
      ],
      "target": [
        41.333
      ],
      "tolerance": 1.2
    },
    {
      "kind": "brightness",
      "name": "Reviewed detail at frame 183",
      "frames": [
        183
      ],
      "rect": [
        1560,
        270,
        120,
        90
      ],
      "target": [
        244.334
      ],
      "tolerance": 1.2
    }
  ],
  "one-message-across-deck-themes": [
    {
      "kind": "brightness",
      "name": "Reviewed detail at frame 53",
      "frames": [
        53
      ],
      "rect": [
        1200,
        540,
        120,
        90
      ],
      "target": [
        182.68
      ],
      "tolerance": 1.2
    },
    {
      "kind": "brightness",
      "name": "Reviewed detail at frame 94",
      "frames": [
        94
      ],
      "rect": [
        1560,
        540,
        120,
        90
      ],
      "target": [
        174.119
      ],
      "tolerance": 1.2
    },
    {
      "kind": "brightness",
      "name": "Reviewed detail at frame 113",
      "frames": [
        113
      ],
      "rect": [
        0,
        540,
        120,
        90
      ],
      "target": [
        171.581
      ],
      "tolerance": 1.2
    }
  ],
  "selection-to-bold-toolbar": [
    {
      "kind": "brightness",
      "name": "Reviewed detail at frame 0",
      "frames": [
        0
      ],
      "rect": [
        0,
        450,
        120,
        90
      ],
      "target": [
        125.066
      ],
      "tolerance": 1.2
    },
    {
      "kind": "brightness",
      "name": "Reviewed detail at frame 40",
      "frames": [
        40
      ],
      "rect": [
        1080,
        990,
        120,
        90
      ],
      "target": [
        145.276
      ],
      "tolerance": 1.2
    },
    {
      "kind": "brightness",
      "name": "Reviewed detail at frame 48",
      "frames": [
        48
      ],
      "rect": [
        1080,
        990,
        120,
        90
      ],
      "target": [
        145.276
      ],
      "tolerance": 1.2
    }
  ]
}''')
    results = {}
    for name, rules in cues.items():
        paths = list(folder.glob(name + '.*mp4'))
        if len(paths) != 1:
            raise ValueError('Expected one preview for ' + name)
        results[name] = scan(paths[0], rules)
    print(json.dumps(results, indent=2))
    raise SystemExit(int(any(r['status'] != 'Pass' for checks in results.values() for r in checks)))
