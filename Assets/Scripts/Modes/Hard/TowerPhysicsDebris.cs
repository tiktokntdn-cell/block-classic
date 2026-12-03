using UnityEngine;

namespace BlockClassic.Modes.Hard
{
    /// <summary>
    /// Spawns full 3D rigid-body Mahjong tiles that explode radially outward from completed rings,
    /// tumbling, colliding, and showering down around the cylindrical tower base like Hard.mp4.
    /// </summary>
    public class TowerPhysicsDebris : MonoBehaviour
    {
        public GameObject MahjongTilePrefab;
        public float OutwardImpulse = 7.5f;
        public float UpwardImpulse = 2.8f;
        public float TorqueStrength = 12f;
        public float DebrisLifetimeSeconds = 3.5f;

        public void SpawnRingExplosion(Vector3 towerCenter, float radius, int ringIndex, int columns, float tileHeight)
        {
            if (MahjongTilePrefab == null) return;
            float y = ringIndex * tileHeight;

            for (int c = 0; c < columns; c++)
            {
                float angle = (c / (float)columns) * Mathf.PI * 2f;
                Vector3 radial = new Vector3(Mathf.Sin(angle), 0f, Mathf.Cos(angle));
                Vector3 worldPos = towerCenter + radial * radius + Vector3.up * y;
                Quaternion rot = Quaternion.LookRotation(radial, Vector3.up);

                GameObject tile = Instantiate(MahjongTilePrefab, worldPos, rot);
                Rigidbody rb = tile.GetComponent<Rigidbody>();
                if (rb == null) rb = tile.AddComponent<Rigidbody>();
                if (tile.GetComponent<BoxCollider>() == null) tile.AddComponent<BoxCollider>();

                Vector3 impulse = radial * (OutwardImpulse + Random.Range(-1.5f, 2.5f))
                                + Vector3.up * (UpwardImpulse + Random.Range(-0.8f, 1.8f));
                rb.AddForce(impulse, ForceMode.Impulse);
                rb.AddTorque(new Vector3(Random.Range(-1f, 1f), Random.Range(-1f, 1f), Random.Range(-1f, 1f)) * TorqueStrength, ForceMode.Impulse);

                Destroy(tile, DebrisLifetimeSeconds);
            }
        }
    }
}
