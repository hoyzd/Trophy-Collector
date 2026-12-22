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


def combined_warp(x, minimum, maximum, hip, shoulder, trunk_extra, neck_start=0.75, neck_end=0.9, neck_extra=0.,tail_end=.17,tail_extra=0.):
    """Add independent, smooth source-space trunk and neck expansion.

    The skull beyond neck_end and hindquarters behind hip undergo rigid
    translation. Both expansions preserve original height and width.
    """
    body, d_body = torso_warp(x, minimum, maximum, hip, shoulder, trunk_extra)
    neck, d_neck = torso_warp(x, minimum, maximum, neck_start, neck_end, neck_extra)
    # Optionally lengthen a demonstrably distinct short donor tail. This
    # interval ends before the measured hind feet; the hindquarters move
    # only under the separate trunk warp.
    if tail_extra==0:
        return body+neck-x,d_body+d_neck-1.
    tail,d_tail=torso_warp(x,minimum,maximum,0,tail_end,tail_extra)
    return body + neck + tail - 2*x, d_body + d_neck + d_tail - 2.
