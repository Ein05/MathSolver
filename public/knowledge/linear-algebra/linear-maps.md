# Ánh xạ tuyến tính

## Định nghĩa
Ánh xạ $T:V\to W$ là tuyến tính nếu $T(au+bv)=aT(u)+bT(v)$ với mọi vector $u,v$ và vô hướng $a,b$. Điều này tương đương với việc bảo toàn phép cộng và phép nhân vô hướng.

Tính tuyến tính buộc $T(0)=0$, nên phép tịnh tiến $T(x)=Ax+b$ với $b\ne0$ không phải ánh xạ tuyến tính thuần túy mà là ánh xạ affine.

## Ma trận biểu diễn ánh xạ
Khi đã chọn cơ sở, mọi ánh xạ tuyến tính hữu hạn chiều đều được biểu diễn bởi một ma trận. Cột thứ $j$ của ma trận là tọa độ của $T(e_j)$, ảnh của vector cơ sở thứ $j$.

Do mọi vector là tổ hợp tuyến tính của các vector cơ sở, biết ánh xạ tác động lên cơ sở là đủ để biết nó tác động lên toàn bộ không gian.

## Kernel và image
Kernel (hạt nhân) là tập $\ker(T)=\{v:T(v)=0\}$. Nó chứa những hướng bị ánh xạ làm mất. Image (ảnh) là tập $\operatorname{im}(T)=\{T(v):v\in V\}$, tức mọi đầu ra có thể đạt được.

$T$ là đơn ánh khi và chỉ khi $\ker(T)=\{0\}$. $T$ là toàn ánh khi image bằng toàn bộ không gian đích. Với ánh xạ từ không gian hữu hạn chiều vào chính nó, đơn ánh, toàn ánh và khả nghịch là tương đương.

## Hợp thành và đổi cơ sở
Hợp thành hai ánh xạ tương ứng với nhân hai ma trận. Nếu $S$ làm trước và $T$ làm sau thì ma trận của $T\circ S$ là $[T][S]$.

Đổi cơ sở không làm thay đổi ánh xạ, chỉ thay đổi hệ tọa độ dùng để mô tả. Hai ma trận đồng dạng $B=P^{-1}AP$ biểu diễn cùng một ánh xạ trong hai cơ sở khác nhau.
