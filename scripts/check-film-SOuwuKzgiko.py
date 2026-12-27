"""Measure screen-space cues in decoded RGB frames. Python 3, NumPy and ffmpeg."""
import argparse
import json
import subprocess
from pathlib import Path
import numpy as np

def check_replacement(expected, recorded):
    """Allow unrelated effective defaults. Compare overridden fields exactly."""
    if not isinstance(expected, dict) or not expected or not isinstance(recorded, dict):
        raise ValueError("Replacement inputs and recorded values are required")
    def canonical(value):
        return json.dumps(value, sort_keys=True, allow_nan=False, separators=(',', ':'))
    missing = sorted(k for k in expected if k not in recorded or
                     canonical(expected[k]) != canonical(recorded[k]))
    if missing:
        raise ValueError("Replacement input mismatch in " + ", ".join(missing))
    return True

def check(cue, frames):
    kind=cue['kind']
    seq=cue['frames']
    x,y,w,h=cue['rect']
    if not seq or min(x,y)<0 or min(w,h)<1 or min(seq)<0:
        raise ValueError('Invalid measurement region or frame')
    crops=[frames[k][y:y+h,x:x+w].astype(float) for k in seq]
    if any(a.shape!=(h,w,3) for a in crops):
        raise ValueError("Invalid measurement rectangle")
    values=[]
    for a in crops:
        if kind=='contrast':
            # Measure a known stroke and a nearby clean patch in the composite.
            # Both rectangles are in absolute delivery pixels.
            bx,by,bw,bh=cue['paper']
            if min(bx,by)<0 or min(bw,bh)<1:
                raise ValueError('Invalid paper sample')
            paper=frames[seq[len(values)]][by:by+bh,bx:bx+bw]
            if paper.shape!=(bh,bw,3):
                raise ValueError('Missing paper sample')
            def luminance(pixels):
                rgb=pixels.astype(float)/255
                linear=np.where(rgb<=.04045,rgb/12.92,((rgb+.055)/1.055)**2.4)
                return float(np.median(linear @ [.2126,.7152,.0722]))
            l,r=sorted((luminance(a),luminance(paper)))
            values.append((r+.05)/(l+.05))
        elif kind=='greenX':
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
    if kind=='contrast':
        minimum=float(cue['minimum'])
        if not 1 < minimum <= 21:
            raise ValueError('Invalid minimum contrast')
        return dict(name=cue['name'],frames=seq,values=values,minimum=minimum,
                    status='Pass' if min(values)>=minimum else 'Needs refinement')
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
  "attack-and-decay-caption": [
    {
      "kind": "brightness",
      "name": "Reviewed detail at frame 68",
      "frames": [
        68
      ],
      "rect": [
        600,
        540,
        120,
        90
      ],
      "target": [
        136.855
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
        240,
        540,
        120,
        90
      ],
      "target": [
        126.172
      ],
      "tolerance": 1.2
    },
    {
      "kind": "brightness",
      "name": "Reviewed detail at frame 236",
      "frames": [
        236
      ],
      "rect": [
        240,
        540,
        120,
        90
      ],
      "target": [
        125.204
      ],
      "tolerance": 1.2
    }
  ],
  "chord-scan-piano-roll": [
    {
      "kind": "brightness",
      "name": "Reviewed detail at frame 65",
      "frames": [
        65
      ],
      "rect": [
        720,
        810,
        120,
        90
      ],
      "target": [
        128.545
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
        720,
        810,
        120,
        90
      ],
      "target": [
        128.558
      ],
      "tolerance": 1.2
    },
    {
      "kind": "brightness",
      "name": "Reviewed detail at frame 210",
      "frames": [
        210
      ],
      "rect": [
        720,
        810,
        120,
        90
      ],
      "target": [
        127.803
      ],
      "tolerance": 1.2
    }
  ],
  "fluted-light-curtain": [
    {
      "kind": "brightness",
      "name": "Reviewed detail at frame 329",
      "frames": [
        329
      ],
      "rect": [
        1800,
        270,
        120,
        90
      ],
      "target": [
        108.478
      ],
      "tolerance": 1.2
    }
  ],
  "loop-recipe-to-arrangement": [
    {
      "kind": "brightness",
      "name": "Reviewed detail at frame 438",
      "frames": [
        438
      ],
      "rect": [
        1080,
        630,
        120,
        90
      ],
      "target": [
        95.986
      ],
      "tolerance": 1.2
    },
    {
      "kind": "brightness",
      "name": "Reviewed detail at frame 675",
      "frames": [
        675
      ],
      "rect": [
        1080,
        720,
        120,
        90
      ],
      "target": [
        105.022
      ],
      "tolerance": 1.2
    },
    {
      "kind": "brightness",
      "name": "Track controls",
      "frames": [
        438
      ],
      "rect": [
        1095,
        630,
        15,
        15
      ],
      "tolerance": 2,
      "target": [
        120.636
      ]
    }
  ],
  "remix-to-stem-lanes": [
    {
      "kind": "brightness",
      "name": "Reviewed detail at frame 60",
      "frames": [
        60
      ],
      "rect": [
        1200,
        360,
        120,
        90
      ],
      "target": [
        93.336
      ],
      "tolerance": 1.2
    },
    {
      "kind": "brightness",
      "name": "Reviewed detail at frame 75",
      "frames": [
        75
      ],
      "rect": [
        1320,
        360,
        120,
        90
      ],
      "target": [
        91.978
      ],
      "tolerance": 1.2
    },
    {
      "kind": "brightness",
      "name": "Reviewed detail at frame 181",
      "frames": [
        181
      ],
      "rect": [
        1440,
        540,
        120,
        90
      ],
      "target": [
        43.076
      ],
      "tolerance": 1.2
    }
  ],
  "sequencer-character-tiles": [
    {
      "kind": "brightness",
      "name": "Reviewed detail at frame 34",
      "frames": [
        34
      ],
      "rect": [
        1080,
        360,
        120,
        90
      ],
      "target": [
        99.326
      ],
      "tolerance": 1.2
    },
    {
      "kind": "brightness",
      "name": "Reviewed detail at frame 43",
      "frames": [
        43
      ],
      "rect": [
        960,
        810,
        120,
        90
      ],
      "target": [
        99.75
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
        1320,
        360,
        120,
        90
      ],
      "target": [
        99.305
      ],
      "tolerance": 1.2
    }
  ],
  "transient-envelope-audition": [
    {
      "kind": "brightness",
      "name": "Reviewed detail at frame 3",
      "frames": [
        3
      ],
      "rect": [
        1080,
        630,
        120,
        90
      ],
      "target": [
        59.667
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
        1440,
        630,
        120,
        90
      ],
      "target": [
        59.477
      ],
      "tolerance": 1.2
    },
    {
      "kind": "brightness",
      "name": "Reviewed detail at frame 228",
      "frames": [
        228
      ],
      "rect": [
        1440,
        630,
        120,
        90
      ],
      "target": [
        68.332
      ],
      "tolerance": 1.2
    },
    {
      "kind": "brightness",
      "name": "Dial rim",
      "frames": [
        107
      ],
      "rect": [
        1566,
        684,
        15,
        15
      ],
      "tolerance": 2,
      "target": [
        52.077
      ]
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
