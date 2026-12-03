# Dãy số và chuỗi

## Hội tụ của dãy
Dãy $(a_n)$ hội tụ đến $L$ nếu các số hạng có thể được làm gần $L$ tùy ý khi $n$ đủ lớn. Ký hiệu là $\lim_{n\to\infty}a_n=L$.

Dãy tăng và bị chặn trên thì hội tụ; tương tự, dãy giảm và bị chặn dưới cũng hội tụ. Đây là công cụ quan trọng với các dãy xác định truy hồi.

## Chuỗi vô hạn
Chuỗi $\sum_{n=1}^{\infty}a_n$ hội tụ nếu dãy tổng riêng $S_N=\sum_{n=1}^N a_n$ có giới hạn hữu hạn. Điều kiện cần là $a_n\to0$, nhưng điều kiện này không đủ.

Chuỗi hình học $\sum_{n=0}^{\infty}ar^n$ hội tụ khi $|r|<1$ và có tổng $a/(1-r)$.

## Các tiêu chuẩn hội tụ
Với chuỗi số dương, có thể dùng so sánh, so sánh giới hạn, tiêu chuẩn tích phân, tiêu chuẩn tỉ số hoặc căn thức. Chuỗi $p$
$$
\sum_{n=1}^{\infty}\frac1{n^p}
$$
hội tụ khi $p>1$ và phân kỳ khi $p\le1$.

Việc chọn tiêu chuẩn dựa vào dạng của số hạng, không phải áp dụng máy móc một công thức cho mọi chuỗi.

## Hội tụ tuyệt đối và có điều kiện
Nếu $\sum|a_n|$ hội tụ thì $\sum a_n$ hội tụ tuyệt đối. Một chuỗi có thể hội tụ nhờ dấu luân phiên dù chuỗi trị tuyệt đối phân kỳ; đó là hội tụ có điều kiện.

Với chuỗi luân phiên có độ lớn giảm về 0, sai số sau $N$ số hạng không vượt quá độ lớn số hạng tiếp theo.

## Chuỗi lũy thừa và Taylor
Chuỗi lũy thừa quanh $a$ có dạng $\sum c_n(x-a)^n$ và thường hội tụ trong một bán kính $R$. Bên trong khoảng hội tụ, ta có thể đạo hàm và tích phân từng số hạng.

Nếu hàm đủ trơn, chuỗi Taylor quanh $a$ là
$$
f(x)=\sum_{n=0}^{\infty}\frac{f^{(n)}(a)}{n!}(x-a)^n
$$
khi phần dư tiến về 0. Đa thức Taylor cho xấp xỉ cục bộ và phần dư kiểm soát sai số.
