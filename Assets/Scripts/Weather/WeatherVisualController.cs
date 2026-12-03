using UnityEngine;
using BlockClassic.Core;

namespace BlockClassic.Weather
{
    /// <summary>
    /// Smoothly blends background sky lighting, sun rays, drifting clouds, rain streaks,
    /// heavy rain, lightning flashes, and starry night effects without impacting gameplay FPS.
    /// </summary>
    public class WeatherVisualController : MonoBehaviour
    {
        [Header("Lighting & Sky")]
        public Camera MainCamera;
        public Light DirectionalSunLight;

        [Header("Particle Systems")]
        public ParticleSystem SunRaysParticles;
        public ParticleSystem CloudsParticles;
        public ParticleSystem RainParticles;
        public ParticleSystem HeavyRainParticles;
        public ParticleSystem StarsParticles;

        [Header("Transition Speed")]
        public float ColorLerpSpeed = 1.6f;

        private WeatherCondition _targetCondition = WeatherCondition.Sunny;
        private bool _effectsEnabled = true;
        private Color _targetSkyColor = new Color(0.08f, 0.14f, 0.28f);
        private float _targetLightIntensity = 1.15f;
        private float _lightningTimer = 4f;
        private float _lightningFlashAlpha = 0f;

        private void OnEnable()
        {
            GameEvents.OnWeatherUpdated += HandleWeatherUpdated;
        }

        private void OnDisable()
        {
            GameEvents.OnWeatherUpdated -= HandleWeatherUpdated;
        }

        public void SetEffectsEnabled(bool enabled)
        {
            _effectsEnabled = enabled;
            if (!enabled)
            {
                StopAllParticles();
            }
            else
            {
                ApplyConditionVisuals(_targetCondition);
            }
        }

        private void HandleWeatherUpdated(WeatherCondition condition, WeatherDataSource source, float temp, string loc)
        {
            _targetCondition = condition;
            if (_effectsEnabled)
            {
                ApplyConditionVisuals(condition);
            }
        }

        private void ApplyConditionVisuals(WeatherCondition condition)
        {
            StopAllParticles();

            switch (condition)
            {
                case WeatherCondition.Sunny:
                    _targetSkyColor = new Color(0.11f, 0.24f, 0.44f);
                    _targetLightIntensity = 1.35f;
                    PlaySafe(SunRaysParticles);
                    break;
                case WeatherCondition.Cloudy:
                    _targetSkyColor = new Color(0.16f, 0.20f, 0.29f);
                    _targetLightIntensity = 0.85f;
                    PlaySafe(CloudsParticles);
                    break;
                case WeatherCondition.Rain:
                    _targetSkyColor = new Color(0.09f, 0.14f, 0.24f);
                    _targetLightIntensity = 0.65f;
                    PlaySafe(CloudsParticles);
                    PlaySafe(RainParticles);
                    break;
                case WeatherCondition.HeavyRain:
                    _targetSkyColor = new Color(0.06f, 0.09f, 0.17f);
                    _targetLightIntensity = 0.50f;
                    PlaySafe(CloudsParticles);
                    PlaySafe(HeavyRainParticles);
                    break;
                case WeatherCondition.Thunderstorm:
                    _targetSkyColor = new Color(0.05f, 0.06f, 0.13f);
                    _targetLightIntensity = 0.42f;
                    PlaySafe(CloudsParticles);
                    PlaySafe(HeavyRainParticles);
                    break;
                case WeatherCondition.Night:
                    _targetSkyColor = new Color(0.03f, 0.05f, 0.12f);
                    _targetLightIntensity = 0.55f;
                    PlaySafe(StarsParticles);
                    break;
            }
        }

        private void Update()
        {
            if (!_effectsEnabled) return;

            if (_targetCondition == WeatherCondition.Thunderstorm)
            {
                _lightningTimer -= Time.unscaledDeltaTime;
                if (_lightningTimer <= 0f)
                {
                    _lightningFlashAlpha = 1f;
                    _lightningTimer = Random.Range(5f, 12f);
                }
            }

            if (_lightningFlashAlpha > 0f)
            {
                _lightningFlashAlpha = Mathf.Max(0f, _lightningFlashAlpha - Time.unscaledDeltaTime * 3.5f);
            }

            if (MainCamera != null)
            {
                Color blended = Color.Lerp(_targetSkyColor, Color.white, _lightningFlashAlpha * 0.45f);
                MainCamera.backgroundColor = Color.Lerp(MainCamera.backgroundColor, blended, Time.unscaledDeltaTime * ColorLerpSpeed);
            }

            if (DirectionalSunLight != null)
            {
                float flashBoost = _lightningFlashAlpha * 2.2f;
                DirectionalSunLight.intensity = Mathf.Lerp(DirectionalSunLight.intensity, _targetLightIntensity + flashBoost, Time.unscaledDeltaTime * 4f);
            }
        }

        private void StopAllParticles()
        {
            StopSafe(SunRaysParticles);
            StopSafe(CloudsParticles);
            StopSafe(RainParticles);
            StopSafe(HeavyRainParticles);
            StopSafe(StarsParticles);
        }

        private static void PlaySafe(ParticleSystem ps)
        {
            if (ps != null && !ps.isPlaying) ps.Play();
        }

        private static void StopSafe(ParticleSystem ps)
        {
            if (ps != null && ps.isPlaying) ps.Stop();
        }
    }
}
