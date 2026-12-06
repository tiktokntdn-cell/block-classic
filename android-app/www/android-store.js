// Native Android Google Play v1.0 Clean Store Edition (Bilingual VI + EN)
(function () {
  function applyStoreAbout() {
    var isEn = window.BlockI18n && window.BlockI18n.getLang() === "en";
    var premBtn = document.querySelector('#screen-menu button[data-nav="premium"]');
    if (premBtn) {
      premBtn.classList.remove("gold-card");
      premBtn.innerHTML = isEn
        ? '<span class="card-ico">✨</span><span>About</span><small>Free v1.0</small>'
        : '<span class="card-ico">✨</span><span>Thông tin</span><small>Bản v1.0 Miễn phí</small>';
    }

    var premScreen = document.getElementById("screen-premium");
    if (premScreen) {
      var h2 = premScreen.querySelector(".sub-header h2");
      if (h2) h2.textContent = isEn ? "ABOUT GAME" : "THÔNG TIN GAME";
      var hero = premScreen.querySelector(".premium-hero");
      if (hero) {
        hero.innerHTML = isEn ? `
          <div class="crown-orb">🎮</div>
          <h3>BLOCK CLASSIC v1.0</h3>
          <p class="prem-sub">3D Vibrant Edition • 100% Free &amp; Offline Play</p>
          <ul class="prem-perks">
            <li>✅ 3 Modes: Pure Classic, Multi-Tier Jewel Normal, 3D Cylinder Hard</li>
            <li>✅ Dynamic sky &amp; UI synced to real-time local weather worldwide</li>
            <li>✅ Cute Vietnamese &amp; English fun voice lines + soothing Melody BGM</li>
            <li>✅ 100% Offline, no login required, zero intrusive ads</li>
          </ul>
          <a class="btn-secondary" href="https://tiktokntdn-cell.github.io/block-classic/privacy.html" target="_blank" rel="noopener" style="text-decoration:none;display:block;text-align:center;">🔒 Privacy Policy</a>
          <button class="btn-primary-glow btn-3d-juicy" id="btnBackFromAbout">← Back to Main Menu</button>
        ` : `
          <div class="crown-orb">🎮</div>
          <h3>BLOCK CLASSIC v1.0</h3>
          <p class="prem-sub">3D Vibrant Edition • Chơi 100% Miễn Phí &amp; Offline</p>
          <ul class="prem-perks">
            <li>✅ 3 Chế độ chơi: Classic Thuần Cổ Điển, Normal Đá Quý, Hard Tháp Trụ 3D</li>
            <li>✅ Giao diện tự đổi theo thời tiết thực tế (chọn khu vực toàn cầu)</li>
            <li>✅ 63 câu thoại giọng nữ / em bé Việt &amp; Anh vui nhộn + Nhạc nền Melody</li>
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
  }

  window.addEventListener("DOMContentLoaded", function () {
    if (window.BlockState && window.BlockState.data) {
      window.BlockState.data.isPremium = true;
    }
    applyStoreAbout();
    var origRefresh = window.__refreshBlockUI;
    if (typeof origRefresh === "function") {
      window.__refreshBlockUI = function () {
        origRefresh();
        applyStoreAbout();
      };
    }
  });
})();
