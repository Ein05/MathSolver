# Các phương pháp gradient

## Gradient descent
Để cực tiểu hóa hàm khả vi, gradient descent lặp
$$
x_{k+1}=x_k-\alpha_k\nabla f(x_k),
$$
trong đó $\alpha_k>0$ là tốc độ học. Mỗi bước dùng thông tin cục bộ để đi theo hướng giảm nhanh nhất theo xấp xỉ bậc nhất.

## Chọn tốc độ học
Nếu $\alpha$ quá nhỏ, thuật toán tiến rất chậm. Nếu quá lớn, nó có thể dao động hoặc làm hàm mục tiêu tăng. Line search chọn bước dựa trên mức giảm thực tế; lịch giảm bước dùng các giá trị nhỏ dần theo thời gian.

Chuẩn hóa đặc trưng có thể làm các đường mức bớt kéo dài, giúp cùng một tốc độ học hoạt động tốt trên nhiều hướng.

## Tiêu chí dừng
Các tiêu chí thường gặp là $\|\nabla f(x_k)\|$ nhỏ, thay đổi của $x_k$ nhỏ, mức giảm hàm mục tiêu nhỏ hoặc đạt giới hạn số vòng lặp.

Gradient nhỏ không luôn đảm bảo gần cực tiểu toàn cục trong bài toán không lồi; điểm dừng có thể là cực đại hoặc điểm yên ngựa.

## Newton và quasi-Newton
Phương pháp Newton dùng cả gradient và Hessian:
$$
x_{k+1}=x_k-H(x_k)^{-1}\nabla f(x_k).
$$
Gần nghiệm tốt, Newton có thể hội tụ rất nhanh, nhưng tính và giải hệ với Hessian tốn kém. Các phương pháp quasi-Newton như BFGS xấp xỉ thông tin độ cong thay vì tính Hessian đầy đủ.

## Gradient ngẫu nhiên
Khi hàm mục tiêu là trung bình trên tập dữ liệu lớn, stochastic gradient descent dùng một quan sát hoặc mini-batch để ước lượng gradient. Mỗi bước rẻ hơn nhưng có nhiễu.

Nhiễu giúp di chuyển nhanh lúc đầu nhưng khiến nghiệm dao động về sau, nên thường kết hợp mini-batch, lịch giảm tốc độ học, momentum hoặc các bộ tối ưu thích nghi.
