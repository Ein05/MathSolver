# Biến ngẫu nhiên

## Khái niệm
Biến ngẫu nhiên $X$ gán một giá trị số cho mỗi kết quả của phép thử. Nó không “ngẫu nhiên” theo nghĩa là một hàm thay đổi tùy ý; quy tắc gán là cố định, còn kết quả đầu vào chưa biết trước.

Ví dụ tung ba đồng xu, $X$ có thể là số lần xuất hiện mặt ngửa. Khi đó $X$ chỉ nhận các giá trị $0,1,2,3$.

## Biến ngẫu nhiên rời rạc
Với biến rời rạc, hàm khối xác suất là $p(x)=P(X=x)$. Ta luôn có $p(x)\ge0$ và
$$
\sum_x p(x)=1.
$$
Xác suất $X$ nằm trong một tập $S$ được tính bằng cách cộng $p(x)$ trên mọi $x\in S$.

## Biến ngẫu nhiên liên tục
Với biến liên tục, hàm mật độ $f(x)$ thỏa $f(x)\ge0$ và diện tích toàn phần bằng 1. Xác suất trên một khoảng là
$$
P(a\le X\le b)=\int_a^b f(x)\,dx.
$$
Một điểm đơn lẻ có diện tích bằng 0 nên $P(X=a)=0$. Giá trị $f(a)$ là mật độ, không phải xác suất tại điểm $a$.

## Hàm phân phối tích lũy
Hàm phân phối tích lũy của mọi loại biến ngẫu nhiên là
$$
F(x)=P(X\le x).
$$
$F$ không giảm, tiến về 0 khi $x\to-\infty$ và tiến về 1 khi $x\to\infty$. Với biến liên tục có mật độ, $F(x)=\int_{-\infty}^x f(t)\,dt$ và thường có $F'(x)=f(x)$.

## Biến đổi biến ngẫu nhiên
Nếu $Y=g(X)$, phân phối của $Y$ phụ thuộc cả phân phối của $X$ lẫn phép biến đổi $g$. Với biến đổi tuyến tính $Y=aX+b$, xác suất chỉ được co giãn và tịnh tiến.

Với biến đổi không đơn điệu, nhiều giá trị của $X$ có thể cho cùng một giá trị $Y$. Khi đó phải cộng đóng góp từ mọi nghiệm của phương trình $g(x)=y$.
