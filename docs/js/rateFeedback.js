// Interactive 5-Star Rating & User Feedback Module for BLOCK CLASSIC (Bilingual 🇻🇳 VI / 🇬🇧 EN — Google Play Ready!)
window.BlockRateModal = (function () {
  const PLAY_PKG = "com.tiktokntdn.blockclassic";
  const STORE_URL = `https://play.google.com/store/apps/details?id=${PLAY_PKG}`;
  const KEY = "block_classic_rating_v1";

  let selectedStars = 0;
  let selectedTags = new Set();

  const MOODS_VI = [
    "Chạm vào ngôi sao để đánh giá nhé!",
    "😢 Rất chưa hài lòng — Cho tụi mình biết để sửa ngay!",
    "😕 Hơi chưa ổn — Bạn muốn cải thiện điểm nào?",
    "🙂 Khá ổn — Cho tụi mình thêm ý tưởng hay nhé!",
    "😄 Rất thích! — Chỉ thiếu xíu nữa là 5 sao!",
    "🤩 Quá đỉnh! — Cảm ơn bạn đã ủng hộ 5 sao!"
  ];
  const MOODS_EN = [
    "Tap a star to rate BLOCK CLASSIC!",
    "😢 Sorry to hear that — Tell us how to fix it!",
    "😕 Needs work — What should we improve?",
    "🙂 Pretty good — Any feature ideas for us?",
    "😄 Loving it! — Almost a full 5 stars!",
    "🤩 Awesome! — Thank you for your 5-star love!"
  ];

  function loadState() {
    try { return JSON.parse(localStorage.getItem(KEY) || "{}"); } catch (e) { return {}; }
  }
  function saveState(obj) {
    try { localStorage.setItem(KEY, JSON.stringify(obj)); } catch (e) {}
  }
  function isEn() {
    return window.BlockI18n && window.BlockI18n.getLang() === "en";
  }

  function renderStars() {
    const en = isEn();
    document.querySelectorAll("#rateStarRow .rate-star").forEach((btn, idx) => {
      const lit = idx < selectedStars;
      btn.classList.toggle("lit", lit);
      btn.textContent = lit ? "★" : "☆";
    });
    const mood = document.getElementById("rateMoodText");
    if (mood) mood.textContent = (en ? MOODS_EN : MOODS_VI)[selectedStars];
    const sub = document.getElementById("btnSubmitRating");
    if (sub) {
      sub.disabled = selectedStars === 0;
      sub.textContent = selectedStars >= 4
        ? (en ? "⭐ Submit & Rate on Google Play (+50 🪙)" : "⭐ Gửi & Đánh giá CH Play (+50 🪙)")
        : (en ? "📩 Send Feedback to Developer (+50 🪙)" : "📩 Gửi Góp Ý Cho Nhà Phát Triển (+50 🪙)");
    }
  }

  function open() {
    const m = document.getElementById("rateModal");
    if (!m) return;
    selectedStars = 5;
    selectedTags.clear();
    const en = isEn();
    document.getElementById("rateModalTitle").textContent = en ? "⭐ Rate BLOCK CLASSIC" : "⭐ Đánh Giá BLOCK CLASSIC";
    document.getElementById("rateModalSub").textContent = en
      ? "Enjoying the game? Rate 1–5 stars & share your feedback!"
      : "Anh/bạn thấy game xếp gạch thế nào? Chấm sao & gửi góp ý giúp game hay hơn nữa nhé!";
    const ta = document.getElementById("rateCommentInput");
    if (ta) {
      ta.value = "";
      ta.placeholder = en ? "Write your feedback or feature ideas here..." : "Viết góp ý hoặc ý tưởng tính năng mới tại đây...";
    }
    document.getElementById("btnRateLater").textContent = en ? "Maybe Later" : "Để Sau";
    const tagKeys = ["rateTag1", "rateTag2", "rateTag3", "rateTag4"];
    document.querySelectorAll("#rateTagRow .rate-tag").forEach((c, idx) => {
      c.classList.remove("active");
      if (window.BlockI18n && tagKeys[idx]) {
        c.textContent = window.BlockI18n.t(tagKeys[idx]);
      }
    });
    renderStars();
    m.classList.remove("hidden");
  }

  function close() {
    const m = document.getElementById("rateModal");
    if (m) m.classList.add("hidden");
  }

  function maybeAutoPrompt(totalGames) {
    const st = loadState();
    if (st.submitted || st.neverAsk) return;
    if (st.snoozeUntil && totalGames < st.snoozeUntil) return;
    if (totalGames >= 3) {
      setTimeout(open, 1200);
    }
  }

  function init(onToast) {
    const m = document.getElementById("rateModal");
    if (!m) return;

    document.querySelectorAll("#rateStarRow .rate-star").forEach(btn => {
      btn.addEventListener("click", () => {
        selectedStars = Number(btn.dataset.star);
        renderStars();
      });
    });

    document.querySelectorAll("#rateTagRow .rate-tag").forEach(chip => {
      chip.addEventListener("click", () => {
        const v = chip.dataset.tag;
        if (selectedTags.has(v)) { selectedTags.delete(v); chip.classList.remove("active"); }
        else { selectedTags.add(v); chip.classList.add("active"); }
      });
    });

    document.getElementById("btnRateLater").addEventListener("click", () => {
      const st = loadState();
      st.snoozeUntil = (window.BlockState ? window.BlockState.data.totalGames : 0) + 5;
      saveState(st);
      close();
    });

    document.getElementById("btnSubmitRating").addEventListener("click", () => {
      if (selectedStars === 0) return;
      const comment = (document.getElementById("rateCommentInput").value || "").trim();
      const st = loadState();
      const firstTime = !st.submitted;
      const history = Array.isArray(st.history) ? st.history : [];
      history.push({ stars: selectedStars, tags: Array.from(selectedTags), comment, at: new Date().toISOString() });
      st.submitted = true;
      st.lastStars = selectedStars;
      st.history = history;
      saveState(st);

      if (firstTime && window.BlockState) {
        window.BlockState.data.coins += 50;
        window.BlockState.save();
        if (typeof window.__refreshBlockUI === "function") window.__refreshBlockUI();
      }
      close();
      const en = isEn();
      if (selectedStars >= 4) {
        if (window.BlockFireworks) window.BlockFireworks.launchChampionRecord(false);
        if (onToast) onToast(en ? "⭐ Thank you for your 5-star support (+50 🪙)!" : "⭐ Cảm ơn bạn đã đánh giá! Tặng ngay +50 🪙!");
        if (/Android/i.test(navigator.userAgent)) {
          window.open(STORE_URL, "_blank", "noopener");
        }
      } else {
        if (onToast) onToast(en ? "📩 Feedback sent! Thank you (+50 🪙)!" : "📩 Đã gửi góp ý! Cảm ơn bạn đã giúp game tốt hơn (+50 🪙)!");
      }
    });
  }

  return { init, open, close, maybeAutoPrompt, STORE_URL };
})();
