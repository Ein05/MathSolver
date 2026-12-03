# Ứng dụng của đạo hàm

## Đơn điệu và cực trị
Nếu $f'(x)>0$ trên một khoảng thì $f$ tăng; nếu $f'(x)<0$ thì $f$ giảm. Điểm mà $f'(x)=0$ hoặc đạo hàm không tồn tại là ứng viên điểm cực trị.

Sự đổi dấu của $f'$ từ âm sang dương cho cực tiểu địa phương; từ dương sang âm cho cực đại địa phương. Không đổi dấu thì điểm tới hạn có thể không phải cực trị.

## Độ cong và điểm uốn
Nếu $f''(x)>0$, đồ thị cong lên; nếu $f''(x)<0$, đồ thị cong xuống. Điểm uốn là nơi độ cong thay đổi dấu.

Điều kiện $f''(a)=0$ không đủ để kết luận $a$ là điểm uốn. Cần kiểm tra dấu của $f''$ hai phía.

## Bài toán tối ưu
Để tối ưu, xác định biến, viết hàm mục tiêu, dùng ràng buộc để giảm số biến, tìm điểm tới hạn và so sánh cả các đầu mút của miền.

Kết quả phải được kiểm tra trong bối cảnh: độ dài phải dương, số lượng có thể cần là số nguyên và nghiệm toán học có thể không khả thi về vật lý.

## Tốc độ liên quan
Trong bài toán tốc độ liên quan, nhiều đại lượng cùng thay đổi theo thời gian. Viết phương trình liên hệ chúng, đạo hàm ẩn theo $t$, rồi thay dữ kiện tại đúng thời điểm cần xét.

Không nên thay số quá sớm vì sẽ làm mất quan hệ biến thiên. Đơn vị giúp kiểm tra dấu và độ lớn của kết quả.

## Xấp xỉ tuyến tính
Gần $x=a$, hàm khả vi được xấp xỉ bởi tiếp tuyến:
$$
f(x)\approx f(a)+f'(a)(x-a).
$$
Vi phân $df=f'(a)dx$ ước lượng thay đổi của đầu ra khi đầu vào thay đổi nhỏ. Sai số thường giảm nhanh khi $x$ tiến gần $a$.

## Định lý giá trị trung bình
Nếu $f$ liên tục trên $[a,b]$ và khả vi trên $(a,b)$, tồn tại $c$ sao cho
$$
f'(c)=\frac{f(b)-f(a)}{b-a}.
$$
Nghĩa là ở một thời điểm nào đó, tốc độ tức thời bằng tốc độ trung bình trên cả hành trình.
