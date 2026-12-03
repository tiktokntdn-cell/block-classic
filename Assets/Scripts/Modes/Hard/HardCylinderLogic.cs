using System;
using System.Collections.Generic;
using BlockClassic.Core;
using BlockClassic.Modes.Classic;

namespace BlockClassic.Modes.Hard
{
    public struct CylinderCell
    {
        public int Column; // 0..Columns-1 (wraps 360 degrees)
        public int Ring;   // 0..Rings-1 (0 = base ring)

        public CylinderCell(int col, int ring)
        {
            Column = col;
            Ring = ring;
        }
    }

    public class RingExplosionEvent
    {
        public int RingIndex;
        public List<CylinderCell> DetonatedTiles = new List<CylinderCell>();
        public int ChainOrder;
        public int PointsEarned;
    }

    public class HardDropResult
    {
        public int RingsDestroyed;
        public int TotalPointsEarned;
        public bool GameOver;
        public List<RingExplosionEvent> Explosions = new List<RingExplosionEvent>();
    }

    /// <summary>
    /// Pure C# Mode 3 (Hard - 3D Mahjong Cylinder Tower) engine directly modeled from Hard.mp4:
    /// - Hollow 3D circular tower (24 tiles around x 16 circular rings high) with seamless 360° wrapping.
    /// - Carved stepped spiral notch gap matching Hard.mp4.
    /// - Completing any full 360° ring triggers circumferential chain explosions & physics debris collapse!
    /// </summary>
    public class HardCylinderLogic
    {
        public readonly int Columns;
        public readonly int Rings;
        public bool[,] Occupied { get; private set; } // [col, ring]

        public TetrominoKind ActivePiece { get; private set; }
        public TetrominoKind NextPiece { get; private set; }
        public int ActiveColumn { get; private set; }
        public int ActiveRing { get; private set; }
        public int ActiveRotation { get; private set; }

        public int Score { get; private set; }
        public int TotalRingsDestroyed { get; private set; }
        public int HighestRingChain { get; private set; }
        public int TowerLevel { get; private set; }
        public bool IsGameOver { get; private set; }

        private readonly Random _rng;

        public HardCylinderLogic(int columns, int rings, int seed)
        {
            Columns = columns;
            Rings = rings;
            _rng = new Random(seed);
            Occupied = new bool[Columns, Rings];
        }

        public int WrapCol(int col)
        {
            int m = col % Columns;
            return m < 0 ? m + Columns : m;
        }

        public void StartNewGame()
        {
            Occupied = new bool[Columns, Rings];
            Score = 0;
            TotalRingsDestroyed = 0;
            HighestRingChain = 0;
            TowerLevel = 1;
            IsGameOver = false;

            BuildSteppedMahjongTower();
            NextPiece = PickPiece();
            SpawnNext();
        }

        /// <summary>
        /// Sculpt the signature hollow cylindrical Mahjong tower with a stepped spiral notch gap
        /// on the front side (matching Hard.mp4 frames 00:00 - 00:18).
        /// </summary>
        private void BuildSteppedMahjongTower()
        {
            int initialHeight = Math.Min(10, Rings - 5);
            for (int r = 0; r < initialHeight; r++)
            {
                // Carve a stepped 2-to-4 column notch winding gently up the front face
                int notchStart = WrapCol(0 + (r / 2));
                int notchWidth = (r < 3) ? 2 : (r < 7 ? 3 : 4);

                for (int c = 0; c < Columns; c++)
                {
                    bool inNotch = false;
                    for (int n = 0; n < notchWidth; n++)
                    {
                        if (c == WrapCol(notchStart + n))
                        {
                            inNotch = true;
                            break;
                        }
                    }
                    Occupied[c, r] = !inNotch;
                }
            }
        }

        public bool TryOrbitMove(int deltaCol)
        {
            if (IsGameOver) return false;
            int targetCol = WrapCol(ActiveColumn + deltaCol);
            if (CanPlace(ActivePiece, targetCol, ActiveRing, ActiveRotation))
            {
                ActiveColumn = targetCol;
                return true;
            }
            return false;
        }

        public bool TryStepDown()
        {
            if (IsGameOver) return false;
            if (CanPlace(ActivePiece, ActiveColumn, ActiveRing - 1, ActiveRotation))
            {
                ActiveRing--;
                return true;
            }
            return false;
        }

        public bool TryRotatePiece()
        {
            if (IsGameOver) return false;
            int nextRot = (ActiveRotation + 1) % 4;
            int[] colKicks = new int[] { 0, -1, 1, -2, 2 };
            for (int i = 0; i < colKicks.Length; i++)
            {
                int testCol = WrapCol(ActiveColumn + colKicks[i]);
                if (CanPlace(ActivePiece, testCol, ActiveRing, nextRot))
                {
                    ActiveColumn = testCol;
                    ActiveRotation = nextRot;
                    return true;
                }
            }
            return false;
        }

        public int GetGhostRing()
        {
            int r = ActiveRing;
            while (CanPlace(ActivePiece, ActiveColumn, r - 1, ActiveRotation))
            {
                r--;
            }
            return r;
        }

        public HardDropResult StepGravity()
        {
            if (IsGameOver) return new HardDropResult { GameOver = true };
            if (TryStepDown()) return null;
            return LockAndExplode();
        }

        public HardDropResult HardDrop()
        {
            if (IsGameOver) return new HardDropResult { GameOver = true };
            while (TryStepDown()) { }
            return LockAndExplode();
        }

        public CylinderCell[] GetActiveCells()
        {
            GridPoint[] local = TetrominoData.GetCells(ActivePiece, ActiveRotation);
            CylinderCell[] world = new CylinderCell[local.Length];
            for (int i = 0; i < local.Length; i++)
            {
                world[i] = new CylinderCell(WrapCol(ActiveColumn + local[i].X), ActiveRing + local[i].Y);
            }
            return world;
        }

        public bool CanPlace(TetrominoKind piece, int col, int ring, int rot)
        {
            GridPoint[] local = TetrominoData.GetCells(piece, rot);
            for (int i = 0; i < local.Length; i++)
            {
                int wc = WrapCol(col + local[i].X);
                int wr = ring + local[i].Y;
                if (wr < 0 || wr >= Rings) return false;
                if (Occupied[wc, wr]) return false;
            }
            return true;
        }

        public int GetRingFillCount(int ring)
        {
            if (ring < 0 || ring >= Rings) return 0;
            int count = 0;
            for (int c = 0; c < Columns; c++)
            {
                if (Occupied[c, ring]) count++;
            }
            return count;
        }

        public float GetRiseIntervalSeconds()
        {
            return Math.Max(3.0f, 10.5f - (TowerLevel - 1) * 0.85f);
        }

        public bool PushRisingRing()
        {
            if (IsGameOver) return false;
            if (GetRingFillCount(Rings - 2) > 0)
            {
                IsGameOver = true;
                return false;
            }
            for (int r = Rings - 1; r >= 1; r--)
            {
                for (int c = 0; c < Columns; c++) Occupied[c, r] = Occupied[c, r - 1];
            }
            int gap = _rng.Next(0, Columns);
            for (int c = 0; c < Columns; c++)
            {
                Occupied[c, 0] = !(c == gap || c == WrapCol(gap + 1));
            }
            return true;
        }

        private HardDropResult LockAndExplode()
        {
            HardDropResult result = new HardDropResult();
            CylinderCell[] cells = GetActiveCells();
            for (int i = 0; i < cells.Length; i++)
            {
                if (cells[i].Ring >= 0 && cells[i].Ring < Rings)
                {
                    Occupied[cells[i].Column, cells[i].Ring] = true;
                }
            }

            int chainOrder = 0;
            int totalDestroyedNow = 0;

            // Cascade loop: detonate full 360° rings -> drop ALL leftover upper blocks into empty gaps below -> chain clear!
            while (true)
            {
                List<int> completedRings = new List<int>();
                for (int r = 0; r < Rings; r++)
                {
                    if (GetRingFillCount(r) == Columns)
                    {
                        completedRings.Add(r);
                    }
                }
                if (completedRings.Count == 0) break;

                completedRings.Sort();
                completedRings.Reverse();

                for (int i = 0; i < completedRings.Count; i++)
                {
                    chainOrder++;
                    int ringIdx = completedRings[i];
                    RingExplosionEvent evt = new RingExplosionEvent
                    {
                        RingIndex = ringIdx,
                        ChainOrder = chainOrder,
                        PointsEarned = 500 * chainOrder * TowerLevel
                    };
                    for (int c = 0; c < Columns; c++)
                    {
                        evt.DetonatedTiles.Add(new CylinderCell(c, ringIdx));
                        Occupied[c, ringIdx] = false;
                    }
                    result.Explosions.Add(evt);
                    result.TotalPointsEarned += evt.PointsEarned;
                }

                CollapseDestroyedRings(completedRings);
                DropLeftoverBlocksIntoEmptySpaces();
                totalDestroyedNow += completedRings.Count;
            }

            if (totalDestroyedNow > 0)
            {
                result.RingsDestroyed = totalDestroyedNow;
                TotalRingsDestroyed += totalDestroyedNow;
                if (totalDestroyedNow > HighestRingChain) HighestRingChain = totalDestroyedNow;
                TowerLevel = 1 + (TotalRingsDestroyed / 4);

                // Replenish fresh lower carved ring if tower gets too short so endless mode stays epic
                EnsureMinimumTowerDepth();
            }

            Score += result.TotalPointsEarned + 40;

            if (!SpawnNext())
            {
                IsGameOver = true;
                result.GameOver = true;
            }
            return result;
        }

        private void CollapseDestroyedRings(List<int> destroyed)
        {
            int writeR = 0;
            for (int readR = 0; readR < Rings; readR++)
            {
                if (destroyed.Contains(readR)) continue;
                if (writeR != readR)
                {
                    for (int c = 0; c < Columns; c++)
                    {
                        Occupied[c, writeR] = Occupied[c, readR];
                    }
                }
                writeR++;
            }
            for (int r = writeR; r < Rings; r++)
            {
                for (int c = 0; c < Columns; c++)
                {
                    Occupied[c, r] = false;
                }
            }
        }

        private void DropLeftoverBlocksIntoEmptySpaces()
        {
            for (int c = 0; c < Columns; c++)
            {
                int writeR = 0;
                for (int readR = 0; readR < Rings; readR++)
                {
                    if (Occupied[c, readR])
                    {
                        if (writeR != readR)
                        {
                            Occupied[c, writeR] = true;
                            Occupied[c, readR] = false;
                        }
                        writeR++;
                    }
                }
            }
        }

        private void EnsureMinimumTowerDepth()
        {
            int highestOccupied = -1;
            for (int r = Rings - 1; r >= 0; r--)
            {
                if (GetRingFillCount(r) > 0)
                {
                    highestOccupied = r;
                    break;
                }
            }

            if (highestOccupied < 4)
            {
                // Push tower up by 2 new carved base rings so the 3D cylinder always feels grand
                for (int r = Rings - 1; r >= 2; r--)
                {
                    for (int c = 0; c < Columns; c++)
                    {
                        Occupied[c, r] = Occupied[c, r - 2];
                    }
                }
                int notch = _rng.Next(0, Columns);
                for (int r = 0; r < 2; r++)
                {
                    for (int c = 0; c < Columns; c++)
                    {
                        bool gap = (c == WrapCol(notch) || c == WrapCol(notch + 1));
                        Occupied[c, r] = !gap;
                    }
                }
            }
        }

        private bool SpawnNext()
        {
            ActivePiece = NextPiece;
            NextPiece = PickPiece();
            ActiveColumn = 0;
            ActiveRing = Rings - 2;
            ActiveRotation = 0;
            return CanPlace(ActivePiece, ActiveColumn, ActiveRing, ActiveRotation);
        }

        private TetrominoKind PickPiece()
        {
            return (TetrominoKind)_rng.Next(1, 8);
        }
    }
}
