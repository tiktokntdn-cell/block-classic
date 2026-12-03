Shader "BlockClassic/JewelBevelGlow"
{
    Properties
    {
        _BaseColor ("Jewel Base Color", Color) = (0.14, 0.78, 0.98, 1)
        _GlossIntensity ("Gloss Highlight", Range(0, 2)) = 1.15
        _BevelWidth ("Bevel Edge Width", Range(0.05, 0.35)) = 0.16
        _PulseTime ("Pulse", Float) = 0
    }
    SubShader
    {
        Tags { "RenderType"="Opaque" "Queue"="Geometry" }
        LOD 200
        Pass
        {
            CGPROGRAM
            #pragma vertex vert
            #pragma fragment frag
            #include "UnityCG.cginc"

            struct appdata { float4 vertex : POSITION; float2 uv : TEXCOORD0; };
            struct v2f { float4 pos : SV_POSITION; float2 uv : TEXCOORD0; };

            fixed4 _BaseColor;
            float _GlossIntensity;
            float _BevelWidth;

            v2f vert(appdata v)
            {
                v2f o;
                o.pos = UnityObjectToClipPos(v.vertex);
                o.uv = v.uv;
                return o;
            }

            fixed4 frag(v2f i) : SV_Target
            {
                float2 uv = i.uv;
                float left = step(uv.x, _BevelWidth);
                float right = step(1.0 - _BevelWidth, uv.x);
                float top = step(1.0 - _BevelWidth, uv.y);
                float bottom = step(uv.y, _BevelWidth);

                fixed3 col = _BaseColor.rgb;
                // Bright top-left gemstone facet bevel + rich deep bottom-right bevel
                col += (top * 0.32 + left * 0.18) * _GlossIntensity;
                col *= (1.0 - bottom * 0.35 - right * 0.22);

                // Inner specular crystal sheen
                float diag = smoothstep(0.55, 0.92, uv.y - uv.x * 0.35 + 0.25);
                col += diag * 0.18 * _GlossIntensity;

                return fixed4(saturate(col), 1.0);
            }
            ENDCG
        }
    }
}
