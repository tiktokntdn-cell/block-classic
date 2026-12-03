using System.Collections.Generic;
using UnityEngine;
using BlockClassic.Core;

namespace BlockClassic.Audio
{
    /// <summary>
    /// Mode-aware Unity AudioManager supporting per-mode SFX banks, weather ambience,
    /// background music, and instant user mute toggles.
    /// </summary>
    public class AudioManager : MonoBehaviour
    {
        public AudioSource SfxSource;
        public AudioSource MusicSource;
        public AudioSource WeatherAmbienceSource;

        private GameMode _activeMode = GameMode.Classic;
        private readonly Dictionary<string, AudioClip> _clipCache = new Dictionary<string, AudioClip>();

        private void OnEnable()
        {
            GameEvents.OnWeatherUpdated += HandleWeatherUpdated;
        }

        private void OnDisable()
        {
            GameEvents.OnWeatherUpdated -= HandleWeatherUpdated;
        }

        public void SetActiveMode(GameMode mode)
        {
            _activeMode = mode;
        }

        public void PlayMove()
        {
            if (_activeMode == GameMode.Classic) PlaySynth(SynthSoundType.ClassicMove, 0);
            else if (_activeMode == GameMode.Normal) PlaySynth(SynthSoundType.NormalPop, 0);
            else PlaySynth(SynthSoundType.HardTileClack, 0);
        }

        public void PlayRotate()
        {
            if (_activeMode == GameMode.Hard) PlaySynth(SynthSoundType.HardTileClack, 0);
            else PlaySynth(SynthSoundType.ClassicRotate, 0);
        }

        public void PlayBreak(int combo)
        {
            if (_activeMode == GameMode.Classic) PlaySynth(SynthSoundType.ClassicClear, combo);
            else if (_activeMode == GameMode.Normal) PlaySynth(SynthSoundType.NormalJewelChime, combo);
            else PlaySynth(SynthSoundType.HardRingExplosion, combo);
        }

        public void PlayGameOver(bool victoryOrRecord)
        {
            PlaySynth(victoryOrRecord ? SynthSoundType.VictoryFanfare : SynthSoundType.GameOverTone, 0);
        }

        public void ApplySettings(PlayerSettingsData settings)
        {
            if (settings == null) return;
            if (SfxSource != null) SfxSource.volume = settings.SfxEnabled ? settings.SfxVolume : 0f;
            if (MusicSource != null)
            {
                MusicSource.volume = settings.MusicEnabled ? settings.MusicVolume : 0f;
                MusicSource.mute = !settings.MusicEnabled;
            }
            if (WeatherAmbienceSource != null)
            {
                WeatherAmbienceSource.mute = (!settings.SfxEnabled || !settings.WeatherEffectsEnabled);
            }
        }

        private void HandleWeatherUpdated(WeatherCondition condition, WeatherDataSource source, float temp, string loc)
        {
            if (WeatherAmbienceSource == null) return;
            bool shouldRain = (condition == WeatherCondition.Rain || condition == WeatherCondition.HeavyRain || condition == WeatherCondition.Thunderstorm);
            if (shouldRain)
            {
                WeatherAmbienceSource.clip = GetOrCreateClip(SynthSoundType.WeatherRainLoop, 0);
                WeatherAmbienceSource.loop = true;
                WeatherAmbienceSource.volume = (condition == WeatherCondition.Rain) ? 0.25f : 0.45f;
                if (!WeatherAmbienceSource.isPlaying) WeatherAmbienceSource.Play();
            }
            else if (WeatherAmbienceSource.isPlaying)
            {
                WeatherAmbienceSource.Stop();
            }
        }

        private void PlaySynth(SynthSoundType type, int combo)
        {
            if (SfxSource == null) return;
            if (GameManager.Instance != null && !GameManager.Instance.Save.Data.Settings.SfxEnabled) return;
            AudioClip clip = GetOrCreateClip(type, combo);
            SfxSource.PlayOneShot(clip);
        }

        private AudioClip GetOrCreateClip(SynthSoundType type, int combo)
        {
            string key = type.ToString() + "_" + combo;
            AudioClip cached;
            if (_clipCache.TryGetValue(key, out cached)) return cached;

            float[] samples = ProceduralAudioSynthesizer.GenerateSamples(type, combo);
            AudioClip clip = AudioClip.Create(key, samples.Length, 1, ProceduralAudioSynthesizer.SampleRate, false);
            clip.SetData(samples, 0);
            _clipCache[key] = clip;
            return clip;
        }
    }
}
