using System;
using System.Collections.Generic;
using BlockClassic.Core;
using BlockClassic.Modes.Classic;

namespace BlockClassic.Modes.Normal
{
    public enum JewelColor
    {
        Empty = 0,
        Cyan = 1,
        Orange = 2,
        Gold = 3,
        Emerald = 4,
        Violet = 5,
        Magenta = 6
    }

    public class JewelShatterEvent
    {
        public int CascadeStep;
        public List<int> RowsCleared = new List<int>();
        public List<GridPoint> ShatteredCells = new List<GridPoint>();
        public List<JewelColor> ShatteredColors = new List<JewelColor>();
        public int PointsForStep;
    }

    public class NormalDropResult
    {
        public int TotalRowsCleared;
        public int CascadeDepth;
        public int TotalPointsEarned;
        public bool GameOver;
        public List<JewelShatterEvent> Cascades = new List<JewelShatterEvent>();
    }

    /// <summary>
    /// Pure C# Mode 2 (Normal - Jewel Cascade) engine directly modeled from Normal.mp4:
    /// - 12x20 dark grid pre-sculpted with vibrant multi-tier jewel clusters and vertical valleys.
    /// - Glossy multi-color jewel polyominoes drop from the top into gaps between stacked tiers.
    /// - Completing rows shatters glossy jewel blocks into shards and triggers cascading gravity combos!
    /// </summary>
    public class NormalCascadeLogic
    {
        public readonly int Width;
        public readonly int Height;
        public JewelColor[,] Grid { get; private set; }

        public TetrominoKind ActiveShape { get; private set; }
        public JewelColor ActiveColor { get; private set; }
        public TetrominoKind NextShape { get; private set; }
        public JewelColor NextColor { get; private set; }

        public int ActiveX { get; private set; }
        public int ActiveY { get; private set; }
        public int ActiveRotation { get; private set; }

        public int Score { get; private set; }
        public int TotalCascades { get; private set; }
        public int TotalRowsCleared { get; private set; }
        public int HighestChain { get; private set; }
        public bool IsGameOver { get; private set; }

        private readonly Random _rng;

        public NormalCascadeLogic(int width, int height, int seed)
        {
            Width = width;
            Height = height;
            _rng = new Random(seed);
            Grid = new JewelColor[Width, Height];
        }

        public void StartNewGame()
        {
            Grid = new JewelColor[Width, Height];
            Score = 0;
            TotalCascades = 0;
            TotalRowsCleared = 0;
            HighestChain = 0;
            IsGameOver = false;

            BuildMultiTierJewelCanyon();
            PickNextPiece();
            SpawnNext();
        }

        /// <summary>
        /// Generates the signature multi-tier colorful jewel cliffs & valleys seen in Normal.mp4
        /// so the player immediately experiences satisfying multi-layer shattering cascades.
        /// </summary>
        private void BuildMultiTierJewelCanyon()
        {
            JewelColor[] tierPalette = new JewelColor[]
            {
                JewelColor.Cyan, JewelColor.Emerald, JewelColor.Violet,
                JewelColor.Orange, JewelColor.Gold, JewelColor.Magenta
            };

            // Create 10 pre-stacked multi-color tiers with a winding 2-3 column canyon valley
            int valleyCenter = Width / 2;
            for (int y = 0; y < 10; y++)
            {
                int tierBand = y / 2;
                JewelColor leftColor = tierPalette[(tierBand * 2) % tierPalette.Length];
                JewelColor rightColor = tierPalette[(tierBand * 2 + 3) % tierPalette.Length];

                // Step the valley slightly every 2 rows like Normal.mp4
                int gapStart = Math.Max(2, Math.Min(Width - 4, valleyCenter - 1 + ((y / 3) % 2 == 0 ? 0 : 1)));
                int gapWidth = (y % 4 == 0) ? 1 : 2;

                for (int x = 0; x < Width; x++)
                {
                    if (x >= gapStart && x < gapStart + gapWidth)
                    {
                        Grid[x, y] = JewelColor.Empty;
                    }
                    else
                    {
                        Grid[x, y] = (x < gapStart) ? leftColor : rightColor;
                    }
                }
            }
        }

        public bool TryMove(int dx, int dy)
        {
            if (IsGameOver) return false;
            if (CanPlace(ActiveShape, ActiveX + dx, ActiveY + dy, ActiveRotation))
            {
                ActiveX += dx;
                ActiveY += dy;
                return true;
            }
            return false;
        }

        public bool TryRotate()
        {
            if (IsGameOver) return false;
            int nextRot = (ActiveRotation + 1) % 4;
            int[] kicks = new int[] { 0, -1, 1, -2, 2 };
            for (int i = 0; i < kicks.Length; i++)
            {
                if (CanPlace(ActiveShape, ActiveX + kicks[i], ActiveY, nextRot))
                {
                    ActiveX += kicks[i];
                    ActiveRotation = nextRot;
                    return true;
                }
            }
            return false;
        }

        public NormalDropResult HardDrop()
        {
            if (IsGameOver) return new NormalDropResult { GameOver = true };
            while (TryMove(0, -1)) { }
            return LockAndCascade();
        }

        public NormalDropResult StepGravity()
        {
            if (IsGameOver) return new NormalDropResult { GameOver = true };
            if (TryMove(0, -1)) return null;
            return LockAndCascade();
        }

        public int GetGhostY()
        {
            int y = ActiveY;
            while (CanPlace(ActiveShape, ActiveX, y - 1, ActiveRotation)) y--;
            return y;
        }

        public GridPoint[] GetActiveWorldCells()
        {
            GridPoint[] local = TetrominoData.GetCells(ActiveShape, ActiveRotation);
            GridPoint[] world = new GridPoint[local.Length];
            for (int i = 0; i < local.Length; i++)
            {
                world[i] = new GridPoint(ActiveX + local[i].X, ActiveY + local[i].Y);
            }
            return world;
        }

        private NormalDropResult LockAndCascade()
        {
            NormalDropResult result = new NormalDropResult();
            GridPoint[] cells = GetActiveWorldCells();
            for (int i = 0; i < cells.Length; i++)
            {
                int cx = cells[i].X;
                int cy = cells[i].Y;
                if (cx >= 0 && cx < Width && cy >= 0 && cy < Height)
                {
                    Grid[cx, cy] = ActiveColor;
                }
            }

            // Cascade loop: clear full rows -> apply per-column unsupported jewel gravity -> check for chain clears!
            int cascadeStep = 0;
            while (true)
            {
                List<int> fullRows = FindFullRows();
                if (fullRows.Count == 0) break;

                cascadeStep++;
                JewelShatterEvent evt = new JewelShatterEvent { CascadeStep = cascadeStep };
                evt.RowsCleared.AddRange(fullRows);

                for (int r = 0; r < fullRows.Count; r++)
                {
                    int row = fullRows[r];
                    for (int x = 0; x < Width; x++)
                    {
                        if (Grid[x, row] != JewelColor.Empty)
                        {
                            evt.ShatteredCells.Add(new GridPoint(x, row));
                            evt.ShatteredColors.Add(Grid[x, row]);
                            Grid[x, row] = JewelColor.Empty;
                        }
                    }
                }

                // Settle rows down + drop overhanging jewel segments smoothly (creates Normal.mp4 chain combos)
                CollapseClearedRows(fullRows);
                SettleUnsupportedJewels();

                evt.PointsForStep = fullRows.Count * 200 * cascadeStep;
                result.TotalRowsCleared += fullRows.Count;
                result.TotalPointsEarned += evt.PointsForStep;
                result.Cascades.Add(evt);
            }

            result.CascadeDepth = cascadeStep;
            if (cascadeStep > 0)
            {
                TotalCascades += cascadeStep;
                TotalRowsCleared += result.TotalRowsCleared;
                if (cascadeStep > HighestChain) HighestChain = cascadeStep;
            }

            Score += result.TotalPointsEarned + 25;

            if (!SpawnNext())
            {
                IsGameOver = true;
                result.GameOver = true;
            }
            return result;
        }

        private List<int> FindFullRows()
        {
            List<int> full = new List<int>();
            for (int y = 0; y < Height; y++)
            {
                bool ok = true;
                for (int x = 0; x < Width; x++)
                {
                    if (Grid[x, y] == JewelColor.Empty) { ok = false; break; }
                }
                if (ok) full.Add(y);
            }
            return full;
        }

        private void CollapseClearedRows(List<int> cleared)
        {
            int writeY = 0;
            for (int readY = 0; readY < Height; readY++)
            {
                if (cleared.Contains(readY)) continue;
                if (writeY != readY)
                {
                    for (int x = 0; x < Width; x++) Grid[x, writeY] = Grid[x, readY];
                }
                writeY++;
            }
            for (int y = writeY; y < Height; y++)
            {
                for (int x = 0; x < Width; x++) Grid[x, y] = JewelColor.Empty;
            }
        }

        private void SettleUnsupportedJewels()
        {
            // Soft gravity for floating 1-tile overhangs so chained lines snap into place
            for (int x = 0; x < Width; x++)
            {
                for (int y = 1; y < Height; y++)
                {
                    if (Grid[x, y] != JewelColor.Empty && Grid[x, y - 1] == JewelColor.Empty)
                    {
                        bool hasLeft = (x > 0 && Grid[x - 1, y] == Grid[x, y]);
                        bool hasRight = (x < Width - 1 && Grid[x + 1, y] == Grid[x, y]);
                        if (!hasLeft && !hasRight)
                        {
                            int ny = y;
                            while (ny > 0 && Grid[x, ny - 1] == JewelColor.Empty)
                            {
                                Grid[x, ny - 1] = Grid[x, ny];
                                Grid[x, ny] = JewelColor.Empty;
                                ny--;
                            }
                        }
                    }
                }
            }
        }

        public bool CanPlace(TetrominoKind shape, int px, int py, int rot)
        {
            GridPoint[] cells = TetrominoData.GetCells(shape, rot);
            for (int i = 0; i < cells.Length; i++)
            {
                int x = px + cells[i].X;
                int y = py + cells[i].Y;
                if (x < 0 || x >= Width || y < 0 || y >= Height) return false;
                if (Grid[x, y] != JewelColor.Empty) return false;
            }
            return true;
        }

        private bool SpawnNext()
        {
            ActiveShape = NextShape;
            ActiveColor = NextColor;
            PickNextPiece();
            ActiveX = Width / 2 - 1;
            ActiveY = Height - 2;
            ActiveRotation = 0;
            return CanPlace(ActiveShape, ActiveX, ActiveY, ActiveRotation);
        }

        private void PickNextPiece()
        {
            NextShape = (TetrominoKind)_rng.Next(1, 8);
            NextColor = (JewelColor)_rng.Next(1, 7);
        }
    }
}
