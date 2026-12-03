using System;
using System.Collections.Generic;

namespace BlockClassic.Core
{
    [Serializable]
    public class AchievementDefinition
    {
        public string Id;
        public string Title;
        public string Description;
        public int CoinReward;
        public string UnlockThemeId;

        public AchievementDefinition(string id, string title, string desc, int coins, string unlockThemeId)
        {
            Id = id;
            Title = title;
            Description = desc;
            CoinReward = coins;
            UnlockThemeId = unlockThemeId;
        }
    }

    public class AchievementManager
    {
        private readonly SaveSystem _save;
        private readonly List<AchievementDefinition> _catalog;

        public AchievementManager(SaveSystem save)
        {
            _save = save;
            _catalog = new List<AchievementDefinition>
            {
                new AchievementDefinition("first_clear", "First Break", "Clear your first line or tower ring in any mode.", 50, null),
                new AchievementDefinition("classic_5k", "Classic Architect", "Reach 5,000 points in Classic Mode.", 100, null),
                new AchievementDefinition("classic_hard_master", "Speed Demon", "Score 3,000+ points in Classic Hard difficulty.", 150, null),
                new AchievementDefinition("normal_cascade_3", "Jewel Chain x3", "Trigger a 3x cascade combo in Normal Jewel Mode.", 120, null),
                new AchievementDefinition("normal_10k", "Gemstone Tycoon", "Reach 10,000 points in Normal Jewel Mode.", 200, null),
                new AchievementDefinition("hard_first_ring", "Ring Shatterer", "Destroy your first full 360° Mahjong ring in Hard 3D Mode.", 150, null),
                new AchievementDefinition("hard_chain_rings", "Towerquake", "Destroy 2+ Mahjong rings in a single chain explosion.", 250, "jade_temple"),
                new AchievementDefinition("hard_10_rings", "Jade Grandmaster", "Destroy 10 total 3D Mahjong rings across sessions.", 300, null),
                new AchievementDefinition("weather_sync", "Storm Chaser", "Play with live real-time weather synchronized.", 75, null),
                new AchievementDefinition("veteran_10", "Dedicated Player", "Complete 10 total game sessions.", 200, null)
            };
        }

        public List<AchievementDefinition> GetCatalog() { return _catalog; }

        public bool IsUnlocked(string id)
        {
            return _save.Data.UnlockedAchievements.Contains(id);
        }

        public bool TryUnlock(string id)
        {
            if (IsUnlocked(id)) return false;
            AchievementDefinition def = Find(id);
            if (def == null) return false;

            _save.Data.UnlockedAchievements.Add(id);
            _save.Data.RewardCoins += def.CoinReward;

            if (!string.IsNullOrEmpty(def.UnlockThemeId) && !_save.Data.UnlockedThemes.Contains(def.UnlockThemeId))
            {
                _save.Data.UnlockedThemes.Add(def.UnlockThemeId);
            }

            _save.Save();
            GameEvents.RaiseAchievementUnlocked(def.Id, def.Title, def.CoinReward);
            return true;
        }

        public void EvaluateAfterProgress(GameMode mode, int currentScore, int combo, int clearedNow, ClassicDifficulty difficulty)
        {
            if (clearedNow > 0) TryUnlock("first_clear");
            if (combo > _save.Data.HighestCombo) _save.Data.HighestCombo = combo;

            if (mode == GameMode.Classic)
            {
                if (currentScore >= 5000) TryUnlock("classic_5k");
                if (difficulty == ClassicDifficulty.Hard && currentScore >= 3000) TryUnlock("classic_hard_master");
            }
            else if (mode == GameMode.Normal)
            {
                if (combo >= 3) TryUnlock("normal_cascade_3");
                if (currentScore >= 10000) TryUnlock("normal_10k");
            }
            else if (mode == GameMode.Hard)
            {
                if (clearedNow >= 1) TryUnlock("hard_first_ring");
                if (clearedNow >= 2) TryUnlock("hard_chain_rings");
                if (_save.Data.TotalHardRingsDestroyed >= 10) TryUnlock("hard_10_rings");
            }

            if (_save.Data.TotalGamesPlayed >= 10) TryUnlock("veteran_10");
        }

        public void NotifyLiveWeatherSynced()
        {
            TryUnlock("weather_sync");
        }

        private AchievementDefinition Find(string id)
        {
            for (int i = 0; i < _catalog.Count; i++)
            {
                if (_catalog[i].Id == id) return _catalog[i];
            }
            return null;
        }
    }
}
