import base64, hashlib, json, os, subprocess, urllib.request, urllib.error
out = subprocess.run(["/.sprite/bin/sprite-env","connectors","find","github"],capture_output=True,text=True,timeout=30)
base = json.loads(out.stdout)["connector"]["gateway_base_url"].rstrip("/")
def call(m,p,payload=None):
    req=urllib.request.Request(base+p,method=m,data=json.dumps(payload).encode() if payload else None,
      headers={"Accept":"application/vnd.github+json","Content-Type":"application/json","User-Agent":"kaviro-games-publisher"})
    try:
        with urllib.request.urlopen(req,timeout=60) as r: return r.status,json.loads(r.read().decode() or "{}")
    except urllib.error.HTTPError as e: return e.code,json.loads(e.read().decode() or "{}")
owner,repo="kavirostudio-create","kaviro-games"
st,r=call("POST","/user/repos",{"name":repo,"description":"Eighty-five small browser games by Kaviro Studio: arcade, puzzle, strategy, words, racing, trading and more.","homepage":"https://kavirostudio-create.github.io/kaviro-games/","private":False,"auto_init":False})
print("create:",st,r.get("full_name") or r.get("message"))
call("PATCH",f"/repos/{owner}/{repo}",{"description":"Eighty-five small browser games by Kaviro Studio: arcade, puzzle, strategy, words, racing, trading and more."})
root=os.path.dirname(os.path.abspath(__file__)); files=[]
for dp,_,fns in os.walk(root):
    for fn in fns:
        if fn=="publish.py": continue
        files.append(os.path.relpath(os.path.join(dp,fn),root))
for rel in sorted(files):
    raw=open(os.path.join(root,rel),"rb").read()
    content=base64.b64encode(raw).decode()
    st,ex=call("GET",f"/repos/{owner}/{repo}/contents/{rel}")
    blob=hashlib.sha1(b"blob "+str(len(raw)).encode()+b"\0"+raw).hexdigest()
    if st==200 and ex.get("sha")==blob:
        print(rel,"unchanged");continue
    payload={"message":("Update " if st==200 else "Add ")+rel,"content":content}
    if st==200 and ex.get("sha"): payload["sha"]=ex["sha"]
    st,resp=call("PUT",f"/repos/{owner}/{repo}/contents/{rel}",payload)
    print(rel,st,resp.get("message",""))
    if st not in (200,201): raise SystemExit(1)
st,resp=call("POST",f"/repos/{owner}/{repo}/pages",{"source":{"branch":"main","path":"/"}})
print("pages:",st,resp.get("html_url") or resp.get("message"))
