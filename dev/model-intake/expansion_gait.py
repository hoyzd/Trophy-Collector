"""Planar two-segment leg IK for provisional quadruped gait review."""
import math

def wrap(a):
    return math.atan2(math.sin(a),math.cos(a))

def solve_leg(upper,lower,target,bend):
    ax,ay=upper;bx,by=lower
    l1,l2=math.hypot(ax,ay),math.hypot(bx,by)
    if min(l1,l2)<1e-6:raise ValueError("Degenerate limb")
    x,y=target
    d=math.hypot(x,y)
    if d<1e-8:x,y,d=0.,-1e-8,1e-8
    r=max(abs(l1-l2)+1e-6,min(l1+l2-1e-6,d))
    x,y=x*r/d,y*r/d
    delta=bend*math.acos(max(-1.,min(1.,(r*r-l1*l1-l2*l2)/(2*l1*l2))))
    a=math.atan2(y,x)-math.atan2(l2*math.sin(delta),l1+l2*math.cos(delta))
    b=a+delta
    hip=wrap(a-math.atan2(ay,ax))
    knee=wrap(b-math.atan2(by,bx)-hip)
    return hip,knee,wrap(-hip-knee),(x,y)

def gait_target(rest,phase,stride,lift,duty):
    """Constant-speed stance and smooth lifted return; x is forward."""
    phase%=1.
    x,y=rest
    if phase<duty:
        return x+stride*(.5-phase/duty),y
    t=(phase-duty)/(1-duty)
    return x+stride*(-.5+t*t*(3-2*t)),y+lift*math.sin(math.pi*t)**2

def leg_cycle(upper,lower,phase,stride,lift,duty,bend):
    rest=(upper[0]+lower[0],upper[1]+lower[1])
    target=gait_target(rest,phase,stride,lift,duty)
    return solve_leg(upper,lower,target,bend)
