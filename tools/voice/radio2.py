from radio import *
def soft(f,d,g):  # rounded sine, no edge
    t=np.arange(int(d*R))/R; return fade(np.sin(2*np.pi*f*t)*g,.012,.018)
def sync(d,g):    # encrypted radio handshake: a very short, band-limited data burst
    n=int(d*R); b=np.repeat(rng.integers(0,2,n//18+1)*2-1,18)[:n].astype(float); return fade(bp(b,700,2400,2)*g,.006,.012)
def make2(f,s):
    x=load(f); th=np.where(abs(x)>.01)[0]; x=x[max(0,th[0]-400):th[-1]+1500]
    v=voice(x,350,3000,2.4); st=.020
    if s=='B1': H=[click(.25),soft(820,.085,.085),sil(.025),squelch(.05,.05)]; T=[click(.25),squelch(.20,.13)]
    if s=='B2': H=[click(.25),sync(.06,.07),soft(820,.075,.08),squelch(.05,.05)]; T=[click(.25),sync(.045,.05),squelch(.18,.12)]
    if s=='B3': H=[click(.25),soft(640,.05,.085),sil(.035),soft(640,.05,.085),squelch(.05,.05)]; T=[sil(.02),soft(520,.05,.07),sil(.035),soft(520,.05,.07),squelch(.18,.12)]
    bed=noise(len(v)/R+.01)[:len(v)]*st; cr=(rng.random(len(v))<2/R)*rng.uniform(-1,1,len(v)); bed+=bp(cr,500,3000,2)*2
    H,T=np.concatenate(H),np.concatenate(T)
    return np.concatenate([H+noise(len(H)/R+.01)[:len(H)]*st*.6,v+bed,T]).clip(-.95,.95),len(H)/R
if __name__=="__main__":
    src=[f'/home/claude/kinetic-strike/public/vo/CMD-{i}.mp3' for i in('08','22','23')]
    for s,n in(('B1','B1 one soft beep'),('B2','B2 encrypted'),('B3','B3 soft tut tut')):
        o=[]
        for f in src: a,h=make2(f,s); o+=[a,sil(.7)]
        o=np.concatenate(o); subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(R),'-ac','1','-i','-','-af','loudnorm=I=-16:TP=-1.5','-ar','44100','-b:a','128k',f'Radio {n}.mp3'],input=o.astype(np.float32).tobytes(),check=True)
        print(n,'lead %.2f total %.1f'%(h,len(o)/R))
    