"""Insère (ou remplace) le globe animé dans bonjour-jennifer.html, entre <!--GLOBE--> et <!--/GLOBE-->."""
import re,sys
SRC=sys.argv[1] if len(sys.argv)>1 else "bonjour-jennifer.html"
D="/home/claude/mapwork/"
d3=open(D+"node_modules/d3-array/dist/d3-array.min.js").read()+"\n"+open(D+"node_modules/d3-geo/dist/d3-geo.min.js").read()
geo=open(D+"geo.json").read()
geo=__import__("json").dumps({k:v for k,v in __import__("json").loads(geo).items() if k in("land","fr","ec","G","LJ")}).replace("<","\\u003c")
block="<!--GLOBE-->\n<script>"+d3+"</script>\n<script>window.GEOD="+geo+";</script>\n<script>"+open(D+"globe.js").read()+"</script>\n<script>"+open(D+"sky.js").read()+"</script>\n<!--/GLOBE-->\n"
s=open(SRC,encoding="utf-8").read()
if "<!--GLOBE-->" in s: s=re.sub(r"<!--GLOBE-->.*?<!--/GLOBE-->\n",lambda m:block,s,flags=re.S)
else:
    i=s.rindex("<script>\n{"); s=s[:i]+block+s[i:]
open(SRC,"w",encoding="utf-8").write(s); print("globe ok",len(block)//1024,"Ko")
