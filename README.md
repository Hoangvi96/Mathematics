# Toán ứng dụng · giải thích trực quan

Các bài viết tiếng Việt giải thích phương trình toán học bằng hình vẽ và mô phỏng tương tác, chạy hoàn toàn trong trình duyệt (HTML + CSS + JavaScript tĩnh, không cần build).

| Bài | Thư mục |
|---|---|
| Chuỗi Fourier | [`fourier-series/`](fourier-series/index.html) |
| Biến đổi Fourier | [`fourier-transform/`](fourier-transform/index.html) |
| Phương trình Navier–Stokes | [`navier-stokes/`](navier-stokes/index.html) |
| Phân rã giá trị kỳ dị (SVD) | [`svd/`](svd/index.html) |
| Quaternion | [`quaternion/`](quaternion/index.html) |
| Đường cycloid | [`cycloid/`](cycloid/index.html) |
| Đường cong Bézier | [`bezier/`](bezier/index.html) |
| Hàm Gamma | [`gamma/`](gamma/index.html) |
| Fractional Calculus | [`fractional/`](fractional/index.html) |
| Đẳng cấu | [`isomorphism/`](isomorphism/index.html) |
| Phương trình vi phân | [`ode/`](ode/index.html) |
| Phong thuỷ và tử vi dưới góc nhìn đại số | [`fengshui/`](fengshui/index.html) |
| Tam giác Reuleaux | [`reuleaux/`](reuleaux/index.html) |
| Bộ điều khiển PID | [`pid/`](pid/index.html) |
| Khoá thuỷ triều | [`tidal-lock/`](tidal-lock/index.html) |
| Hình học vi phân | [`diffgeo/`](diffgeo/index.html) |
| Chứng minh không dùng lời | [`pww/`](pww/index.html) |
| Xác suất | [`probability/`](probability/index.html) |
| Thống kê | [`statistics/`](statistics/index.html) |
| Markov chain Monte Carlo | [`mcmc/`](mcmc/index.html) |
| Âm nhạc và Toán học | [`music/`](music/index.html) |
| Epsilon-Delta | [`epsilon-delta/`](epsilon-delta/index.html) |
| Đặc số Euler | [`euler-characteristic/`](euler-characteristic/index.html) |
| Độ giật và đạo hàm bậc cao | [`jerk/`](jerk/index.html) |
| Khi trực giác đánh lừa | [`counterintuitive/`](counterintuitive/index.html) |
| Số phức | [`complex-numbers/`](complex-numbers/index.html) |
| Ba đường conic | [`conics/`](conics/index.html) |
| Các số đặc trưng của phân phối | [`moments/`](moments/index.html) |
| Mã hoá RSA | [`rsa/`](rsa/index.html) |
| Độ phức tạp của thuật toán | [`complexity/`](complexity/index.html) |
| Trường vector | [`vector-fields/`](vector-fields/index.html) |
| Ứng suất | [`stress/`](stress/index.html) |
| Khúc xạ ánh sáng | [`refraction/`](refraction/index.html) |
| Lượng giác bằng hình | [`trig-identities/`](trig-identities/index.html) |
| Khai triển Taylor | [`taylor/`](taylor/index.html) |
| Đường tròn và tứ giác nội tiếp | [`cyclic/`](cyclic/index.html) |
| Một số phân phối xác suất | [`distributions/`](distributions/index.html) |
| Ánh xạ bảo giác | [`conformal-maps/`](conformal-maps/index.html) |
| Tích phân | [`integrals/`](integrals/index.html) |
| Đạo hàm và đạo hàm riêng | [`derivatives/`](derivatives/index.html) |
| Cấu trúc đại số: khi quy tắc quan trọng hơn con số | [`algebraic-structures/`](algebraic-structures/index.html) |

## Cấu trúc

```
index.html              trang chủ
assets/
  css/mml.css           style nền (layout sách: mục lục trái, callout, widget…)
  css/fourier.css       style riêng hai bài Fourier
  css/themes.css        3 giao diện: Sáng · Tối · Elegant (dùng chung cho mọi trang)
  js/mml.js             KaTeX, mục lục tự sinh, tô sáng ký hiệu
  js/theme.js           nút chọn giao diện + watermark toán học
                        (mỗi trang chọn bộ công thức bằng <html data-wm="fourier|ns|quat|svd|home">)
  js/fourier-common.js  canvas, hệ trục, FFT dùng chung
  js/cover.js           hình cover động đầu mỗi bài (<figure class="cover" data-scene="…">)
  vendor/katex/         KaTeX (offline)
<bài>/index.html        nội dung bài
<bài>/*.js, *.css       mô phỏng / style riêng của bài
                        (quaternion/ có style riêng q.css, và theme-canvas.js
                         đổi màu hình 3D theo giao diện)
_drafts/                bản nháp, không đưa lên git (.gitignore)
```

## Giao diện

Mỗi trang có nút chọn ☀ Sáng · ☾ Tối · ✒ Elegant (trong mục lục, hoặc trên thanh trên cùng ở bài Quaternion). Lựa chọn được nhớ chung cho cả site. Giao diện mặc định cho người mới vào là Elegant (tên nội bộ `academia`): đổi ở thuộc tính `data-theme` của thẻ `<html>`.

## Xem trên máy

Mở thẳng `index.html` bằng trình duyệt là được. Font Google (giao diện Elegant) cần có mạng; khi offline sẽ dùng Georgia.

## Đưa lên GitHub Pages

1. Tạo repo và push toàn bộ thư mục này (file `.nojekyll` đã có sẵn để bỏ qua bước build Jekyll).
2. Vào **Settings → Pages**, chọn *Deploy from a branch*, nhánh `main`, thư mục `/ (root)`.
3. Sau vài phút, trang có ở `https://<username>.github.io/<tên-repo>/`.

Lưu ý: máy chủ GitHub phân biệt chữ hoa/thường trong đường dẫn (macOS thì không), nên khi thêm bài mới hãy đặt tên thư mục và file bằng chữ thường, không dấu cách.
