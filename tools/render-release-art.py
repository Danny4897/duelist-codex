from pathlib import Path
from PIL import Image,ImageDraw,ImageFont
import sys
out=Path(sys.argv[1]);out.mkdir(parents=True,exist_ok=True)
W,H=1200,620
fonts='/usr/share/fonts/truetype/dejavu/'
def font(n,heavy=False):return ImageFont.truetype(fonts+('DejaVuSans-Bold.ttf' if heavy else 'DejaVuSans.ttf'),n)
INK='#e9f4f1';MUTED='#98b4b6';GOLD='#efcf81';TEAL='#62ddd0';PINK='#f0a3ab';BG='#101b22';PANEL='#142d39';LINE='#31515b'
def base(num,heading,sub):
 im=Image.new('RGB',(W,H),BG);d=ImageDraw.Draw(im)
 for i in range(-400,1300,52):d.line((i,0,i+500,H),fill='#14242b',width=1)
 d.rounded_rectangle((24,24,W-24,H-24),radius=25,fill='#112630',outline=LINE,width=2)
 d.text((57,49),f'DUELIST CODEX   /   1.4.0    ·    {num}',font=font(19,True),fill=GOLD)
 d.text((55,90),heading,font=font(42,True),fill=INK)
 d.text((57,146),sub,font=font(22),fill=MUTED)
 return im,d
def box(d,xy,title,body,color=TEAL):
 d.rounded_rectangle(xy,radius=18,fill=PANEL,outline=LINE,width=2)
 x,y,x2,y2=xy;d.rounded_rectangle((x+14,y+14,x+21,y2-14),radius=3,fill=color)
 d.text((x+42,y+24),title,font=font(24,True),fill=color)
 for j,t in enumerate(body):d.text((x+42,y+67+j*29),t,font=font(21),fill=INK)
def arrow(d,x,y):d.line((x,y,x+44,y),fill=GOLD,width=5);d.polygon([(x+44,y),(x+31,y-9),(x+31,y+9)],fill=GOLD)
def footer(d,text):d.text((55,H-59),text,font=font(16),fill=MUTED)
im,d=base('OVERVIEW','Build with a plan.','A cleaner companion for every stage of your run.')
for i,(t,b,c) in enumerate([('01  BUILD',['Live guide','Main + Extra','Real material paths'],TEAL),('02  ADAPT',['Compare changes','Keep resource loops','Review before Accept'],GOLD),('03  EXPLORE',['Shop & routes','Visible conditions','Native fit scores'],PINK)]):box(d,(55+i*370,206,405+i*370,444),t,b,c)
footer(d,'SCHEMATIC ILLUSTRATION  •  Offline guidance, not a simulator or guarantee of victory.');im.save(out/'release-140-overview.png',optimize=True)
im,d=base('DECKBUILDING','Connections, not just names.','Selected physical materials and resource paths support the next decision.')
box(d,(55,218,360,420),'Deck → GY',['Typed target','owned + selected'],TEAL);arrow(d,375,318)
box(d,(430,218,735,420),'GY follow-up',['Tokens or revival','conditional timing'],GOLD);arrow(d,750,318)
box(d,(805,218,1145,420),'Extra payoff',['Printed materials','check native legality'],TEAL)
d.text((58,465),'Compare BEFORE vs AFTER:  which access, recovery or material line disappears?',font=font(22,True),fill=INK)
footer(d,'SCHEMATIC ILLUSTRATION  •  Physical compatibility is not a guaranteed summon sequence.');im.save(out/'release-140-builder.png',optimize=True)
im,d=base('RELICS & ROUTES','Useful at a glance.','One strategic model for the shop and route. Evidence, not just theme.')
box(d,(55,218,570,435),'✦  Suggested fit',['Selected trigger + resource','check cost, timing and locks'],GOLD)
box(d,(630,218,1145,435),'◇  Conditional fit',['Typed effect, not a legal sequence','unassessed effects remain neutral'],TEAL)
d.text((58,474),'Native weight ≠ strategic value. Use the native lock if short of gold.',font=font(23,True),fill=INK)
footer(d,'SCHEMATIC ILLUSTRATION  •  Strategic fit is separate from original game acquisition weights.');im.save(out/'release-140-relics.png',optimize=True)
im,d=base('COACH & REVIEW','Learn from visible evidence.','Review hints and local records without assuming hidden state.')
box(d,(55,215,405,435),'VISIBLE',['Own board & hand','Native options','Current phase / LP'],TEAL)
box(d,(425,215,775,435),'REVIEW',['Local observations','Explicit user feedback','Uncertain results'],GOLD)
box(d,(795,215,1145,435),'BOUNDARIES',['No autoplay','No opposing secrets','No guaranteed combos'],PINK)
footer(d,'SCHEMATIC ILLUSTRATION  •  No automatic upload or replay execution.');im.save(out/'release-140-review.png',optimize=True)
