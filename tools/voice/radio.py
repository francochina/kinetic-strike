import numpy as np, subprocess, sys
from scipy.signal import butter, sosfilt
R=44100; rng=np.random.default_rng(7)
def load(f): return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-ac','1','-ar',str(R),'-f','f32le','-'],capture_output=True,check=True).stdout,np.float32).astype(float)
def bp(x,a,b,n=4): return sosfilt(butter(n,[a,b],'band',fs=R,output='sos'),x)
def rms(x): return np.sqrt((x**2).mean()+1e-12)
def noise(s,a=500,b=3200): x=bp(rng.standard_normal(int(s*R)+2000),a,b,2)[2000:]; return x/rms(x)
def fade(x,i=.003,o=.003):
    x=x.copy(); a,b=int(i*R),int(o*R); x[:a]*=np.linspace(0,1,a); x[-b:]*=np.linspace(1,0,b); return x
def sil(s): return np.zeros(int(s*R))
def beep(f,d,g=.2):
    t=np.arange(int(d*R))/R; return fade(np.tanh(1.6*np.sin(2*np.pi*f*t))*g)
def click(g=.5):
    n=int(.012*R); return bp(np.r_[rng.standard_normal(n)*np.exp(-np.arange(n)/(R*.002)),sil(.006)],600,3000,2)*g
def squelch(d,g): # the "kshh" when the transmit button is let go
    x=noise(d,700,3600); n=len(x); return fade(x*np.exp(-np.arange(n)/(R*d*.55)),.002,.02)*g
def voice(x,lo,hi,drive):
    x=bp(x,lo,hi); e=np.sqrt(np.convolve(x**2,np.ones(882)/882,'same'))+.012   # strong levelling like a radio
    x=x/e**.6; x/=np.percentile(abs(x),99.5); return np.tanh(x*drive)/np.tanh(drive)*.42
def make(f,style):
    x=load(f); th=np.where(abs(x)>.01)[0]; x=x[max(0,th[0]-400):th[-1]+1500]
    if style=='A':   # clicks and squelch
        v=voice(x,320,3300,1.8); st=.012; head=[click(),sil(.03),click(.4),squelch(.07,.10)]; tail=[click(),squelch(.20,.16)]
    if style=='B':   # tut-tut
        v=voice(x,350,3000,2.4); st=.020; tt=lambda f:[beep(f,.045),sil(.04),beep(f,.045)]
        head=[click(.35),*tt(1250),squelch(.06,.08)]; tail=[sil(.03),*tt(950),squelch(.20,.15)]
    if style=='C':   # battlefield
        v=voice(x,420,2600,4.5); st=.042; tt=lambda f:[beep(f,.045),sil(.04),beep(f,.045)]
        head=[squelch(.10,.18),*tt(1250),squelch(.06,.12)]; tail=[*tt(950),squelch(.32,.24)]
        n=len(v); g=np.ones(n)
        for _ in range(max(1,int(n/R*1.5))):
            i=rng.integers(0,n-2000); g[i:i+int(.022*R)]=.25
        v=v*np.convolve(g,np.ones(90)/90,'same')
    bed=noise(len(v)/R+.01)[:len(v)]*st
    cr=(rng.random(len(v))<(2 if style!='C' else 9)/R)*rng.uniform(-1,1,len(v)); bed+=bp(cr,500,3000,2)*2*st/.02
    H=np.concatenate(head); T=np.concatenate(tail)
    out=np.concatenate([H+noise(len(H)/R+.01)[:len(H)]*st*.6,v+bed,T]); return np.clip(out,-.95,.95),len(H)/R,len(T)/R
if __name__=='__main__':
    src=sys.argv[1:]
    for s,n in zip('ABC',['A clicks and static','B tut tut','C tut tut heavy static']):
        parts=[]
        for f in src:
            o,h,t=make(f,s); parts+=[o,sil(.7)]
        o=np.concatenate(parts); p=subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(R),'-ac','1','-i','-','-af','loudnorm=I=-16:TP=-1.5','-ar','44100','-b:a','128k',f'Radio {n}.mp3'],input=o.astype(np.float32).tobytes(),check=True)
        print(n,'lead-in %.2fs tail %.2fs total %.1fs peak %.2f'%(h,t,len(o)/R,abs(o).max()))
