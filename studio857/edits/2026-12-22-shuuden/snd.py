import numpy as np,subprocess
from scipy.signal import butter,sosfilt,fftconvolve
from scipy.io import wavfile
SR=48000;rng=np.random.default_rng(857)
def load(p,ss,t):
    r=subprocess.run(['ffmpeg','-v','error','-ss',str(ss),'-t',str(t),'-i',p,'-f','f32le','-ac','2','-ar',str(SR),'-'],capture_output=True).stdout
    return np.frombuffer(r,np.float32).reshape(-1,2).astype(float)
def f(x,kind,fc): return sosfilt(butter(2,fc,kind,fs=SR,output='sos'),x,axis=0)
def save(n,x):
    print(n,len(x)/SR,'peak',20*np.log10(np.abs(x).max()),'rms',20*np.log10(np.sqrt((x**2).mean())))
    wavfile.write(f'reel/assets/{n}.wav',SR,(np.clip(x,-1,1)*32767).astype(np.int16))
def edge(x,a,b):
    x=x.copy();a=int(a*SR);b=int(b*SR);x[:a]*=np.linspace(0,1,a)[:,None];x[-b:]*=np.linspace(1,0,b)[:,None];return x
B='../b/'
def db(g):return 10**(g/20)
# clips' own sound, 60 Hz high-pass, tails overlap the cuts
save('a_doors',edge(f(load(B+'v2.mp4',2.5,2.66),'high',60),.01,.12)*db(9))
save('b_train',edge(f(load(B+'v1.mp4',.2,7.05),'high',60),.12,.2)*db(15))
save('c_step',edge(f(load(B+'v2.mp4',0,2.9),'high',60),.08,.2)*db(13))
save('d_phone',edge(f(load(B+'v3.mp4',.6,4.375),'high',60),.1,.5)*db(8))
# mechanical telephone bell: two gongs struck alternately, 1 s on / 2 s off
def ring(d):
    n=int((d+1.2)*SR);x=np.zeros(n);k=0;t0=0
    while t0<d:
        base=(1180,1475)[k%2];m=int(1.2*SR);t=np.arange(m)/SR;v=np.zeros(m)
        for r,a,tau in((1,1,.42),(2.42,.55,.2),(4.1,.32,.1),(6.2,.16,.05)):
            v+=a*np.sin(2*np.pi*base*r*t+rng.uniform(0,6.28))*np.exp(-t/tau)
        c=rng.standard_normal(m)*np.exp(-t/.003)*.5
        i=int(t0*SR);e=min(n,i+m);x[i:e]+=((v+c)*rng.uniform(.85,1.05))[:e-i]
        k+=1;t0+=.042+rng.uniform(-.0015,.0015)
    return x/np.abs(x).max()
def room(x,T,wet):
    n=int(T*2*SR);t=np.arange(n)/SR
    ir=np.stack([rng.standard_normal(n)*np.exp(-t*6.9/T) for _ in'LR'],1);ir=f(ir,'low',3000);ir/=np.sqrt((ir**2).sum(0))
    w=np.stack([fftconvolve(x,ir[:,c]) for c in(0,1)],1);d=np.zeros_like(w);d[:len(x)]+=x[:,None]
    return d*(1-wet)+w*wet
one=ring(1.0)
L=int(7.625*SR);bus=np.zeros((L,2)) # starts at 9.0
def put(x,at,g):
    i=int(at*SR);e=min(L,i+len(x));bus[i:e]+=x[:e-i]*db(g)
far=room(f(one,'low',1900),2.2,.7);far/=np.abs(far).max()
put(far,0,-21)                                   # 9.0 : through the train wall
mid=far.copy();cut=int(.25*SR);r=int(.03*SR)     # 12.0: distant, then the cut to the phone at 12.25
near=room(f(one,'low',7000),.7,.18);near/=np.abs(near).max()
m=min(len(mid),len(near));env=np.clip((np.arange(m)-cut)/r+.5,0,1)[:,None]
put(mid[:m]*(1-env)*db(-13)+near[:m]*env*db(-3),3.0,0)
last=near.copy();p=int(.42*SR);q=int(.05*SR)     # 15.0: stops when the handset lifts
last[p:p+q]*=np.linspace(1,.0,q)[:,None];last[p+q:]=0
put(last,6.0,-1.5)
save('bell',bus)
