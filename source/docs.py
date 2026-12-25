# Builds the four PDFs from the website's own content
import re,json,sys
from pathlib import Path
from data import *;from data2 import *;from data3 import *
from data4 import *
STRAT.sort(key=lambda s:['growth','control','listed','infrastructure','special','credit'].index(s['k']))
OUT=Path(sys.argv[1]).resolve();(OUT/'docs').mkdir(exist_ok=True)
A=(OUT/'assets').as_uri();I=(OUT/'img').as_uri();F=(OUT/'film').as_uri()
CSS=f'''@font-face{{font-family:M;src:url({A}/marcellus-latin-400-normal.woff2)}}@font-face{{font-family:O;font-weight:100 900;src:url({A}/outfit-latin-wght-normal.woff2)}}@font-face{{font-family:T;src:url({A}/tiro.woff2)}}
@page{{size:A4;margin:0}}*{{box-sizing:border-box}}body{{margin:0;font:400 11pt/1.5 O,T,sans-serif;color:#17120b;-webkit-print-color-adjust:exact}}.p{{width:210mm;height:297mm;padding:22mm 20mm 26mm;position:relative;overflow:hidden;break-after:page}}.p:last-child{{break-after:auto}}h1,h2,h3{{font-family:M,T,serif;font-weight:400;margin:0;line-height:1.1}}h1{{font-size:44pt}}h2{{font-size:27pt;margin-bottom:9mm}}h3{{font-size:15pt;margin-bottom:1.5mm}}p{{margin:0 0 4mm}}.big{{font:400 17pt/1.35 M,T,serif}}.soft{{color:#5d5446}}
.f{{position:absolute;left:20mm;right:20mm;bottom:11mm;display:flex;justify-content:space-between;align-items:center;font-size:8.5pt;color:#5d5446;border-top:.3mm solid #d9ccb4;padding-top:3mm}}.f img{{height:8mm}}.dk{{background:#17120b;color:#f4ecdc}}.dk .f{{color:#c9bca3;border-color:#4a3c25}}.dk .soft{{color:#c9bca3}}.cv{{padding:0;color:#fff;background:#0d0a07}}.cv .bg{{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:74% 50%}}.cv::after{{content:"";position:absolute;inset:0;background:linear-gradient(180deg,rgba(13,10,7,.5),rgba(13,10,7,.05) 35%,rgba(13,10,7,.92) 82%)}}.cv .t{{position:absolute;z-index:2;left:20mm;right:20mm;bottom:24mm}}.cv .lg{{position:absolute;z-index:2;left:20mm;top:18mm;height:17mm}}
.r{{display:grid;grid-template-columns:58mm 1fr;gap:8mm;padding:4.6mm 0;border-top:.3mm solid #d9ccb4}}.dk .r{{border-color:#4a3c25}}.r p{{margin:0}}.g{{display:grid;grid-template-columns:1fr 1fr;gap:9mm 12mm}}.s{{display:inline-block;background:#f3dfae;color:#5a3f07;font-size:8.5pt;padding:.4mm 2mm;margin-right:2mm}}.ck{{display:grid;grid-template-columns:7mm 1fr 15mm 15mm 15mm;gap:3mm;align-items:center;padding:2.9mm 0;border-top:.3mm solid #d9ccb4;font-size:11pt}}.ck i{{width:5mm;height:5mm;border:.4mm solid #82590b;justify-self:center}}.ck b{{font-weight:500;color:#82590b}}.im{{width:100%;height:62mm;object-fit:cover;margin-bottom:9mm;display:block}}table{{width:100%;border-collapse:collapse;font-size:10pt}}th,td{{text-align:left;vertical-align:top;padding:2.6mm 3mm 2.6mm 0;border-top:.3mm solid #d9ccb4;font-weight:400}}thead th{{font-weight:500;border:0}}tbody th{{font-weight:500}}'''
def foot(n,dk=0):return f'<div class="f"><img src="{A}/{"logo-h-light" if dk else "logo-h"}.svg" alt=""><span>Prepared by Priyansh Malik. All rights reserved.</span><span>{n}</span></div>'
def pg(b,n,c=''):return f'<section class="p {c}">{b}{foot(n,"dk" in c)}</section>'
def cover(h,l,img):return f'<section class="p cv"><img class="bg" src="{img}"><img class="lg" src="{A}/logo-h-light.svg"><div class="t"><h1>{h}</h1><p class="big" style="margin:7mm 0 0;max-width:150mm">{l}</p></div></section>'
row=lambda a,b:f'<div class="r"><h3>{a}</h3><p>{b}</p></div>'
ADDR='202 Modi Tower, 98 Nehru Place, New Delhi 110019';S='<span class="s">Sample</span>'
SITE='priyanshmalik108.github.io/potens-transmission-power'
info=pg('<h2>What to send first</h2><p class="big" style="margin-bottom:9mm">The papers we ask for, in the order we read them. The same list helps with any sale, loan or fundraise.</p>'+''.join(f'<div class="ck" style="grid-template-columns:7mm 1fr"><i></i><span><b>{a}</b><br>{b}</span></div>' for a,b in(('Three years of accounts','Audited if you have them, with the notes and the auditor’s report.'),('This year so far','Monthly sales, gross margin and cash. A spreadsheet is fine.'),('One page about the company','What it makes, for whom, and why they return.'),('Who owns it','Every shareholder, with percentages, and any agreement between them.'),('What it owes','Each loan, its rate, its end date and what was pledged for it.'),('Top ten customers','Names can be hidden. Percentages and years of trading can’t.')))+f'<img class="im" style="margin:9mm 0 0;height:66mm" src="{I}/s-files.webp">',1)
info+=pg('<h2>If we go further</h2>'+''.join(f'<div class="ck" style="grid-template-columns:7mm 1fr"><i></i><span><b>{a}</b><br>{b}</span></div>' for a,b in(('Tax and legal','Open demands, disputes and notices, with a view on each.'),('Property and licences','Titles, leases, approvals and their expiry dates.'),('People','An organisation chart, key contracts and who might leave.'),('Related parties','Dealings with directors, relatives and their companies.'),('Insurance and safety','Policies, claims and injuries for three years.'),('A plan','Three years, with the assumptions written beside the numbers.')))+'<h3 style="margin-top:12mm">Before you send anything</h3><p>Ask for a confidentiality agreement. If a buyer or lender hesitates to sign one, you’ve learned something useful at no cost.</p>'+f'<img class="im" style="margin:8mm 0 0;height:60mm" src="{I}/s-panel.webp">',2)
RD=re.search(r'const A=(\[\[.*?\]\]\]);',(Path(__file__).parent/'ready.js').read_text(),re.S)[1].replace("'",'"');RD=json.loads(RD)
FX=dict((int(a),b) for a,b in re.findall(r"(\d+):'([^']+)'",re.search(r'const F=\{(.*?)\};',(Path(__file__).parent/'ready.js').read_text(),re.S)[1]))
ch='';k=0
for n,q in RD:
    ch+=f'<h3 style="margin-top:4.5mm">{n}</h3>'
    for t in q:k+=1;ch+=f'<div class="ck"><b>{k}</b><span>{t}</span><i></i><i></i><i></i></div>'
lst=pg('<h2 style="margin-bottom:4mm">Ready to list?</h2><p>Twelve checks to print and take to your next board meeting. Mark each one honestly.</p><div class="ck" style="border:0;padding-bottom:0;font-size:9.5pt"><span></span><span></span><span style="text-align:center">Yes</span><span style="text-align:center">Partly</span><span style="text-align:center">No</span></div>'+ch+'<p style="margin-top:7mm" class="soft">Score 2 for yes, 1 for partly and 0 for no. 21 or more is close to ready.</p>',1)
lst+=pg('<h2>If the answer was no</h2><table><tbody>'+''.join(f'<tr><th style="width:9mm;color:#82590b">{i+1}</th><td>{FX[i]}</td><td style="width:44mm;color:#8d7f68">Who, and by when</td></tr>' for i in range(12))+'</tbody></table><p class="soft" style="margin-top:9mm">A general self-check. It isn’t an eligibility test under SEBI or exchange rules, which a registered merchant banker must assess.</p>',2)
tsh=cover('Read a term sheet','Ten clauses, whom each protects and what to ask.',f'{I}/s-letter.webp')
cl=lambda t:f'<div style="border-top:.3mm solid #d9ccb4;padding:4.5mm 0 3mm"><h3>{t[0]}</h3><p class="soft" style="font-size:10pt;margin-bottom:2mm">“{t[1]}”</p><p style="margin-bottom:2mm">{t[2]}</p><p style="margin-bottom:1.5mm"><b style="font-weight:500">Mainly protects:</b> {t[3].lower()}. {t[4]}</p></div>'
for i,(a,b) in enumerate(((0,4),(4,7),(7,10))):tsh+=pg(('<h2>The money and the board</h2>','<h2>Protection</h2>','<h2>Leaving and learning</h2>')[i]+''.join(cl(t) for t in TERM[a:b])+('<p class="soft" style="margin-top:6mm">The example is invented. This guide isn’t legal advice. Have your own lawyer read the real one.</p>' if i==2 else ''),i+2)
import cv2,tempfile
TD=Path(tempfile.mkdtemp())
def jpg(h):
    def r(m):
        p=Path(m[1].replace('file://',''));o=TD/(p.stem+'.jpg');i=cv2.imread(str(p));w=min(i.shape[1],1500);cv2.imwrite(str(o),cv2.resize(i,(w,round(i.shape[0]*w/i.shape[1])),interpolation=cv2.INTER_AREA),[1,82]);return f'src="{o.as_uri()}"'
    return re.sub(r'src="(file://[^"]+\.webp)"',r,h)
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--allow-file-access-from-files']);g=b.new_page()
    for f,t,h in(('first-information-list','What to send first',info),('listing-checklist','Ready to list? A checklist',lst),('term-sheet-guide','Read a term sheet',tsh)):
        T=OUT/f'docs/_{f}.html';T.write_text(f'<!DOCTYPE html><html lang="en"><meta charset="utf-8"><title>{t}</title><style>{CSS}</style>{jpg(h)}');g.goto(T.as_uri());g.evaluate('document.fonts.ready');g.wait_for_timeout(500);import bake;g.evaluate(bake.JS,bake.PAPER);g.wait_for_timeout(300)
        print(f,g.evaluate("[...document.querySelectorAll('.p:not(.cv)')].map(p=>{const f=p.querySelector('.f').getBoundingClientRect().top;let m=0;[...p.children].forEach(c=>{if(!c.classList.contains('f'))m=Math.max(m,c.getBoundingClientRect().bottom)});return Math.round(f-m)})"))
        g.pdf(path=str(OUT/f'docs/{f}.pdf'),print_background=True,prefer_css_page_size=True,tagged=True);T.unlink()
    b.close()
