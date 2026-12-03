using System;
using System.Collections.Generic;

namespace BlockClassic.Core
{
    [Serializable]
    public class GameThemeDefinition
    {
        public string Id;
        public string DisplayName;
        public string Description;
        public int UnlockCostCoins;
        public string PrimaryAccentHex;
        public string SecondaryAccentHex;
        public string BackgroundTopHex;
        public string BackgroundBottomHex;
        public bool IsDefaultFree;

        public GameThemeDefinition(string id, string name, string desc, int cost, string pHex, string sHex, string bgTop, string bgBot, bool isFree)
        {
            Id = id;
            DisplayName = name;
            Description = desc;
            UnlockCostCoins = cost;
            PrimaryAccentHex = pHex;
            SecondaryAccentHex = sHex;
            BackgroundTopHex = bgTop;
            BackgroundBottomHex = bgBot;
            IsDefaultFree = isFree;
        }
    }

    public class ThemeManager
    {
        private readonly SaveSystem _save;
        private readonly List<GameThemeDefinition> _themes;

        public ThemeManager(SaveSystem save)
        {
            _save = save;
            _themes = new List<GameThemeDefinition>
            {
                new GameThemeDefinition("obsidian_neon", "Obsidian Neon", "Sleek glassmorphism with cyan & electric violet accents.", 0, "#38BDF8", "#A855F7", "#0B1020", "#131C33", true),
                new GameThemeDefinition("royal_jewel", "Royal Jewel", "Vibrant gemstone brilliance inspired by Jewel Cascade.", 0, "#F59E0B", "#EC4899", "#140B24", "#24123D", true),
                new GameThemeDefinition("jade_temple", "Jade Temple", "Imperial ivory & jade ceramics inspired by 3D Mahjong Tower.", 250, "#10B981", "#EF4444", "#081712", "#122B22", false),
                new GameThemeDefinition("aurora_glass", "Aurora Borealis", "Ethereal northern lights with crystalline frost reflections.", 450, "#2DD4BF", "#818CF8", "#071422", "#0F2740", false),
                new GameThemeDefinition("solar_gold", "Solar Sovereign", "Luxury black-and-gold studio aesthetic for champions.", 750, "#FBBF24", "#FB7185", "#1A1208", "#2B1D0C", false)
            };
        }

        public List<GameThemeDefinition> GetAllThemes() { return _themes; }

        public GameThemeDefinition GetActiveTheme()
        {
            string activeId = _save.Data.Settings.ActiveThemeId;
            for (int i = 0; i < _themes.Count; i++)
            {
                if (_themes[i].Id == activeId) return _themes[i];
            }
            return _themes[0];
        }

        public bool IsUnlocked(string themeId)
        {
            return _save.Data.UnlockedThemes.Contains(themeId);
        }

        public bool TryUnlockTheme(string themeId)
        {
            if (IsUnlocked(themeId)) return true;
            GameThemeDefinition def = Find(themeId);
            if (def == null) return false;
            if (_save.Data.RewardCoins < def.UnlockCostCoins) return false;

            _save.Data.RewardCoins -= def.UnlockCostCoins;
            _save.Data.UnlockedThemes.Add(themeId);
            _save.Save();
            return true;
        }

        public bool SelectTheme(string themeId)
        {
            if (!IsUnlocked(themeId)) return false;
            _save.Data.Settings.ActiveThemeId = themeId;
            _save.Save();
            GameEvents.RaiseThemeChanged(themeId);
            return true;
        }

        private GameThemeDefinition Find(string themeId)
        {
            for (int i = 0; i < _themes.Count; i++)
            {
                if (_themes[i].Id == themeId) return _themes[i];
            }
            return null;
        }
    }
}
