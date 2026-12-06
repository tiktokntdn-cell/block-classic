// Cute & Cheeky Vietnamese Female / Kid Voice Announcer ("Giọng Nữ / Em Bé Mỏ Hỗn" 👶🎀)
// - Speaks on EVERY SINGLE cleared row/ring (zero cooldown blocking!)
// - Rich mix of playful teasing (chọc ghẹo vui), cute encouragement (khuyến khích), and spicy mỏ hỗn (cà khịa cực mặn)
// - Uses pre-rendered Vietnamese female MP3 clips (HoaiMyNeural / Google vi-VN female) so EVERY device plays
//   a genuine pleasant female/kid voice — NEVER falling back to Windows' deep male "Microsoft An" SAPI voice!
window.BlockVoice = (function () {
  const LINES = {
    single: [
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
      "Ủa nay uống nhầm thuốc tăng lực hả mà xếp ghê vậy trời?!",
      "Xuất sắc! Tiếp đà này là vô địch xóm luôn đó hihi!",
      "Hên xui thôi, giỏi thì làm thêm hàng nữa coi nào!",
      "Thôi đừng có chảnh nữa, xếp tiếp đi kìa hihi!"
    ],
    combo: [
      "Ái chà chà! Nay ăn kẹo gì mà tay múa lẹ dữ vậy trời?!",
      "Úi giời ơi nổ banh nóc! Coi chừng rớt luôn cái điện thoại kìa hihi!",
      "Ghê dữ thần! Con cho mười điểm không có nhưng luôn nha!",
      "Combo tới công chuyện! Thôi con xin phép bái phục một cái!",
      "Gắt quá gắt! Đánh kiểu này máy cũng muốn bỏ cuộc luôn á!",
      "Trình này không đùa được đâu, gáy to lên đi hihi!",
      "Múa tay dữ quá coi chừng bể màn hình nha trời ơi!",
      "Xếp đẹp như mơ, tới luôn bác tài ơi, không phanh luôn!",
      "Đỉnh của chóp! Cả xóm phải gọi bằng sư phụ rồi đó!",
      "Quá dữ luôn! Chơi kiểu này ai chơi lại nổi nữa trời?!"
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

  let lastSpokenAt = 0;
  let bubbleTimer = null;
  let shuffledBags = {};

  // Single reusable HTMLAudioElement for instant MP3 playback on iOS Safari, Android & Desktop
  const player = new Audio();
  player.preload = "auto";

  // Pre-warm audio element on first user interaction for iOS Safari autoplay policy
  let unlocked = false;
  function unlockAudio() {
    if (unlocked) return;
    unlocked = true;
    try {
      player.muted = true;
      const p = player.play();
      if (p && p.then) {
        p.then(() => { player.pause(); player.muted = false; }).catch(() => { player.muted = false; });
      } else {
        player.muted = false;
      }
    } catch (e) {
      player.muted = false;
    }
  }
  window.addEventListener("pointerdown", unlockAudio, { once: true, passive: true });
  window.addEventListener("keydown", unlockAudio, { once: true, passive: true });

  // Bag-shuffle picker so consecutive row clears NEVER repeat the same line until all lines are heard!
  function pickLineObj(category) {
    const arr = LINES[category] || LINES.single;
    if (!shuffledBags[category] || shuffledBags[category].length === 0) {
      const indices = arr.map((_, i) => i);
      for (let i = indices.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [indices[i], indices[j]] = [indices[j], indices[i]];
      }
      shuffledBags[category] = indices;
    }
    const idx = shuffledBags[category].pop();
    return { idx, text: arr[idx] };
  }

  function showBubble(text, category) {
    const el = document.getElementById("tauntBubble");
    if (!el) return;
    const emoji = category === "mega" ? "🔥" : (category === "combo" ? "👶" : (category === "gameover" ? "😜" : (category === "record" ? "👑" : "🎀")));
    el.innerHTML = `<span class="taunt-ico">${emoji}</span><span class="taunt-txt">${text}</span>`;
    el.className = "taunt-bubble show cat-" + category;
    clearTimeout(bubbleTimer);
    bubbleTimer = setTimeout(() => {
      el.classList.remove("show");
    }, 3600);
  }

  function playFemaleFallbackTTS(line) {
    // Only ever use Web Speech API if an explicit FEMALE Vietnamese voice exists (never male Windows "An"!)
    if (!("speechSynthesis" in window)) return;
    try {
      const voices = window.speechSynthesis.getVoices() || [];
      const femaleVi = voices.find(v =>
        /vi/i.test(v.lang) &&
        /linh|hoaimy|hoài my|my|nu|female|google/i.test(v.name) &&
        !/nam|male|\ban\b/i.test(v.name)
      );
      if (!femaleVi) return;
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(line);
      utter.lang = "vi-VN";
      utter.voice = femaleVi;
      utter.pitch = 1.65;
      utter.rate = 1.12;
      window.speechSynthesis.speak(utter);
    } catch (e) {}
  }

  function speak(category, force) {
    const settings = window.BlockState && window.BlockState.data.settings;
    if (settings && settings.voiceTaunt === false) return;

    const now = performance.now();
    // Only tiny 180ms debounce for non-forced events; row clears ALWAYS pass force=true so EVERY cleared row speaks!
    if (!force && now - lastSpokenAt < 180) return;
    lastSpokenAt = now;

    const cat = LINES[category] ? category : "single";
    const picked = pickLineObj(cat);
    showBubble(picked.text, cat);

    if (!settings || settings.sfx !== false) {
      const clipUrl = `audio/voices/${cat}_${picked.idx}.mp3?v=12`;
      try {
        if ("speechSynthesis" in window) window.speechSynthesis.cancel();
        player.pause();
        player.muted = false;
        player.volume = 1.0;
        player.src = clipUrl;
        player.currentTime = 0;
        const p = player.play();
        if (p && p.catch) {
          p.catch(() => {
            playFemaleFallbackTTS(picked.text);
          });
        }
      } catch (e) {
        playFemaleFallbackTTS(picked.text);
      }
    }
    return picked.text;
  }

  // ALWAYS speak on EVERY single cleared row/ring (force = true!)
  function announceClear(unitsNow, combo) {
    if (unitsNow >= 4 || combo >= 4) return speak("mega", true);
    if (unitsNow >= 2 || combo >= 2) return speak("combo", true);
    if (unitsNow >= 1) return speak("single", true);
  }

  return { speak, announceClear, LINES };
})();
