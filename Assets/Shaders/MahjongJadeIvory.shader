Shader "BlockClassic/MahjongJadeIvory"
{
    Properties
    {
        _MainTex ("Front Red Dragon Texture", 2D) = "white" {}
        _JadeBackColor ("Jade Back Ceramic", Color) = (0.52, 0.62, 0.50, 1)
        _RimStrength ("Ceramic Rim Specular", Range(0, 1)) = 0.35
    }
    SubShader
    {
        Tags { "RenderType"="Opaque" }
        LOD 200
        Pass
        {
            CGPROGRAM
            #pragma vertex vert
            #pragma fragment frag
            #include "UnityCG.cginc"

            struct appdata { float4 vertex : POSITION; float3 normal : NORMAL; float2 uv : TEXCOORD0; };
            struct v2f { float4 pos : SV_POSITION; float3 worldNormal : TEXCOORD0; float3 worldView : TEXCOORD1; float2 uv : TEXCOORD2; float localZ : TEXCOORD3; };

            sampler2D _MainTex;
            fixed4 _JadeBackColor;
            float _RimStrength;

            v2f vert(appdata v)
            {
                v2f o;
                o.pos = UnityObjectToClipPos(v.vertex);
                o.worldNormal = UnityObjectToWorldNormal(v.normal);
                float3 wp = mul(unity_ObjectToWorld, v.vertex).xyz;
                o.worldView = normalize(_WorldSpaceCameraPos - wp);
                o.uv = v.uv;
                o.localZ = v.vertex.z;
                return o;
            }

            fixed4 frag(v2f i) : SV_Target
            {
                float3 N = normalize(i.worldNormal);
                float3 L = normalize(float3(0.45, 0.78, 0.52));
                float ndotl = saturate(dot(N, L)) * 0.72 + 0.28;
                float rim = pow(1.0 - saturate(dot(N, normalize(i.worldView))), 3.0) * _RimStrength;

                // Front 40% depth = ivory with red '中', Rear 60% = authentic sage-jade ceramic shell
                fixed3 baseCol = (i.localZ > 0.08) ? tex2D(_MainTex, i.uv).rgb : _JadeBackColor.rgb;
                fixed3 lit = baseCol * ndotl + rim * fixed3(0.95, 0.96, 0.90);
                return fixed4(saturate(lit), 1.0);
            }
            ENDCG
        }
    }
}
