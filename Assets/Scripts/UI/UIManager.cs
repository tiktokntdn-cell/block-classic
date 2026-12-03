using System.Collections.Generic;
using UnityEngine;
using BlockClassic.Core;

namespace BlockClassic.UI
{
    public abstract class BaseScreenView : MonoBehaviour
    {
        public abstract ScreenId Id { get; }
        public CanvasGroup Group;

        public virtual void OnShow()
        {
            gameObject.SetActive(true);
            if (Group != null) Group.alpha = 1f;
        }

        public virtual void OnHide()
        {
            gameObject.SetActive(false);
        }
    }

    /// <summary>
    /// Orchestrates smooth screen switching across all 10 Modern Premium UI screens:
    /// Splash, MainMenu, ModeSelection, Gameplay, Pause, GameOver, Achievements, Settings, ThemeSelection, Premium.
    /// </summary>
    public class UIManager : MonoBehaviour
    {
        public List<BaseScreenView> Screens = new List<BaseScreenView>();
        private readonly Dictionary<ScreenId, BaseScreenView> _lookup = new Dictionary<ScreenId, BaseScreenView>();

        private void Awake()
        {
            for (int i = 0; i < Screens.Count; i++)
            {
                if (Screens[i] != null) _lookup[Screens[i].Id] = Screens[i];
            }
        }

        private void OnEnable()
        {
            GameEvents.OnScreenChanged += HandleScreenChanged;
        }

        private void OnDisable()
        {
            GameEvents.OnScreenChanged -= HandleScreenChanged;
        }

        private void HandleScreenChanged(ScreenId target)
        {
            foreach (KeyValuePair<ScreenId, BaseScreenView> kv in _lookup)
            {
                if (kv.Key == target) kv.Value.OnShow();
                else if (target == ScreenId.Pause && kv.Key == ScreenId.Gameplay) continue; // Keep gameplay visible under translucent pause modal
                else kv.Value.OnHide();
            }
        }
    }
}
