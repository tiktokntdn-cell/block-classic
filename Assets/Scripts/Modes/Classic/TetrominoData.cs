using System;

namespace BlockClassic.Modes.Classic
{
    public struct GridPoint
    {
        public int X;
        public int Y;

        public GridPoint(int x, int y)
        {
            X = x;
            Y = y;
        }
    }

    public enum TetrominoKind
    {
        I = 1,
        O = 2,
        T = 3,
        S = 4,
        Z = 5,
        J = 6,
        L = 7
    }

    public static class TetrominoData
    {
        public static GridPoint[] GetCells(TetrominoKind kind, int rotation)
        {
            GridPoint[] baseCells = GetBaseCells(kind);
            int rot = ((rotation % 4) + 4) % 4;
            if (kind == TetrominoKind.O || rot == 0)
            {
                return baseCells;
            }

            GridPoint[] rotated = new GridPoint[baseCells.Length];
            for (int i = 0; i < baseCells.Length; i++)
            {
                int x = baseCells[i].X;
                int y = baseCells[i].Y;
                for (int r = 0; r < rot; r++)
                {
                    int nx = y;
                    int ny = -x;
                    x = nx;
                    y = ny;
                }
                rotated[i] = new GridPoint(x, y);
            }
            return rotated;
        }

        private static GridPoint[] GetBaseCells(TetrominoKind kind)
        {
            switch (kind)
            {
                case TetrominoKind.I:
                    return new GridPoint[] { new GridPoint(-1, 0), new GridPoint(0, 0), new GridPoint(1, 0), new GridPoint(2, 0) };
                case TetrominoKind.O:
                    return new GridPoint[] { new GridPoint(0, 0), new GridPoint(1, 0), new GridPoint(0, 1), new GridPoint(1, 1) };
                case TetrominoKind.T:
                    return new GridPoint[] { new GridPoint(-1, 0), new GridPoint(0, 0), new GridPoint(1, 0), new GridPoint(0, 1) };
                case TetrominoKind.S:
                    return new GridPoint[] { new GridPoint(-1, 0), new GridPoint(0, 0), new GridPoint(0, 1), new GridPoint(1, 1) };
                case TetrominoKind.Z:
                    return new GridPoint[] { new GridPoint(-1, 1), new GridPoint(0, 1), new GridPoint(0, 0), new GridPoint(1, 0) };
                case TetrominoKind.J:
                    return new GridPoint[] { new GridPoint(-1, 1), new GridPoint(-1, 0), new GridPoint(0, 0), new GridPoint(1, 0) };
                case TetrominoKind.L:
                default:
                    return new GridPoint[] { new GridPoint(1, 1), new GridPoint(-1, 0), new GridPoint(0, 0), new GridPoint(1, 0) };
            }
        }
    }
}
