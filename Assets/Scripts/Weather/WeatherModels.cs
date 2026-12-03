using System;
using System.Globalization;
using BlockClassic.Core;

namespace BlockClassic.Weather
{
    [Serializable]
    public class WeatherSnapshot
    {
        public WeatherCondition Condition;
        public WeatherDataSource Source;
        public int WmoCode;
        public float TemperatureCelsius;
        public bool IsDay;
        public string LocationLabel;
        public long TimestampUnix;

        public string GetConditionDisplayName()
        {
            switch (Condition)
            {
                case WeatherCondition.Sunny: return "Sunny";
                case WeatherCondition.Cloudy: return "Cloudy";
                case WeatherCondition.Rain: return "Rain";
                case WeatherCondition.HeavyRain: return "Heavy Rain";
                case WeatherCondition.Thunderstorm: return "Thunderstorm";
                case WeatherCondition.Night: return "Clear Night";
                default: return "Clear";
            }
        }
    }

    /// <summary>
    /// Pure C# parser and mapper for Open-Meteo API JSON responses.
    /// Guarantees honest weather attribution: LiveOpenMeteo vs CachedOffline vs DefaultFallback.
    /// </summary>
    public static class WeatherParser
    {
        /// <summary>
        /// Maps WMO weather interpretation code (0-99) and is_day flag into Block Classic's 6 visual states.
        /// Reference: https://open-meteo.com/en/docs
        /// </summary>
        public static WeatherCondition MapWmoCode(int wmoCode, bool isDay)
        {
            // Thunderstorms (95, 96, 99) take priority day or night
            if (wmoCode >= 95)
            {
                return WeatherCondition.Thunderstorm;
            }
            // Heavy rain / violent showers (65, 67, 82)
            if (wmoCode == 65 || wmoCode == 67 || wmoCode == 82)
            {
                return WeatherCondition.HeavyRain;
            }
            // Light to moderate drizzle/rain/showers (51-63, 66, 80, 81)
            if ((wmoCode >= 51 && wmoCode <= 63) || wmoCode == 66 || wmoCode == 80 || wmoCode == 81)
            {
                return WeatherCondition.Rain;
            }
            // Nighttime clear or mild overcast -> Night sky with moon & stars
            if (!isDay)
            {
                return WeatherCondition.Night;
            }
            // Cloudy / fog (2, 3, 45, 48)
            if (wmoCode == 2 || wmoCode == 3 || wmoCode == 45 || wmoCode == 48)
            {
                return WeatherCondition.Cloudy;
            }
            // Clear / mainly clear (0, 1)
            return WeatherCondition.Sunny;
        }

        public static bool TryParseOpenMeteoResponse(string json, string locationLabel, out WeatherSnapshot snapshot)
        {
            snapshot = null;
            if (string.IsNullOrEmpty(json)) return false;

            int currentIdx = json.IndexOf("\"current\"", StringComparison.Ordinal);
            if (currentIdx < 0) return false;
            string currentBlock = json.Substring(currentIdx);

            float temp;
            int wmo;
            int isDayInt;

            if (!TryExtractNumber(currentBlock, "temperature_2m", out temp)) return false;
            if (!TryExtractInt(currentBlock, "weather_code", out wmo)) return false;
            if (!TryExtractInt(currentBlock, "is_day", out isDayInt)) isDayInt = 1;

            bool isDay = (isDayInt == 1);
            snapshot = new WeatherSnapshot
            {
                WmoCode = wmo,
                TemperatureCelsius = temp,
                IsDay = isDay,
                Condition = MapWmoCode(wmo, isDay),
                Source = WeatherDataSource.LiveOpenMeteo,
                LocationLabel = string.IsNullOrEmpty(locationLabel) ? "Local GPS" : locationLabel,
                TimestampUnix = (long)(DateTime.UtcNow - new DateTime(1970, 1, 1, 0, 0, 0, DateTimeKind.Utc)).TotalSeconds
            };
            return true;
        }

        public static string BuildOpenMeteoUrl(double latitude, double longitude)
        {
            return string.Format(
                CultureInfo.InvariantCulture,
                "{0}?latitude={1:F4}&longitude={2:F4}&current=temperature_2m,weather_code,is_day&timezone=auto",
                GameConstants.OpenMeteoEndpoint,
                latitude,
                longitude
            );
        }

        private static bool TryExtractNumber(string json, string key, out float result)
        {
            result = 0f;
            string raw = FindNumericToken(json, key);
            if (string.IsNullOrEmpty(raw)) return false;
            return float.TryParse(raw, NumberStyles.Float, CultureInfo.InvariantCulture, out result);
        }

        private static bool TryExtractInt(string json, string key, out int result)
        {
            result = 0;
            string raw = FindNumericToken(json, key);
            if (string.IsNullOrEmpty(raw)) return false;
            return int.TryParse(raw, NumberStyles.Integer, CultureInfo.InvariantCulture, out result);
        }

        private static string FindNumericToken(string json, string key)
        {
            string pattern = "\"" + key + "\"";
            int idx = json.IndexOf(pattern, StringComparison.Ordinal);
            if (idx < 0) return null;
            int colon = json.IndexOf(':', idx + pattern.Length);
            if (colon < 0) return null;
            int s = colon + 1;
            while (s < json.Length && char.IsWhiteSpace(json[s])) s++;
            int e = s;
            while (e < json.Length && (char.IsDigit(json[e]) || json[e] == '.' || json[e] == '-')) e++;
            return json.Substring(s, e - s);
        }
    }
}
