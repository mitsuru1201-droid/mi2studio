from PIL import Image,ImageDraw,ImageFont,ImageFilter
W,H=1080,1920
def row(name,t,cy,sz,fill,glow,g):
    F=ImageFont.truetype('sh.ttf',sz);vis=t.rstrip('、。')
    w=ImageDraw.Draw(Image.new('L',(1,1))).textlength(vis,font=F);x=540-w/2-(6 if t!=vis else 0)
    def lay(col,st=0,sc=None):
        im=Image.new('RGBA',(W,H),col[:3]+(0,));ImageDraw.Draw(im).text((x,cy),t,font=F,fill=col,anchor='lm',stroke_width=st,stroke_fill=sc or col);return im
    def blur(im,r,k):
        a=im.split()[3].filter(ImageFilter.GaussianBlur(r)).point(lambda q:min(255,int(q*k)));o=Image.new('RGBA',(W,H),im.getpixel((0,0))[:3]+(0,));o.putalpha(a);return o
    b=blur(lay((0,0,0,255),4),12,1.7)
    b.alpha_composite(blur(lay(glow+(255,)),16,g))
    b.alpha_composite(lay(fill+(255,),2,(20,12,8,255)));b.save(name+'.png')
    f=blur(lay((255,240,205,255),5),22,2.6);f.alpha_composite(lay((255,255,255,255),2));f.save(name+'_f.png')
    print(name,b.crop((0,0,W,H)).split()[3].point(lambda q:255*(q>250)).getbbox())
row('L1','24枚撮りの夏。',545,68,(255,250,240),(255,170,80),.5)
row('L2','1枚だけ、',650,86,(255,190,60),(255,110,20),1.0)
row('L3','私が撮っていない。',755,68,(255,250,240),(255,170,80),.5)
