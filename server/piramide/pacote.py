import base64,os
q='server/piramide/q';d='assets';N=208
g=[[n for n in range(N) if n%8==0 or n==N-1],[n for n in range(N) if n%8 and n!=N-1]]
for i,l in enumerate(g,1):
    c=','.join('%d:"%s"'%(n,base64.b64encode(open(f'{q}/{n:03d}.webp','rb').read()).decode()) for n in l)
    f=f'{d}/piramide-{i}.js'; open(f,'w',newline='').write('window.vpxPiramide=Object.assign(window.vpxPiramide||{},{'+c+'});\n'); print(f,os.path.getsize(f)//1024,'KB')
