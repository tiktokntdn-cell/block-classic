using System;
using UnityEngine;
using BlockClassic.Core;

namespace BlockClassic.Modes.Hard
{
    /// <summary>
    /// Unity 3D MonoBehaviour for Mode 3 (Hard - 3D Mahjong Tower) modeled directly on Hard.mp4.
    /// Renders a hollow 3D circular cylinder of ivory/jade Mahjong tiles with smooth 3D camera,
    /// orbital rotation controls, and physics-driven ring explosions.
    /// </summary>
    public class HardModeController : MonoBehaviour
    {
        public Transform TowerPivot;
        public Camera Camera3D;
        public TowerPhysicsDebris DebrisSpawner;
        public float CylinderRadius = 3.6f;
        public float TileHeight = 0.62f;

        private HardCylinderLogic _logic;
        private float _gravityTimer;
        private float _targetTowerYaw;
        private float _currentTowerYaw;
        private float _shakeIntensity;
        private bool _active;

        public HardCylinderLogic Logic { get { return _logic; } }

        public void Begin()
        {
            _logic = new HardCylinderLogic(GameConstants.HardCylinderColumns, GameConstants.HardCylinderRings, Environment.TickCount);
            _logic.StartNewGame();
            _gravityTimer = 0f;
            _targetTowerYaw = 0f;
            _currentTowerYaw = 0f;
            _active = true;
            GameEvents.RaiseScoreUpdated(GameMode.Hard, 0, 0, 0);
        }

        public void StopMode() { _active = false; }

        private void Update()
        {
            if (!_active || _logic == null || _logic.IsGameOver) return;
            if (GameManager.Instance != null && GameManager.Instance.IsPaused) return;

            HandleControls();
            UpdateCameraAndTowerTransform();

            _gravityTimer += Time.deltaTime;
            if (_gravityTimer >= 0.85f)
            {
                _gravityTimer = 0f;
                ProcessDropResult(_logic.StepGravity());
            }
        }

        private void HandleControls()
        {
            float colDegrees = 360f / GameConstants.HardCylinderColumns;

            if (Input.GetKeyDown(KeyCode.LeftArrow) || Input.GetKeyDown(KeyCode.A))
            {
                if (_logic.TryOrbitMove(-1))
                {
                    _targetTowerYaw += colDegrees;
                    if (GameManager.Instance != null && GameManager.Instance.AudioManager != null)
                        GameManager.Instance.AudioManager.PlayMove();
                }
            }
            else if (Input.GetKeyDown(KeyCode.RightArrow) || Input.GetKeyDown(KeyCode.D))
            {
                if (_logic.TryOrbitMove(1))
                {
                    _targetTowerYaw -= colDegrees;
                    if (GameManager.Instance != null && GameManager.Instance.AudioManager != null)
                        GameManager.Instance.AudioManager.PlayMove();
                }
            }
            else if (Input.GetKeyDown(KeyCode.UpArrow) || Input.GetKeyDown(KeyCode.W))
            {
                if (_logic.TryRotatePiece() && GameManager.Instance != null && GameManager.Instance.AudioManager != null)
                    GameManager.Instance.AudioManager.PlayRotate();
            }
            else if (Input.GetKeyDown(KeyCode.Space))
            {
                ProcessDropResult(_logic.HardDrop());
            }
        }

        private void UpdateCameraAndTowerTransform()
        {
            _currentTowerYaw = Mathf.Lerp(_currentTowerYaw, _targetTowerYaw, Time.deltaTime * 10f);
            if (TowerPivot != null)
            {
                TowerPivot.rotation = Quaternion.Euler(0f, _currentTowerYaw, 0f);
            }

            if (_shakeIntensity > 0f)
            {
                _shakeIntensity = Mathf.Max(0f, _shakeIntensity - Time.deltaTime * 2.5f);
            }
        }

        private void ProcessDropResult(HardDropResult res)
        {
            if (res == null) return;

            if (res.RingsDestroyed > 0)
            {
                _shakeIntensity = Mathf.Min(1f, 0.35f * res.RingsDestroyed);
                for (int i = 0; i < res.Explosions.Count; i++)
                {
                    RingExplosionEvent evt = res.Explosions[i];
                    if (DebrisSpawner != null && TowerPivot != null)
                    {
                        DebrisSpawner.SpawnRingExplosion(TowerPivot.position, CylinderRadius, evt.RingIndex, _logic.Columns, TileHeight);
                    }
                    if (GameManager.Instance != null && GameManager.Instance.AudioManager != null)
                    {
                        GameManager.Instance.AudioManager.PlayBreak(evt.ChainOrder);
                    }
                }

                if (GameManager.Instance != null)
                {
                    GameManager.Instance.Save.Data.TotalHardRingsDestroyed += res.RingsDestroyed;
                    GameManager.Instance.Achievements.EvaluateAfterProgress(GameMode.Hard, _logic.Score, res.RingsDestroyed, res.RingsDestroyed, ClassicDifficulty.Hard);
                }
            }
            else if (GameManager.Instance != null && GameManager.Instance.AudioManager != null)
            {
                GameManager.Instance.AudioManager.PlayMove();
            }

            GameEvents.RaiseScoreUpdated(GameMode.Hard, _logic.Score, _logic.TotalRingsDestroyed, res.RingsDestroyed);

            if (res.GameOver)
            {
                _active = false;
                if (GameManager.Instance != null) GameManager.Instance.CompleteSession(_logic.Score);
            }
        }
    }
}
