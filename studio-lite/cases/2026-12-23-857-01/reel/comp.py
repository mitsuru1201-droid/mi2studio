import numpy as np
from PIL import Image,ImageFilter,ImageDraw
def coef(dst,src):
    A=[];b=[]
    for (X,Y),(x,y) in zip(dst,src):
        A+=[[X,Y,1,0,0,0,-x*X,-x*Y],[0,0,0,X,Y,1,-y*X,-y*Y]];b+=[x,y]
    return np.linalg.solve(np.array(A,float),np.array(b,float))
def comp(base,photo,box,quad,out,back=None):
    im=Image.open(base).convert('RGB');W,H=im.size;a=np.asarray(im).astype(float)
    PW,PH=1000,1430;pr=Image.new('RGB',(PW,PH),(238,234,222));m=38
    if photo:
        ph=Image.open(photo).convert('RGB').crop(box).resize((PW-2*m,PH-2*m),Image.LANCZOS);pr.paste(ph,(m,m))
    else: pr=Image.new('RGB',(PW,PH),back)
    c=coef(quad,[(0,0),(PW,0),(PW,PH),(0,PH)])
    w=np.asarray(pr.transform((W,H),Image.PERSPECTIVE,c,Image.BICUBIC)).astype(float)
    q=Image.new('L',(W,H),0);ImageDraw.Draw(q).polygon(quad,fill=255)
    lum=a.mean(2);skin=(lum>150)&(a[...,0]-a[...,2]<25)
    k=Image.fromarray((skin*255).astype(np.uint8)).filter(ImageFilter.MedianFilter(5))
    mask=np.minimum(np.asarray(q),np.asarray(k)).astype(np.uint8)
    mask=np.asarray(Image.fromarray(mask).filter(ImageFilter.GaussianBlur(1))).astype(float)[...,None]/255
    sh=np.asarray(im.convert('L').filter(ImageFilter.GaussianBlur(12))).astype(float);sh=np.clip(sh/np.percentile(sh[mask[...,0]>.9],60),.8,1.08)[...,None]
    g=np.random.default_rng(1).normal(0,4,(H,W,1))
    r=a*(1-mask)+(w*sh*.93+g)*mask
    Image.fromarray(np.clip(r,0,255).astype(np.uint8)).save(out)
Q1=[(143,390),(946,364),(974,1514),(172,1542)];Q2=[(388,291),(1126,342),(1053,1463),(343,1400)]
BV=(10,0,927,1311);SP=(117,300,1152,1780)
comp('h1.png','s0.png',SP,Q1,'k1.png');comp('h1.png','s3.png',BV,Q1,'k2.png')
comp('h2.png','s3.png',BV,Q2,'k3.png');comp('h2.png',None,None,Q2,'k4.png',(206,194,170))
s=Image.new('RGB',(2304,1024))
for i in range(4): s.paste(Image.open(f'k{i+1}.png').resize((576,1024)),(576*i,0))
s.save('ks.jpg',quality=92)
