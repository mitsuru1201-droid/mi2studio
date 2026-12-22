s=open('snd.py').read();exec(s[:s.index("# clips' own")]);exec(s[s.index('# mechanical'):s.index('one=ring')])
F=24;N=int(450/F*SR);out=np.zeros((N,2))
def lay(x,fr,g):
    i=int(fr/F*SR);e=min(N,i+len(x));out[i:e]+=x[:e-i]*db(g)
def seg(p,ss,fr,n,g,a=.02,b=.02): lay(edge(f(load(B+p,ss,n/F),'high',60),a,b),fr,g)
seg('v1.mp4',.3,0,63,15); seg('v1.mp4',3.75,66,81,15)
for st in(150,249):
    seg('v2.mp4',2.5,st,60,9); seg('v1.mp4',.3,st+60,36,15)
seg('v3.mp4',.6,345,105,8,.05,.5)
one=ring(1.0);far=room(f(one,'low',1900),2.2,.7);far/=np.abs(far).max()
near=room(f(one,'low',7000),.7,.18);near/=np.abs(near).max()
P=345/F;lay(far,(P-3.35)*F,-5)
c=int(.35*SR);r=int(.03*SR);m=min(len(far),len(near));env=np.clip((np.arange(m)-c)/r+.5,0,1)[:,None]
lay(far[:m]*(1-env)*db(-5)+near[:m]*env*db(-3),(P-.35)*F,0)
l=near.copy();p=int(.42*SR);q=int(.05*SR);l[p:p+q]*=np.linspace(1,0,q)[:,None];l[p+q:]=0
lay(l,(P+2.65)*F,-1.5)
out*=min(1,.9/np.abs(out).max())
wavfile.write('reelc/assets/mix.wav',SR,(out*32767).astype(np.int16));print(N/SR,np.abs(out).max())
