s=open('snd.py').read();exec(s[:s.index("# clips' own")]);exec(s[s.index('# mechanical'):s.index('one=ring')])
F=24;N=int(381/F*SR);out=np.zeros((N,2));A='../a/'
def lay(x,t,g):
    i=int(t*SR);e=min(N,i+len(x));out[i:e]+=x[:e-i]*db(g)
CUT2,CUT3,UP=6.0,262/F,10.2                       # cuts, and the moment the handset lifts
g=f(load(A+'v1.mp4',3.0,3.4),'high',300);k=int(.6*SR);w=np.sqrt(np.linspace(0,1,k))[:,None]
rain=g.copy()                                     # the clip's own rain fades in, so loop its steady part
while len(rain)<8*SR: rain=np.vstack([rain[:-k],rain[-k:]*w[::-1]+g[:k]*w,g[k:]])
m=int(.35*SR);e=np.sqrt(fftconvolve((rain**2).mean(1),np.ones(m)/m,mode='same').clip(1e-10))
rain*=(db(-25)/e)[:,None];rain=np.tanh(rain*3)/3   # level it, tame single drops
lay(edge(rain[:int(6.2*SR)],.02,.4),0,0)
lay(edge(rain[:int((UP+.05-CUT2+.3)*SR)],.4,.05),CUT2-.3,-2)   # rain stops with the bell
lay(edge(f(load(A+'v2.mp4',.1,4.85),'high',180),.05,.25),CUT2,-7)
lay(edge(rain[:int((N/SR-CUT3-.3)*SR)],1.2,.8),CUT3+.3,-1)     # and comes back
lay(edge(f(load(A+'v3.mp4',.1,4.9),'high',90),.4,.6),CUT3,8)
one=ring(1.0)
mid=room(f(one,'low',4500),1.4,.4);mid/=np.abs(mid).max()
near=room(f(one,'low',7000),.7,.18);near/=np.abs(near).max()
lay(mid,UP-.42-6,-7);lay(near,UP-.42-3,-4)
l=near.copy();p=int(.42*SR);q=int(.05*SR);l[p:p+q]*=np.linspace(1,0,q)[:,None];l[p+q:]=0
lay(l,UP-.42,-3)
out*=min(1,.9/np.abs(out).max());wavfile.write('reela/assets/mix.wav',SR,(out*32767).astype(np.int16))
print([round(float(20*np.log10(np.sqrt((out[i:i+SR//4]**2).mean())+1e-9))) for i in range(0,N,SR//4)])
