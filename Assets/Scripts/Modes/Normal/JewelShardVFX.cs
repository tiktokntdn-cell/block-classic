using UnityEngine;

namespace BlockClassic.Modes.Normal
{
    /// <summary>
    /// Emits tumbling glossy crystal shards with natural gravity & sparkle glow when jewel rows shatter.
    /// </summary>
    public class JewelShardVFX : MonoBehaviour
    {
        public ParticleSystem ShardEmitter;

        public void EmitBurst(Vector3 worldPos, Color jewelColor, int shardCount)
        {
            if (ShardEmitter == null) return;
            ShardEmitter.transform.position = worldPos;
            ParticleSystem.MainModule main = ShardEmitter.main;
            main.startColor = jewelColor;
            ShardEmitter.Emit(shardCount);
        }
    }
}
