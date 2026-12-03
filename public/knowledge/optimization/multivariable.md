# Tối ưu nhiều biến

## Gradient
Với hàm khả vi $f:\mathbb R^n\to\mathbb R$, gradient là
$$
\nabla f(x)=\begin{bmatrix}\frac{\partial f}{\partial x_1}&\cdots&\frac{\partial f}{\partial x_n}\end{bmatrix}^T.
$$
Gradient chỉ hướng tăng nhanh nhất tại điểm đó; $-\nabla f$ chỉ hướng giảm nhanh nhất theo xấp xỉ tuyến tính địa phương.

## Đạo hàm theo hướng
Với vector đơn vị $u$, đạo hàm theo hướng là $D_uf(x)=\nabla f(x)^Tu$. Công thức là tích vô hướng nên giá trị lớn nhất đạt khi $u$ cùng hướng gradient.

Nếu gradient bằng 0, mọi đạo hàm theo hướng bậc nhất đều bằng 0. Ta cần thông tin bậc hai để phân loại điểm dừng.

## Ma trận Hessian
Hessian $H(x)=\nabla^2f(x)$ chứa các đạo hàm riêng bậc hai. Tại điểm dừng $x^*$:

- Nếu $H(x^*)$ xác định dương, $x^*$ là cực tiểu địa phương.
- Nếu $H(x^*)$ xác định âm, $x^*$ là cực đại địa phương.
- Nếu Hessian không xác định, $x^*$ là điểm yên ngựa.

Nếu Hessian bán xác định, phép thử có thể chưa đủ kết luận.

## Hàm lồi khả vi
Hàm khả vi $f$ lồi khi đồ thị luôn nằm trên mọi siêu phẳng tiếp tuyến:
$$
f(y)\ge f(x)+\nabla f(x)^T(y-x).
$$
Nếu $f$ lồi, điều kiện $\nabla f(x^*)=0$ đủ để $x^*$ là nghiệm tối ưu toàn cục. Nếu $f$ lồi nghiêm ngặt, nghiệm tối ưu nếu tồn tại là duy nhất.

## Bình phương tối thiểu
Bài toán
$$
\min_x \|Ax-b\|_2^2
$$
đo sai số giữa dự đoán $Ax$ và dữ liệu $b$. Đặt gradient bằng 0 cho phương trình chuẩn $A^TAx=A^Tb$.

Khi các cột của $A$ độc lập tuyến tính, $A^TA$ xác định dương và nghiệm là duy nhất. Trong tính toán số, QR hoặc SVD thường ổn định hơn việc lập trực tiếp $A^TA$.
