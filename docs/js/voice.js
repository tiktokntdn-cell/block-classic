// Vietnamese Sassy / Playful Voice Announcer ("Giọng Mỏ Hỗn") + Animated Speech Bubble Controller
window.BlockVoice = (function () {
  const LINES = {
    single: [
      "Ủa tưởng sao, hóa ra cũng biết xếp đó chớ!",
      "Ăn may một hàng thôi, đừng vội gáy nha bạn ei!",
      "Ồ ghê dữ thần, mới xóa một hàng mà mặt vênh rồi kìa!",
      "Tay cũng lẹ đó, mỗi tội còn hơi run nhẹ nha!",
      "Bay màu một hàng! Tiếp đi, ngại gì vết bẩn!",
      "Cũng ra gì và này nọ đó, nhưng chưa đủ trình đâu!"
    ],
    combo: [
      "Úi giời ơi! Nay ăn gì mà tay múa ghê vậy cha nội?!",
      "Nổ banh nóc! Coi chừng sập luôn cái điện thoại nha!",
      "Combo tới công chuyện luôn! Xin phép quỳ lạy một cái!",
      "Á à, nay nhập hồn cao thủ hả? Mười điểm không có nhưng!",
      "Gắt quá gắt! Đánh kiểu này máy cũng muốn bỏ cuộc luôn á!",
      "Trình này không đùa được đâu, gáy to lên bạn ơi!"
    ],
    mega: [
      "TRỜI ĐẤT ƠI! Hack game đúng không?! Khai mau!",
      "Nổ tung trời đất! Thần đồng xếp gạch tái thế là đây chứ đâu!",
      "Quá ảo ma Canada! Tháp bay sạch không còn cái nịt luôn!",
      "Đỉnh nóc kịch trần bay phấp phới! Bái phục sư phụ!"
    ],
    danger: [
      "Ơ kìa sắp đụng trần rồi kìa, run tay chưa bạn hiền?!",
      "Sắp toang tới nơi rồi, cứu bồ lẹ đi trời ơi!"
    ],
    gameover: [
      "Toang thật rồi! Thôi uống miếng nước cho bình tĩnh rồi gỡ nha!",
      "Gà quá gà! Chơi lại ván nữa gỡ danh dự đi chứ ai lại thua vậy!",
      "Xếp kiểu gì mà cao như núi vậy trời? Làm lại lẹ đi!",
      "Hết cứu! Trình này phải luyện thêm trăm ván nữa mới gáy được!"
    ],
    record: [
      "Kỷ lục mới kìa! Hôm nay tới số với bạn luôn rồi!",
      "Phá kỷ lục luôn! Uy tín quá bạn ơi, gáy mạnh lên!"
    ]
  };

  let viVoice = null;
  let lastSpokenAt = 0;
  let bubbleTimer = null;
  let lastCategoryIdx = {};

  function loadVoices() {
    if (!("speechSynthesis" in window)) return;
    const voices = window.speechSynthesis.getVoices() || [];
    viVoice =
      voices.find(v => /vi[-_]?VN/i.test(v.lang) && /hoaimy|an|google|linh|nam/i.test(v.name)) ||
      voices.find(v => /vi/i.test(v.lang)) ||
      null;
  }

  if ("speechSynthesis" in window) {
    loadVoices();
    window.speechSynthesis.onvoiceschanged = loadVoices;
  }

  function pickLine(category) {
    const arr = LINES[category] || LINES.single;
    const prev = lastCategoryIdx[category];
    let idx = Math.floor(Math.random() * arr.length);
    if (arr.length > 1 && idx === prev) idx = (idx + 1) % arr.length;
    lastCategoryIdx[category] = idx;
    return arr[idx];
  }

  function showBubble(text, category) {
    const el = document.getElementById("tauntBubble");
    if (!el) return;
    const emoji = category === "mega" ? "🔥" : (category === "combo" ? "😈" : (category === "gameover" ? "🤡" : (category === "record" ? "👑" : "😏")));
    el.innerHTML = `<span class="taunt-ico">${emoji}</span><span class="taunt-txt">${text}</span>`;
    el.className = "taunt-bubble show cat-" + category;
    clearTimeout(bubbleTimer);
    bubbleTimer = setTimeout(() => {
      el.classList.remove("show");
    }, 3200);
  }

  function speak(category, force) {
    const settings = window.BlockState && window.BlockState.data.settings;
    if (settings && settings.voiceTaunt === false) return;

    const now = performance.now();
    if (!force && now - lastSpokenAt < 1800) return;
    lastSpokenAt = now;

    const line = pickLine(category);
    showBubble(line, category);

    if ("speechSynthesis" in window && (!settings || settings.sfx !== false)) {
      try {
        window.speechSynthesis.cancel();
        const utter = new SpeechSynthesisUtterance(line);
        utter.lang = "vi-VN";
        if (viVoice) utter.voice = viVoice;
        utter.rate = category === "mega" ? 1.16 : 1.08;
        utter.pitch = category === "gameover" ? 0.92 : 1.12;
        utter.volume = 0.95;
        window.speechSynthesis.speak(utter);
      } catch (e) {}
    }
    return line;
  }

  function announceClear(unitsNow, combo) {
    if (unitsNow >= 4 || combo >= 4) return speak("mega", true);
    if (unitsNow >= 2 || combo >= 2) return speak("combo", true);
    if (unitsNow >= 1) return speak("single", false);
  }

  return { speak, announceClear, LINES };
})();
