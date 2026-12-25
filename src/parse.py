import re,zlib
d=open('sing.ai','rb').read()
def obj(n):
    m=re.search(rb'(?:^|[\r\n])%d 0 obj\s*'%n,d); s=m.end()
    e=d.index(b'endobj',s); o=d[s:e]
    if b'stream' in o:
        h=o[:o.index(b'stream')]; st=s+o.index(b'stream')+6
        while d[st:st+1] in b'\r\n': st+=1
        L=re.search(rb'/Length (\d+)( 0 R)?',h); l=int(L[1])
        b=d[st:st+l]
        return h, (zlib.decompress(b) if b'FlateDecode' in h else b)
    return o,None
n=int(re.search(rb"/Contents (\d+) 0 R",d)[1])
h,c=obj(n)
print(h[:200],len(c)); open('content.txt','wb').write(c)


