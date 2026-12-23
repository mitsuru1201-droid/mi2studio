import numpy as np,subprocess
from scipy.io import wavfile
from scipy.signal import butter,sosfilt
SR=48000;rng=np.random.default_rng(24)
def load(p,ss,t):
    r=subprocess.run(['ffmpeg','-v','error','-ss',str(ss),'-t',str(t),'-i',p,'-f','f32le','-ac','2','-ar','48000','-'],capture_output=True).stdout
    return np.frombuffer(r,np.float32).reshape(-1,2).astype(float)
f=lambda x,k,c:sosfilt(butter(2,c,k,fs=SR,output='sos'),x,axis=0)
def edge(x,a,b):
    x=x.copy();a=int(a*SR);b=int(b*SR);x[:a]*=np.linspace(0,1,a)[:,None];x[-b:]*=np.linspace(1,0,b)[:,None];return x
def rms(n,x):print(n,round(len(x)/SR,2),'rms',round(20*np.log10(np.sqrt((x**2).mean())+1e-9),1),'pk',round(20*np.log10(np.abs(x).max()+1e-9),1))
def save(n,x):rms(n,x);wavfile.write(f'reel/assets/{n}.wav',SR,(np.clip(x,-1,1)*32767).astype(np.int16))
b=load('b.mp4',.4,4.6);c=load('c.mp4',.9,4.2);v=load('v.mp4',0,5.1);rms('b raw',b);rms('c raw',c);rms('v raw',v)
nz=lambda x,p:x*(10**(p/20)/max(1e-6,np.abs(x).max()))
save('open',edge(load('p.wav',0,5.3),.001,.35))
save('flip',edge(nz(f(b,'high',80),-9),.05,.2))
save('turn',edge(nz(f(c,'high',80),-9),.05,.15))
s=f(v,'low',1400);n=int(9.1*SR);i=np.arange(n)%len(s);bed=np.zeros((n,2));L=len(s);X=int(.6*SR);h=L-X
for k in range(0,n,h):
    seg=s.copy();seg[:X]*=np.linspace(0,1,X)[:,None];seg[-X:]*=np.linspace(1,0,X)[:,None];m=min(L,n-k);bed[k:k+m]+=seg[:m]
save('sea',edge(nz(bed,-20),.4,.3))
e=nz(load('v.mp4',2.9,2.25),-8);m=int(.3*SR);t=np.arange(m)/SR
x=rng.standard_normal(m)*np.exp(-t/.004)+.7*np.concatenate([np.zeros(int(.045*SR)),rng.standard_normal(m)*np.exp(-t/.006)])[:m]+.12*np.sin(2*np.pi*(2500+9000*t)*t)*np.exp(-t/.12)
e=edge(e,.005,.35);e[:m]+=(f(x,'high',500)*.3)[:,None];save('end',e)
