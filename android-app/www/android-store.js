// Native Android Google Play v1.0 Clean Store Edition adjustments:
// - Keeps 100% of gameplay, 36 female Vietnamese MP3 voices, weather picker, themes & achievements
// - Removes dummy TEST AD interstitials and Sandbox IAP buttons so Google Play review passes cleanly
(function () {
  window.addEventListener("DOMContentLoaded", function () {
    // Prevent dummy Test Interstitial from ever showing in v1.0 Clean Store Edition
    if (window.BlockState && window.BlockState.data) {
      window.BlockState.data.isPremium = true;
    }

    // Repurpose the 4th Menu card cleanly into "Phiên bản / Thông tin" (no fake Sandbox purchase)
    var premBtn = document.querySelector('#screen-menu button[data-nav="premium"]');
    if (premBtn) {
      premBtn.classList.remove("gold-card");
      premBtn.innerHTML = '<span class="card-ico">✨</span><span>Thông tin</span><small>Bản v1.0 Miễn phí</small>';
    }

    var premScreen = document.getElementById("screen-premium");
    if (premScreen) {
      var h2 = premScreen.querySelector(".sub-header h2");
      if (h2) h2.textContent = "THÔNG TIN GAME";
      var hero = premScreen.querySelector(".premium-hero");
      if (hero) {
        hero.innerHTML = `
          <div class="crown-orb">🎮</div>
          <h3>BLOCK CLASSIC v1.0</h3>
          <p class="prem-sub">3D Vibrant Edition • Chơi 100% Miễn Phí &amp; Offline</p>
          <ul class="prem-perks">
            <li>✅ 3 Chế độ chơi: Classic Thuần Cổ Điển, Normal Đá Quý, Hard Tháp Trụ 3D</li>
            <li>✅ Giao diện tự đổi theo thời tiết thực tế (chọn được từng khu vực VN)</li>
            <li>✅ 36 câu thoại giọng nữ Tiếng Việt vui nhộn + Nhạc nền Melody nhẹ nhàng</li>
            <li>✅ 100% Offline, không bắt buộc đăng nhập, không quảng cáo làm phiền</li>
          </ul>
          <a class="btn-secondary" href="https://tiktokntdn-cell.github.io/block-classic/privacy.html" target="_blank" rel="noopener" style="text-decoration:none;display:block;text-align:center;">🔒 Chính sách quyền riêng tư</a>
          <button class="btn-primary-glow btn-3d-juicy" id="btnBackFromAbout">← Quay lại Màn Hình Chính</button>
        `;
        var backBtn = document.getElementById("btnBackFromAbout");
        if (backBtn) {
          backBtn.addEventListener("click", function () {
            var navBtn = premScreen.querySelector('[data-nav="menu"]');
            if (navBtn) navBtn.click();
          });
        }
      }
    }
  });
})();
