# Quy hoạch tuyến tính

## Dạng bài toán
Quy hoạch tuyến tính tối ưu một hàm tuyến tính dưới các ràng buộc tuyến tính, chẳng hạn
$$
\max_x c^Tx\quad\text{với}\quad Ax\le b,\;x\ge0.
$$
Miền khả thi là giao của các nửa không gian nên là một đa diện lồi.

## Phương pháp hình học
Trong hai biến, mỗi bất phương trình xác định một nửa mặt phẳng. Sau khi vẽ miền giao, các đường mức $c^Tx=k$ được tịnh tiến theo hướng cải thiện mục tiêu.

Nếu bài toán có nghiệm tối ưu hữu hạn, luôn tồn tại một nghiệm tối ưu tại một đỉnh của miền khả thi. Có thể có cả một cạnh tối ưu khi đường mức song song với cạnh đó.

## Biến dư và dạng chuẩn
Ràng buộc $a^Tx\le b$ có thể chuyển thành đẳng thức $a^Tx+s=b$ với biến dư $s\ge0$. Dạng chuẩn giúp mô tả nghiệm cơ sở và là nền tảng của phương pháp đơn hình.

Biến dư đo phần tài nguyên chưa sử dụng. Nếu $s=0$, ràng buộc đang hoạt động tại nghiệm.

## Trực giác phương pháp đơn hình
Phương pháp đơn hình di chuyển từ một đỉnh khả thi sang đỉnh kề có giá trị mục tiêu tốt hơn. Mỗi bước thay đổi tập biến cơ sở cho đến khi không còn hướng cải thiện phù hợp.

Đơn hình có thể gặp suy biến hoặc nhiều nghiệm tối ưu, nhưng các quy tắc chọn biến thích hợp giúp tránh lặp vô hạn.

## Đối ngẫu và giá bóng
Mỗi bài toán tuyến tính có một bài toán đối ngẫu. Biến đối ngẫu thường diễn giải như giá trị cận biên của tài nguyên: nếu tăng vế phải của một ràng buộc thêm một đơn vị, giá trị tối ưu thay đổi xấp xỉ bao nhiêu.

Đối ngẫu yếu cho một cận giữa hai bài toán. Khi các điều kiện phù hợp, đối ngẫu mạnh nói rằng giá trị tối ưu của bài toán gốc và đối ngẫu bằng nhau.
