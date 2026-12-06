import asyncio
import os
import edge_tts
from gtts import gTTS

VOICE = "vi-VN-HoaiMyNeural"

LINES = {
    "single": [
        # Chọc ghẹo vui + Mỏ hỗn + Khuyến khích đa dạng (14 câu để nói liên tục không bị chán!)
        "Hihi, xếp cũng được đó chớ! Mới có một hàng à nha!",
        "Ủa tưởng sao, hóa ra cũng biết xếp giống con đó hihi!",
        "Ăn may một hàng thôi, đừng vội gáy sớm nha!",
        "Lêu lêu, mới xóa có một hàng mà mặt vênh rồi kìa!",
        "Bay màu một hàng! Tiếp đi, ngại gì vết bẩn hihi!",
        "Tay cũng lẹ đó, mỗi tội còn hơi run nhẹ nha!",
        "Đỉnh quá luôn! Cố lên cố lên, sắp phá kỷ lục rồi đó!",
        "Hay lắm luôn á! Tay nghề lên trình thấy rõ nha!",
        "Bớt gáy lại nha, mới có một hàng thôi chứ chưa vô địch đâu!",
        "Gà mờ mà cũng ăn được hàng luôn, kỳ tích xuất hiện rồi bà con ơi!",
        "Ủa nay uống nhầm thuốc tăng lực hả mà xếp ghê vậy trời!",
        "Xuất sắc! Tiếp đà này là vô địch xóm luôn đó hihi!",
        "Hên xui thôi, giỏi thì làm thêm hàng nữa coi nào!",
        "Thôi đừng có chảnh nữa, xếp tiếp đi kìa hihi!",
    ],
    "combo": [
        "Ái chà chà! Nay ăn kẹo gì mà tay múa lẹ dữ vậy trời!",
        "Úi giời ơi nổ banh nóc! Coi chừng rớt luôn cái điện thoại kìa hihi!",
        "Ghê dữ thần! Con cho mười điểm không có nhưng luôn nha!",
        "Combo tới công chuyện! Thôi con xin phép bái phục một cái!",
        "Gắt quá gắt! Đánh kiểu này máy cũng muốn bỏ cuộc luôn á!",
        "Trình này không đùa được đâu, gáy to lên đi hihi!",
        "Múa tay dữ quá coi chừng bể màn hình nha trời ơi!",
        "Xếp đẹp như mơ, tới luôn bác tài ơi, không phanh luôn!",
        "Đỉnh của chóp! Cả xóm phải gọi bằng sư phụ rồi đó!",
        "Quá dữ luôn! Chơi kiểu này ai chơi lại nổi nữa trời!",
    ],
    "mega": [
        "Trời đất ơi! Hách game đúng hông? Khai mau đi hihi!",
        "Quá ảo ma Ca na đa! Tháp bay sạch không còn cái nịt luôn!",
        "Đỉnh nóc kịch trần bay phấp phới! Nhận con làm đệ tử đi!",
        "Nổ tung trời đất! Thần đồng xếp gạch tái thế là đây chứ đâu!",
    ],
    "danger": [
        "Ối giời ơi sắp đụng trần rồi kìa, run tay chưa hihi!",
        "Sắp toang tới nơi rồi, cứu bồ lẹ đi trời ơi!",
    ],
    "gameover": [
        "Hihi toang thật rồi! Thôi uống miếng nước cho bình tĩnh rồi gỡ lại nha!",
        "Lêu lêu gà quá gà! Chơi lại ván nữa gỡ danh dự đi chứ!",
        "Xếp kiểu gì mà cao như núi vậy trời? Làm lại lẹ đi hihi!",
        "Hết cứu rồi! Phải luyện thêm trăm ván nữa mới gáy được nha!",
    ],
    "record": [
        "Woa kỷ lục mới kìa! Hôm nay tới số luôn rồi, gáy mạnh lên!",
        "Phá kỷ lục luôn! Uy tín quá trời quá đất, hihi!",
    ],
}

OUT_DIR = r"C:\Users\Home\.gemini\antigravity\scratch\BlockClassic\LivePreview\audio\voices"

async def gen_one(sem, cat: str, idx: int, text: str):
    path = os.path.join(OUT_DIR, f"{cat}_{idx}.mp3")
    if os.path.exists(path) and os.path.getsize(path) > 10000:
        sz = os.path.getsize(path)
        print(f"  KEEP {cat}_{idx}.mp3: {sz/1024:.1f} KB", flush=True)
        return path, sz

    async with sem:
        for attempt in range(2):
            try:
                comm = edge_tts.Communicate(text, voice=VOICE)
                await asyncio.wait_for(comm.save(path), timeout=6.0)
                sz = os.path.getsize(path)
                if sz > 5000:
                    print(f"  OK {cat}_{idx}.mp3: {sz/1024:.1f} KB (HoaiMyNeural)", flush=True)
                    return path, sz
            except Exception:
                await asyncio.sleep(0.25)
        await asyncio.to_thread(lambda: gTTS(text, lang="vi").save(path))
        sz = os.path.getsize(path)
        print(f"  OK {cat}_{idx}.mp3: {sz/1024:.1f} KB (gTTS-vi)", flush=True)
        return path, sz

async def main():
    os.makedirs(OUT_DIR, exist_ok=True)
    sem = asyncio.Semaphore(5)
    tasks = [gen_one(sem, cat, idx, text) for cat, arr in LINES.items() for idx, text in enumerate(arr)]
    results = await asyncio.gather(*tasks)
    total = sum(r[1] for r in results)
    print(f"ALL DONE: {len(results)} clips, total = {total/1024:.1f} KB", flush=True)

if __name__ == "__main__":
    asyncio.run(main())
