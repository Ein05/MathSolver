# Suy luận thống kê

## Tham số và ước lượng
Tham số như trung bình tổng thể $\mu$ thường chưa biết. Ta dùng thống kê từ mẫu, chẳng hạn $\bar X$, để ước lượng. Một ước lượng tốt cần xét độ chệch, phương sai và mức ổn định khi lấy mẫu khác.

Phân phối lấy mẫu mô tả sự biến thiên của một thống kê qua nhiều mẫu tưởng tượng cùng kích thước, không phải sự phân bố của các quan sát trong một mẫu duy nhất.

## Định lý giới hạn trung tâm
Với các quan sát độc lập, cùng phân phối, có kỳ vọng $\mu$ và phương sai hữu hạn $\sigma^2$, trung bình mẫu $\bar X$ xấp xỉ phân phối chuẩn khi $n$ đủ lớn:
$$
\frac{\bar X-\mu}{\sigma/\sqrt n}\approx N(0,1).
$$
Sai số chuẩn của trung bình giảm theo $1/\sqrt n$, nên muốn giảm sai số một nửa thường phải tăng cỡ mẫu lên bốn lần.

## Khoảng tin cậy
Khoảng tin cậy 95% là một quy trình mà qua nhiều lần lấy mẫu sẽ tạo ra khoảng chứa tham số thật khoảng 95% số lần. Sau khi đã tính một khoảng cụ thể, tham số cố định chứ không ngẫu nhiên theo cách diễn giải tần suất.

Khi biết $\sigma$ và điều kiện xấp xỉ chuẩn phù hợp, khoảng cho trung bình có dạng
$$
\bar x\pm z_{0.975}\frac{\sigma}{\sqrt n}.
$$
Khi không biết $\sigma$, thường thay bằng $s$ và dùng phân phối $t$.

## Kiểm định giả thuyết
Kiểm định bắt đầu với giả thuyết không $H_0$ và giả thuyết đối $H_1$. Ta chọn thống kê kiểm định, tính mức độ cực đoan của dữ liệu nếu $H_0$ đúng, rồi so sánh với ngưỡng ý nghĩa $\alpha$.

Giá trị $p$ là xác suất, dưới giả định $H_0$, thu được kết quả ít nhất cực đoan như đã quan sát. Nó không phải xác suất $H_0$ đúng và không đo trực tiếp độ lớn của hiệu ứng.

## Sai lầm và ý nghĩa thực tế
Sai lầm loại I là bác bỏ $H_0$ khi nó đúng; xác suất thường được khống chế bởi $\alpha$. Sai lầm loại II là không bác bỏ $H_0$ khi $H_1$ đúng. Công suất là xác suất phát hiện hiệu ứng khi hiệu ứng thực sự tồn tại.

Ý nghĩa thống kê không đảm bảo ý nghĩa thực tế. Với mẫu rất lớn, một khác biệt rất nhỏ cũng có thể cho $p$ nhỏ; vì vậy cần báo cáo cả kích thước hiệu ứng và độ bất định.
