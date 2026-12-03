# Tối ưu một biến

## Điểm tới hạn
Nếu $f$ khả vi và đạt cực trị tại một điểm trong miền trong, thường có $f'(x)=0$. Các điểm thỏa điều kiện này cùng với điểm không khả vi và biên miền là những ứng viên cần kiểm tra.

Điều kiện $f'(x)=0$ chỉ là điều kiện cần trong nhiều trường hợp, không đủ để kết luận cực đại hay cực tiểu. Ví dụ $f(x)=x^3$ có $f'(0)=0$ nhưng không có cực trị tại 0.

## Xét dấu đạo hàm
Nếu $f'$ đổi dấu từ âm sang dương tại $x^*$, hàm giảm rồi tăng nên $x^*$ là cực tiểu địa phương. Nếu $f'$ đổi từ dương sang âm, đó là cực đại địa phương.

Bảng biến thiên giúp tổng hợp dấu của $f'$, chiều đơn điệu và giá trị tại các điểm quan trọng trên toàn miền.

## Đạo hàm bậc hai
Khi $f'(x^*)=0$, nếu $f''(x^*)>0$ thì đồ thị cong lên và $x^*$ là cực tiểu địa phương; nếu $f''(x^*)<0$ thì đó là cực đại địa phương.

Nếu $f''(x^*)=0$, phép thử không kết luận được. Ta phải xét dấu $f'$ hoặc dùng khai triển bậc cao hơn.

## Tối ưu trên đoạn đóng
Để tìm cực trị toàn cục của hàm liên tục trên $[a,b]$, hãy tính giá trị tại mọi điểm tới hạn trong $(a,b)$ và tại hai đầu mút $a,b$, rồi so sánh.

Bỏ quên đầu mút là lỗi phổ biến. Một điểm tối ưu ở biên không cần thỏa $f'(x)=0$ vì không thể dịch chuyển theo cả hai phía trong miền khả thi.

## Mô hình ứng dụng
Quy trình thường là chọn biến, viết hàm mục tiêu theo biến đó, xác định miền hợp lý, tìm các ứng viên và diễn giải nghiệm trong bối cảnh ban đầu.

Ví dụ tối ưu diện tích hay chi phí thường bắt đầu từ một ràng buộc hình học để loại bớt biến. Sau khi tìm nghiệm toán học, cần kiểm tra đơn vị, dấu và tính khả thi thực tế.
