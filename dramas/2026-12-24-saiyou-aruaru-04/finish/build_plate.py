"""#04 の素材をつなぐ。全ショットを同じ3:4の帯にそろえる（素材はすべて全面、黒帯なし）。
元の動画は作業用フォルダ（リポジトリの外）にある。assets/ で実行する。"""
import subprocess
O = '/tmp/claude-0/s/336021626377/scratchpad/ep04/dl/'
W, H = 1080, 1440  # 黒帯の内側の画
FULL = (720, 1280, 0)
# (入力, 始まり, 終わり, (幅, 高さ, 上からの位置))
segs = [
    (0, 0.0, 3.042, FULL), (0, 3.042, 6.083, FULL), (0, 6.083, 9.042, FULL),
    (1, 0.0, 4.042, FULL), (1, 4.042, 10.042, FULL),
    (2, 0.0, 3.583, FULL), (2, 3.583, 8.0, FULL), (2, 8.0, 12.042, FULL),
]
inputs = ['A.mp4', 'B.mp4', 'C.mp4']
f, vl, al = [], [], []
for i, (src, a, b, (cw, ch, cy)) in enumerate(segs):
    f.append(f"[{src}:v]trim=start={a}:end={b},setpts=PTS-STARTPTS,crop={cw}:{ch}:0:{cy},"
             f"scale={W}:{H}:force_original_aspect_ratio=increase,crop={W}:{H},pad=1080:1920:0:240:black,setsar=1,fps=30[v{i}]")
    f.append(f"[{src}:a]atrim=start={a}:end={b},asetpts=PTS-STARTPTS,afade=t=in:d=0.01,afade=t=out:st={b-a-0.01:.3f}:d=0.01[a{i}]")
    vl.append(f"[v{i}]"); al.append(f"[a{i}]")
f.append(''.join(vl) + f"concat=n={len(segs)}:v=1:a=0[v]")
f.append(''.join(al) + f"concat=n={len(segs)}:v=0:a=1[a]")
cmd = ['ffmpeg', '-v', 'error', '-y']
for x in inputs:
    cmd += ['-i', O + x]
cmd += ['-filter_complex', ';'.join(f), '-map', '[v]', '-map', '[a]', '-c:v', 'libx264', '-crf', '16',
        '-preset', 'medium', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '256k', 'plate.mp4']
subprocess.run(cmd, check=True)
