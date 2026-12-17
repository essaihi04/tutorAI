from PIL import Image,ImageDraw,ImageFilter
import math
A='wt/frontend/public/media/avatar/';PUB='wt/frontend/public/'
q=lambda im,p:im.save(p,optimize=True)
rep=Image.open('img/repos_3.png');q(rep.crop((280,40,640,560)),A+'moalim-professeur.png')
def box(im):return im.crop(im.getchannel('A').point(lambda v:255*(v>8)).getbbox())
j=box(box(Image.open('img/cheer_4.png')).rotate(6,Image.BICUBIC,expand=True));c=Image.new('RGBA',(300,364));k=min(296/j.width,360/j.height);j2=j.resize((round(j.width*k),round(j.height*k)),Image.LANCZOS);c.alpha_composite(j2,((300-j2.width)//2,364-j2.height-2));q(c,A+'moalim-joie.png')
# tête : cheveux, visage et haut de la veste
b=box(rep);h=b.crop((0,0,b.width,int(b.height*.80)));cx=b.width//2;s=h.height;t=Image.new('RGBA',(s,s));t.alpha_composite(h.crop((max(0,cx-s//2),0,min(b.width,cx+s//2),s)),(max(0,s//2-cx),0));q(t.resize((280,280),Image.LANCZOS),A+'moalim-tete.png')
S=768;ic=Image.new('RGBA',(S,S));d=ImageDraw.Draw(ic)
d.rounded_rectangle((70,330,698,752),96,fill=(176,118,12,255));d.rounded_rectangle((70,312,698,728),96,fill=(250,204,21,255));d.rounded_rectangle((102,344,666,696),68,fill=(17,40,34,255))
def star(x,y,r):d.polygon([(x+(r if i%2==0 else r*.3)*math.cos(i*math.pi/4-math.pi/2),y+(r if i%2==0 else r*.3)*math.sin(i*math.pi/4-math.pi/2)) for i in range(8)],fill=(250,204,21,255))
star(80,100,62);star(700,70,50)
k=940/j.height;p=j.resize((round(j.width*k),940),Image.LANCZOS).crop((0,0,round(j.width*k),692));x=(S-p.width)//2;sh=Image.new('RGBA',(S,S));sh.paste((0,0,0,110),(x+8,16),p.getchannel('A'));ic.alpha_composite(sh.filter(ImageFilter.GaussianBlur(10)));ic.alpha_composite(p,(x,4))
for n,z in (('favicon-192.png',192),('favicon-64.png',64),('favicon-32.png',32)):q(ic.resize((z,z),Image.LANCZOS),PUB+n)
old=Image.open(PUB+'apple-touch-icon.png');print('apple',old.size,old.mode,old.convert('RGBA').getpixel((1,1)))
q(ic.resize(old.size,Image.LANCZOS),PUB+'apple-touch-icon.png');ic.save(PUB+'favicon.ico',sizes=[(16,16),(32,32),(48,48),(64,64)])
W=Image.new('RGB',(1250,560),(74,122,104));x=10
for f in (A+'moalim-professeur.png',A+'moalim-joie.png',A+'moalim-tete.png',PUB+'favicon-192.png',PUB+'favicon-64.png',PUB+'favicon-32.png'):
  im=Image.open(f).convert('RGBA');W.paste(im,(x,10),im);x+=im.width+10
W.save('prof3d/s/icones.png')
