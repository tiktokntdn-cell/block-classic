using System;

namespace BlockClassic.Audio
{
    public enum TauntCategory
    {
        SingleClear,
        ComboClear,
        MegaExplosion,
        DangerWarning,
        GameOver,
        NewRecord
    }

    /// <summary>
    /// Vietnamese sassy/playful voice & comic speech-bubble callout manager ("Giọng Mỏ Hỗn").
    /// Selects non-repeating lines per gameplay event and integrates with mobile TTS / recorded voice clips.
    /// </summary>
    public class VoiceTauntManager
    {
        private readonly Random _rng;
        private int _lastIndex = -1;

        public const float KidVoicePitch = 1.75f;
        public const float KidVoiceRate = 1.15f;

        private static readonly string[] SingleLines = new string[]
        {
            "Hihi, xếp cũng được đó chớ! Mới có một hàng à nha!",
            "Ủa tưởng sao, hóa ra cũng biết xếp giống con đó hihi!",
            "Ăn may một hàng thôi, đừng vội gáy sớm nha!",
            "Lêu lêu, mới xóa có một hàng mà mặt vênh rồi kìa!",
            "Bay màu một hàng! Tiếp đi, ngại gì vết bẩn hihi!"
        };

        private static readonly string[] ComboLines = new string[]
        {
            "Úi giời ơi! Nay ăn gì mà tay múa ghê vậy cha nội?!",
            "Nổ banh nóc! Coi chừng sập luôn cái điện thoại nha!",
            "Combo tới công chuyện luôn! Xin phép quỳ lạy một cái!",
            "Á à, nay nhập hồn cao thủ hả? Mười điểm không có nhưng!",
            "Gắt quá gắt! Đánh kiểu này máy cũng muốn bỏ cuộc luôn á!"
        };

        private static readonly string[] MegaLines = new string[]
        {
            "TRỜI ĐẤT ƠI! Hack game đúng không?! Khai mau!",
            "Nổ tung trời đất! Thần đồng xếp gạch tái thế là đây chứ đâu!",
            "Quá ảo ma Canada! Tháp bay sạch không còn cái nịt luôn!",
            "Đỉnh nóc kịch trần bay phấp phới! Bái phục sư phụ!"
        };

        private static readonly string[] DangerLines = new string[]
        {
            "Ơ kìa sắp đụng trần rồi kìa, run tay chưa bạn hiền?!",
            "Sắp toang tới nơi rồi, cứu bồ lẹ đi trời ơi!"
        };

        private static readonly string[] GameOverLines = new string[]
        {
            "Toang thật rồi! Thôi uống miếng nước cho bình tĩnh rồi gỡ nha!",
            "Gà quá gà! Chơi lại ván nữa gỡ danh dự đi chứ ai lại thua vậy!",
            "Xếp kiểu gì mà cao như núi vậy trời? Làm lại lẹ đi!"
        };

        private static readonly string[] RecordLines = new string[]
        {
            "Kỷ lục mới kìa! Hôm nay tới số với bạn luôn rồi!",
            "Phá kỷ lục luôn! Uy tín quá bạn ơi, gáy mạnh lên!"
        };

        public VoiceTauntManager(int seed)
        {
            _rng = new Random(seed);
        }

        public string GetTauntForClear(int unitsCleared, int combo)
        {
            if (unitsCleared >= 4 || combo >= 4) return Pick(TauntCategory.MegaExplosion);
            if (unitsCleared >= 2 || combo >= 2) return Pick(TauntCategory.ComboClear);
            return Pick(TauntCategory.SingleClear);
        }

        public string Pick(TauntCategory category)
        {
            string[] pool = GetPool(category);
            int idx = _rng.Next(pool.Length);
            if (pool.Length > 1 && idx == _lastIndex) idx = (idx + 1) % pool.Length;
            _lastIndex = idx;
            return pool[idx];
        }

        private static string[] GetPool(TauntCategory cat)
        {
            switch (cat)
            {
                case TauntCategory.ComboClear: return ComboLines;
                case TauntCategory.MegaExplosion: return MegaLines;
                case TauntCategory.DangerWarning: return DangerLines;
                case TauntCategory.GameOver: return GameOverLines;
                case TauntCategory.NewRecord: return RecordLines;
                default: return SingleLines;
            }
        }
    }
}
