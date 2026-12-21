"""Lengthen the trunk between hip and shoulder without scaling the skull or limbs."""
import math

def torso_warp(x, minimum, maximum, hip, shoulder, extra):
    """Return the warped longitudinal coordinate and its local derivative.

    Hip/shoulder are normalized source landmarks. Outside the trunk interval
    the mesh is translated rigidly; vertical and lateral size are untouched.
    """
    length=maximum-minimum
    if not (length>0 and 0<=hip<shoulder<=1 and 0<=extra<=.30):
        raise ValueError("Invalid torso adjustment")
    start=minimum+hip*length
    span=(shoulder-hip)*length
    t=max(0.,min(1.,(x-start)/span))
    gain=length*extra
    return x+gain*(t*t*(3-2*t)-.5),1+gain*6*t*(1-t)/span

def torso_normal(normal, derivative):
    x,y,z=normal
    x/=derivative
    length=math.sqrt(x*x+y*y+z*z)
    return (x/length,y/length,z/length) if length else normal
