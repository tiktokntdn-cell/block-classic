#if UNITY_EDITOR
using UnityEditor;
using UnityEditor.SceneManagement;
using UnityEngine;
using BlockClassic.Core;
using BlockClassic.Audio;
using BlockClassic.Weather;
using BlockClassic.Modes.Classic;
using BlockClassic.Modes.Normal;
using BlockClassic.Modes.Hard;
using BlockClassic.UI;

namespace BlockClassic.EditorTools
{
    /// <summary>
    /// One-click Unity Editor builder that assembles BlockClassicMain.unity with all managers,
    /// lighting, 3D Mahjong Tower camera, Weather system, AudioSources, and Build Pipelines.
    /// </summary>
    public static class BlockClassicSceneBuilder
    {
        [MenuItem("Block Classic/1. Build Main Scene")]
        public static void BuildMainScene()
        {
            var scene = EditorSceneManager.NewScene(NewSceneSetup.DefaultGameObjects, NewSceneMode.Single);

            GameObject root = new GameObject("BlockClassicSystems");
            GameManager gm = root.AddComponent<GameManager>();
            WeatherService ws = root.AddComponent<WeatherService>();
            WeatherVisualController wv = root.AddComponent<WeatherVisualController>();
            AudioManager am = root.AddComponent<AudioManager>();
            UIManager ui = root.AddComponent<UIManager>();

            gm.WeatherService = ws;
            gm.AudioManager = am;

            GameObject modesObj = new GameObject("GameModes");
            modesObj.AddComponent<ClassicModeController>();
            modesObj.AddComponent<NormalModeController>();
            HardModeController hard = modesObj.AddComponent<HardModeController>();
            GameObject towerPivot = new GameObject("MahjongTowerPivot");
            hard.TowerPivot = towerPivot.transform;
            hard.DebrisSpawner = towerPivot.AddComponent<TowerPhysicsDebris>();

            wv.MainCamera = Camera.main;
            EditorSceneManager.SaveScene(scene, "Assets/Scenes/BlockClassicMain.unity");
            Debug.Log("[BlockClassic] Built Assets/Scenes/BlockClassicMain.unity successfully.");
        }

        [MenuItem("Block Classic/2. Build Android AAB")]
        public static void BuildAndroidAAB()
        {
            EditorUserBuildSettings.buildAppBundle = true;
            BuildPlayerOptions opts = new BuildPlayerOptions
            {
                scenes = new[] { "Assets/Scenes/BlockClassicMain.unity" },
                locationPathName = "Builds/Android/BlockClassic.aab",
                target = BuildTarget.Android,
                options = BuildOptions.None
            };
            BuildPipeline.BuildPlayer(opts);
        }

        [MenuItem("Block Classic/3. Export iOS Xcode Project (for Remote macOS Build)")]
        public static void ExportIosXcodeProject()
        {
            BuildPlayerOptions opts = new BuildPlayerOptions
            {
                scenes = new[] { "Assets/Scenes/BlockClassicMain.unity" },
                locationPathName = "Builds/iOS/XcodeProject",
                target = BuildTarget.iOS,
                options = BuildOptions.None
            };
            BuildPipeline.BuildPlayer(opts);
        }
    }
}
#endif
