# Hệ phương trình tuyến tính

## Từ phương trình đến ma trận
Hệ tuyến tính có thể viết gọn thành $Ax=b$. Mỗi hàng của $A$ là một phương trình; mỗi cột chứa hệ số của một ẩn. Giải hệ là tìm vector $x$ mà sau phép biến đổi $A$ sẽ trở thành $b$.

Theo góc nhìn tổ hợp tuyến tính, ta cần phối hợp các cột của $A$ với hệ số là các thành phần của $x$ để tạo ra $b$. Vì vậy hệ có nghiệm khi $b$ thuộc không gian cột của $A$.

## Khử Gauss
Khử Gauss dùng ba phép biến đổi sơ cấp trên hàng: đổi chỗ hai hàng, nhân một hàng với số khác 0, và cộng bội của một hàng vào hàng khác. Các phép này biến đổi cách viết nhưng không thay đổi tập nghiệm.

Mục tiêu là tạo dạng bậc thang: mỗi pivot nằm bên phải pivot của hàng trên và các phần tử dưới pivot bằng 0. Sau đó thế ngược từ phương trình đơn giản nhất. Trực giác: ta loại dần ảnh hưởng của từng ẩn thay vì đoán tất cả cùng lúc.

## Số nghiệm của hệ
Một hệ tuyến tính chỉ có ba khả năng:

- Không có nghiệm: xuất hiện hàng dạng $[0\;0\;...\;0\mid c]$ với $c\ne0$.
- Một nghiệm duy nhất: mọi ẩn đều là ẩn pivot.
- Vô số nghiệm: hệ nhất quán và có ít nhất một ẩn tự do.

Không thể có đúng hai hay một số hữu hạn lớn hơn một nghiệm. Nếu $x_1,x_2$ là hai nghiệm khác nhau thì mọi điểm trên đường $x_1+t(x_2-x_1)$ cũng là nghiệm.

## Ví dụ khử Gauss
Xét $x+y=3$ và $2x-y=0$. Ma trận mở rộng là $\begin{bmatrix}1&1&|&3\\2&-1&|&0\end{bmatrix}$. Lấy hàng hai trừ 2 lần hàng một, ta được $\begin{bmatrix}1&1&|&3\\0&-3&|&-6\end{bmatrix}$. Từ hàng hai suy ra $y=2$, rồi hàng một cho $x=1$.

Điều quan trọng không phải phép tính $x=1,y=2$, mà là phép trừ hàng đã loại $x$ khỏi phương trình thứ hai, biến bài toán hai ẩn thành bài toán một ẩn.
