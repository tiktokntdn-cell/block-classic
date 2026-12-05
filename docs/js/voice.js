// Cute & Cheeky Vietnamese Kid Voice Announcer ("Giọng Em Bé Mỏ Hỗn" 👶😈)
// Automatically picks high-pitched female/kid-friendly Vietnamese voices (iOS "Linh" / Google Tiếng Việt / HoaiMy)
// avoiding male voices, and raises pitch to 1.75–1.88 for an unmistakable adorable cheeky kid tone!
window.BlockVoice = (function () {
  const LINES = {
    single: [
      "Hihi, xếp cũng được đó chớ! Mới có một hàng à nha!",
      "Ủa tưởng sao, hóa ra cũng biết xếp giống con đó hihi!",
      "Ăn may một hàng thôi, đừng vội gáy sớm nha!",
      "Lêu lêu, mới xóa có một hàng mà mặt vênh rồi kìa!",
      "Bay màu một hàng! Tiếp đi, ngại gì vết bẩn hihi!",
      "Tay cũng lẹ đó, mỗi tội còn hơi run nhẹ nha!"
    ],
    combo: [
      "Ái chà chà! Nay ăn kẹo gì mà tay múa lẹ dữ vậy trời?!",
      "Úi giời ơi nổ banh nóc! Coi chừng rớt luôn cái điện thoại kìa hihi!",
      "Ghê dữ thần! Con cho mười điểm không có nhưng luôn nha!",
      "Combo tới công chuyện! Thôi con xin phép bái phục một cái!",
      "Gắt quá gắt! Đánh kiểu này máy cũng muốn bỏ cuộc luôn á!",
      "Trình này không đùa được đâu, gáy to lên đi hihi!"
    ],
    mega: [
      "TRỜI ĐẤT ƠI! Hack game đúng hông?! Khai mau đi hihi!",
      "Quá ảo ma Canada! Tháp bay sạch không còn cái nịt luôn!",
      "Đỉnh nóc kịch trần bay phấp phới! Nhận con làm đệ tử đi!",
      "Nổ tung trời đất! Thần đồng xếp gạch tái thế là đây chứ đâu!"
    ],
    danger: [
      "Ối giời ơi sắp đụng trần rồi kìa, run tay chưa hihi?!",
      "Sắp toang tới nơi rồi, cứu bồ lẹ đi trời ơi!"
    ],
    gameover: [
      "Hihi toang thật rồi! Thôi uống miếng nước cho bình tĩnh rồi gỡ lại nha!",
      "Lêu lêu gà quá gà! Chơi lại ván nữa gỡ danh dự đi chứ!",
      "Xếp kiểu gì mà cao như núi vậy trời? Làm lại lẹ đi hihi!",
      "Hết cứu rồi! Phải luyện thêm trăm ván nữa mới gáy được nha!"
    ],
    record: [
      "Woa kỷ lục mới kìa! Hôm nay tới số luôn rồi, gáy mạnh lên!",
      "Phá kỷ lục luôn! Uy tín quá trời quá đất, hihi!"
    ]
  };

  let kidVoice = null;
  let lastSpokenAt = 0;
  let bubbleTimer = null;
  let lastCategoryIdx = {};

  function loadVoices() {
    if (!("speechSynthesis" in window)) return;
    const voices = window.speechSynthesis.getVoices() || [];
    const viList = voices.filter(v => /vi/i.test(v.lang));
    if (viList.length === 0) return;

    // Strongly prefer bright female Vietnamese voices (iOS "Linh", Edge "HoaiMy", Google "Tiếng Việt")
    // and avoid male voices ("An", "Nam", "Male") so pitch-shifting sounds naturally like a cute kid!
    kidVoice =
      viList.find(v => /linh|hoaimy|hoài my|my|nu|female|google/i.test(v.name) && !/nam|male|\ban\b/i.test(v.name)) ||
      viList.find(v => !/nam|male|\ban\b/i.test(v.name)) ||
      viList[0];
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
    const emoji = category === "mega" ? "🔥" : (category === "combo" ? "👶" : (category === "gameover" ? "😜" : (category === "record" ? "👑" : "🐣")));
    el.innerHTML = `<span class="taunt-ico">${emoji}</span><span class="taunt-txt">${text}</span>`;
    el.className = "taunt-bubble show cat-" + category;
    clearTimeout(bubbleTimer);
    bubbleTimer = setTimeout(() => {
      el.classList.remove("show");
    }, 3400);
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
        if (!kidVoice) loadVoices();
        window.speechSynthesis.cancel();
        const utter = new SpeechSynthesisUtterance(line);
        utter.lang = "vi-VN";
        if (kidVoice) utter.voice = kidVoice;

        // Cute energetic kid voice tuning (high bubbly pitch + lively cadence!)
        const isMaleFallback = kidVoice && /nam|male|\ban\b/i.test(kidVoice.name);
        const basePitch = isMaleFallback ? 1.95 : 1.72;
        utter.pitch = category === "mega" ? Math.min(2.0, basePitch + 0.14) : (category === "gameover" ? basePitch - 0.06 : basePitch);
        utter.rate = category === "mega" ? 1.22 : 1.14;
        utter.volume = 1.0;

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
