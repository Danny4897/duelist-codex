"""Generate original Codex release illustrations; no game screenshots or external art."""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
import math
out=Path(__file__).resolve().parents[1]/"mod/assets/news";out.mkdir(parents=True,exist_ok=True)
FONT='/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf';BOLD='/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
C={'navy':'#091823','teal':'#173e48','cyan':'#9df4e7','gold':'#e9c47d','mint':'#65ddbd','text':'#f0fcff','muted':'#9cb9c9','purple':'#bfa7ed','line':'#335965'}
def font(size,bold=False): return ImageFont.truetype(BOLD if bold else FONT,size)
def text(d,xy,s,size=24,color='text',bold=False,anchor=None):d.text(xy,s,font=font(size,bold),fill=C.get(color,color),anchor=anchor)
def bg(w,h):
 im=Image.new('RGB',(w,h));p=im.load()
 for y in range(h):
  for x in range(w):
   glow=max(0,1-math.hypot((x-w*.82)/(w*.82),(y-h*.15)/(h*1.25)));t=glow*.85
   p[x,y]=(int(9+15*t),int(24+44*t),int(35+43*t))
 d=ImageDraw.Draw(im)
 for x in range(-h,w,95):d.line((x,0,x+h,h),fill='#153540',width=1)
 d.rounded_rectangle((12,12,w-13,h-13),20,outline=C['line'],width=2)
 return im,d
def rect(d,xy,fill='#143340',outline='line',r=12,width=2):d.rounded_rectangle(xy,r,fill=C.get(fill,fill),outline=C.get(outline,outline),width=width)
def diamond(d,x,y,r,col='gold'):d.polygon([(x,y-r),(x+r,y),(x,y+r),(x-r,y)],fill=C[col])
def star(d,x,y,r,col='gold'):
 d.polygon([(x+math.cos(math.pi/2+n*math.pi/5)*r*(1 if n%2==0 else .44),y-math.sin(math.pi/2+n*math.pi/5)*r*(1 if n%2==0 else .44))for n in range(10)],fill=C[col])
def card(d,x,y,w,h,acc='cyan',mark=None):
 rect(d,(x,y,x+w,y+h),'#102833',acc,8,2)
 rect(d,(x+8,y+12,x+w-8,y+35),'#24444c',None,4,0)
 rect(d,(x+10,y+42,x+w-10,y+h*.68),'#1c5360',None,4,0)
 cx=x+w/2;cy=y+(42+h*.68)/2
 for r in [w*.23,w*.15,w*.08]:d.ellipse((cx-r,cy-r,cx+r,cy+r),outline=C[acc],width=2)
 diamond(d,cx,cy,w*.08,acc)
 for k in range(3):d.line((x+12,y+h*.75+k*10,x+w-15-(k%2)*18,y+h*.75+k*10),fill=C['muted'],width=2)
 if mark:star(d,x+w-7,y+8,12,mark)
def save(im,n):im.save(out/(n+'.png'),optimize=True)
# Hero: editorial title and stylized card procession.
im,d=bg(600,280);text(d,(30,28),'01   BUILDER',23,'gold',True)
for i,col in enumerate(['purple','cyan','mint']):card(d,83+i*160,92,102,126,col,('gold' if i==1 else None))
text(d,(300,254),'EFFECT GRAPH  ·  EVOLUTION  ·  FORGE',16,'muted',True,'mm');save(im,'release-20-builder')
im,d=bg(600,280);text(d,(30,28),'03   REVIEW',23,'gold',True)
for i,(label,n,col) in enumerate([('MATCHED','3','mint'),('OTHER','1','purple'),('UNKNOWN','?','gold')]):
 x=36+i*183;rect(d,(x,84,x+161,215),'#16343e',col,10);text(d,(x+80,126),n,36,col,True,'mm');text(d,(x+80,181),label,16,'muted',True,'mm')
text(d,(300,260),'OBSERVED  ≠  CAUSAL',16,'muted',True,'mm');save(im,'release-20-review')
im,d=bg(600,280);text(d,(30,28),'02   COACH · LIVE',23,'gold',True)
rect(d,(30,82,570,227),'#172e3b','line',14)
for i,col in enumerate(['purple','cyan','mint']):card(d,48+i*71,100,60,97,col)
rect(d,(286,96,549,212),'#203d46','gold',9);text(d,(301,116),'COACH ✦',17,'gold',True);text(d,(301,151),'Consider a starter',19,'text',True);text(d,(301,183),'NO AUTO PLAY',14,'mint',True)
text(d,(300,258),'VISIBLE OPTIONS  ·  MANUAL DECISIONS',14,'muted',True,'mm');save(im,'release-21-live')
im,d=bg(1200,400); text(d,(48,44),'DUELIST CODEX   /   1.3',22,'gold',True)
text(d,(48,104),'BUILD WITH',58,'text',True);text(d,(48,182),'PURPOSE.',65,'cyan',True)
text(d,(52,275),'Better decisions. Your deck, your choice.',25,'muted')
for i,(label,col) in enumerate([('BUILD','cyan'),('COACH','mint'),('REVIEW','gold')]):
 x=48+i*173;rect(d,(x,327,x+155,365),'#132f3d',col,18,1);text(d,(x+77,346),label,17,col,True,'mm')
card(d,720,110,110,175,'purple');text(d,(885,190),'→',46,'gold',True,'mm');card(d,940,110,110,175,'mint')
rect(d,(916,306,1074,352),'#244d36','mint',10);text(d,(995,329),'ACCEPT',20,'mint',True,'mm')
save(im,'release-13-public-hero')
