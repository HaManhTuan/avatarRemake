// Màn tải. Tách khỏi bundle để vẫn chạy khi bundle không tải được.
// Trạng thái nằm ở <html data-boot>: loading, ready (do main.ts đặt), error.
(function () {
  var root = document.documentElement;
  function fail() {
    if (root.dataset.boot === 'loading') root.dataset.boot = 'error';
  }
  // capture: lỗi tải <script> không nổi bọt lên window
  window.addEventListener('error', fail, true);
  window.addEventListener('unhandledrejection', fail);
  setTimeout(fail, 10000);
  document.addEventListener('click', function (e) {
    if (e.target instanceof Element && e.target.id === 'boot-retry') location.reload();
  });
})();
