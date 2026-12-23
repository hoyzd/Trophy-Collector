"""Staged model-space correction for an asymmetrically posed source paw.

Correct only the documented foreleg in the original source coordinate frame;
preserve body height, opposite leg, skull, texture coordinates and winding.
The smooth shear is applied to geometric normals as well as positions.
"""
from math import sqrt,hypot
from skin import smooth

def curve_at(v,points):
    if v<=points[0][0]: return points[0][1]
    for (a,x),(b,y) in zip(points,points[1:]):
        if v<=b:return x+(y-x)*smooth(v,a,b)
    return points[-1][1]

def neutral_foreleg(point,normal,xmin,xmax,height,half,cfg):
    if not cfg:return point,normal
    side=cfg["side"]
    def shift(q):
        x,y,z=q
        u=(x-xmin)/(xmax-xmin)*48-.5
        v=(1-y/height)*24-.5
        # Broad transition near the shoulder limits shear; the far leg
        # and central torso remain unchanged rather than mirroring a whole body.
        gate=smooth(u,22,31)*(1-smooth(u,43,48))*smooth(side*z,half*.12,half*.6)
        return curve_at(v,cfg["cells"])*(xmax-xmin)/48*gate
    x,y,z=point;offset=shift(point)
    if abs(offset)<1e-12:return point,normal
    eps=1e-5
    dx,dy,dz=[(shift(tuple(q+eps if j==i else q for j,q in enumerate(point)))-shift(tuple(q-eps if j==i else q for j,q in enumerate(point))))/(2*eps) for i in range(3)]
    if 1+dx<=.1:raise ValueError("Foreleg correction folds source mesh")
    nx=normal[0]/(1+dx);ny=normal[1]-dy*nx;nz=normal[2]-dz*nx
    length=sqrt(nx*nx+ny*ny+nz*nz)
    return (x+offset,y,z),(nx/length,ny/length,nz/length) if length else normal
