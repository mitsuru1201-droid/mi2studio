import numpy as np,subprocess,sys
from PIL import Image,ImageDraw,ImageFont,ImageFilter
from scipy.io import wavfile
from scipy.signal import butter,sosfilt
FPS=24;W,H=1080,1920
VID=sys.argv[1];CROP=sys.argv[2]
def sh(c):subprocess.run(c,shell=True,check=True)
sh("ffmpeg -v error -y -i s0.png -vf 'crop=iw*0.94:ih*0.94,scale=1080:1920:flags=lanczos' a0.png")
sh("ffmpeg -v error -y -i s1.png -vf 'transpose=1,scale=-2:2500:flags=lanczos,crop=1080:1920:1950:180' a1.png")
sh("ffmpeg -v error -y -i s2.png -vf 'crop=iw*0.94:ih*0.94,scale=1080:1920:flags=lanczos' a2.png")
st=[np.asarray(Image.open(f'a{i}.png').convert('RGB')).astype(np.float32) for i in range(3)]
r=subprocess.run(f"ffmpeg -v error -i {VID} -vf 'crop={CROP},scale=1080:1920:flags=lanczos,fps=24' -f rawvideo -pix_fmt rgb24 -",shell=True,capture_output=True).stdout
v=np.frombuffer(r,np.uint8).reshape(-1,H,W,3)
def row(t,x,y,sz=88):
    im=Image.new('RGBA',(W,H),(0,0,0,0));ImageDraw.Draw(im).text((x,y),t,font=ImageFont.truetype('sh.ttf',sz),fill='#fff6e6')
    al=im.split()[3].filter(ImageFilter.GaussianBlur(9)).point(lambda q:min(255,int(q*1.7)))
    b=Image.new('RGBA',(W,H),(0,0,0,0));b.putalpha(al);b.alpha_composite(im)
    b.save(f't{y}.png');n=np.asarray(b).astype(np.float32);print(t,im.getbbox());return n[...,:3],n[...,3:]/255
T1=row('24枚撮りの夏。',70,290);T2=[row('1枚だけ、',70,410),row('私が撮っていない。',70,530)]
# (start, still): last flash at 2.0
cuts=[0,16,30];FL=48;N=FL+min(len(v),84)
flash=lambda k:max(0,1-k/5)**1.6
pr=subprocess.Popen(f"ffmpeg -v error -y -f rawvideo -pix_fmt rgb24 -s 1080x1920 -r 24 -i - -c:v libx264 -crf 14 -pix_fmt yuv420p raw.mp4",shell=True,stdin=subprocess.PIPE)
for n in range(N):
    if n>=FL: k=n-FL;x=v[k].astype(np.float32);g=1
    else:
        i=max(j for j in range(3) if cuts[j]<=n);k=n-cuts[i];z=1.0+.0035*k
        w,h=W/z,H/z;im=Image.fromarray(st[i].astype(np.uint8)).resize((W,H),Image.BICUBIC,box=((W-w)/2,(H-h)/2,(W+w)/2,(H+h)/2))
        x=np.asarray(im).astype(np.float32);g=1 if k<11 else max(.0,1-(k-10)/3)
        if i==0 and k==0:k=1.5
    f=flash(k);x=x*g*(1+f*1.2)+f*150*g
    def put(x,t,a=1):return x*(1-t[1]*a)+t[0]*t[1]*a
    x=np.clip(x,0,255)
    pr.stdin.write(np.clip(x,0,255).astype(np.uint8).tobytes())
pr.stdin.close();pr.wait()
# sound: clip's own + self-made shutter/flash
SR=48000;D=N/FPS;b=np.zeros((int(D*SR),2));rng=np.random.default_rng(24)
f=lambda x,k,c:sosfilt(butter(2,c,k,fs=SR,output='sos'),x,axis=0)
a=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',VID,'-f','f32le','-ac','2','-ar','48000','-'],capture_output=True).stdout,np.float32).reshape(-1,2).astype(float)
print('clip audio rms dB',20*np.log10(np.sqrt((a**2).mean())+1e-9) if len(a) else None)
sea=f(rng.standard_normal(b.shape),'low',700)*(.5+.5*np.sin(np.arange(len(b))/SR*1.6)[:,None]**2);b+=sea/np.abs(sea).max()*.12
if len(a):
    s=int(FL/FPS*SR);m=min(len(a),len(b)-s);q=a[:m]/max(1e-6,np.abs(a).max());b[s:s+m]+=q*.35
def click(t,g):
    m=int(.3*SR);tt=np.arange(m)/SR
    x=rng.standard_normal(m)*np.exp(-tt/.004)+.7*np.concatenate([np.zeros(int(.045*SR)),(rng.standard_normal(m)*np.exp(-tt/.006))])[:m]+.12*np.sin(2*np.pi*(2500+9000*tt)*tt)*np.exp(-tt/.12)
    i=int(t*SR);b[i:i+m]+=(f(x,'high',500)*g)[:len(b)-i,None]
for c in cuts:click(c/FPS,.3)
click(FL/FPS,.5)
b/=np.abs(b).max()/.8;wavfile.write('p.wav',SR,(b*32767).astype(np.int16))
