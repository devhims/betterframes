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
  "hand-marked-lesson-headline": [
    {
      "kind": "brightness",
      "name": "Reviewed detail at frame 19",
      "frames": [
        19
      ],
      "rect": [
        1680,
        810,
        120,
        90
      ],
      "target": [
        200.985
      ],
      "tolerance": 1.2
    },
    {
      "kind": "brightness",
      "name": "Reviewed detail at frame 20",
      "frames": [
        20
      ],
      "rect": [
        1680,
        810,
        120,
        90
      ],
      "target": [
        200.816
      ],
      "tolerance": 1.2
    },
    {
      "kind": "brightness",
      "name": "Reviewed detail at frame 56",
      "frames": [
        56
      ],
      "rect": [
        120,
        900,
        120,
        90
      ],
      "target": [
        207.394
      ],
      "tolerance": 1.2
    }
  ],
  "prismatic-study-margins": [
    {
      "kind": "brightness",
      "name": "Reviewed detail at frame 519",
      "frames": [
        519
      ],
      "rect": [
        0,
        540,
        120,
        90
      ],
      "target": [
        180.06
      ],
      "tolerance": 1.2
    },
    {
      "kind": "brightness",
      "name": "Reviewed detail at frame 544",
      "frames": [
        544
      ],
      "rect": [
        120,
        540,
        120,
        90
      ],
      "target": [
        181.158
      ],
      "tolerance": 1.2
    }
  ],
  "quiz-answer-to-teach-back": [
    {
      "kind": "brightness",
      "name": "Reviewed detail at frame 88",
      "frames": [
        88
      ],
      "rect": [
        600,
        270,
        120,
        90
      ],
      "target": [
        214.367
      ],
      "tolerance": 1.2
    },
    {
      "kind": "brightness",
      "name": "Reviewed detail at frame 194",
      "frames": [
        194
      ],
      "rect": [
        1440,
        900,
        120,
        90
      ],
      "target": [
        194.091
      ],
      "tolerance": 1.2
    },
    {
      "kind": "brightness",
      "name": "Reviewed detail at frame 226",
      "frames": [
        226
      ],
      "rect": [
        360,
        450,
        120,
        90
      ],
      "target": [
        199.822
      ],
      "tolerance": 1.2
    }
  ],
  "tool-choice-to-opening-book": [
    {
      "kind": "brightness",
      "name": "Reviewed detail at frame 19",
      "frames": [
        19
      ],
      "rect": [
        720,
        720,
        120,
        90
      ],
      "target": [
        228.692
      ],
      "tolerance": 1.2
    },
    {
      "kind": "brightness",
      "name": "Reviewed detail at frame 65",
      "frames": [
        65
      ],
      "rect": [
        960,
        540,
        120,
        90
      ],
      "target": [
        217.591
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
        840,
        540,
        120,
        90
      ],
      "target": [
        168.709
      ],
      "tolerance": 1.2
    }
  ],
  "topic-to-personal-example": [
    {
      "kind": "brightness",
      "name": "Reviewed detail at frame 128",
      "frames": [
        128
      ],
      "rect": [
        360,
        180,
        120,
        90
      ],
      "target": [
        200.468
      ],
      "tolerance": 1.2
    },
    {
      "kind": "brightness",
      "name": "Reviewed detail at frame 155",
      "frames": [
        155
      ],
      "rect": [
        360,
        90,
        120,
        90
      ],
      "target": [
        188.033
      ],
      "tolerance": 1.2
    },
    {
      "kind": "brightness",
      "name": "Reviewed detail at frame 385",
      "frames": [
        385
      ],
      "rect": [
        360,
        90,
        120,
        90
      ],
      "target": [
        191.863
      ],
      "tolerance": 1.2
    }
  ],
  "worksheet-to-guided-calculation": [
    {
      "kind": "brightness",
      "name": "Reviewed detail at frame 7",
      "frames": [
        7
      ],
      "rect": [
        1320,
        90,
        120,
        90
      ],
      "target": [
        252.273
      ],
      "tolerance": 1.2
    },
    {
      "kind": "brightness",
      "name": "Reviewed detail at frame 262",
      "frames": [
        262
      ],
      "rect": [
        480,
        270,
        120,
        90
      ],
      "target": [
        230.902
      ],
      "tolerance": 1.2
    },
    {
      "kind": "brightness",
      "name": "Reviewed detail at frame 604",
      "frames": [
        604
      ],
      "rect": [
        360,
        540,
        120,
        90
      ],
      "target": [
        199.822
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
