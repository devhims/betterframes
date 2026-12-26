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
  "analysis-budget-to-activity-badge": [
    {
      "kind": "brightness",
      "name": "Reviewed detail at frame 49",
      "frames": [
        49
      ],
      "rect": [
        960,
        450,
        120,
        90
      ],
      "target": [
        227.335
      ],
      "tolerance": 1.2
    },
    {
      "kind": "brightness",
      "name": "Reviewed detail at frame 106",
      "frames": [
        106
      ],
      "rect": [
        1080,
        90,
        120,
        90
      ],
      "target": [
        227.441
      ],
      "tolerance": 1.2
    },
    {
      "kind": "brightness",
      "name": "Reviewed detail at frame 158",
      "frames": [
        158
      ],
      "rect": [
        1080,
        90,
        120,
        90
      ],
      "target": [
        253.59
      ],
      "tolerance": 1.2
    }
  ],
  "night-surface-to-deeper-black": [
    {
      "kind": "brightness",
      "name": "Reviewed detail at frame 24",
      "frames": [
        24
      ],
      "rect": [
        600,
        990,
        120,
        90
      ],
      "target": [
        39.0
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
        1200,
        810,
        120,
        90
      ],
      "target": [
        129.579
      ],
      "tolerance": 1.2
    },
    {
      "kind": "brightness",
      "name": "Reviewed detail at frame 110",
      "frames": [
        110
      ],
      "rect": [
        960,
        450,
        120,
        90
      ],
      "target": [
        26.315
      ],
      "tolerance": 1.2
    }
  ],
  "resize-controls-into-quick-panel": [
    {
      "kind": "brightness",
      "name": "Reviewed detail at frame 0",
      "frames": [
        0
      ],
      "rect": [
        0,
        0,
        120,
        90
      ],
      "target": [
        250.0
      ],
      "tolerance": 1.2
    },
    {
      "kind": "brightness",
      "name": "Reviewed detail at frame 119",
      "frames": [
        119
      ],
      "rect": [
        960,
        450,
        120,
        90
      ],
      "target": [
        231.016
      ],
      "tolerance": 1.2
    },
    {
      "kind": "brightness",
      "name": "Reviewed detail at frame 160",
      "frames": [
        160
      ],
      "rect": [
        1080,
        450,
        120,
        90
      ],
      "target": [
        227.423
      ],
      "tolerance": 1.2
    }
  ],
  "selected-swatch-to-tonal-scale": [
    {
      "kind": "brightness",
      "name": "Reviewed detail at frame 0",
      "frames": [
        0
      ],
      "rect": [
        0,
        0,
        120,
        90
      ],
      "target": [
        253.0
      ],
      "tolerance": 1.2
    },
    {
      "kind": "brightness",
      "name": "Reviewed detail at frame 64",
      "frames": [
        64
      ],
      "rect": [
        1080,
        540,
        120,
        90
      ],
      "target": [
        225.295
      ],
      "tolerance": 1.2
    },
    {
      "kind": "brightness",
      "name": "Reviewed detail at frame 121",
      "frames": [
        121
      ],
      "rect": [
        1200,
        450,
        120,
        90
      ],
      "target": [
        99.731
      ],
      "tolerance": 1.2
    }
  ],
  "usage-line-to-share-steps": [
    {
      "kind": "brightness",
      "name": "Reviewed detail at frame 18",
      "frames": [
        18
      ],
      "rect": [
        720,
        720,
        120,
        90
      ],
      "target": [
        219.131
      ],
      "tolerance": 1.2
    },
    {
      "kind": "brightness",
      "name": "Reviewed detail at frame 52",
      "frames": [
        52
      ],
      "rect": [
        840,
        180,
        120,
        90
      ],
      "target": [
        177.801
      ],
      "tolerance": 1.2
    },
    {
      "kind": "brightness",
      "name": "Reviewed detail at frame 107",
      "frames": [
        107
      ],
      "rect": [
        840,
        270,
        120,
        90
      ],
      "target": [
        182.339
      ],
      "tolerance": 1.2
    }
  ],
  "wire-digits-to-docked-readout": [
    {
      "kind": "brightness",
      "name": "Reviewed detail at frame 50",
      "frames": [
        50
      ],
      "rect": [
        1200,
        630,
        120,
        90
      ],
      "target": [
        24.083
      ],
      "tolerance": 1.2
    },
    {
      "kind": "brightness",
      "name": "Reviewed detail at frame 111",
      "frames": [
        111
      ],
      "rect": [
        1320,
        630,
        120,
        90
      ],
      "target": [
        22.38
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
