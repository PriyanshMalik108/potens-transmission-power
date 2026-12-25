# Company logo set: the mark, POTENS, and the registered name under it. Change NAME1/NAME2/BRAND here when the name changes.
import re,json
from pathlib import Path
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
NAME1,NAME2='TRANSMISSION AND','POWER PVT LTD';FULL=NAME1+' '+NAME2;BRAND='Potens Capital Advisory';BNOTE='A POTENS BRAND'
H=Path(__file__).resolve().parent;A=H.parent/'site/assets' if H.name=='src' else H.parent/'assets'
src=json.loads((H/'logoparts.json').read_text());MARK,POT=src['mark'],src['potens']
def face(f,w=None):
    t=TTFont(A/f)
    return instantiateVariableFont(t,{'wght':w}) if w else t
F={'o':face('outfit-latin-wght-normal.woff2',500),'l':face('outfit-latin-wght-normal.woff2',400),'m':face('marcellus-latin-400-normal.woff2')}
def text(s,f,x0,x1,y,size=None,track=None,center=False):
    """outline text; fits x0..x1 by tracking when size is given"""
    t=F[f];g=t.getGlyphSet();c=t.getBestCmap();u=t['head'].unitsPerEm;hm=t['hmtx'];adv=[hm[c[ord(k)]][0]/u for k in s];k=size
    tr=track if track is not None else ((x1-x0)/k-sum(adv))/(len(s)-1);w=k*(sum(adv)+tr*(len(s)-1));x=(x0+x1-w)/2 if center else x0;o=[]
    for q,a in zip(s,adv):
        p=SVGPathPen(g,ntos=lambda v:('%.1f'%v).rstrip('0').rstrip('.'));g[c[ord(q)]].draw(TransformPen(p,(k/u,0,0,-k/u,x,y)));o.append(p.getCommands());x+=k*(a+tr)
    return ''.join(o)
G='<defs><linearGradient id="g" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="700" y2="560"><stop offset="0" stop-color="#f3cf72"/><stop offset=".35" stop-color="#c98f1f"/><stop offset=".6" stop-color="#eec25a"/><stop offset="1" stop-color="#a86f10"/></linearGradient></defs>'
L2=text(FULL,'o',22,689,424,size=31);RU='M315 456h82v2.4h-82z';BR=text(BRAND,'m',22,689,508,size=46,track=.01,center=True);BN=text(BNOTE,'l',22,689,542,size=19,track=.22,center=True)
def stack(gold,ink,defs='',mg=None):
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="14 14 682 540">{defs}<g transform="scale(.5)" fill="{mg or gold}">'+''.join(f'<path d="{d}"/>' for d in MARK)+f'</g><path fill="{mg or gold}" d="{POT}"/><path fill="{ink}" d="{L2}"/><path fill="{mg or gold}" d="{RU}"/><path fill="{ink}" d="{BR}"/><path fill="{mg or gold}" d="{BN}"/></svg>'
def wide(gold,ink):
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1010 252"><g transform="translate(-228,-18) scale(.5)" fill="{gold}">'+''.join(f'<path d="{d}"/>' for d in MARK)+f'</g><g transform="translate(318,-296)"><path fill="{gold}" d="{POT}"/><path fill="{ink}" d="{text(NAME1,"o",22,689,449,size=55)}{text(NAME2,"o",22,689,515,size=55,track=((689-22)/55-0)/999+TR)}"/></g></svg>'
t=F['o'];u=t['head'].unitsPerEm;c=t.getBestCmap();TR=((689-22)/55-sum(t['hmtx'][c[ord(k)]][0]/u for k in NAME1))/(len(NAME1)-1)
(A/'logo.svg').write_text(stack('#82590b','#1c1a17'));(A/'logo-white.svg').write_text(stack('#fff','#fff'));(A/'logo-foil.svg').write_text(stack('#e3b24a','#f4ecdc',G,'url(#g)'))
(A/'logo-h.svg').write_text(wide('#82590b','#1c1a17'));(A/'logo-h-light.svg').write_text(wide('#e3b24a','#fff'))
sv='<svg viewBox="14 14 682 540" preserveAspectRatio="xMidYMid meet"><g transform="scale(.5)">'+''.join(f'<path class="{k}" d="{d}"/>' for k,d in zip(('c c1','c c2','c c3','b','b'),MARK))+f'</g><path class="nm" d="{POT}"/><path class="cp" d="{L2}"/><path class="ru" d="{RU}"/><path class="br" d="{BR}"/><path class="bn" d="{BN}"/></svg>'
if H.name=='src':
    i=(H/'intro.js').read_text();(H/'intro.js').write_text(re.sub(r"<svg.*</svg>",lambda m:sv,i,flags=re.S))
