using UnityEngine;
namespace TrophyCollector.Probe {
    [RequireComponent(typeof(CharacterController))]
    public sealed class Explorer : MonoBehaviour {
        public Camera view;
        public float reserveSize = 256f;
        private CharacterController motor;
        private int moveFinger=-1, lookFinger=-1;
        private Vector2 moveOrigin, movePoint;
        private float yaw, pitch, gravity, fps;
        private bool mouseLook;
        private void Awake() {
            motor=GetComponent<CharacterController>();
            yaw=transform.eulerAngles.y;
            Application.targetFrameRate=60;
        }
        private void OnDisable() {moveFinger=lookFinger=-1; movePoint=Vector2.zero;}
        private void OnApplicationFocus(bool active) {
            if(!active){moveFinger=lookFinger=-1;movePoint=Vector2.zero;mouseLook=false;}
        }
        private void Update() {
            float dt=Time.deltaTime;
            fps=Mathf.Lerp(fps,1f/Mathf.Max(.001f,dt),.05f);
            float x=(Input.GetKey(KeyCode.D)?1:0)-(Input.GetKey(KeyCode.A)?1:0);
            float y=(Input.GetKey(KeyCode.W)?1:0)-(Input.GetKey(KeyCode.S)?1:0);
            foreach(Touch t in Input.touches) {
                if(t.phase==TouchPhase.Began) {
                    if(t.position.x<Screen.width*.45f && moveFinger<0) {
                        moveFinger=t.fingerId;moveOrigin=movePoint=t.position;
                    } else if(t.position.x>=Screen.width*.45f && lookFinger<0) lookFinger=t.fingerId;
                }
                if(t.fingerId==moveFinger) {
                    if(t.phase==TouchPhase.Ended||t.phase==TouchPhase.Canceled) moveFinger=-1;
                    else movePoint=t.position;
                }
                if(t.fingerId==lookFinger) {
                    if(t.phase==TouchPhase.Ended||t.phase==TouchPhase.Canceled) lookFinger=-1;
                    else if(t.phase==TouchPhase.Moved) {
                        yaw+=t.deltaPosition.x*120f/Screen.height;
                        pitch=Motion.Pitch(pitch,t.deltaPosition.y*120f/Screen.height);
                    }
                }
            }
            if(moveFinger>=0) {
                float radius=Mathf.Max(50,Screen.height*.12f);
                x=Motion.Axis(movePoint.x-moveOrigin.x,radius);
                y=Motion.Axis(movePoint.y-moveOrigin.y,radius);
            }
            if(Input.touchCount==0) {
                mouseLook=Input.GetMouseButton(1);
                if(mouseLook) {
                    yaw+=Input.GetAxisRaw("Mouse X")*2f;
                    pitch=Motion.Pitch(pitch,Input.GetAxisRaw("Mouse Y")*2f);
                }
            }
            transform.rotation=Quaternion.Euler(0,yaw,0);
            if(view!=null)view.transform.localRotation=Quaternion.Euler(pitch,0,0);
            var input=Motion.Normalize(x,y);
            float speed=Input.GetKey(KeyCode.LeftShift)?4.2f:2.4f;
            gravity=motor.isGrounded?-1f:Mathf.Max(-24f,gravity-9.81f*dt);
            Vector3 velocity=(transform.right*input.x+transform.forward*input.y)*speed;
            velocity.y=gravity;
            motor.Move(velocity*dt);
            Vector3 pos=transform.position;
            Vector3 clamped=new Vector3(Motion.Bound(pos.x,reserveSize),pos.y,Motion.Bound(pos.z,reserveSize));
            if((pos-clamped).sqrMagnitude>.00001f) motor.Move(clamped-pos);
        }
        private void OnGUI() {
            GUI.Label(new Rect(12,8,Screen.width-24,26),"UNITY TECHNICAL PROBE   |   "+Mathf.RoundToInt(fps)+" FPS");
            GUI.Label(new Rect(12,34,Screen.width-24,30),"Left drag: walk   /   Right drag: look   /   PC: WASD + right mouse");
            if(moveFinger>=0) {
                float r=Mathf.Max(50,Screen.height*.12f);
                GUI.Box(new Rect(moveOrigin.x-r,Screen.height-moveOrigin.y-r,r*2,r*2),"MOVE");
            }
        }
    }
}