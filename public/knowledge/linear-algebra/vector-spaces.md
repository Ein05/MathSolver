# Không gian vector

## Không gian vector
Không gian vector là một tập hợp mà phép cộng vector và nhân vô hướng hoạt động nhất quán. Ngoài $\mathbb{R}^n$, các đa thức bậc không quá $n$, ma trận cùng kích thước và các hàm liên tục cũng có thể là không gian vector.

Các tiên đề bảo đảm những quy tắc quen thuộc như $u+v=v+u$, có vector 0, có vector đối và $a(u+v)=au+av$. Chúng cho phép cùng một lập luận đại số áp dụng cho nhiều loại đối tượng khác nhau.

## Không gian con
Tập $W$ là không gian con của $V$ nếu chứa vector 0 và đóng với phép cộng, nhân vô hướng. Cách kiểm tra gọn: với mọi $u,v\in W$ và mọi vô hướng $a,b$, phải có $au+bv\in W$.

Một đường thẳng trong $\mathbb{R}^2$ là không gian con chỉ khi đi qua gốc. Đường $y=2x$ là không gian con; đường $y=2x+1$ không chứa vector 0 nên không phải.

## Span và cơ sở
$\operatorname{span}(v_1,...,v_k)$ là tập mọi tổ hợp tuyến tính của các vector đã cho. Nó là không gian nhỏ nhất chứa tất cả các vector đó.

Cơ sở của một không gian phải đồng thời **độc lập tuyến tính** và **sinh ra toàn bộ không gian**. Độc lập giúp không dư thừa; sinh giúp không thiếu hướng. Tọa độ của một vector đối với một cơ sở là duy nhất.

## Số chiều
Số chiều là số vector trong một cơ sở, tức số hướng độc lập cần thiết để mô tả không gian. Mọi cơ sở của cùng một không gian hữu hạn chiều đều có cùng số phần tử.

Một mặt phẳng đi qua gốc trong $\mathbb{R}^3$ có số chiều 2 dù nằm trong không gian xung quanh ba chiều. Số chiều đo bậc tự do nội tại, không phải số tọa độ dùng để viết vector.

## Không gian cột và không gian không
Không gian cột $\operatorname{Col}(A)$ gồm mọi đầu ra $Ax$ có thể tạo ra. Không gian không $\operatorname{Null}(A)$ gồm mọi đầu vào bị đưa về 0. Định lý hạng–không gian không cho ma trận có $n$ cột: $\operatorname{rank}(A)+\operatorname{nullity}(A)=n$.

Định lý nói rằng mỗi hướng đầu vào hoặc đóng góp vào đầu ra độc lập, hoặc bị mất trong không gian không; tổng hai loại luôn bằng số chiều miền đầu vào.
