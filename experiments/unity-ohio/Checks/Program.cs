using System;
using TrophyCollector.Probe;
static void Check(bool pass,string label){if(!pass)throw new Exception(label);Console.WriteLine("PASS "+label);}
var n=Motion.Normalize(1,1);
Check(Math.Abs(n.x*n.x+n.y*n.y-1)<.00001,"diagonal speed cap");
var slow=Motion.Normalize(.2f,.3f);
Check(slow.x==.2f&&slow.y==.3f,"analog movement preserved");
Check(Motion.Normalize(0,0)==(0f,0f),"zero input");
Check(Motion.Pitch(0,100)==-80&&Motion.Pitch(0,-100)==80,"camera pitch limit");
Check(Motion.Axis(500,100)==1&&Motion.Axis(-500,100)==-1,"touch joystick clamp");
Check(Motion.Bound(-1,256)==2&&Motion.Bound(300,256)==254,"reserve boundary");
Console.WriteLine("6 engine-independent tests passed; NOT a Unity compile or gameplay test.");