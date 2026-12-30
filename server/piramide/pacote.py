# Comprime os quadros gravados (server/piramide/q) e monta assets/piramide-1.js e piramide-2.js.
import base64,io,os
from PIL import Image
q='server/piramide/q';d='assets';N=240
def b64(n):
    o=io.BytesIO(); Image.open(f'{q}/{n:03d}.webp').convert('RGB').save(o,'webp',quality=46,method=6); return base64.b64encode(o.getvalue()).decode()
g=[[n for n in range(N) if n%8==0 or n==N-1],[n for n in range(N) if n%8 and n!=N-1]]
for i,l in enumerate(g,1):
    f=f'{d}/piramide-{i}.js'; open(f,'w',newline='').write('window.vpxPiramide=Object.assign(window.vpxPiramide||{},{'+','.join('%d:"%s"'%(n,b64(n)) for n in l)+'});\n'); print(f,os.path.getsize(f)//1024,'KB')
