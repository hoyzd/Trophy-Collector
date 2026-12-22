"""Small shared 3-D two-link sprawled-leg gait solver for staged reptile rigs."""
import math
import numpy as np
def unit(x):
    v=np.asarray(x,float);return v/max(float(np.linalg.norm(v)),1e-9)
def quat_between(a,b):
    x,y=unit(a),unit(b);d=float(np.clip(x@y,-1.,1.))
    if d<-.999999:
        axis=unit(np.cross(x,[1,0,0] if abs(x[0])<.9 else [0,1,0]));return np.r_[axis,0.]
    q=np.r_[np.cross(x,y),1+d];return q/max(float(np.linalg.norm(q)),1e-9)
def product(a,b):
    av,aw=np.asarray(a[:3]),a[3];bv,bw=np.asarray(b[:3]),b[3]
    return np.r_[aw*bv+bw*av+np.cross(av,bv),aw*bw-av@bv]
def inverse(q):return np.r_[-np.asarray(q[:3]),q[3]]
def rotate(q,v):
    return product(product(q,np.r_[v,0.]),inverse(q))[:3]
def solve(upper,lower,target):
    """Bind upper/lower lengths unchanged; preserve the resting knee bend side."""
    a=np.asarray(upper,float);b=np.asarray(lower,float);t=np.asarray(target,float)
    la,lb=float(np.linalg.norm(a)),float(np.linalg.norm(b))
    direction=unit(t);d=float(np.clip(np.linalg.norm(t),abs(la-lb)+1e-6,la+lb-1e-6))
    aligned=(la*la-lb*lb+d*d)/(2*d)
    bend=math.sqrt(max(0,la*la-aligned*aligned))
    # Project the original bend vector onto the desired foot-target plane.
    knee=a-direction*float(a@direction)
    if np.linalg.norm(knee)<1e-6:knee=np.cross(direction,[0,1,0] if abs(direction[1])<.9 else [1,0,0])
    new_upper=aligned*direction+bend*unit(knee)
    new_lower=d*direction-new_upper
    qhip=quat_between(a,new_upper)
    qknee=quat_between(b,rotate(inverse(qhip),new_lower))
    qfoot=inverse(product(qhip,qknee))
    return qhip,qknee,qfoot,new_upper+new_lower
def walk_cycle(upper,lower,phase,stride,lift,root_raise,duty=.64):
    # A stance foot moves backward relative to the traveling root; swing returns
    # anteriorly and rises smoothly. No world-space speed claim: actual runtime
    # must drive root speed from stride length/period.
    p=phase%1.
    if p<duty:
        # Smooth endpoint velocity avoids a derivative jump when swing starts.
        u=p/duty;u=u*u*(3-2*u);dx=stride*(.5-u);dy=0.
    else:
        u=(p-duty)/(1-duty);s=u*u*(3-2*u)
        dx=stride*(s-.5);dy=lift*math.sin(math.pi*u)**2
    home=np.asarray(upper)+np.asarray(lower)
    target=home+np.array([dx,dy-root_raise,0.])
    return solve(upper,lower,target)

def ground_cycle(upper,lower,phase,stride,lift,root_raise,duty=.64,toe_pitch=.12):
    """Staged ground-contact gait. Constant backward stance velocity matches
    preview forward root speed; Hermite swing meets stance velocity continuously.
    Runtime root travel is not part of the rig and must be validated separately.
    """
    p=phase%1.
    if p<duty:
        u=p/duty;dx=stride*(.5-u);dy=0.;pitch=0.
    else:
        u=(p-duty)/(1-duty);m=-stride*(1-duty)/duty
        # Cubic Hermite endpoints -stride/2, +stride/2 with equal negative
        # endpoint velocity. Foot lifts before forward swing and settles.
        dx=(2*u**3-3*u*u+1)*(-stride/2)+(u**3-2*u*u+u)*m+(-2*u**3+3*u*u)*(stride/2)+(u**3-u*u)*m
        dy=lift*math.sin(math.pi*u)**2;pitch=toe_pitch*math.sin(math.pi*u)**2
    home=np.asarray(upper)+np.asarray(lower);qh,qk,qf,target=solve(upper,lower,home+np.array([dx,dy-root_raise,0.]))
    qtoe=np.array([0,0,math.sin(pitch/2),math.cos(pitch/2)])
    return qh,qk,product(qf,qtoe),target
