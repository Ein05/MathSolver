# Vector và hình học

## Vector là gì?
Vector là một đối tượng có **độ lớn** và **hướng**. Trong $\mathbb{R}^n$, ta biểu diễn vector bằng một danh sách có thứ tự: $v=(v_1, v_2, ..., v_n)$. Về hình học, vector không phải một điểm cố định mà là một phép dịch chuyển. Hai mũi tên đặt ở hai vị trí khác nhau vẫn biểu diễn cùng vector nếu cùng hướng và cùng độ dài.

Ví dụ, $v=(3,2)$ nghĩa là đi 3 đơn vị theo trục ngang và 2 đơn vị theo trục dọc. Điểm $(3,2)$ và vector $(3,2)$ dùng cùng cặp số nhưng khác vai trò: điểm là vị trí, vector là dịch chuyển.

## Phép cộng và nhân vô hướng
Cộng vector là thực hiện liên tiếp hai dịch chuyển: $(a,b)+(c,d)=(a+c,b+d)$. Nhân vector $v$ với số $k$ làm độ dài thay đổi $|k|$ lần; nếu $k<0$, hướng bị đảo ngược.

Trực giác hình học của $u+v$ là quy tắc hình bình hành. Đặt đuôi $v$ vào đầu $u$, vector từ điểm bắt đầu đến điểm kết thúc là $u+v$.

## Tích vô hướng và góc
Tích vô hướng được định nghĩa bởi $u\cdot v=\sum u_i v_i$. Nó đo mức độ hai vector cùng hướng vì $u\cdot v=\|u\|\|v\|\cos\theta$.

- Nếu $u\cdot v>0$, góc giữa chúng nhọn.
- Nếu $u\cdot v=0$, chúng vuông góc.
- Nếu $u\cdot v<0$, góc giữa chúng tù.

Hình chiếu của $v$ lên $u$ là $\operatorname{proj}_u(v)=\frac{v\cdot u}{u\cdot u}u$. Hệ số phía trước cho biết phải đi bao nhiêu lần theo hướng $u$ để thu được phần của $v$ nằm trên hướng đó.

## Độc lập tuyến tính
Các vector $v_1,...,v_k$ độc lập tuyến tính nếu phương trình $c_1v_1+...+c_kv_k=0$ chỉ có nghiệm $c_1=...=c_k=0$. Nói cách khác, không vector nào có thể được tạo từ các vector còn lại.

Trong $\mathbb{R}^2$, hai vector độc lập không cùng nằm trên một đường thẳng. Trong $\mathbb{R}^3$, ba vector độc lập không cùng nằm trên một mặt phẳng đi qua gốc. Nếu có cách phối hợp không tầm thường để trở về vector 0, hệ vector chứa thông tin dư thừa.
