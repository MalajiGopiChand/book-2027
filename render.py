from PIL import Image,ImageDraw,ImageFilter,ImageOps,ImageFont
import numpy as np,ctypes as ct,wave,json,os,subprocess as sp,re,math,multiprocessing as mp
os.chdir('dist')
data=json.loads(open('data.js').read().split('=',1)[1])
def movie(l):
 F=ct.CDLL('libflite.so.1');F.flite_init()
 V=ct.CDLL('libflite_cmu_us_slt.so.1');V.register_cmu_us_slt.restype=ct.c_void_p
 v=ct.c_void_p(V.register_cmu_us_slt(None))
 w=l['w'];tmp=f'/tmp/music{w}.wav';imgs=l['imgs']
 if not imgs:
  im=Image.new('RGB',(700,500),'#352851');d=ImageDraw.Draw(im)
  for i in range(170,0,-1):d.ellipse((350-i,240-i,350+i,240+i),fill=(99+i//4,65+i//4,131+i//4))
  d.ellipse((200,390,500,411),'#291d48')
  d.rounded_rectangle((312,98,388,245),18,'#fdeab4');d.ellipse((239,175,461,395),'#fdeab4')
  d.ellipse((252,189,448,382),'#e98a6b');d.ellipse((279,216,310,259),'#ffd9ac')
  d.rounded_rectangle((300,102,400,137),9,'#e3a449');d.ellipse((316,48,384,108),'#fec35a')
  for x,y in [(171,124),(540,292),(113,312),(493,95)]:d.polygon([(x,y-30),(x+6,y-6),(x+20,y),(x+6,y+5),(x,y+30),(x-6,y+5),(x-20,y),(x-6,y-6)],'#ffe695')
  im.save('perfume.webp');imgs=['perfume.webp']
 sentences=[l['title']]+re.split(r'(?<=[.!?])\s+',l['story'].replace('."','".').replace('!"','"!').replace('?"','"?'))+['Memory verse',l['verse']]
 sentences=[re.sub(r'"([.!?])',r'\1"',s) for s in sentences if s.strip()]
 cues=[];chunks=[];n=0
 for j,s in enumerate(sentences):
  spoken=s.replace('’',"'").replace('—',', ').replace('“','').replace('”','').replace('"','')
  F.flite_text_to_speech(spoken.encode(),v,tmp.encode())
  with wave.open(tmp) as a:y=np.frombuffer(a.readframes(a.getnframes()),'<i2').astype(float)
  y=np.r_[y,np.zeros(5600)];chunks.append(y)
  k=min(len(imgs)-1,max(0,int((j-1)*len(imgs)/(len(sentences)-3))))
  if w==1:k=1 if 2<=j<=8 else 0
  cues.append([round(n/16000,3),s,imgs[k]]);n+=len(y)
 y=np.concatenate(chunks);y*=23000/max(abs(y));music=np.zeros(n)
 for i,start in enumerate(range(0,n,12800)):
  t=np.arange(min(n-start,34000))/16000;freq=220*2**(([0,7,12,16,14,7,4,7,5,12,16,19,14,12,7,4][i%16]+w%4)/12)
  music[start:start+len(t)]+=1000*np.sin(2*np.pi*freq*t)*np.minimum(1,t*16)*np.exp(-2.1*t)
 y+=music*np.minimum(1,np.arange(n)[::-1]/24000)
 with wave.open(tmp,'wb') as a:a.setparams((1,2,16000,0,'NONE',''));a.writeframes(y.astype('<i2').tobytes())
 proc=sp.Popen(f'ffmpeg -loglevel error -y -f rawvideo -pix_fmt rgb24 -s 960x540 -r 8 -i - -i {tmp} -c:v libx264 -threads 2 -preset veryfast -crf 24 -g 48 -pix_fmt yuv420p -c:a aac -b:a 48k -movflags +faststart {w}.mp4'.split(),stdin=sp.PIPE)
 frames={}
 for src in imgs:
  im=Image.open(src).convert('RGB');bg=ImageOps.fit(im,(960,540)).filter(ImageFilter.GaussianBlur(28));bg=Image.blend(bg,Image.new('RGB',bg.size,'#221639'),.48)
  fg=ImageOps.contain(im,(960,540));bg.paste(fg,((960-fg.width)//2,(540-fg.height)//2));frames[src]=bg
 frame=0;last=None
 for j,(start,s,src) in enumerate(cues):
  end=cues[j+1][0] if j+1<len(cues) else n/16000
  img=frames[src];raw=img.tobytes()
  for z in range(frame,round(end*8)):
   if last and src!=last and z-frame<6:buf=Image.blend(frames[last],img,(z-frame+1)/6).tobytes()
   else:buf=raw
   proc.stdin.write(buf)
  frame=round(end*8);last=src
 proc.stdin.close();assert proc.wait()==0;os.remove(tmp);print(w,round(n/16000),flush=True)
 return w,cues
if __name__=='__main__':
 with mp.Pool(4) as pool:open('timings.js','w').write('window.cues='+json.dumps(dict(pool.map(movie,[l for l in data if l['story']],chunksize=1))))
