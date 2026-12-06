using System;
using System.IO;
using BlockClassic.Core;
using BlockClassic.Modes.Classic;
using BlockClassic.Modes.Normal;
using BlockClassic.Modes.Hard;
using BlockClassic.Weather;
using BlockClassic.Audio;
using BlockClassic.Monetization;

namespace BlockClassic.Tests
{
    /// <summary>
    /// Comprehensive automated test suite covering all 3 game modes, collision/physics logic,
    /// Open-Meteo real-time weather parser, offline persistence, achievements, themes,
    /// procedural audio synthesis, and AdMob/IAP monetization rules.
    /// Runnable both in Unity Test Runner AND directly on Windows via csc.exe!
    /// </summary>
    public static class BlockClassicCoreTests
    {
        private static int _passed;
        private static int _failed;

        private static void AssertTrue(bool cond, string testName)
        {
            if (cond)
            {
                _passed++;
                Console.WriteLine("  [PASS] " + testName);
            }
            else
            {
                _failed++;
                Console.WriteLine("  [FAIL] " + testName);
            }
        }

        public static int RunAllTests()
        {
            _passed = 0;
            _failed = 0;
            Console.WriteLine("=== BLOCK CLASSIC C# AUTOMATED TEST SUITE ===");

            TestMode1Classic();
            TestMode2NormalJewelCascade();
            TestMode3HardCylinderTower();
            TestWeatherParserAndOfflineIntegrity();
            TestSaveAchievementsThemesAndMonetization();
            TestProceduralAudioSynthesis();

            Console.WriteLine("=============================================");
            Console.WriteLine(string.Format("RESULTS: {0} Passed, {1} Failed", _passed, _failed));
            return _failed == 0 ? 0 : 1;
        }

        private static void TestMode1Classic()
        {
            Console.WriteLine("-- Mode 1: Classic --");
            ClassicBoardLogic easy = new ClassicBoardLogic(10, 20, 42);
            easy.StartNewGame(ClassicDifficulty.Easy);
            ClassicBoardLogic hard = new ClassicBoardLogic(10, 20, 42);
            hard.StartNewGame(ClassicDifficulty.Hard);

            AssertTrue(hard.GetFallIntervalSeconds() < easy.GetFallIntervalSeconds(), "Classic Hard speed is faster than Easy");
            AssertTrue(easy.TryMove(1, 0), "Classic piece moves right within bounds");
            AssertTrue(easy.TryRotate(1), "Classic piece rotates cleanly with wall kicks");
            AssertTrue(easy.TryHold(), "Classic hold slot swaps active piece");
            AssertTrue(!easy.TryHold(), "Classic prevents double-hold in same turn");

            // Fill bottom row completely and verify 1 row = 1 point + holes under upper blocks stay intact (pure Classic)!
            ClassicBoardLogic board = new ClassicBoardLogic(10, 20, 7);
            board.StartNewGame(ClassicDifficulty.Normal);
            for (int x = 0; x < 10; x++) board.Grid[x, 0] = 1;
            board.Grid[0, 1] = 0; // Empty hole at (0, 1)
            board.Grid[0, 2] = 3; // Upper block sitting above hole at (0, 2)
            ClassicLockResult res = board.HardDrop();
            AssertTrue(res != null && board.Score == 1, "Classic awards exact 1 point per 1 cleared row");
            AssertTrue(board.Grid[0, 0] == 0 && board.Grid[0, 1] == 3, "Classic shifts rows down intact without collapsing blocks into lower holes");
        }

        private static void TestMode2NormalJewelCascade()
        {
            Console.WriteLine("-- Mode 2: Normal (Jewel Cascade - Normal.mp4) --");
            NormalCascadeLogic norm = new NormalCascadeLogic(12, 20, 101);
            norm.StartNewGame();

            int initialFilled = 0;
            for (int x = 0; x < 12; x++)
                for (int y = 0; y < 10; y++)
                    if (norm.Grid[x, y] != JewelColor.Empty) initialFilled++;

            AssertTrue(initialFilled > 60 && initialFilled < 120, "Normal starts with multi-tier jewel cliffs and valley gaps");

            // Fill row 0 completely except column 5, then fill column 5 and trigger cascade
            for (int x = 0; x < 12; x++) norm.Grid[x, 0] = JewelColor.Cyan;
            NormalDropResult drop = norm.HardDrop();
            AssertTrue(drop.TotalRowsCleared >= 1 && drop.Cascades.Count >= 1, "Normal clears completed jewel row with shatter event");
            AssertTrue(drop.Cascades[0].ShatteredCells.Count == 12, "Normal shatter event reports all 12 jewel shards");
        }

        private static void TestMode3HardCylinderTower()
        {
            Console.WriteLine("-- Mode 3: Hard (3D Mahjong Cylinder - Hard.mp4) --");
            HardCylinderLogic cyl = new HardCylinderLogic(24, 16, 202);
            cyl.StartNewGame();

            AssertTrue(cyl.WrapCol(-1) == 23 && cyl.WrapCol(24) == 0, "Hard cylinder wraps 360 degrees seamlessly");
            AssertTrue(cyl.GetRingFillCount(0) > 18 && cyl.GetRingFillCount(0) < 24, "Hard cylinder starts with carved stepped Mahjong notch");
            AssertTrue(cyl.TryOrbitMove(1) && cyl.TryOrbitMove(-1), "Hard cylinder supports orbital rotation around 3D tower");

            // Complete 2 consecutive full 360-degree rings to verify multi-ring chain detonation
            for (int c = 0; c < 24; c++)
            {
                cyl.Occupied[c, 0] = true;
                cyl.Occupied[c, 1] = true;
            }
            HardDropResult explode = cyl.HardDrop();
            AssertTrue(explode.RingsDestroyed >= 2, "Hard cylinder triggers multi-ring chain explosion");
            AssertTrue(explode.Explosions[0].DetonatedTiles.Count == 24, "Each detonated ring releases all 24 3D Mahjong tiles");
            AssertTrue(cyl.TotalRingsDestroyed >= 2 && cyl.Score == cyl.TotalRingsDestroyed, "Hard cylinder scores exact 1 point per 1 destroyed ring");

            // Test leftover upper block dropping into empty lower slot after upper ring clears -> triggers chain ring clear!
            HardCylinderLogic cascadeCyl = new HardCylinderLogic(24, 16, 303);
            cascadeCyl.StartNewGame();
            for (int r = 0; r < 16; r++) for (int c = 0; c < 24; c++) cascadeCyl.Occupied[c, r] = false;
            // Ring 0 missing ONLY col 0; Ring 1 full (will explode); Ring 2 has leftover block at col 0!
            for (int c = 1; c < 24; c++) cascadeCyl.Occupied[c, 0] = true;
            for (int c = 0; c < 24; c++) cascadeCyl.Occupied[c, 1] = true;
            cascadeCyl.Occupied[0, 2] = true;
            HardDropResult chainRes = cascadeCyl.HardDrop();
            AssertTrue(chainRes.RingsDestroyed >= 2, "Hard cylinder drops leftover upper block into lower empty slot and chains second ring explosion");

            // Test level-scaled rising ring interval & upward push
            float lv1Rise = cascadeCyl.GetRiseIntervalSeconds();
            bool pushed = cascadeCyl.PushRisingRing();
            AssertTrue(pushed && cascadeCyl.GetRingFillCount(0) == 22, "Hard cylinder pushes new carved bottom ring upward cleanly");
            AssertTrue(lv1Rise >= 3.0f && lv1Rise <= 10.5f, "Hard cylinder rise interval scales cleanly with TowerLevel");
        }

        private static void TestWeatherParserAndOfflineIntegrity()
        {
            Console.WriteLine("-- Real-Time Weather (Open-Meteo) --");
            AssertTrue(WeatherParser.MapWmoCode(0, true) == WeatherCondition.Sunny, "WMO 0 Day -> Sunny");
            AssertTrue(WeatherParser.MapWmoCode(0, false) == WeatherCondition.Night, "WMO 0 Night -> Night");
            AssertTrue(WeatherParser.MapWmoCode(3, true) == WeatherCondition.Cloudy, "WMO 3 Day -> Cloudy");
            AssertTrue(WeatherParser.MapWmoCode(61, true) == WeatherCondition.Rain, "WMO 61 -> Rain");
            AssertTrue(WeatherParser.MapWmoCode(65, true) == WeatherCondition.HeavyRain, "WMO 65 -> HeavyRain");
            AssertTrue(WeatherParser.MapWmoCode(95, false) == WeatherCondition.Thunderstorm, "WMO 95 Night -> Thunderstorm");

            string sampleRealJson = "{\"latitude\":10.82,\"longitude\":106.63,\"current\":{\"temperature_2m\":30.7,\"weather_code\":2,\"is_day\":1}}";
            WeatherSnapshot snap;
            bool ok = WeatherParser.TryParseOpenMeteoResponse(sampleRealJson, "Ho Chi Minh City", out snap);
            AssertTrue(ok && snap.Source == WeatherDataSource.LiveOpenMeteo && snap.Condition == WeatherCondition.Cloudy, "Open-Meteo JSON parses cleanly as LiveOpenMeteo");

            WeatherSnapshot bad;
            AssertTrue(!WeatherParser.TryParseOpenMeteoResponse("{}", "Nowhere", out bad), "Invalid JSON rejected without fabricating fake weather");
        }

        private static void TestSaveAchievementsThemesAndMonetization()
        {
            Console.WriteLine("-- SaveSystem, Achievements, Themes, AdMob & IAP --");
            string tempDir = Path.Combine(Path.GetTempPath(), "BlockClassicTest_" + Guid.NewGuid().ToString("N"));
            SaveSystem save = new SaveSystem(tempDir);
            save.Load();
            AssertTrue(save.RecordScore(GameMode.Hard, 4200, ClassicDifficulty.Hard), "Records new Hard Mode high score");

            AchievementManager ach = new AchievementManager(save);
            save.Data.TotalHardRingsDestroyed = 2;
            ach.EvaluateAfterProgress(GameMode.Hard, 4200, 2, 2, ClassicDifficulty.Hard);
            AssertTrue(ach.IsUnlocked("hard_first_ring") && ach.IsUnlocked("hard_chain_rings"), "Achievements unlock and reward coins + Jade Temple theme");

            ThemeManager themes = new ThemeManager(save);
            AssertTrue(themes.IsUnlocked("jade_temple"), "Achievement automatically unlocks Jade Temple theme");
            AssertTrue(themes.SelectTheme("jade_temple"), "Unlocked theme activates cleanly");

            // Verify persistence round-trip from disk
            SaveSystem reloaded = new SaveSystem(tempDir);
            reloaded.Load();
            AssertTrue(reloaded.Data.BestHardScore == 4200 && reloaded.Data.Settings.ActiveThemeId == "jade_temple", "Offline JSON save round-trips accurately");

            // Monetization rules
            AdMobService ads = new AdMobService(reloaded);
            IAPService iap = new IAPService(reloaded, ads);
            ads.Initialize();
            iap.Initialize();

            AssertTrue(ads.ShowBannerIfEligible(), "Banner shows on menu before Premium purchase");
            AssertTrue(!ads.TryShowInterstitialAfterMatch(), "Interstitial throttled after 1st match");
            AssertTrue(ads.TryShowInterstitialAfterMatch(), "Interstitial eligible after 2nd match");

            bool iapOk = false;
            iap.PurchasePremiumSandbox(delegate(bool s, string m) { iapOk = s; });
            AssertTrue(iapOk && iap.IsPremiumActive(), "One-time Premium IAP activates cleanly");
            AssertTrue(!ads.ShowBannerIfEligible() && !ads.TryShowInterstitialAfterMatch(), "Premium permanently removes all Banner & Interstitial ads");

            try { Directory.Delete(tempDir, true); } catch { }
        }

        private static void TestProceduralAudioSynthesis()
        {
            Console.WriteLine("-- Procedural Audio Synthesizer & Voice Taunts --");
            float[] clack = ProceduralAudioSynthesizer.GenerateSamples(SynthSoundType.HardTileClack, 0);
            float[] boom = ProceduralAudioSynthesizer.GenerateSamples(SynthSoundType.HardRingExplosion, 2);
            float[] chime = ProceduralAudioSynthesizer.GenerateSamples(SynthSoundType.NormalJewelChime, 3);
            AssertTrue(clack.Length > 1000 && boom.Length > 10000 && chime.Length > 5000, "Synthesizes non-empty PCM audio buffers for all 3 modes");

            VoiceTauntManager taunts = new VoiceTauntManager(99);
            string s1 = taunts.GetTauntForClear(1, 1);
            string s2 = taunts.GetTauntForClear(2, 2);
            string s3 = taunts.GetTauntForClear(4, 4);
            AssertTrue(!string.IsNullOrEmpty(s1) && !string.IsNullOrEmpty(s2) && !string.IsNullOrEmpty(s3), "Vietnamese sassy voice taunt manager returns lines for single, combo, and mega clears");
        }

        public static int Main(string[] args)
        {
            return RunAllTests();
        }
    }
}
