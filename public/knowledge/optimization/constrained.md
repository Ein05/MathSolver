# Tối ưu có ràng buộc

## Hình học của ràng buộc
Ràng buộc đẳng thức $g(x)=0$ giới hạn chuyển động trên một đường hoặc mặt. Tại điểm trơn, gradient $\nabla g$ vuông góc với mặt ràng buộc.

Ở nghiệm cực trị, nếu không thể giảm hàm mục tiêu bằng một hướng tiếp tuyến khả thi, gradient của hàm mục tiêu phải nằm trong không gian sinh bởi các gradient ràng buộc.

## Phương pháp nhân tử Lagrange
Với bài toán tối ưu $f(x)$ dưới ràng buộc $g(x)=0$, lập
$$
L(x,\lambda)=f(x)+\lambda g(x).
$$
Ứng viên nghiệm thỏa
$$
\nabla_xL=0,\qquad g(x)=0.
$$
Điều này tương đương $\nabla f=-\lambda\nabla g$: hai gradient song song tại điểm tiếp xúc.

## Nhiều ràng buộc đẳng thức
Với các ràng buộc $g_i(x)=0$, hàm Lagrange là
$$
L(x,\lambda)=f(x)+\sum_i\lambda_i g_i(x).
$$
Các điều kiện bậc nhất tạo một hệ phương trình theo cả $x$ và các nhân tử $\lambda_i$. Sau khi giải, vẫn phải kiểm tra tính khả thi và phân loại các ứng viên.

## Ràng buộc bất đẳng thức và KKT
Với $g_i(x)\le0$, điều kiện Karush–Kuhn–Tucker bổ sung tính khả thi đối ngẫu $\lambda_i\ge0$ và điều kiện bù
$$
\lambda_i g_i(x)=0.
$$
Điều kiện bù nói rằng một ràng buộc không hoạt động, tức $g_i(x)<0$, phải có nhân tử bằng 0; chỉ ràng buộc đang chạm biên mới có thể tạo “lực” lên nghiệm.

## Điều kiện cần và đủ
Các điều kiện Lagrange hoặc KKT thường là điều kiện cần dưới các giả thiết chính quy, không tự động là điều kiện đủ. Với bài toán lồi và điều kiện chính quy phù hợp, KKT có thể trở thành điều kiện cần và đủ.

Sau khi tìm ứng viên, cần so sánh giá trị mục tiêu, xét biên và kiểm tra các trường hợp ràng buộc suy biến.
