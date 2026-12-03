using UnityEngine;

namespace BlockClassic.Modes.Hard
{
    /// <summary>
    /// Procedurally creates authentic beveled 3D Mahjong tile geometry (ivory ceramic front,
    /// sage-jade extruded back) and crisp red '中' (Red Dragon) front texture matching Hard.mp4.
    /// </summary>
    public static class MahjongTileMeshGenerator
    {
        public static Texture2D GenerateRedDragonTexture(int size)
        {
            Texture2D tex = new Texture2D(size, size, TextureFormat.RGBA32, false);
            Color ivory = new Color(0.95f, 0.94f, 0.89f, 1f);
            Color border = new Color(0.76f, 0.80f, 0.72f, 1f);
            Color crimson = new Color(0.84f, 0.11f, 0.14f, 1f);

            for (int y = 0; y < size; y++)
            {
                for (int x = 0; x < size; x++)
                {
                    float u = (float)x / size;
                    float v = (float)y / size;

                    // Subtle recessed edge bevel
                    if (u < 0.06f || u > 0.94f || v < 0.06f || v > 0.94f)
                    {
                        tex.SetPixel(x, y, border);
                        continue;
                    }

                    // Draw crisp engraved Chinese '中' symbol in center
                    bool isStroke = false;
                    // Vertical central spine
                    if (Mathf.Abs(u - 0.50f) < 0.048f && v > 0.14f && v < 0.86f) isStroke = true;
                    // Horizontal top & bottom bars of 口 box
                    if (u > 0.24f && u < 0.76f && (Mathf.Abs(v - 0.66f) < 0.045f || Mathf.Abs(v - 0.40f) < 0.045f)) isStroke = true;
                    // Left & right vertical bars of 口 box
                    if (v > 0.39f && v < 0.67f && (Mathf.Abs(u - 0.26f) < 0.045f || Mathf.Abs(u - 0.74f) < 0.045f)) isStroke = true;

                    tex.SetPixel(x, y, isStroke ? crimson : ivory);
                }
            }

            tex.Apply();
            return tex;
        }
    }
}
