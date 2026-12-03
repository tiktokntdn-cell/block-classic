using System;
using System.Collections;
using UnityEngine;
using UnityEngine.Networking;
using BlockClassic.Core;

namespace BlockClassic.Weather
{
    /// <summary>
    /// Synchronizes real-time local weather via Open-Meteo using mobile GPS permission.
    /// Offline-safe: automatically uses last cached real reading or neutral default without faking live data.
    /// </summary>
    public class WeatherService : MonoBehaviour
    {
        public WeatherSnapshot CurrentWeather { get; private set; }
        public bool IsFetching { get; private set; }

        private SaveSystem _save;
        private AchievementManager _achievements;
        private float _refreshTimer;

        public void Initialize(SaveSystem save, AchievementManager achievements)
        {
            _save = save;
            _achievements = achievements;

            // Load cached real weather immediately so offline startup is instant and honest
            if (_save != null && _save.Data.LastWeather != null && _save.Data.LastWeather.HasValidCache)
            {
                CachedWeatherRecord c = _save.Data.LastWeather;
                CurrentWeather = new WeatherSnapshot
                {
                    Condition = (WeatherCondition)c.ConditionIndex,
                    Source = WeatherDataSource.CachedOffline,
                    WmoCode = c.WmoCode,
                    TemperatureCelsius = c.TemperatureCelsius,
                    IsDay = c.IsDay,
                    LocationLabel = string.IsNullOrEmpty(c.LocationName) ? "Last Known Location" : c.LocationName,
                    TimestampUnix = c.UpdatedUnixSeconds
                };
            }
            else
            {
                // Honest default fallback based on local device clock (day vs night)
                int hour = DateTime.Now.Hour;
                bool isNight = (hour < 6 || hour >= 19);
                CurrentWeather = new WeatherSnapshot
                {
                    Condition = isNight ? WeatherCondition.Night : WeatherCondition.Sunny,
                    Source = WeatherDataSource.DefaultFallback,
                    WmoCode = 0,
                    TemperatureCelsius = 0f,
                    IsDay = !isNight,
                    LocationLabel = "Offline Default",
                    TimestampUnix = 0
                };
            }

            BroadcastCurrentWeather();
            RequestLiveWeatherUpdate();
        }

        private void Update()
        {
            if (_save == null || !_save.Data.Settings.WeatherEffectsEnabled) return;
            _refreshTimer += Time.unscaledDeltaTime;
            if (_refreshTimer >= GameConstants.WeatherRefreshIntervalSeconds)
            {
                _refreshTimer = 0f;
                RequestLiveWeatherUpdate();
            }
        }

        public void RequestLiveWeatherUpdate()
        {
            if (IsFetching) return;
            if (Application.internetReachability == NetworkReachability.NotReachable)
            {
                BroadcastCurrentWeather();
                return;
            }
            StartCoroutine(FetchLocationAndWeatherRoutine());
        }

        private IEnumerator FetchLocationAndWeatherRoutine()
        {
            IsFetching = true;
            double lat = 0;
            double lon = 0;
            bool hasCoords = false;
            string locLabel = "Local GPS";

            if (Input.location.isEnabledByUser)
            {
                Input.location.Start(500f, 500f);
                int maxWait = 10;
                while (Input.location.status == LocationServiceStatus.Initializing && maxWait > 0)
                {
                    yield return new WaitForSecondsRealtime(1f);
                    maxWait--;
                }

                if (Input.location.status == LocationServiceStatus.Running)
                {
                    lat = Input.location.lastData.latitude;
                    lon = Input.location.lastData.longitude;
                    hasCoords = true;
                }
                Input.location.Stop();
            }
            else if (_save != null && _save.Data.LastWeather.HasValidCache)
            {
                lat = _save.Data.LastWeather.Latitude;
                lon = _save.Data.LastWeather.Longitude;
                locLabel = _save.Data.LastWeather.LocationName;
                hasCoords = (Math.Abs(lat) > 0.001 || Math.Abs(lon) > 0.001);
            }

            if (!hasCoords)
            {
                // Do not fabricate fake GPS weather as live location weather; keep honest fallback
                IsFetching = false;
                BroadcastCurrentWeather();
                yield break;
            }

            string url = WeatherParser.BuildOpenMeteoUrl(lat, lon);
            using (UnityWebRequest req = UnityWebRequest.Get(url))
            {
                req.timeout = 8;
                yield return req.SendWebRequest();

                if (req.result == UnityWebRequest.Result.Success)
                {
                    WeatherSnapshot parsed;
                    if (WeatherParser.TryParseOpenMeteoResponse(req.downloadHandler.text, locLabel, out parsed))
                    {
                        CurrentWeather = parsed;
                        PersistCache(parsed, lat, lon);
                        if (_achievements != null) _achievements.NotifyLiveWeatherSynced();
                    }
                }
            }

            IsFetching = false;
            BroadcastCurrentWeather();
        }

        private void PersistCache(WeatherSnapshot snap, double lat, double lon)
        {
            if (_save == null) return;
            CachedWeatherRecord rec = _save.Data.LastWeather;
            rec.HasValidCache = true;
            rec.ConditionIndex = (int)snap.Condition;
            rec.WmoCode = snap.WmoCode;
            rec.TemperatureCelsius = snap.TemperatureCelsius;
            rec.IsDay = snap.IsDay;
            rec.Latitude = lat;
            rec.Longitude = lon;
            rec.LocationName = snap.LocationLabel;
            rec.UpdatedUnixSeconds = snap.TimestampUnix;
            _save.Save();
        }

        private void BroadcastCurrentWeather()
        {
            if (CurrentWeather == null) return;
            GameEvents.RaiseWeatherUpdated(
                CurrentWeather.Condition,
                CurrentWeather.Source,
                CurrentWeather.TemperatureCelsius,
                CurrentWeather.LocationLabel
            );
        }
    }
}
