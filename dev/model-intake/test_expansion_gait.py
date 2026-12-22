import math,unittest
from expansion_gait import solve_leg,gait_target,leg_cycle
def rotate(v,a):
    x,y=v
    return (math.cos(a)*x-math.sin(a)*y,math.sin(a)*x+math.cos(a)*y)
class GaitTests(unittest.TestCase):
    def test_inverse_kinematics(self):
        upper=(.03,-.32);lower=(-.05,-.27)
        for sign in [-1,1]:
            for target in [(.10,-.50),(-.12,-.43),(.0,-.9)]:
                h,k,f,p=solve_leg(upper,lower,target,sign)
                a,b=rotate(upper,h),rotate(lower,h+k)
                self.assertAlmostEqual(a[0]+b[0],p[0])
                self.assertAlmostEqual(a[1]+b[1],p[1])
                self.assertAlmostEqual(math.sin(h+k+f),0.)
    def test_stance_and_swing(self):
        rest=(0.,-.5)
        self.assertEqual(gait_target(rest,0,.2,.08,.6),(.1,-.5))
        self.assertAlmostEqual(gait_target(rest,.3,.2,.08,.6)[0],0.)
        self.assertAlmostEqual(gait_target(rest,.8,.2,.08,.6)[1],-.42)
        self.assertEqual(gait_target(rest,0,.2,.08,.6),gait_target(rest,1,.2,.08,.6))
        self.assertEqual(leg_cycle((0,-.3),(0,-.25),0,.15,.08,.6,1),leg_cycle((0,-.3),(0,-.25),1,.15,.08,.6,1))
if __name__=='__main__':unittest.main()
