import sys,base64,os
q,d=sys.argv[1:3]; os.makedirs(d,exist_ok=True)
g=[[n for n in range(160) if n%8==0 or n==159],[n for n in range(160) if n%8 and n!=159]]
for i,l in enumerate(g,1):
    c=','.join('%d:"%s"'%(n,base64.b64encode(open(f'{q}/{n:03d}.webp','rb').read()).decode()) for n in l)
    f=f'{d}/piramide-{i}.js'; open(f,'w',newline='').write('window.apexxPiramide=Object.assign(window.apexxPiramide||{},{'+c+'});\n'); print(f,os.path.getsize(f)//1024,'KB')
