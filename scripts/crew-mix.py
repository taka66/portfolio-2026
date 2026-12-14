"""Arrange three ACE FLACs as drum-backed 16-bar loops and 6-second super cues.
Usage: python3 scripts/crew-mix.py [--set] OUTPUT MUNE.flac MEGU.flac TAI.flac
Requires numpy and ffmpeg. Outputs audition files only, never modifies sources.
"""
from pathlib import Path
import subprocess as sp
import sys
import numpy as np

RATE = 44100
rng = np.random.default_rng(6624)
pcm = ['-ar',str(RATE),'-ac','2','-f','f32le']

def decode(src):
    raw=sp.check_output(['ffmpeg','-v','error','-i',str(src),*pcm,'-'])
    return np.frombuffer(raw,'<f4').reshape(-1,2)

def grid(x, target):
    # Match a pulse train to attacks, then refine using the whole take.
    mono=x.mean(axis=1)[::4]
    frames=np.lib.stride_tricks.sliding_window_view(mono,512)[::44]
    spectrum=np.log1p(np.abs(np.fft.rfft(frames*np.hanning(512))))
    flux=np.maximum(0,np.diff(spectrum,axis=0)).sum(axis=1)
    flux=np.convolve(flux,np.hanning(11),'same')
    flux=np.minimum(flux,np.percentile(flux,98))
    def score(bpm):
        period=RATE*60/(176*bpm)
        beats=np.arange(int(len(flux)/period)-1)
        indices=(beats*period+np.arange(round(period))[:,None]).astype(int)
        sums=flux[indices].mean(axis=1)
        phase=sums.argmax()
        return sums[phase],bpm,phase*176
    best=max(score(b) for b in np.arange(target*.94,target*1.06,.05))
    strength,bpm,offset=best
    print(f'{bpm:.2f} BPM, onset contrast {strength/flux.mean():.2f}')
    if strength<flux.mean()*1.12:
        raise ValueError('Weak pulse. Check the take before exporting.')
    return bpm,offset

def stretch(x,ratio):
    data=sp.check_output(['ffmpeg','-v','error',*pcm,'-i','-','-af',f'atempo={ratio}',*pcm,'-'],
                         input=x.astype('<f4').tobytes())
    return np.frombuffer(data,'<f4').reshape(-1,2)

def percussion(x,bpm,hero,super_cue):
    beat=60/bpm
    # Centre the low end, pan the offbeat hats. All tails fit inside the cut.
    def hit(pos,sound,level,pan=0):
        i=round(pos*beat*RATE)
        wave=sound[:max(0,len(x)-i)]
        x[i:i+len(wave)]+=wave[:,None]*level*np.array([1-pan,1+pan])
    t=np.arange(int(RATE*.23))/RATE
    kick=np.sin(2*np.pi*(51*t+3.9*(1-np.exp(-44*t))))*np.exp(-17*t)
    noise=np.diff(rng.normal(size=len(t)+1))
    hat=noise*np.exp(-57*t)
    clap=(noise+.65*np.sin(2*np.pi*192*t))*np.exp(-28*t)
    for i in range(12 if super_cue else 64):
        if super_cue and hero=='tai' and i<2:
            continue
        if hero=='tai' or i%4 in (0,2):
            hit(i,kick,.34 if hero=='tai' else .22)
        if i%2:
            hit(i,clap,.061)
        hit(i+.5,hat,.031,(-1)**i*.45)
        if hero=='megu' and i%4==3:
            hit(i+.75,clap,.041,-.4)
        if hero=='mune' and i%4==1:
            hit(i+.75,kick,.14)
        if i%16==15 or (super_cue and i==9):
            for j in range(4):
                hit(i+j/4,clap,.02+.013*j,.18*j-.27)

def export(name,x):
    raw=x.astype('<f4').tobytes()
    sp.run(['ffmpeg','-v','error','-y',*pcm,'-i','-','-af',
            'loudnorm=I=-18:TP=-2:LRA=8','-ar',str(RATE),'-b:a','128k',str(name)],
           input=raw,check=True)
    check=decode(name)
    if abs(len(check)-len(x))>2 or not np.isfinite(check).all() or np.max(np.abs(check))>=1:
        raise ValueError(f'Invalid output: {name}')
    print(name.name,len(check)/RATE,'seconds, peak',round(float(np.max(np.abs(check))),3))

def arrange(dest,src,hero,bpm,target,live_set=False):
    x=decode(src)
    pulse,start=grid(x,target)
    x=x/max(.001,np.sqrt(np.mean(x*x)))*.125
    for cue in [False,True]:
        tempo=120 if cue and not live_set else bpm
        y=stretch(x[start:],tempo/pulse)
        beat=RATE*60/tempo
        n=6*RATE if cue else round(64*beat)
        starts=[round(i*beat) for i in range(4, int((len(y)-n)/beat),4)]
        if not starts:
            raise ValueError('Render a longer take')
        if cue:
            # Pick a loud solo, leaving two beats of silence before Tai’s drop.
            # Keep the loudest five seconds following Tai's one-second break.
            window=n-RATE if live_set and hero=='tai' else n
            i=max(starts,key=lambda j:np.mean(y[j:j+window]**2))
            z=y[i:i+n].copy()
            if hero=='tai':
                z[:RATE]=0
                z[RATE:]=y[i:i+n-RATE]
                z[RATE:RATE+256]*=np.linspace(0,1,256)[:,None]
            else:
                z[:256]*=np.linspace(0,1,256)[:,None]
        else:
            fade=round(.075*RATE)
            def cost(i):
                def spec(a):
                    return np.log1p(abs(np.fft.rfft(y[a-fade:a+fade].mean(axis=1))))
                seam=np.mean((spec(i)-spec(i+n))**2)
                if live_set and hero=='megu':
                    # Prefer a quiet opening and a crest near the end.
                    bar=round(4*beat)
                    quiet=np.mean(y[i:i+bar*3]**2)
                    crest=np.mean(y[i+bar*11:i+bar*15]**2)
                    return seam*(.5+quiet/max(crest,1e-8))
                return seam
            i=min(starts,key=cost)
            z=y[i:i+n].copy()
            phase=np.linspace(0,np.pi/2,fade)[:,None]
            z[-fade:]=z[-fade:]*np.cos(phase)+y[i-fade:i]*np.sin(phase)
        if live_set:
            if not cue and hero=='megu':
                # A gentle dynamic arc, with a one-bar return to the Rhodes.
                gain=np.interp(np.arange(n)/n*16,[0,4,8,12,15,16],
                               [.73,.76,.91,1.08,1.14,.73])
                z*=gain[:,None]
            if hero=='tai':
                # Preserve the generated kick and duck only slightly.
                phase=np.arange(n)%beat/beat
                z*=np.minimum(1,.82+phase*1.8)[:,None]
        elif hero=='tai':
            phase=np.arange(n)%beat/beat
            z*=np.minimum(1,.43+phase*2.4)[:,None]
        if not live_set:
            if hero=='megu':
                z=np.tanh(2.1*z)/1.8
            percussion(z,tempo,hero,cue)
        if cue:
            z[-6615:]*=np.linspace(1,0,6615)[:,None]
        export(dest/(hero+('-super' if cue else '')+'.mp3'),z)

def preview(dest):
    page = """<!doctype html><html lang="ja"><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>LAST CALL / CREW SET</title>
<style>
body{background:#130e20;color:#fff5db;font:16px system-ui;margin:32px auto;padding:0 18px;max-width:650px}
h1,h2{font-family:monospace;color:#ffd263}h2{border-top:1px solid #63546e;padding-top:20px}
audio{display:block;width:100%;margin:8px 0 14px}small{color:#5af5d6}
</style><h1>LAST CALL / CREW SET</h1>"""
    for hero,bpm,style in [('mune',160,'インディーパンク / オルタナ'),
                           ('megu',100,'スローステップ / ソウルポップ'),
                           ('tai',144,'フェスEDM')]:
        page+=f'<h2>{hero.title()} · {bpm} BPM</h2><small>{style}</small>'
        page+=f'<p>通常戦（ループ）</p><audio controls loop src="{hero}.mp3"></audio>'
        page+=f'超必殺技（6秒）<audio controls src="{hero}-super.mp3"></audio>'
    page+="""<script>document.addEventListener('play',e=>{
      document.querySelectorAll('audio').forEach(a=>{if(a!==e.target)a.pause()})
    },true)</script></html>"""
    (dest/'index.html').write_text(page,encoding='utf-8')

if __name__=='__main__':
    live_set=sys.argv[1]=='--set'
    out,mune,megu,tai=sys.argv[2 if live_set else 1:]
    dest=Path(out)
    dest.mkdir(exist_ok=True,parents=True)
    tempos=(160,100,144) if live_set else (116,136,144)
    for src,hero,bpm in zip((mune,megu,tai),('mune','megu','tai'),tempos):
        arrange(dest,src,hero,bpm,bpm,live_set)
    if live_set:
        preview(dest)
