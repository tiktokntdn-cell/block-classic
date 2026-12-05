using System;

namespace BlockClassic.Audio
{
    public enum SynthSoundType
    {
        ClassicMove,
        ClassicRotate,
        ClassicClear,
        NormalPop,
        NormalJewelChime,
        HardTileClack,
        HardRingExplosion,
        VictoryFanfare,
        GameOverTone,
        WeatherRainLoop,
        WeatherThunder,
        MelodyLoop
    }

    /// <summary>
    /// Pure C# procedural PCM audio synthesizer. Generates zero-licensing, crisp sound buffers
    /// tailored to each of the 3 modes + weather ambience.
    /// </summary>
    public static class ProceduralAudioSynthesizer
    {
        public const int SampleRate = 22050;

        public static float[] GenerateSamples(SynthSoundType type, int comboIndex)
        {
            switch (type)
            {
                case SynthSoundType.ClassicMove:
                    return GenerateTone(520f, 380f, 0.055f, 0.25f, false);
                case SynthSoundType.ClassicRotate:
                    return GenerateTone(640f, 880f, 0.075f, 0.30f, false);
                case SynthSoundType.ClassicClear:
                    return GenerateChord(new float[] { 523.25f, 659.25f, 783.99f, 1046.5f }, 0.35f, 0.35f);
                case SynthSoundType.NormalPop:
                    return GenerateTone(320f, 580f, 0.065f, 0.35f, true);
                case SynthSoundType.NormalJewelChime:
                    float scaleMult = (float)Math.Pow(1.059463, Math.Min(comboIndex * 2, 14));
                    return GenerateChord(new float[] { 659.25f * scaleMult, 987.77f * scaleMult, 1318.51f * scaleMult }, 0.42f, 0.38f);
                case SynthSoundType.HardTileClack:
                    return GenerateMahjongClack(0.085f);
                case SynthSoundType.HardRingExplosion:
                    return GenerateRingExplosion(0.55f);
                case SynthSoundType.VictoryFanfare:
                    return GenerateArpeggio(new float[] { 523.25f, 659.25f, 783.99f, 1046.5f }, 0.52f);
                case SynthSoundType.GameOverTone:
                    return GenerateArpeggio(new float[] { 440f, 392f, 349.23f, 261.63f }, 0.65f);
                case SynthSoundType.WeatherRainLoop:
                    return GenerateFilteredNoise(1.5f, 0.14f);
                case SynthSoundType.WeatherThunder:
                    return GenerateRingExplosion(1.1f);
                case SynthSoundType.MelodyLoop:
                    return GenerateMelodyLoop();
                default:
                    return GenerateTone(440f, 440f, 0.1f, 0.2f, false);
            }
        }

        private static float[] GenerateMelodyLoop()
        {
            // Ultra-lightweight procedural chiptune/bell melody loop (zero MP3 file bloat)
            float[] notes = new float[] { 659.25f, 783.99f, 880f, 783.99f, 659.25f, 587.33f, 523.25f, 587.33f };
            float noteDur = 0.22f;
            int stepSamples = (int)(SampleRate * noteDur);
            float[] data = new float[stepSamples * notes.Length];
            for (int n = 0; n < notes.Length; n++)
            {
                float f = notes[n];
                float bass = f * 0.25f;
                for (int i = 0; i < stepSamples; i++)
                {
                    float t = (float)i / stepSamples;
                    float time = (float)i / SampleRate;
                    float env = (float)Math.Exp(-t * 3.2);
                    float s = (float)(Math.Sin(2.0 * Math.PI * f * time) * 0.22 + Math.Sin(2.0 * Math.PI * bass * time) * 0.18);
                    data[n * stepSamples + i] = s * env;
                }
            }
            return data;
        }

        private static float[] GenerateTone(float startFreq, float endFreq, float durationSec, float amp, bool soft)
        {
            int count = (int)(SampleRate * durationSec);
            float[] data = new float[count];
            double phase = 0.0;
            for (int i = 0; i < count; i++)
            {
                float t = (float)i / count;
                float freq = startFreq + (endFreq - startFreq) * t;
                phase += 2.0 * Math.PI * freq / SampleRate;
                float env = (1f - t) * (1f - t);
                float wave = (float)Math.Sin(phase);
                if (!soft) wave = wave * 0.7f + (wave > 0 ? 0.3f : -0.3f);
                data[i] = wave * env * amp;
            }
            return data;
        }

        private static float[] GenerateChord(float[] freqs, float durationSec, float amp)
        {
            int count = (int)(SampleRate * durationSec);
            float[] data = new float[count];
            for (int i = 0; i < count; i++)
            {
                float t = (float)i / count;
                float time = (float)i / SampleRate;
                float env = (float)Math.Exp(-t * 4.2);
                float sum = 0f;
                for (int f = 0; f < freqs.Length; f++)
                {
                    sum += (float)Math.Sin(2.0 * Math.PI * freqs[f] * time);
                }
                data[i] = (sum / freqs.Length) * env * amp;
            }
            return data;
        }

        private static float[] GenerateArpeggio(float[] notes, float durationSec)
        {
            int count = (int)(SampleRate * durationSec);
            float[] data = new float[count];
            int step = count / notes.Length;
            for (int i = 0; i < count; i++)
            {
                int idx = Math.Min(notes.Length - 1, i / Math.Max(1, step));
                float localT = (float)(i - idx * step) / Math.Max(1, step);
                float time = (float)i / SampleRate;
                float env = (float)Math.Exp(-localT * 3.0);
                data[i] = (float)Math.Sin(2.0 * Math.PI * notes[idx] * time) * env * 0.35f;
            }
            return data;
        }

        private static float[] GenerateMahjongClack(float durationSec)
        {
            int count = (int)(SampleRate * durationSec);
            float[] data = new float[count];
            Random rng = new Random(1337);
            for (int i = 0; i < count; i++)
            {
                float t = (float)i / count;
                float time = (float)i / SampleRate;
                float env = (float)Math.Exp(-t * 28.0);
                float ceramic = (float)(Math.Sin(2.0 * Math.PI * 1920.0 * time) * 0.55 + Math.Sin(2.0 * Math.PI * 3420.0 * time) * 0.30);
                float click = (float)(rng.NextDouble() * 2.0 - 1.0) * 0.25f;
                data[i] = (ceramic + click) * env * 0.65f;
            }
            return data;
        }

        private static float[] GenerateRingExplosion(float durationSec)
        {
            // Multi-hit heavy sub-bass "ĐÙNG ĐÙNG" shockwave + falling broken brick rubble clatter
            int count = (int)(SampleRate * Math.Max(durationSec, 0.95f));
            float[] data = new float[count];
            Random rng = new Random(4242);
            float lp = 0f;

            // Layer 1 & 2: Two staggered chest-thumping booms + blast rumble
            for (int hit = 0; hit < 2; hit++)
            {
                int offset = (int)(hit * 0.19f * SampleRate);
                int hitLen = (int)(0.52f * SampleRate);
                for (int j = 0; j < hitLen && (offset + j) < count; j++)
                {
                    float t = (float)j / hitLen;
                    float time = (float)j / SampleRate;
                    float env = (float)Math.Pow(1.0 - t, 2.2);
                    float sub = (float)Math.Sin(2.0 * Math.PI * (132.0 - 95.0 * t) * time) * 0.65f;
                    float noise = (float)(rng.NextDouble() * 2.0 - 1.0);
                    lp = lp * (t < 0.06f ? 0.35f : 0.84f) + noise * (t < 0.06f ? 0.65f : 0.16f);
                    data[offset + j] += (sub + lp * 0.72f) * env * 0.55f;
                }
            }

            // Layer 3: 18 staggered ceramic/brick rubble clacks falling from mid-air
            for (int r = 0; r < 18; r++)
            {
                int rStart = (int)((0.08 + rng.NextDouble() * 0.75) * SampleRate);
                int rLen = (int)(0.045 * SampleRate);
                double freq = 1200.0 + rng.NextDouble() * 1600.0;
                for (int j = 0; j < rLen && (rStart + j) < count; j++)
                {
                    float rt = (float)j / rLen;
                    float rTime = (float)j / SampleRate;
                    data[rStart + j] += (float)Math.Sin(2.0 * Math.PI * freq * rTime) * (float)Math.Exp(-rt * 18.0) * 0.16f;
                }
            }

            return data;
        }

        private static float[] GenerateFilteredNoise(float durationSec, float amp)
        {
            int count = (int)(SampleRate * durationSec);
            float[] data = new float[count];
            Random rng = new Random(777);
            float lp = 0f;
            for (int i = 0; i < count; i++)
            {
                float n = (float)(rng.NextDouble() * 2.0 - 1.0);
                lp = lp * 0.75f + n * 0.25f;
                data[i] = lp * amp;
            }
            return data;
        }
    }
}
