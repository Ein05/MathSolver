# Xác suất cơ bản

## Phép thử, không gian mẫu và biến cố
Phép thử ngẫu nhiên là một quá trình có kết quả chưa biết trước, dù ta biết những kết quả nào có thể xảy ra. Tập hợp mọi kết quả có thể gọi là **không gian mẫu** $\Omega$; một biến cố $A$ là một tập con của $\Omega$.

Khi tung một con xúc xắc, $\Omega=\{1,2,3,4,5,6\}$. Biến cố “ra số chẵn” là $A=\{2,4,6\}$. Biến cố đối $A^c$ gồm những kết quả không thuộc $A$.

## Quy tắc đếm
Nếu một công việc gồm hai giai đoạn có lần lượt $m$ và $n$ lựa chọn, tổng số cách thực hiện là $mn$. Số cách sắp xếp $n$ phần tử phân biệt là $n!$.

Số cách chọn $k$ phần tử từ $n$ phần tử mà không quan tâm thứ tự là
$$
\binom{n}{k}=\frac{n!}{k!(n-k)!}.
$$
Quy tắc đếm giúp tính xác suất khi các kết quả đồng khả năng: $P(A)=|A|/|\Omega|$.

## Các quy tắc xác suất
Xác suất thỏa $0\le P(A)\le1$, $P(\Omega)=1$ và xác suất của các biến cố rời nhau được cộng lại. Hai công thức thường dùng là
$$
P(A^c)=1-P(A)
$$
và
$$
P(A\cup B)=P(A)+P(B)-P(A\cap B).
$$
Hạng tử giao bị trừ vì đã được tính hai lần trong $P(A)+P(B)$.

## Xác suất có điều kiện
Xác suất của $A$ khi đã biết $B$ xảy ra là
$$
P(A\mid B)=\frac{P(A\cap B)}{P(B)},\qquad P(B)>0.
$$
Việc biết $B$ làm không gian mẫu thu hẹp lại. Từ định nghĩa suy ra quy tắc nhân $P(A\cap B)=P(A\mid B)P(B)$.

## Độc lập và công thức Bayes
Hai biến cố độc lập khi việc biết một biến cố không làm thay đổi xác suất của biến cố kia: $P(A\mid B)=P(A)$. Tương đương, $P(A\cap B)=P(A)P(B)$. Độc lập khác với rời nhau: hai biến cố rời nhau có xác suất dương không thể độc lập.

Công thức Bayes đảo chiều điều kiện:
$$
P(A\mid B)=\frac{P(B\mid A)P(A)}{P(B)}.
$$
Nó kết hợp xác suất ban đầu $P(A)$ với bằng chứng mới $B$ để tạo xác suất cập nhật.
