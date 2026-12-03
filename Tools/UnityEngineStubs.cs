// Compile-verification stubs for running Microsoft csc.exe on Windows without Unity Editor installed.
// NOT inside Assets/ so Unity Editor never imports this file.
using System;
using System.Collections;

namespace UnityEngine
{
    public class Object
    {
        public static void DontDestroyOnLoad(Object o) {}
        public static void Destroy(Object o) {}
        public static void Destroy(Object o, float t) {}
        public static GameObject Instantiate(GameObject prefab, Vector3 pos, Quaternion rot) { return new GameObject(); }
    }
    public class Component : Object
    {
        public GameObject gameObject;
        public Transform transform;
        public T GetComponent<T>() where T : Component { return default(T); }
    }
    public class Behaviour : Component { public bool enabled; }
    public class MonoBehaviour : Behaviour
    {
        public Coroutine StartCoroutine(IEnumerator routine) { return null; }
    }
    public class Coroutine {}
    public class GameObject : Object
    {
        public Transform transform;
        public void SetActive(bool active) {}
        public T GetComponent<T>() where T : Component { return default(T); }
        public T AddComponent<T>() where T : Component { return default(T); }
    }
    public class Transform : Component
    {
        public Vector3 position;
        public Quaternion rotation;
    }
    public class CanvasGroup : Component { public float alpha; }
    public class HeaderAttribute : Attribute { public HeaderAttribute(string h) {} }
    public struct Vector2
    {
        public float x, y;
        public float magnitude { get { return (float)Math.Sqrt(x * x + y * y); } }
        public static Vector2 operator -(Vector2 a, Vector2 b) { return new Vector2 { x = a.x - b.x, y = a.y - b.y }; }
    }
    public struct Vector3
    {
        public float x, y, z;
        public Vector3(float x, float y, float z) { this.x = x; this.y = y; this.z = z; }
        public static Vector3 up { get { return new Vector3(0, 1, 0); } }
        public static Vector3 operator +(Vector3 a, Vector3 b) { return new Vector3(a.x + b.x, a.y + b.y, a.z + b.z); }
        public static Vector3 operator *(Vector3 a, float s) { return new Vector3(a.x * s, a.y * s, a.z * s); }
    }
    public struct Quaternion
    {
        public static Quaternion Euler(float x, float y, float z) { return default(Quaternion); }
        public static Quaternion LookRotation(Vector3 f, Vector3 u) { return default(Quaternion); }
    }
    public struct Color
    {
        public float r, g, b, a;
        public Color(float r, float g, float b, float a) { this.r = r; this.g = g; this.b = b; this.a = a; }
        public Color(float r, float g, float b) : this(r, g, b, 1f) {}
        public static Color white { get { return new Color(1, 1, 1, 1); } }
        public static Color Lerp(Color a, Color b, float t) { return b; }
    }
    public enum TextureFormat { RGBA32 }
    public class Texture2D : Object
    {
        public Texture2D(int w, int h, TextureFormat f, bool m) {}
        public void SetPixel(int x, int y, Color c) {}
        public void Apply() {}
    }
    public class Camera : Component { public Color backgroundColor; }
    public class Light : Component { public float intensity; }
    public class ParticleSystem : Component
    {
        public struct MinMaxGradient { public static implicit operator MinMaxGradient(Color c) { return default(MinMaxGradient); } }
        public struct MainModule { public MinMaxGradient startColor; }
        public MainModule main;
        public bool isPlaying;
        public void Play() { isPlaying = true; }
        public void Stop() { isPlaying = false; }
        public void Emit(int count) {}
    }
    public enum ForceMode { Impulse }
    public class Rigidbody : Component
    {
        public void AddForce(Vector3 f, ForceMode m) {}
        public void AddTorque(Vector3 t, ForceMode m) {}
    }
    public class BoxCollider : Component {}
    public class AudioClip : Object
    {
        public static AudioClip Create(string n, int len, int ch, int freq, bool s) { return new AudioClip(); }
        public void SetData(float[] data, int offset) {}
    }
    public class AudioSource : Component
    {
        public AudioClip clip;
        public bool loop;
        public bool mute;
        public float volume;
        public bool isPlaying;
        public void Play() { isPlaying = true; }
        public void Stop() { isPlaying = false; }
        public void PlayOneShot(AudioClip c) {}
    }
    public static class Time { public static float deltaTime = 0.016f; public static float unscaledDeltaTime = 0.016f; public static float timeScale = 1f; }
    public static class Mathf
    {
        public const float PI = 3.14159265f;
        public static float Abs(float v) { return Math.Abs(v); }
        public static float Max(float a, float b) { return Math.Max(a, b); }
        public static float Min(float a, float b) { return Math.Min(a, b); }
        public static float Sin(float f) { return (float)Math.Sin(f); }
        public static float Cos(float f) { return (float)Math.Cos(f); }
        public static float Lerp(float a, float b, float t) { return a + (b - a) * t; }
    }
    public static class Random { public static float Range(float min, float max) { return min; } }
    public enum KeyCode { LeftArrow, RightArrow, UpArrow, DownArrow, A, D, W, S, Space, C }
    public enum TouchPhase { Began, Moved, Ended }
    public struct Touch { public TouchPhase phase; public Vector2 position; }
    public enum LocationServiceStatus { Stopped, Initializing, Running, Failed }
    public struct LocationInfo { public float latitude; public float longitude; }
    public class LocationService
    {
        public bool isEnabledByUser;
        public LocationServiceStatus status;
        public LocationInfo lastData;
        public void Start(float a, float b) {}
        public void Stop() {}
    }
    public static class Input
    {
        public static int touchCount;
        public static LocationService location = new LocationService();
        public static bool GetKeyDown(KeyCode k) { return false; }
        public static Touch GetTouch(int i) { return default(Touch); }
    }
    public static class SleepTimeout { public const int NeverSleep = -1; }
    public static class Screen { public static int sleepTimeout; }
    public enum NetworkReachability { NotReachable, ReachableViaCarrierDataNetwork, ReachableViaLocalAreaNetwork }
    public static class Application
    {
        public static int targetFrameRate;
        public static string persistentDataPath = ".";
        public static NetworkReachability internetReachability = NetworkReachability.ReachableViaLocalAreaNetwork;
    }
    public class WaitForSecondsRealtime { public WaitForSecondsRealtime(float s) {} }
}

namespace UnityEngine.Networking
{
    public class DownloadHandler { public string text; }
    public class UnityWebRequest : IDisposable
    {
        public enum Result { InProgress, Success, ConnectionError, ProtocolError }
        public int timeout;
        public Result result;
        public DownloadHandler downloadHandler = new DownloadHandler();
        public static UnityWebRequest Get(string url) { return new UnityWebRequest(); }
        public object SendWebRequest() { return null; }
        public void Dispose() {}
    }
}

namespace UnityEngine.UI
{
    public class Text : UnityEngine.Component { public string text; }
}
