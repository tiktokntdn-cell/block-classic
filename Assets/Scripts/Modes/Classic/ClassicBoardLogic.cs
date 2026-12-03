using System;
using System.Collections.Generic;
using BlockClassic.Core;

namespace BlockClassic.Modes.Classic
{
    public class ClassicLockResult
    {
        public int LinesCleared;
        public int PointsEarned;
        public bool GameOver;
        public List<int> ClearedRowIndices = new List<int>();
    }

    /// <summary>
    /// Pure C# Mode 1 (Classic) engine: 10x20 grid, 7-bag generator, wall kicks, ghost projection,
    /// hold slot, Easy/Normal/Hard speeds, progressive level scaling.
    /// </summary>
    public class ClassicBoardLogic
    {
        public readonly int Width;
        public readonly int Height;
        public int[,] Grid { get; private set; } // [x, y], y=0 is bottom

        public TetrominoKind ActiveKind { get; private set; }
        public TetrominoKind NextKind { get; private set; }
        public TetrominoKind? HeldKind { get; private set; }
        public bool CanHoldThisTurn { get; private set; }

        public int ActiveX { get; private set; }
        public int ActiveY { get; private set; }
        public int ActiveRotation { get; private set; }

        public ClassicDifficulty Difficulty { get; private set; }
        public int Score { get; private set; }
        public int TotalLines { get; private set; }
        public int Level { get; private set; }
        public int Combo { get; private set; }
        public bool IsGameOver { get; private set; }

        private readonly Queue<TetrominoKind> _bag = new Queue<TetrominoKind>();
        private readonly Random _rng;

        public ClassicBoardLogic(int width, int height, int seed)
        {
            Width = width;
            Height = height;
            _rng = new Random(seed);
            Grid = new int[Width, Height];
        }

        public void StartNewGame(ClassicDifficulty difficulty)
        {
            Difficulty = difficulty;
            Grid = new int[Width, Height];
            Score = 0;
            TotalLines = 0;
            Level = 1;
            Combo = 0;
            IsGameOver = false;
            HeldKind = null;
            CanHoldThisTurn = true;
            _bag.Clear();
            RefillBag();
            NextKind = DequeueBag();
            SpawnNextPiece();
        }

        public float GetFallIntervalSeconds()
        {
            float baseSpeed = 0.85f;
            if (Difficulty == ClassicDifficulty.Easy) baseSpeed = 1.05f;
            else if (Difficulty == ClassicDifficulty.Hard) baseSpeed = 0.48f;

            float scaled = baseSpeed * (float)Math.Pow(0.88, Level - 1);
            return Math.Max(0.08f, scaled);
        }

        public float GetRiseIntervalSeconds()
        {
            float baseSec = Difficulty == ClassicDifficulty.Easy ? 16.0f : (Difficulty == ClassicDifficulty.Hard ? 8.5f : 12.0f);
            float step = Difficulty == ClassicDifficulty.Easy ? 1.1f : (Difficulty == ClassicDifficulty.Hard ? 0.8f : 1.0f);
            float minSec = Difficulty == ClassicDifficulty.Easy ? 4.5f : (Difficulty == ClassicDifficulty.Hard ? 2.5f : 3.5f);
            return Math.Max(minSec, baseSec - (Level - 1) * step);
        }

        public bool PushRisingRow()
        {
            if (IsGameOver) return false;
            for (int x = 0; x < Width; x++)
            {
                if (Grid[x, Height - 1] != 0)
                {
                    IsGameOver = true;
                    return false;
                }
            }
            for (int y = Height - 1; y >= 1; y--)
            {
                for (int x = 0; x < Width; x++) Grid[x, y] = Grid[x, y - 1];
            }
            int hole1 = _rng.Next(0, Width);
            int hole2 = (hole1 + 1 + _rng.Next(0, Width - 2)) % Width;
            int color = _rng.Next(1, 8);
            for (int x = 0; x < Width; x++) Grid[x, 0] = (x == hole1 || x == hole2) ? 0 : color;
            return true;
        }

        public bool TryMove(int dx, int dy)
        {
            if (IsGameOver) return false;
            if (CanPlace(ActiveKind, ActiveX + dx, ActiveY + dy, ActiveRotation))
            {
                ActiveX += dx;
                ActiveY += dy;
                return true;
            }
            return false;
        }

        public bool TryRotate(int delta)
        {
            if (IsGameOver) return false;
            int nextRot = ((ActiveRotation + delta) % 4 + 4) % 4;
            int[] kicksX = new int[] { 0, -1, 1, -2, 2 };
            int[] kicksY = new int[] { 0, 1, 0, 0, 0 };

            for (int i = 0; i < kicksX.Length; i++)
            {
                if (CanPlace(ActiveKind, ActiveX + kicksX[i], ActiveY + kicksY[i], nextRot))
                {
                    ActiveX += kicksX[i];
                    ActiveY += kicksY[i];
                    ActiveRotation = nextRot;
                    return true;
                }
            }
            return false;
        }

        public bool TryHold()
        {
            if (IsGameOver || !CanHoldThisTurn) return false;
            CanHoldThisTurn = false;
            if (HeldKind.HasValue)
            {
                TetrominoKind swap = HeldKind.Value;
                HeldKind = ActiveKind;
                SpawnSpecific(swap);
            }
            else
            {
                HeldKind = ActiveKind;
                SpawnNextPiece();
            }
            return true;
        }

        public int GetGhostY()
        {
            int y = ActiveY;
            while (CanPlace(ActiveKind, ActiveX, y - 1, ActiveRotation))
            {
                y--;
            }
            return y;
        }

        public ClassicLockResult StepGravity()
        {
            if (IsGameOver) return new ClassicLockResult { GameOver = true };
            if (TryMove(0, -1))
            {
                return null; // Still falling
            }
            return LockActivePiece(0);
        }

        public ClassicLockResult HardDrop()
        {
            if (IsGameOver) return new ClassicLockResult { GameOver = true };
            int dropped = 0;
            while (TryMove(0, -1))
            {
                dropped++;
            }
            return LockActivePiece(dropped * 2);
        }

        public GridPoint[] GetActiveWorldCells()
        {
            GridPoint[] local = TetrominoData.GetCells(ActiveKind, ActiveRotation);
            GridPoint[] world = new GridPoint[local.Length];
            for (int i = 0; i < local.Length; i++)
            {
                world[i] = new GridPoint(ActiveX + local[i].X, ActiveY + local[i].Y);
            }
            return world;
        }

        private ClassicLockResult LockActivePiece(int dropBonus)
        {
            ClassicLockResult result = new ClassicLockResult();
            GridPoint[] cells = GetActiveWorldCells();
            for (int i = 0; i < cells.Length; i++)
            {
                int cx = cells[i].X;
                int cy = cells[i].Y;
                if (cx >= 0 && cx < Width && cy >= 0 && cy < Height)
                {
                    Grid[cx, cy] = (int)ActiveKind;
                }
            }

            List<int> fullRows = new List<int>();
            while (true)
            {
                List<int> batch = FindAndClearFullRows();
                if (batch.Count == 0) break;
                fullRows.AddRange(batch);
                DropLeftoverBlocksIntoEmptySpaces();
            }
            result.LinesCleared = fullRows.Count;
            result.ClearedRowIndices = fullRows;

            int linePoints = 0;
            if (fullRows.Count > 0)
            {
                Combo++;
                int[] basePts = new int[] { 0, 100, 300, 500, 800 };
                int diffMult = (Difficulty == ClassicDifficulty.Hard) ? 2 : 1;
                linePoints = basePts[Math.Min(fullRows.Count, 4)] * Level * diffMult + (Combo - 1) * 50 * Level;
                TotalLines += fullRows.Count;
                Level = 1 + (TotalLines / 10);
            }
            else
            {
                Combo = 0;
            }

            result.PointsEarned = linePoints + dropBonus;
            Score += result.PointsEarned;
            CanHoldThisTurn = true;

            if (!SpawnNextPiece())
            {
                IsGameOver = true;
                result.GameOver = true;
            }
            return result;
        }

        private List<int> FindAndClearFullRows()
        {
            List<int> cleared = new List<int>();
            for (int y = 0; y < Height; y++)
            {
                bool full = true;
                for (int x = 0; x < Width; x++)
                {
                    if (Grid[x, y] == 0)
                    {
                        full = false;
                        break;
                    }
                }
                if (full) cleared.Add(y);
            }

            if (cleared.Count == 0) return cleared;

            int writeY = 0;
            for (int readY = 0; readY < Height; readY++)
            {
                if (cleared.Contains(readY)) continue;
                if (writeY != readY)
                {
                    for (int x = 0; x < Width; x++)
                    {
                        Grid[x, writeY] = Grid[x, readY];
                    }
                }
                writeY++;
            }

            for (int y = writeY; y < Height; y++)
            {
                for (int x = 0; x < Width; x++)
                {
                    Grid[x, y] = 0;
                }
            }

            return cleared;
        }

        private void DropLeftoverBlocksIntoEmptySpaces()
        {
            for (int x = 0; x < Width; x++)
            {
                int writeY = 0;
                for (int readY = 0; readY < Height; readY++)
                {
                    if (Grid[x, readY] != 0)
                    {
                        if (writeY != readY)
                        {
                            Grid[x, writeY] = Grid[x, readY];
                            Grid[x, readY] = 0;
                        }
                        writeY++;
                    }
                }
            }
        }

        private bool SpawnNextPiece()
        {
            TetrominoKind next = NextKind;
            NextKind = DequeueBag();
            return SpawnSpecific(next);
        }

        private bool SpawnSpecific(TetrominoKind kind)
        {
            ActiveKind = kind;
            ActiveX = Width / 2 - 1;
            ActiveY = Height - 2;
            ActiveRotation = 0;
            return CanPlace(ActiveKind, ActiveX, ActiveY, ActiveRotation);
        }

        public bool CanPlace(TetrominoKind kind, int px, int py, int rot)
        {
            GridPoint[] cells = TetrominoData.GetCells(kind, rot);
            for (int i = 0; i < cells.Length; i++)
            {
                int x = px + cells[i].X;
                int y = py + cells[i].Y;
                if (x < 0 || x >= Width || y < 0 || y >= Height) return false;
                if (Grid[x, y] != 0) return false;
            }
            return true;
        }

        private void RefillBag()
        {
            TetrominoKind[] all = new TetrominoKind[]
            {
                TetrominoKind.I, TetrominoKind.O, TetrominoKind.T,
                TetrominoKind.S, TetrominoKind.Z, TetrominoKind.J, TetrominoKind.L
            };
            for (int i = all.Length - 1; i > 0; i--)
            {
                int j = _rng.Next(i + 1);
                TetrominoKind tmp = all[i];
                all[i] = all[j];
                all[j] = tmp;
            }
            for (int i = 0; i < all.Length; i++) _bag.Enqueue(all[i]);
        }

        private TetrominoKind DequeueBag()
        {
            if (_bag.Count == 0) RefillBag();
            return _bag.Dequeue();
        }
    }
}
