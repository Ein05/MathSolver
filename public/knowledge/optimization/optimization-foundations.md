# Nhập môn tối ưu hóa

## Mô hình một bài toán tối ưu
Một bài toán tối ưu gồm **biến quyết định**, **hàm mục tiêu** và có thể có **ràng buộc**. Dạng tổng quát của bài toán cực tiểu là
$$
\min_x f(x)\quad\text{với}\quad x\in\mathcal F,
$$
trong đó $\mathcal F$ là miền khả thi do các ràng buộc xác định.

Mô hình tốt phải trả lời rõ ta được quyền thay đổi gì, muốn tốt theo tiêu chí nào và những giới hạn nào bắt buộc phải giữ.

## Điểm khả thi và nghiệm tối ưu
Điểm khả thi thỏa mọi ràng buộc. Nghiệm tối ưu toàn cục $x^*$ thỏa $f(x^*)\le f(x)$ với mọi $x\in\mathcal F$. Nghiệm tối ưu địa phương chỉ tốt nhất trong một lân cận quanh nó.

Một bài toán có thể không có điểm khả thi, có giá trị mục tiêu không bị chặn, có nhiều nghiệm tối ưu hoặc có cận tốt nhất nhưng không đạt được tại điểm nào.

## Bài toán lồi
Tập $C$ là lồi nếu đoạn thẳng nối hai điểm bất kỳ trong $C$ vẫn nằm trong $C$. Hàm $f$ lồi nếu
$$
f(tx+(1-t)y)\le tf(x)+(1-t)f(y),\qquad 0\le t\le1.
$$
Trong bài toán cực tiểu lồi với miền khả thi lồi, mọi cực tiểu địa phương đều là cực tiểu toàn cục. Đây là lý do tính lồi rất quan trọng.

## Điều kiện tồn tại nghiệm
Nếu miền khả thi khác rỗng và compact, còn hàm mục tiêu liên tục, định lý Weierstrass đảm bảo tồn tại nghiệm tối ưu. “Compact” trong không gian hữu hạn chiều có thể hiểu là đóng và bị chặn.

Nếu miền không bị chặn, nghiệm vẫn có thể tồn tại khi hàm tăng đủ nhanh ra vô cực; tính chất đó thường được gọi là coercive.

## Mô hình hóa và đánh đổi
Một mô hình toán chỉ là sự đơn giản hóa thực tế. Hàm mục tiêu có thể cần cân bằng nhiều tiêu chí, chẳng hạn chi phí và chất lượng:
$$
f(x)=\text{chi phí}(x)+\lambda\,\text{mức vi phạm}(x).
$$
Tham số $\lambda$ biểu diễn mức đánh đổi. Cần kiểm tra độ nhạy của nghiệm khi dữ liệu hoặc trọng số thay đổi, thay vì tin vào một nghiệm duy nhất.
