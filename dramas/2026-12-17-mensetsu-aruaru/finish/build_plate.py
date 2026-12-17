import subprocess
O='/tmp/claude-0/s/336021626377/scratchpad/originals/'
W,H=1080,1440  # inner picture
segs=[]
A=[0,1.667,2.833,4.083,5.25,6.667,8.458,9.458,10.667,12.042,13.042]
for a,b in zip(A,A[1:]): segs.append((0,a,b,(720,1280,0)))
B=[(0,1.458,(720,1280,0)),(1.458,2.458,(720,832,232)),(2.458,4.042,(720,1206,74)),(4.042,7.875,(720,928,136)),(7.875,9.4,(720,832,232))]
for a,b,c in B: segs.append((1,a,b,c))
C=[0,1.667,3.042,3.833,5.667,7.458,9.042]
for a,b in zip(C,C[1:]): segs.append((2,a,b,(720,1064,108)))
inputs=['blockA_happywan.mp4','blockB_happywan.mp4','blockC2_happywan.mp4']
f=[];labels=[]
for i,(src,a,b,(cw,ch,cy)) in enumerate(segs):
    f.append(f"[{src}:v]trim=start={a}:end={b},setpts=PTS-STARTPTS,crop={cw}:{ch}:0:{cy},scale={W}:{H}:force_original_aspect_ratio=increase,crop={W}:{H},pad=1080:1920:0:240:black,setsar=1,fps=30[v{i}]")
    labels.append(f"[v{i}]")
f.append(''.join(labels)+f"concat=n={len(segs)}:v=1:a=0[v]")
f.append("[1:a]atrim=0:9.4,asetpts=PTS-STARTPTS[ba];[0:a][ba][2:a]concat=n=3:v=0:a=1[a]")
cmd=['ffmpeg','-v','error','-y']
for x in inputs: cmd+=['-i',O+x]
cmd+=['-filter_complex',';'.join(f),'-map','[v]','-map','[a]','-c:v','libx264','-crf','16','-preset','medium','-pix_fmt','yuv420p','-c:a','aac','-b:a','256k','plate.mp4']
subprocess.run(cmd,check=True)
