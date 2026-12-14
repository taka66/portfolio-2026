"""Create a beat-aligned MP3 loop from an ACE Music instrumental. Needs NumPy and ffmpeg."""
import sys
import subprocess as sp
import numpy as np

src, dst, target, bars = sys.argv[1:]
rate = 44100
raw = sp.check_output(['ffmpeg','-v','error','-i',src,'-ar',str(rate),'-ac','2','-f','f32le','-'])
x = np.frombuffer(raw, '<f4').reshape(-1, 2)
# Estimate the bar period using spectral flux, then refine at the longest
# available repeating phrase. Reject weak correlations instead of guessing.
mono = x.mean(axis=1)[::4]
windows = np.lib.stride_tricks.sliding_window_view(mono,1024)[::55]
spec = np.log1p(5*np.abs(np.fft.rfft(windows*np.hanning(1024))))
a = np.maximum(0,np.diff(spec,axis=0)).sum(axis=1)
a -= a.mean()
corr = np.correlate(a,a,'full')[len(a)-1:] / (a@a)
hop = 220
period = rate*240/float(target)
for size in (1,2,4,8):
    center = period*size/hop
    span = center*(.06 if size==1 else .01)
    lo,hi = round(center-span),round(center+span)
    peak = lo+np.argmax(corr[lo:hi+1])
    if corr[peak] < .08:
        if size==1: sys.exit('No stable beat detected. Keep the original for review.')
        break
    period = peak*hop/size
bpm = rate*240/period
if abs(bpm-round(bpm))<.1: bpm = round(bpm)
length = round(rate*240*int(bars)/bpm)
n = round(rate*.12)
def blend(left,right):
    phase = np.linspace(0,np.pi/2,len(left))[:,None]
    return left*np.cos(phase)+right*np.sin(phase)
if length == len(x):
    # The lounge's two eight-bar phrases share a turnaround. Bridge the
    # seam with a continuous excerpt, keeping all sixteen bars.
    m = length//2
    y = x.copy()
    y[-n:] = blend(x[-n:],x[m-n:m])
    y[:n] = blend(x[m:m+n],x[:n])
else:
    # Battle takes include extra bars. Select a pair with similar spectral
    # content, then crossfade on the same beat without shortening the loop.
    def cost(i):
        l,r = i//hop,(i+length)//hop
        return np.mean((spec[l-45:l+45]-spec[r-45:r+45])**2)
    if length+rate>len(x): sys.exit('Source too short for requested number of bars')
    k = min(range(rate//2,len(x)-length-rate//2,hop),key=cost)
    y = x[k:k+length].copy()
    y[:n] = blend(x[k+length:k+length+n],x[k:k+n])
print(f'{bpm:.2f} BPM, {bars} bars, {length/rate:.3f}s')
sp.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(rate),'-ac','2','-i','-','-af','loudnorm=I=-18:TP=-2:LRA=8','-ar',str(rate),'-b:a','160k',dst],input=y.astype('<f4').tobytes(),check=True)
