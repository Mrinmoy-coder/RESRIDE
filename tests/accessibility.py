"""Static structure and WCAG contrast checks for the V8 design tokens."""
from pathlib import Path
from html.parser import HTMLParser
from collections import Counter
import re
ROOT=Path(__file__).resolve().parents[1]
DIST=ROOT/'dist' if (ROOT/'dist').exists() else ROOT
class Markup(HTMLParser):
    def __init__(self):
        super().__init__(); self.ids=[]; self.refs=[]; self.navs=[]; self.imgs=[]
    def handle_starttag(self,tag,attrs):
        a=dict(attrs)
        if 'id' in a:self.ids.append(a['id'])
        if tag=='label' and 'for' in a:self.refs.append(a['for'])
        if 'aria-labelledby' in a:self.refs.extend(a['aria-labelledby'].split())
        if 'aria-controls' in a:self.refs.extend(a['aria-controls'].split())
        if tag=='nav':self.navs.append(a)
        if tag=='img':self.imgs.append(a)
m=Markup();m.feed((DIST/'index.html').read_text())
assert not [i for i,n in Counter(m.ids).items() if n>1]
assert set(m.refs)<=set(m.ids)
assert all('aria-label' in nav for nav in m.navs)
assert all('alt' in img for img in m.imgs)
def lum(h):
    v=[int(h[i:i+2],16)/255 for i in (1,3,5)]
    return sum(w*(c/12.92 if c<=0.04045 else ((c+.055)/1.055)**2.4) for w,c in zip((.2126,.7152,.0722),v))
def ratio(a,b):
    x,y=sorted([lum(a),lum(b)]);return (y+.05)/(x+.05)
pairs=[('#142f32','#fffdf8'),('#485e5c','#fffdf8'),('#115b55','#edf3ef'),('#eef6f1','#183438'),('#c5d7d1','#183438'),('#a9dfcb','#24474a'),('#173738','#efd7b2'),('#fffaf0','#337775'),('#f3d0a0','#12484a'),('#65421c','#f7eddc'),('#ffffff','#17645b'),('#9a6025','#fffdf8'),('#f1cd92','#183438')]
pairs += [('#203438','#fffdf9'),('#4b5b5c','#fffdf9'),('#155952','#edf1eb'),('#243b39','#d5aa72'),('#f2d7b0','#3a5b5d'),('#fffaf0','#3a5b5d'),('#ffffff','#285b55'),('#f3f1e9','#21373b'),('#cad6cf','#21373b'),('#b1decf','#304a47'),('#f5e1bd','#39453f'),('#966329','#fffdf9')]
for fg,bg in pairs:
    r=ratio(fg,bg);assert r>=4.5,(fg,bg,r)
print(f'PASS: unique IDs, label references, navigation landmarks, image alternatives, {len(pairs)} contrast pairs ≥4.5:1')
