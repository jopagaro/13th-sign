"""Optional street art pass. Leave all scene state, phone and inputs with Sign13."""
from pathlib import Path

STYLE = r"""
<style id="mar-hud">
#stage {
 --u:min(1vw,1.77778vh); --chalk:#fff4d8; --foil:#f9c66d; --ink:#101727;
 --label:'Helvetica Neue',Helvetica,Arial,sans-serif;
 --headline:'Arial Narrow','Helvetica Neue',Arial,sans-serif;
 --cast:0 .12em .12em #020611,0 .12em .48em #020611;
}
#stage #keys,#stage .s13-obj {display:none}
#stage #place,#stage #goal,#stage #prompt{
 color:var(--chalk);font:700 max(10px,1.05varU)/1.22 var(--label);
 text-shadow:var(--cast);letter-spacing:.035em;text-transform:none
}
#stage #place {
 top:4.9%;left:3.5%;padding-left:4.65varU;text-transform:uppercase;
 color:#ffe2ab;font-size:max(8px,.81varU);letter-spacing:.115em;
 background:linear-gradient(90deg,#04102285,transparent);padding-right:2varU
}
#stage #place b{
 font:italic 900 2.43varU/1.1 Georgia,serif;letter-spacing:-.04em;
 color:var(--chalk);margin:0 0 .2varU; text-transform:none;
}
#stage #place svg{
 position:absolute;top:-.25varU;left:0;width:3.95varU;height:4.65varU;
 filter:drop-shadow(0 2px 2px #03091d);
}
#stage #goal {
 top:5.5%;right:3.5%;font:italic 800 max(12px,1.4varU)/1.3 var(--headline);
 letter-spacing:.005em;padding:.35em 1em .38em 2.8em;
 background:linear-gradient(90deg,transparent,#0a1423ba 48%,#081327ee);
 clip-path:polygon(0 0,100% 0,calc(100% - .55em) 100%,0 100%);
}
#stage #goal:empty {display:none}
#stage #goal:after,#stage #prompt:after{
 content:'';position:absolute;inset:0 .28em 0 auto;width:.24em;
 background:var(--foil);transform:skew(-15deg);box-shadow:-.38em 0 #d68b44
}
#stage #prompt{
 bottom:13%;margin:auto;width:max-content;padding:.45em 1.8em .45em .7em;
 font:italic 800 max(13px,1.55varU)/1.35 var(--headline);
 clip-path:polygon(.52em 0,100% 0,calc(100% - .55em) 100%,0 100%);
 background:#0a1423ed
}
#stage #prompt b,#stage .s13-dlg kbd{
 border:0;border-radius:.11em;color:var(--ink);background:var(--chalk);
 box-shadow:0 .13em 0 #a98f66;text-shadow:none;font-weight:900
}
#stage #prompt b{font-size:.85em;background:var(--foil);margin-left:.45em}
#stage:has(.s13-talking) :is(#goal,#place,#prompt,.s13-hint),
#stage:has(.s13-ph.open) :is(#place,#goal,#prompt),
#stage:has(.s13-ph.peek) #goal {visibility:hidden}
#stage .s13-dlg{
 width:62varU;margin-left:-31varU;bottom:4.1varU;min-height:0;
 filter:drop-shadow(0 .35varU .42varU #0007);
}
#stage .s13-dlg-panel{
 inset:0;background:linear-gradient(98deg,#081123f7,#101c30ed 50%,#081020cc);
 clip-path:polygon(1.25varU 0,100% 0,calc(100% - 1.25varU) 100%,0 100%);
 border-bottom:.12varU solid #e5bd72;
}
#stage .s13-dlg-panel:after,#stage .s13-dlg-panel:before,
#stage .s13-dlg-edge,#stage .s13-dlg-name:after{display:none}
#stage .s13-dlg-name{
 top:-1.95varU;left:1.77varU;min-width:0;height:2.5varU;padding:0 1.4varU;
 background:var(--foil);border:0;border-radius:0;box-shadow:-.34varU 0 #0a1222,-.67varU 0 #ca7840,-1varU 0 #0a1222,-1.35varU 0 #f4b25f;
 animation:none;
}
#stage .s13-dlg-name span{
 font:italic 900 1.46varU/1 var(--headline);color:#0c1626;text-shadow:none;letter-spacing:.055em;
}
#stage .s13-dlg-text{
 font:600 max(13px,1.87varU)/1.32 var(--label);padding:1.55varU 4.7varU 1.48varU 3varU;
 color:var(--chalk);text-shadow:0 .1em .18em #000;
}
#stage .s13-dlg.narr .s13-dlg-text{font-style:italic}
#stage .s13-dlg-foot{
 right:.9varU;bottom:100%;font:bold max(9px,.88varU)/1.25 var(--label);
 letter-spacing:.075em;color:var(--chalk);text-shadow:var(--cast);margin:0 0 .45varU
}
#stage .s13-dlg-next{
 right:2.5varU;bottom:2.05varU;border:0;width:1.1varU;height:1.24varU;
 background:var(--foil);clip-path:polygon(0 0,42% 0,100% 50%,42% 100%,0 100%,54% 50%);
 animation:none;
}
#stage .s13-bars.on~.s13-dlg{bottom:3.3varU}
</style>
"""

SCRIPT = r"""
<script>
(()=>{
 const place=document.querySelector('#place b');
 // Keep the trailing text node free for the campaign clock.
 place.insertAdjacentHTML('beforebegin',`<svg aria-hidden="true" viewBox="0 0 64 74">
 <path fill="#0e192c" stroke="#ffdc9e" stroke-width="2.5" d="M4 9Q18 10 32 3Q46 10 60 9L57 41Q55 56 32 70Q9 56 7 41Z"/>
 <path fill="none" stroke="#ab8751" d="M9 14L32 9L55 14L52 40Q50 54 32 64Q14 52 12 40Z"/>
 <path fill="#a94331" d="M11 28L54 16L53 30L12 43Z"/>
 <path fill="#ffda88" d="M32 11l1.9 5 5.1 1-5.1 1.8L32 24l-1.9-5.2L25 17l5.1-1Z"/>
 <text x="32" y="44" font-family="Georgia,serif" text-anchor="middle" fill="#ffe8b1" font-weight="bold" font-size="22" stroke="#07111e" stroke-width="3" paint-order="stroke">XIII</text>
 <path fill="#edba6b" d="M21 48h22l-3 3H24zm5 5h12l-6 5Z"/></svg>`);
 if(!location.search.includes('test'))return;
 Sign13.ui.mount();
 const panel=document.querySelector('#stage .s13'),get=k=>panel.querySelector('.s13-dlg'+k);
 Sign13.ui.fade(false,1);
 if(new URLSearchParams(location.hash.slice(1)).get('s')==='leaving'){
   document.querySelector('#place').lastChild.textContent='Downtown Port Aurelia · Friday · 11:57 PM';
 }
 window.StreetHUD={
  dialogue(name,text){
   panel.classList.add('s13-talking');
   get('').classList.add('on','wait');
   get('-name span').textContent=name;
   get('-shown').textContent=text;
   get('-keys').innerHTML='<kbd>E</kbd> Next <kbd>X</kbd> Hold to skip';
  },
  clear(){panel.classList.remove('s13-talking');get('').classList.remove('on','wait')}
 };
})();
</script>
"""


def inject(html: str) -> str:
    """Use the game's actual character panels. Demo hooks exist only on ?test."""
    import re
    if '<style id="mar-hud">' in html:
        return html
    if '<div class="hud" id="place">' not in html:
        raise ValueError("Expected the Altair street page")
    css = re.sub(r'(-?[\d.]+)varU', r'calc(\1 * var(--u))', STYLE)
    return html.replace('</body>', css + SCRIPT + '</body>', 1)


if __name__ == '__main__':
    import sys
    here = Path(__file__).resolve().parent
    src = Path(sys.argv[1]) if len(sys.argv)>1 else here.parents[2]/'altair-street'/'The-13th-Sign-Altair-Street.html'
    dst = Path(sys.argv[2]) if len(sys.argv)>2 else here/'preview.html'
    dst.write_text(inject(src.read_text()))
