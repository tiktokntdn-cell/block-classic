using System;
using UnityEngine;
using BlockClassic.Core;

namespace BlockClassic.Modes.Normal
{
    /// <summary>
    /// Unity MonoBehaviour for Mode 2 (Normal - Jewel Cascade) based directly on Normal.mp4.
    /// Handles colorful multi-layer glossy jewel tiles, shard explosions, and cascading score chimes.
    /// </summary>
    public class NormalModeController : MonoBehaviour
    {
        public Transform BoardRoot;
        public JewelShardVFX ShardVfx;

        private NormalCascadeLogic _logic;
        private float _dropTimer;
        private bool _active;

        public NormalCascadeLogic Logic { get { return _logic; } }

        public void Begin()
        {
            _logic = new NormalCascadeLogic(GameConstants.NormalWidth, GameConstants.NormalHeight, Environment.TickCount);
            _logic.StartNewGame();
            _dropTimer = 0f;
            _active = true;
            GameEvents.RaiseScoreUpdated(GameMode.Normal, 0, 0, 0);
        }

        public void StopMode() { _active = false; }

        private void Update()
        {
            if (!_active || _logic == null || _logic.IsGameOver) return;
            if (GameManager.Instance != null && GameManager.Instance.IsPaused) return;

            if (Input.GetKeyDown(KeyCode.LeftArrow) || Input.GetKeyDown(KeyCode.A)) _logic.TryMove(-1, 0);
            else if (Input.GetKeyDown(KeyCode.RightArrow) || Input.GetKeyDown(KeyCode.D)) _logic.TryMove(1, 0);
            else if (Input.GetKeyDown(KeyCode.UpArrow) || Input.GetKeyDown(KeyCode.W)) _logic.TryRotate();
            else if (Input.GetKeyDown(KeyCode.Space)) HandleDropResult(_logic.HardDrop());

            _dropTimer += Time.deltaTime;
            if (_dropTimer >= 0.72f)
            {
                _dropTimer = 0f;
                HandleDropResult(_logic.StepGravity());
            }
        }

        private void HandleDropResult(NormalDropResult res)
        {
            if (res == null) return;

            if (res.Cascades.Count > 0)
            {
                StartCoroutine(PlaySequentialCascadeSteps(res));
            }
            else
            {
                FinalizeDropStep(res);
            }
        }

        private System.Collections.IEnumerator PlaySequentialCascadeSteps(NormalDropResult res)
        {
            for (int c = 0; c < res.Cascades.Count; c++)
            {
                JewelShatterEvent evt = res.Cascades[c];
                if (GameManager.Instance != null && GameManager.Instance.AudioManager != null)
                {
                    GameManager.Instance.AudioManager.PlayBreak(evt.CascadeStep);
                }

                if (ShardVfx != null)
                {
                    for (int i = 0; i < evt.ShatteredCells.Count; i++)
                    {
                        Vector3 pos = new Vector3(evt.ShatteredCells[i].X, evt.ShatteredCells[i].Y, 0f);
                        ShardVfx.EmitBurst(pos, ToUnityColor(evt.ShatteredColors[i]), 8);
                    }
                }

                // Wait for row clear flash + gravity drop of leftover upper blocks before next stage clears
                yield return new WaitForSecondsRealtime(0.35f);
            }

            FinalizeDropStep(res);
        }

        private void FinalizeDropStep(NormalDropResult res)
        {
            if (res.CascadeDepth > 0 && GameManager.Instance != null)
            {
                GameManager.Instance.Save.Data.TotalNormalCascades += res.CascadeDepth;
                GameManager.Instance.Achievements.EvaluateAfterProgress(GameMode.Normal, _logic.Score, res.CascadeDepth, res.TotalRowsCleared, ClassicDifficulty.Normal);
            }

            GameEvents.RaiseScoreUpdated(GameMode.Normal, _logic.Score, _logic.TotalRowsCleared, res.CascadeDepth);

            if (res.GameOver)
            {
                _active = false;
                if (GameManager.Instance != null) GameManager.Instance.CompleteSession(_logic.Score);
            }
        }

        public static Color ToUnityColor(JewelColor jc)
        {
            switch (jc)
            {
                case JewelColor.Cyan: return new Color(0.14f, 0.78f, 0.98f);
                case JewelColor.Orange: return new Color(1.00f, 0.54f, 0.14f);
                case JewelColor.Gold: return new Color(1.00f, 0.84f, 0.16f);
                case JewelColor.Emerald: return new Color(0.18f, 0.86f, 0.45f);
                case JewelColor.Violet: return new Color(0.68f, 0.34f, 0.96f);
                case JewelColor.Magenta: return new Color(0.95f, 0.28f, 0.68f);
                default: return Color.white;
            }
        }
    }
}
