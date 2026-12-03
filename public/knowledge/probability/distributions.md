# Các phân phối thường gặp

## Bernoulli và nhị thức
Biến Bernoulli mô tả một phép thử chỉ có thành công hoặc thất bại, với $P(X=1)=p$. Khi đó $E[X]=p$ và $\operatorname{Var}(X)=p(1-p)$.

Nếu $X$ đếm số lần thành công trong $n$ phép thử Bernoulli độc lập cùng xác suất $p$, thì $X\sim\operatorname{Bin}(n,p)$ và
$$
P(X=k)=\binom{n}{k}p^k(1-p)^{n-k}.
$$

## Hình học và Poisson
Phân phối hình học mô tả số phép thử cần chờ đến thành công đầu tiên. Nhờ tính không nhớ, xác suất phải chờ thêm không phụ thuộc số lần thất bại đã qua.

Phân phối Poisson với tham số $\lambda$ thường dùng cho số sự kiện xảy ra độc lập trong một khoảng thời gian hoặc không gian:
$$
P(X=k)=e^{-\lambda}\frac{\lambda^k}{k!}.
$$
Cả kỳ vọng và phương sai đều bằng $\lambda$.

## Đều và mũ
Phân phối đều liên tục trên $[a,b]$ có mật độ không đổi $1/(b-a)$. Mọi khoảng con có cùng độ dài đều có cùng xác suất.

Phân phối mũ với tốc độ $\lambda$ mô tả thời gian chờ giữa các sự kiện Poisson. Mật độ là $f(x)=\lambda e^{-\lambda x}$ với $x\ge0$, và nó cũng có tính không nhớ.

## Phân phối chuẩn
Phân phối chuẩn $N(\mu,\sigma^2)$ có dạng chuông, đối xứng quanh $\mu$. Chuẩn hóa
$$
Z=\frac{X-\mu}{\sigma}
$$
đưa $X$ về chuẩn tắc $N(0,1)$, giúp dùng chung bảng hoặc hàm phân phối.

Phân phối chuẩn xuất hiện rộng rãi vì tổng của nhiều ảnh hưởng nhỏ, gần độc lập thường xấp xỉ chuẩn theo định lý giới hạn trung tâm.

## Chọn mô hình phân phối
Không nên chọn phân phối chỉ vì công thức tiện. Hãy hỏi dữ liệu đang đếm sự kiện, đo thời gian chờ hay đo một đại lượng liên tục; các phép thử có độc lập không; xác suất có ổn định không; miền giá trị có phù hợp không.

Sau khi chọn mô hình, cần kiểm tra giả định bằng biểu đồ, thống kê tóm tắt và kiến thức về cơ chế tạo dữ liệu.
