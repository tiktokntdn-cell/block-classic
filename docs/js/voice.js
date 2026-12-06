// Bilingual Cute & Cheeky Voice Announcer (🇻🇳 Vietnamese Hoài My + 🇬🇧 English AnaNeural Kid Voice!)
// - Speaks on EVERY SINGLE cleared row/ring (zero cooldown blocking!)
// - Automatically follows selected language (VI -> 36 Vietnamese female MP3s | EN -> 27 English AnaNeural kid MP3s)
window.BlockVoice = (function () {
  const LINES_VI = {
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

  const LINES_EN = {
    single: [
      "Hehe, not bad! One row down, keep it going!",
      "Ooh, look at you clearing rows like a pro!",
      "Lucky clear! Don't celebrate too early, hehe!",
      "Nice move! Your fingers are getting super fast!",
      "Boom! One line gone, let's get another one!",
      "Awesome job! You're totally warming up now!",
      "Wait, was that skill or pure luck? Hehe!",
      "Sweet clear! Keep stacking, high score is waiting!",
      "Ooh fancy! Just one row though, show me more!",
      "Yay! You did it! Keep that rhythm going!"
    ],
    combo: [
      "Whoa! Easy there champ, you're totally on fire!",
      "Boom shakalaka! That combo was insane, hehe!",
      "Ten out of ten! Teach me your secret moves!",
      "Unstoppable! Even the blocks are scared of you!",
      "OMG! Watch out or you'll crack the screen!",
      "Legendary combo! You're the boss of this tower!"
    ],
    mega: [
      "NO WAY! Are you hacking?! Confess right now, hehe!",
      "Mind blown! You just wiped the whole tower clean!",
      "Absolute god mode! Take me as your apprentice!",
      "Kaboom! Block stacking champion is right here!"
    ],
    danger: [
      "Uh oh, you're almost at the ceiling! Don't panic!",
      "Careful! Things are getting super spicy up there!"
    ],
    gameover: [
      "Hehe, game over! Take a sip of water and crush it next round!",
      "Oopsie! Too tall! Hit replay and show them who's boss!",
      "So close! One more round, I know you got this!"
    ],
    record: [
      "WHOA! New high score! You're an absolute legend!",
      "Record shattered! Brag about this one, hehe!"
    ]
  };

  let lastSpokenAt = 0;
  let bubbleTimer = null;
  let shuffledBags = {};

  const player = new Audio();
  player.preload = "auto";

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

  function currentLang() {
    return (window.BlockI18n && window.BlockI18n.getLang) ? window.BlockI18n.getLang() : "vi";
  }

  function pickLineObj(lang, category) {
    const bank = lang === "en" ? LINES_EN : LINES_VI;
    const arr = bank[category] || bank.single;
    const bagKey = lang + "_" + category;
    if (!shuffledBags[bagKey] || shuffledBags[bagKey].length === 0) {
      const indices = arr.map((_, i) => i);
      for (let i = indices.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [indices[i], indices[j]] = [indices[j], indices[i]];
      }
      shuffledBags[bagKey] = indices;
    }
    const idx = shuffledBags[bagKey].pop();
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

  function speak(category, force) {
    const settings = window.BlockState && window.BlockState.data.settings;
    if (settings && settings.voiceTaunt === false) return;

    const now = performance.now();
    if (!force && now - lastSpokenAt < 180) return;
    lastSpokenAt = now;

    const lang = currentLang();
    const bank = lang === "en" ? LINES_EN : LINES_VI;
    const cat = bank[category] ? category : "single";
    const picked = pickLineObj(lang, cat);
    showBubble(picked.text, cat);

    if (!settings || settings.sfx !== false) {
      const folder = lang === "en" ? "audio/voices_en" : "audio/voices";
      const clipUrl = `${folder}/${cat}_${picked.idx}.mp3?v=13`;
      try {
        if ("speechSynthesis" in window) window.speechSynthesis.cancel();
        player.pause();
        player.muted = false;
        player.volume = 1.0;
        player.src = clipUrl;
        player.currentTime = 0;
        const p = player.play();
        if (p && p.catch) p.catch(() => {});
      } catch (e) {}
    }
    return picked.text;
  }

  function announceClear(unitsNow, combo) {
    if (unitsNow >= 4 || combo >= 4) return speak("mega", true);
    if (unitsNow >= 2 || combo >= 2) return speak("combo", true);
    if (unitsNow >= 1) return speak("single", true);
  }

  return { speak, announceClear, LINES: LINES_VI, LINES_EN };
})();
