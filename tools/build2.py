import json, math, os, shutil, numpy as np, cv2
from PIL import Image
from scipy.spatial import Delaunay
import rig2
P=json.load(open('proj.json')); C=json.load(open('canvas.json')); Wd=P['world']; A=P['att']; SB=dict(P['slots'])
_cf=json.load(open('newart/cape3/frame.json')); _a=A['02_cape']; A['02_cape']=dict(_a, x=_a['x']+(_cf['w']-_a['w'])/2, w=_cf['w'], h=_cf['h'])   # blown cape (cape3): frame widened to the right
CW,CH=C['W'],C['H']; ox,oy=C['ox'],C['oy']
RX,RY=rig2.ROOT
B={n:dict(parent=p,s=np.array(s,float),e=np.array(e,float)) for n,p,s,e,g in rig2.bones}
order=[n for n,*_ in rig2.bones]; bidx={n:i for i,n in enumerate(order)}
def Y(p): return np.array([p[0]-RX, RY-p[1]],float)  # canvas -> spine world
for n in order:
    b=B[n]; d=Y(b['e'])-Y(b['s']); b['a']=math.atan2(d[1],d[0]); b['len']=float(np.hypot(*d)); b['S']=Y(b['s'])
def tolocal(n,pw):  # spine-world point -> bone local
    b=B[n]; v=pw-b['S']; c,s=math.cos(-b['a']),math.sin(-b['a']); return np.array([v[0]*c-v[1]*s, v[0]*s+v[1]*c])
# layer placement on canvas
def placement(stem):
    bn=SB[stem]; a=A[stem]; cx=Wd[bn][0]+a['x']; cy=Wd[bn][1]+a['y']
    L=round(cx-a['w']/2+ox); T=round(oy-(cy+a['h']/2)); return L,T,int(a['w']),int(a['h'])
def segd(p,a,b):
    a,b=np.array(a,float),np.array(b,float); ab=b-a; t=np.clip(((p-a)@ab)/max(ab@ab,1),0,1)
    return np.linalg.norm(p-(a+t[...,None]*ab),axis=-1) if p.ndim>1 else np.linalg.norm(p-(a+t*ab))
meshes={}; report=[]
for stem,slot,kind,bl,budget,ov in rig2.layers:
    if kind!='mesh': continue
    L,T,w,h=placement(stem)
    im=np.asarray(Image.open(f'in/images/{stem}.png').convert('RGBA'))
    m=(im[...,3]>20).astype(np.uint8)
    m=cv2.copyMakeBorder(m,6,6,6,6,cv2.BORDER_CONSTANT)  # local w/ margin
    m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,np.ones((5,5),np.uint8))
    md=cv2.dilate(m,np.ones((9,9),np.uint8))
    cs,_=cv2.findContours(md,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE); c=max(cs,key=cv2.contourArea)
    target=max(8,int(round(budget*0.5)))
    lo,hi=0.5,200.0
    for _ in range(40):
        eps=(lo+hi)/2; hp=cv2.approxPolyDP(c,eps,True)
        if len(hp)>target: lo=eps
        else: hi=eps
    hp=cv2.approxPolyDP(c,hi,True)[:,0,:].astype(float)
    # push outward 2px
    cen=hp.mean(0); M=cv2.moments(c); 
    out=[]
    n_=len(hp)
    for i in range(n_):
        p0,p1,p2=hp[i-1],hp[i],hp[(i+1)%n_]
        nrm=np.array([(p2-p0)[1],-(p2-p0)[0]]); nrm/=np.linalg.norm(nrm)+1e-9
        q=p1+nrm*2
        if cv2.pointPolygonTest(c,(float(q[0]),float(q[1])),False)>=0: q=p1-nrm*2
        out.append(q)
    hull=np.array(out)-6+[L,T]  # canvas coords
    hull[:,0]=np.clip(hull[:,0],L,L+w); hull[:,1]=np.clip(hull[:,1],T,T+h)
    area=cv2.contourArea(c); n_int=max(budget-len(hull),3)
    sp=math.sqrt(area/n_int)*0.95
    er=cv2.erode(m,np.ones((7,7),np.uint8))
    if er.sum()==0: er=cv2.erode(m,np.ones((5,5),np.uint8))
    inside=lambda q: 0<=int(q[1])-T+6<er.shape[0] and 0<=int(q[0])-L+6<er.shape[1] and er[int(q[1])-T+6,int(q[0])-L+6]>0
    cand=[]
    # rows across bones at start, mid, end
    for bn in bl:
        s_,e_=ov.get(bn,(B[bn]['s'],B[bn]['e'])); s_,e_=np.array(s_,float),np.array(e_,float)
        d=e_-s_; ln=np.linalg.norm(d)+1e-9; u=d/ln; pn=np.array([-u[1],u[0]])
        for t in (0,0.5,1):
            p=s_+d*t
            for k in range(-12,13): cand.append(p+pn*k*sp)
    # staggered grid
    for j,yy in enumerate(np.arange(T,T+h,sp*0.9)):
        for xx in np.arange(L+(sp/2 if j%2 else 0),L+w,sp): cand.append(np.array([xx,yy]))
    pts=[]
    for q in cand:
        if not inside(q): continue
        if np.min(np.linalg.norm(hull-q,axis=1))<0.45*sp: continue
        if pts and np.min(np.linalg.norm(np.array(pts)-q,axis=1))<0.6*sp: continue
        pts.append(q)
    # trim to budget
    while len(hull)+len(pts)>budget and len(pts)>3:
        P_=np.array(pts); D=np.linalg.norm(P_[:,None]-P_[None],axis=2)+np.eye(len(P_))*1e9
        i=np.argmin(D.min(1)); pts.pop(i)
    V=np.vstack([hull,np.array(pts)]) if pts else hull
    tri=Delaunay(V).simplices
    mm=cv2.dilate(m,np.ones((9,9),np.uint8))
    def inm(q): 
        x,y=int(round(q[0]))-L+6,int(round(q[1]))-T+6
        return 0<=y<mm.shape[0] and 0<=x<mm.shape[1] and mm[y,x]>0
    keep=[]
    for t in tri:
        tm=np.zeros(m.shape,np.uint8); p=(V[t]-[L,T]+6).round().astype(np.int32); cv2.fillPoly(tm,[p],1)
        tot=tm.sum(); ins=(tm&m).sum()
        if tot==0: continue
        if ins/tot>0.15 or ins>40: keep.append(t)
    tri=np.array(keep)
    # weights
    Wt=np.zeros((len(V),len(bl)))
    for k,bn in enumerate(bl):
        s_,e_=ov.get(bn,(B[bn]['s'],B[bn]['e'])); Wt[:,k]=1/(segd(V,s_,e_)+8)**3
    def norm(Wt):
        Wt=Wt.copy()
        if Wt.shape[1]>4:
            idx=np.argsort(-Wt,1)[:,4:]; np.put_along_axis(Wt,idx,0,1)
        Wt/=Wt.sum(1,keepdims=True); Wt[Wt<0.02]=0; Wt/=Wt.sum(1,keepdims=True); return Wt
    Wt=norm(Wt); nh=len(hull)
    nb=[set() for _ in V]
    for t in tri:
        for i in t: nb[i].update(t)
    for _ in range(2):
        W2=Wt.copy()
        for i in range(nh,len(V)):
            ns=[j for j in nb[i] if j!=i]
            if ns: W2[i]=0.5*Wt[i]+0.5*Wt[ns].mean(0)
        Wt=norm(W2)
    Wt=np.round(Wt,3); Wt/=Wt.sum(1,keepdims=True)
    meshes[slot]=dict(stem=stem,V=V,tri=tri,W=Wt,bones=bl,hull=nh,L=L,T=T,w=w,h=h)
    report.append((slot,len(V),len(tri),budget))
for r in report: print(r)
print('total verts',sum(r[1] for r in report))
import pickle; pickle.dump(meshes,open('meshes.pkl','wb'))
# ---------- JSON
J={"skeleton":{"spine":"4.2.00","images":"./images/","x":-RX,"y":-(CH-RY),"width":CW,"height":CH},"bones":[],"slots":[],"ik":[],"physics":[],"skins":[{"name":"default","attachments":{}}],"animations":{}}
for n in order:
    b=B[n]; e={"name":n}
    if b['parent']:
        pb=B[b['parent']]; l=tolocal(b['parent'],b['S']); e["parent"]=b['parent']; e["x"]=round(float(l[0]),2); e["y"]=round(float(l[1]),2)
        e["rotation"]=round(math.degrees(b['a']-pb['a']),2)
    else: e["rotation"]=round(math.degrees(b['a']),2)
    e["length"]=round(b['len'],2)
    if n.startswith('fx_') or n=='ik_hand_r': e["color"]="c878ffff"
    J["bones"].append(e)
# IK: chain end exactly at target
rl=math.degrees(B['forearm_r']['a']-B['shoulder_r']['a']); rl=(rl+180)%360-180
J["ik"].append({"name":"ik_hand_r","bones":["shoulder_r","forearm_r"],"target":"ik_hand_r","bendPositive": rl>0,"mix":0})  # idle = FK follow-through; key mix up for planted-fist moves
skin=J["skins"][0]["attachments"]
os.makedirs('out/images',exist_ok=True)
for stem,slot,kind,bl,budget,ov in rig2.layers:
    shutil.copy(f'in/images/{stem}.png',f'out/images/{stem}.png')
    J["slots"].append({"name":slot,"bone":bl[0] if kind=='region' else bl[0],"attachment":stem})
    L,T,w,h=placement(stem)
    if kind=='region':
        bn=bl[0]; c=Y((L+w/2,T+h/2)); l=tolocal(bn,c)
        skin[slot]={stem:{"x":round(float(l[0]),2),"y":round(float(l[1]),2),"rotation":round(-math.degrees(B[bn]['a']),2),"width":w,"height":h}}
    else:
        M_=meshes[slot]; uvs=[]; verts=[]
        for v,wr in zip(M_['V'],M_['W']):
            uvs+= [round(float((v[0]-L)/w),5), round(float((v[1]-T)/h),5)]
            nz=[(k,x) for k,x in enumerate(wr) if x>0]
            verts.append(len(nz))
            for k,x in nz:
                bn=bl[k]; l=tolocal(bn,Y(v)); verts+= [bidx[bn],round(float(l[0]),2),round(float(l[1]),2),round(float(x),4)]
        skin[slot]={stem:{"type":"mesh","uvs":uvs,"triangles":[int(i) for i in M_['tri'].flatten()],"vertices":verts,"hull":int(M_['hull']),"width":w,"height":h}}
for n in order:
    for pre,(ine,st,dmp,ms,gr,mix) in rig2.PHYS.items():
        if n.startswith(pre):
            if mix is None: mix=round(min(0.9,0.6+0.1*(int(n[-1])-1)),2)
            J["physics"].append({"name":"phys_"+n,"bone":n,"rotate":1,"x":0,"y":0,"inertia":ine,"strength":st,"damping":dmp,"mass":ms,"wind":0,"gravity":gr,"mix":mix})
# validate
names=set(order)
assert all(s["bone"] in names for s in J["slots"])
seen=set()
for b in J["bones"]:
    assert b.get("parent") is None or b["parent"] in seen; seen.add(b["name"])
for slot,M_ in meshes.items():
    assert M_['tri'].max()<len(M_['V']); assert np.allclose(M_['W'].sum(1),1,atol=1e-3)
for st in [l[0] for l in rig2.layers]: assert os.path.exists(f'out/images/{st}.png')
json.dump(J,open('out/thor.json','w'),indent=1)
print('ok', len(J["bones"]),'bones',len(J["slots"]),'slots',len(J["physics"]),'physics')
