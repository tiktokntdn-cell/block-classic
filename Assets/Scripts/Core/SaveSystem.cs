using System;
using System.Collections.Generic;
using System.IO;
using System.Text;

namespace BlockClassic.Core
{
    [Serializable]
    public class CachedWeatherRecord
    {
        public bool HasValidCache;
        public int ConditionIndex;
        public int WmoCode;
        public float TemperatureCelsius;
        public bool IsDay;
        public double Latitude;
        public double Longitude;
        public string LocationName;
        public long UpdatedUnixSeconds;
    }

    [Serializable]
    public class PlayerSettingsData
    {
        public bool SfxEnabled = true;
        public bool MusicEnabled = true;
        public bool WeatherEffectsEnabled = true;
        public bool VibrationEnabled = true;
        public float SfxVolume = 0.85f;
        public float MusicVolume = 0.55f;
        public int SelectedClassicDifficulty = (int)ClassicDifficulty.Normal;
        public string ActiveThemeId = "obsidian_neon";
    }

    [Serializable]
    public class PlayerProgressData
    {
        public int Version = 1;
        public int BestClassicEasy;
        public int BestClassicNormal;
        public int BestClassicHard;
        public int BestNormalScore;
        public int BestHardScore;

        public int TotalGamesPlayed;
        public int TotalClassicLines;
        public int TotalNormalCascades;
        public int TotalHardRingsDestroyed;
        public int HighestCombo;
        public int RewardCoins;

        public bool IsPremiumUnlocked;

        public List<string> UnlockedAchievements = new List<string>();
        public List<string> UnlockedThemes = new List<string> { "obsidian_neon", "royal_jewel" };

        public PlayerSettingsData Settings = new PlayerSettingsData();
        public CachedWeatherRecord LastWeather = new CachedWeatherRecord();
    }

    /// <summary>
    /// Offline-first JSON persistence layer. Works identically in Unity mobile builds and standalone .NET tests.
    /// </summary>
    public class SaveSystem
    {
        private readonly string _savePath;
        public PlayerProgressData Data { get; private set; }

        public SaveSystem(string directoryPath)
        {
            if (string.IsNullOrEmpty(directoryPath))
            {
                directoryPath = ".";
            }
            _savePath = Path.Combine(directoryPath, GameConstants.SaveFileName);
            Data = new PlayerProgressData();
        }

        public string SavePath { get { return _savePath; } }

        public void Load()
        {
            try
            {
                if (!File.Exists(_savePath))
                {
                    Data = new PlayerProgressData();
                    EnsureDefaultThemes();
                    return;
                }

                string raw = File.ReadAllText(_savePath, Encoding.UTF8);
                PlayerProgressData parsed = Deserialize(raw);
                Data = parsed ?? new PlayerProgressData();
                EnsureDefaultThemes();
            }
            catch (Exception)
            {
                Data = new PlayerProgressData();
                EnsureDefaultThemes();
            }
        }

        public bool Save()
        {
            try
            {
                string dir = Path.GetDirectoryName(_savePath);
                if (!string.IsNullOrEmpty(dir) && !Directory.Exists(dir))
                {
                    Directory.CreateDirectory(dir);
                }

                string json = Serialize(Data);
                File.WriteAllText(_savePath, json, Encoding.UTF8);
                return true;
            }
            catch (Exception)
            {
                return false;
            }
        }

        public bool RecordScore(GameMode mode, int score, ClassicDifficulty difficulty)
        {
            bool isNewRecord = false;
            Data.TotalGamesPlayed++;

            if (mode == GameMode.Classic)
            {
                if (difficulty == ClassicDifficulty.Easy && score > Data.BestClassicEasy)
                {
                    Data.BestClassicEasy = score;
                    isNewRecord = true;
                }
                else if (difficulty == ClassicDifficulty.Normal && score > Data.BestClassicNormal)
                {
                    Data.BestClassicNormal = score;
                    isNewRecord = true;
                }
                else if (difficulty == ClassicDifficulty.Hard && score > Data.BestClassicHard)
                {
                    Data.BestClassicHard = score;
                    isNewRecord = true;
                }
            }
            else if (mode == GameMode.Normal)
            {
                if (score > Data.BestNormalScore)
                {
                    Data.BestNormalScore = score;
                    isNewRecord = true;
                }
            }
            else if (mode == GameMode.Hard)
            {
                if (score > Data.BestHardScore)
                {
                    Data.BestHardScore = score;
                    isNewRecord = true;
                }
            }

            Save();
            return isNewRecord;
        }

        public int GetBestScore(GameMode mode, ClassicDifficulty difficulty)
        {
            if (mode == GameMode.Classic)
            {
                if (difficulty == ClassicDifficulty.Easy) return Data.BestClassicEasy;
                if (difficulty == ClassicDifficulty.Hard) return Data.BestClassicHard;
                return Data.BestClassicNormal;
            }
            if (mode == GameMode.Normal) return Data.BestNormalScore;
            return Data.BestHardScore;
        }

        private void EnsureDefaultThemes()
        {
            if (Data.UnlockedThemes == null) Data.UnlockedThemes = new List<string>();
            if (!Data.UnlockedThemes.Contains("obsidian_neon")) Data.UnlockedThemes.Add("obsidian_neon");
            if (!Data.UnlockedThemes.Contains("royal_jewel")) Data.UnlockedThemes.Add("royal_jewel");
            if (Data.UnlockedAchievements == null) Data.UnlockedAchievements = new List<string>();
            if (Data.Settings == null) Data.Settings = new PlayerSettingsData();
            if (Data.LastWeather == null) Data.LastWeather = new CachedWeatherRecord();
        }

        /// <summary>
        /// Zero-dependency deterministic JSON serializer so it runs cleanly both inside Unity and in offline .NET tests.
        /// </summary>
        public static string Serialize(PlayerProgressData d)
        {
            StringBuilder sb = new StringBuilder();
            sb.AppendLine("{");
            sb.AppendFormat("  \"Version\": {0},\n", d.Version);
            sb.AppendFormat("  \"BestClassicEasy\": {0},\n", d.BestClassicEasy);
            sb.AppendFormat("  \"BestClassicNormal\": {0},\n", d.BestClassicNormal);
            sb.AppendFormat("  \"BestClassicHard\": {0},\n", d.BestClassicHard);
            sb.AppendFormat("  \"BestNormalScore\": {0},\n", d.BestNormalScore);
            sb.AppendFormat("  \"BestHardScore\": {0},\n", d.BestHardScore);
            sb.AppendFormat("  \"TotalGamesPlayed\": {0},\n", d.TotalGamesPlayed);
            sb.AppendFormat("  \"TotalClassicLines\": {0},\n", d.TotalClassicLines);
            sb.AppendFormat("  \"TotalNormalCascades\": {0},\n", d.TotalNormalCascades);
            sb.AppendFormat("  \"TotalHardRingsDestroyed\": {0},\n", d.TotalHardRingsDestroyed);
            sb.AppendFormat("  \"HighestCombo\": {0},\n", d.HighestCombo);
            sb.AppendFormat("  \"RewardCoins\": {0},\n", d.RewardCoins);
            sb.AppendFormat("  \"IsPremiumUnlocked\": {0},\n", d.IsPremiumUnlocked ? "true" : "false");
            sb.AppendFormat("  \"UnlockedAchievements\": [{0}],\n", JoinStringArray(d.UnlockedAchievements));
            sb.AppendFormat("  \"UnlockedThemes\": [{0}],\n", JoinStringArray(d.UnlockedThemes));
            sb.AppendLine("  \"Settings\": {");
            sb.AppendFormat("    \"SfxEnabled\": {0},\n", d.Settings.SfxEnabled ? "true" : "false");
            sb.AppendFormat("    \"MusicEnabled\": {0},\n", d.Settings.MusicEnabled ? "true" : "false");
            sb.AppendFormat("    \"WeatherEffectsEnabled\": {0},\n", d.Settings.WeatherEffectsEnabled ? "true" : "false");
            sb.AppendFormat("    \"VibrationEnabled\": {0},\n", d.Settings.VibrationEnabled ? "true" : "false");
            sb.AppendFormat("    \"SfxVolume\": {0},\n", d.Settings.SfxVolume.ToString(System.Globalization.CultureInfo.InvariantCulture));
            sb.AppendFormat("    \"MusicVolume\": {0},\n", d.Settings.MusicVolume.ToString(System.Globalization.CultureInfo.InvariantCulture));
            sb.AppendFormat("    \"SelectedClassicDifficulty\": {0},\n", d.Settings.SelectedClassicDifficulty);
            sb.AppendFormat("    \"ActiveThemeId\": \"{0}\"\n", Escape(d.Settings.ActiveThemeId));
            sb.AppendLine("  },");
            sb.AppendLine("  \"LastWeather\": {");
            sb.AppendFormat("    \"HasValidCache\": {0},\n", d.LastWeather.HasValidCache ? "true" : "false");
            sb.AppendFormat("    \"ConditionIndex\": {0},\n", d.LastWeather.ConditionIndex);
            sb.AppendFormat("    \"WmoCode\": {0},\n", d.LastWeather.WmoCode);
            sb.AppendFormat("    \"TemperatureCelsius\": {0},\n", d.LastWeather.TemperatureCelsius.ToString(System.Globalization.CultureInfo.InvariantCulture));
            sb.AppendFormat("    \"IsDay\": {0},\n", d.LastWeather.IsDay ? "true" : "false");
            sb.AppendFormat("    \"Latitude\": {0},\n", d.LastWeather.Latitude.ToString(System.Globalization.CultureInfo.InvariantCulture));
            sb.AppendFormat("    \"Longitude\": {0},\n", d.LastWeather.Longitude.ToString(System.Globalization.CultureInfo.InvariantCulture));
            sb.AppendFormat("    \"LocationName\": \"{0}\",\n", Escape(d.LastWeather.LocationName));
            sb.AppendFormat("    \"UpdatedUnixSeconds\": {0}\n", d.LastWeather.UpdatedUnixSeconds);
            sb.AppendLine("  }");
            sb.Append("}");
            return sb.ToString();
        }

        public static PlayerProgressData Deserialize(string json)
        {
            if (string.IsNullOrEmpty(json)) return new PlayerProgressData();
            PlayerProgressData d = new PlayerProgressData();
            d.Version = ExtractInt(json, "Version", 1);
            d.BestClassicEasy = ExtractInt(json, "BestClassicEasy", 0);
            d.BestClassicNormal = ExtractInt(json, "BestClassicNormal", 0);
            d.BestClassicHard = ExtractInt(json, "BestClassicHard", 0);
            d.BestNormalScore = ExtractInt(json, "BestNormalScore", 0);
            d.BestHardScore = ExtractInt(json, "BestHardScore", 0);
            d.TotalGamesPlayed = ExtractInt(json, "TotalGamesPlayed", 0);
            d.TotalClassicLines = ExtractInt(json, "TotalClassicLines", 0);
            d.TotalNormalCascades = ExtractInt(json, "TotalNormalCascades", 0);
            d.TotalHardRingsDestroyed = ExtractInt(json, "TotalHardRingsDestroyed", 0);
            d.HighestCombo = ExtractInt(json, "HighestCombo", 0);
            d.RewardCoins = ExtractInt(json, "RewardCoins", 0);
            d.IsPremiumUnlocked = ExtractBool(json, "IsPremiumUnlocked", false);
            d.UnlockedAchievements = ExtractStringArray(json, "UnlockedAchievements");
            d.UnlockedThemes = ExtractStringArray(json, "UnlockedThemes");

            d.Settings.SfxEnabled = ExtractBool(json, "SfxEnabled", true);
            d.Settings.MusicEnabled = ExtractBool(json, "MusicEnabled", true);
            d.Settings.WeatherEffectsEnabled = ExtractBool(json, "WeatherEffectsEnabled", true);
            d.Settings.VibrationEnabled = ExtractBool(json, "VibrationEnabled", true);
            d.Settings.SfxVolume = ExtractFloat(json, "SfxVolume", 0.85f);
            d.Settings.MusicVolume = ExtractFloat(json, "MusicVolume", 0.55f);
            d.Settings.SelectedClassicDifficulty = ExtractInt(json, "SelectedClassicDifficulty", 1);
            d.Settings.ActiveThemeId = ExtractString(json, "ActiveThemeId", "obsidian_neon");

            d.LastWeather.HasValidCache = ExtractBool(json, "HasValidCache", false);
            d.LastWeather.ConditionIndex = ExtractInt(json, "ConditionIndex", 0);
            d.LastWeather.WmoCode = ExtractInt(json, "WmoCode", 0);
            d.LastWeather.TemperatureCelsius = ExtractFloat(json, "TemperatureCelsius", 25f);
            d.LastWeather.IsDay = ExtractBool(json, "IsDay", true);
            d.LastWeather.Latitude = ExtractDouble(json, "Latitude", 0.0);
            d.LastWeather.Longitude = ExtractDouble(json, "Longitude", 0.0);
            d.LastWeather.LocationName = ExtractString(json, "LocationName", "");
            d.LastWeather.UpdatedUnixSeconds = ExtractLong(json, "UpdatedUnixSeconds", 0);
            return d;
        }

        private static string Escape(string s)
        {
            if (string.IsNullOrEmpty(s)) return "";
            return s.Replace("\\", "\\\\").Replace("\"", "\\\"");
        }

        private static string JoinStringArray(List<string> items)
        {
            if (items == null || items.Count == 0) return "";
            StringBuilder sb = new StringBuilder();
            for (int i = 0; i < items.Count; i++)
            {
                if (i > 0) sb.Append(", ");
                sb.AppendFormat("\"{0}\"", Escape(items[i]));
            }
            return sb.ToString();
        }

        private static string ExtractRawValue(string json, string key)
        {
            string pattern = "\"" + key + "\"";
            int idx = json.IndexOf(pattern, StringComparison.Ordinal);
            if (idx < 0) return null;
            int colon = json.IndexOf(':', idx + pattern.Length);
            if (colon < 0) return null;
            int start = colon + 1;
            while (start < json.Length && char.IsWhiteSpace(json[start])) start++;
            int end = start;
            while (end < json.Length && json[end] != ',' && json[end] != '}' && json[end] != '\n' && json[end] != '\r')
                end++;
            return json.Substring(start, end - start).Trim();
        }

        private static int ExtractInt(string json, string key, int fallback)
        {
            string raw = ExtractRawValue(json, key);
            int val;
            return int.TryParse(raw, out val) ? val : fallback;
        }

        private static long ExtractLong(string json, string key, long fallback)
        {
            string raw = ExtractRawValue(json, key);
            long val;
            return long.TryParse(raw, out val) ? val : fallback;
        }

        private static float ExtractFloat(string json, string key, float fallback)
        {
            string raw = ExtractRawValue(json, key);
            float val;
            return float.TryParse(raw, System.Globalization.NumberStyles.Float, System.Globalization.CultureInfo.InvariantCulture, out val) ? val : fallback;
        }

        private static double ExtractDouble(string json, string key, double fallback)
        {
            string raw = ExtractRawValue(json, key);
            double val;
            return double.TryParse(raw, System.Globalization.NumberStyles.Float, System.Globalization.CultureInfo.InvariantCulture, out val) ? val : fallback;
        }

        private static bool ExtractBool(string json, string key, bool fallback)
        {
            string raw = ExtractRawValue(json, key);
            if (raw == "true") return true;
            if (raw == "false") return false;
            return fallback;
        }

        private static string ExtractString(string json, string key, string fallback)
        {
            string pattern = "\"" + key + "\"";
            int idx = json.IndexOf(pattern, StringComparison.Ordinal);
            if (idx < 0) return fallback;
            int colon = json.IndexOf(':', idx + pattern.Length);
            if (colon < 0) return fallback;
            int q1 = json.IndexOf('"', colon + 1);
            if (q1 < 0) return fallback;
            int q2 = json.IndexOf('"', q1 + 1);
            if (q2 < 0) return fallback;
            return json.Substring(q1 + 1, q2 - q1 - 1);
        }

        private static List<string> ExtractStringArray(string json, string key)
        {
            List<string> list = new List<string>();
            string pattern = "\"" + key + "\"";
            int idx = json.IndexOf(pattern, StringComparison.Ordinal);
            if (idx < 0) return list;
            int lb = json.IndexOf('[', idx + pattern.Length);
            int rb = json.IndexOf(']', lb + 1);
            if (lb < 0 || rb < 0) return list;
            string inner = json.Substring(lb + 1, rb - lb - 1);
            string[] parts = inner.Split(',');
            for (int i = 0; i < parts.Length; i++)
            {
                string trimmed = parts[i].Trim().Trim('"');
                if (!string.IsNullOrEmpty(trimmed)) list.Add(trimmed);
            }
            return list;
        }
    }
}
