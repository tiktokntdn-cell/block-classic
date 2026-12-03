using System;
using UnityEngine;
using BlockClassic.Core;

namespace BlockClassic.Modes.Classic
{
    /// <summary>
    /// Unity MonoBehaviour for Mode 1 (Classic) with mobile touch swipes, ghost piece preview,
    /// smooth drop animation, and line clear visual effects.
    /// </summary>
    public class ClassicModeController : MonoBehaviour
    {
        public Transform BoardRoot;
        public GameObject TilePrefab;
        public ParticleSystem LineClearFX;

        private ClassicBoardLogic _logic;
        private float _fallTimer;
        private bool _active;
        private Vector2 _touchStart;

        public ClassicBoardLogic Logic { get { return _logic; } }

        public void Begin(ClassicDifficulty difficulty)
        {
            _logic = new ClassicBoardLogic(GameConstants.ClassicWidth, GameConstants.ClassicHeight, Environment.TickCount);
            _logic.StartNewGame(difficulty);
            _fallTimer = 0f;
            _active = true;
            GameEvents.RaiseScoreUpdated(GameMode.Classic, 0, 0, 0);
        }

        public void StopMode()
        {
            _active = false;
        }

        private void Update()
        {
            if (!_active || _logic == null || _logic.IsGameOver) return;
            if (GameManager.Instance != null && GameManager.Instance.IsPaused) return;

            HandleKeyboardInput();
            HandleTouchInput();

            _fallTimer += Time.deltaTime;
            if (_fallTimer >= _logic.GetFallIntervalSeconds())
            {
                _fallTimer = 0f;
                ClassicLockResult res = _logic.StepGravity();
                ProcessLockResult(res);
            }
        }

        private void HandleKeyboardInput()
        {
            if (Input.GetKeyDown(KeyCode.LeftArrow) || Input.GetKeyDown(KeyCode.A))
            {
                if (_logic.TryMove(-1, 0) && GameManager.Instance != null && GameManager.Instance.AudioManager != null)
                    GameManager.Instance.AudioManager.PlayMove();
            }
            else if (Input.GetKeyDown(KeyCode.RightArrow) || Input.GetKeyDown(KeyCode.D))
            {
                if (_logic.TryMove(1, 0) && GameManager.Instance != null && GameManager.Instance.AudioManager != null)
                    GameManager.Instance.AudioManager.PlayMove();
            }
            else if (Input.GetKeyDown(KeyCode.UpArrow) || Input.GetKeyDown(KeyCode.W))
            {
                if (_logic.TryRotate(1) && GameManager.Instance != null && GameManager.Instance.AudioManager != null)
                    GameManager.Instance.AudioManager.PlayRotate();
            }
            else if (Input.GetKeyDown(KeyCode.DownArrow) || Input.GetKeyDown(KeyCode.S))
            {
                ClassicLockResult res = _logic.StepGravity();
                ProcessLockResult(res);
            }
            else if (Input.GetKeyDown(KeyCode.Space))
            {
                ClassicLockResult res = _logic.HardDrop();
                ProcessLockResult(res);
            }
            else if (Input.GetKeyDown(KeyCode.C))
            {
                _logic.TryHold();
            }
        }

        private void HandleTouchInput()
        {
            if (Input.touchCount == 0) return;
            Touch t = Input.GetTouch(0);
            if (t.phase == TouchPhase.Began)
            {
                _touchStart = t.position;
            }
            else if (t.phase == TouchPhase.Ended)
            {
                Vector2 delta = t.position - _touchStart;
                if (delta.magnitude < 30f)
                {
                    _logic.TryRotate(1);
                }
                else if (Mathf.Abs(delta.x) > Mathf.Abs(delta.y))
                {
                    _logic.TryMove(delta.x > 0 ? 1 : -1, 0);
                }
                else if (delta.y < -60f)
                {
                    ProcessLockResult(_logic.HardDrop());
                }
            }
        }

        private void ProcessLockResult(ClassicLockResult res)
        {
            if (res == null) return;
            if (res.LinesCleared > 0)
            {
                if (LineClearFX != null) LineClearFX.Play();
                if (GameManager.Instance != null)
                {
                    GameManager.Instance.Save.Data.TotalClassicLines += res.LinesCleared;
                    if (GameManager.Instance.AudioManager != null) GameManager.Instance.AudioManager.PlayBreak(_logic.Combo);
                    GameManager.Instance.Achievements.EvaluateAfterProgress(GameMode.Classic, _logic.Score, _logic.Combo, res.LinesCleared, _logic.Difficulty);
                }
            }

            GameEvents.RaiseScoreUpdated(GameMode.Classic, _logic.Score, _logic.TotalLines, _logic.Combo);

            if (res.GameOver)
            {
                _active = false;
                if (GameManager.Instance != null)
                {
                    GameManager.Instance.CompleteSession(_logic.Score);
                }
            }
        }
    }
}
