using System;
namespace TrophyCollector.Probe {
    // Shared, engine-independent movement math. Unity adapter supplies metres and seconds.
    public static class Motion {
        public static (float x, float y) Normalize(float x, float y) {
            float length = (float)Math.Sqrt(x*x+y*y);
            return length > 1f ? (x/length,y/length) : (x,y);
        }
        public static float Pitch(float current, float delta) =>
            Math.Max(-80f, Math.Min(80f, current-delta));
        public static float Axis(float displacement, float radius) =>
            Math.Max(-1f, Math.Min(1f, displacement/Math.Max(1f,radius)));
        public static float Bound(float position, float size) =>
            Math.Max(2f, Math.Min(size-2f,position));
    }
}