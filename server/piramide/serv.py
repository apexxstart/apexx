import http.server,os,re
D=os.path.dirname(os.path.abspath(__file__)); os.makedirs(D+"/q",exist_ok=True)
class H(http.server.SimpleHTTPRequestHandler):
    def __init__(s,*a,**k): super().__init__(*a,directory=D,**k)
    def do_POST(s):
        n=re.fullmatch(r"/q/(\d{3})",s.path)
        b=s.rfile.read(int(s.headers["Content-Length"]))
        if n: open(D+"/q/"+n[1]+".webp","wb").write(b)
        s.send_response(200); s.end_headers()
http.server.ThreadingHTTPServer(("127.0.0.1",8799),H).serve_forever()