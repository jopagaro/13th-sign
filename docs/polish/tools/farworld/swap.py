# w3-farworld: a copy of a packed page with the current routes/shared/farworld.js in place of the packed one (quick looks without a repack)
# python3 docs/polish/tools/farworld/swap.py routes/cancer/The-13th-Sign-Cancer.html out.html
import sys
src,out=sys.argv[1:3]
h=open(src,encoding='utf8').read();fw=open('routes/shared/farworld.js',encoding='utf8').read()
i=h.index('const FARWORLD=(()=>{');j=h.index('return FW})();',i)+len('return FW})();')
k=fw.index('const FARWORLD=(()=>{');l=fw.index('return FW})();')+len('return FW})();')
open(out,'w',encoding='utf8').write(h[:i]+fw[k:l]+h[j:]);print(out)
