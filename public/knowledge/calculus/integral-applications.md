# Ứng dụng của tích phân

## Diện tích giữa hai đồ thị
Nếu $f(x)\ge g(x)$ trên $[a,b]$, diện tích giữa hai đồ thị là
$$
A=\int_a^b[f(x)-g(x)]\,dx.
$$
Nếu hai đồ thị đổi vị trí trên dưới, cần chia khoảng tại các giao điểm hoặc tích phân $|f-g|$.

## Thể tích vật thể tròn xoay
Khi quay miền quanh một trục, phương pháp đĩa hoặc vòng đệm dùng
$$
V=\pi\int_a^b\left(R(x)^2-r(x)^2\right)dx.
$$
Phương pháp vỏ trụ dùng bán kính, chiều cao và chu vi của các vỏ mỏng. Chọn phương pháp giúp mô tả miền bằng ít đoạn nhất.

## Độ dài cung
Với đồ thị $y=f(x)$ khả vi trên $[a,b]$, độ dài cung là
$$
L=\int_a^b\sqrt{1+[f'(x)]^2}\,dx.
$$
Công thức đến từ định lý Pythagoras trên những đoạn rất nhỏ: $ds\approx\sqrt{dx^2+dy^2}$.

## Giá trị trung bình của hàm
Giá trị trung bình của $f$ trên $[a,b]$ là
$$
f_{\mathrm{avg}}=\frac1{b-a}\int_a^b f(x)\,dx.
$$
Nếu $f$ liên tục, tồn tại ít nhất một điểm $c$ trong khoảng sao cho $f(c)=f_{\mathrm{avg}}$.

## Tích lũy và phương trình chuyển động
Nếu $r(t)$ là tốc độ thay đổi của đại lượng $Q$, thì
$$
Q(b)-Q(a)=\int_a^b r(t)\,dt.
$$
Với vận tốc $v(t)$, tích phân cho độ dời. Tổng quãng đường phải tích phân $|v(t)|$ và chia khoảng tại những thời điểm vận tốc đổi dấu.

## Mật độ và khối lượng
Nếu một thanh có mật độ tuyến tính $\rho(x)$, khối lượng là $m=\int_a^b\rho(x)dx$. Mômen và trọng tâm cũng là các tổng có trọng số được biểu diễn bằng tích phân.

Điều quan trọng là mật độ nhân với phần tử kích thước phù hợp: độ dài $dx$, diện tích $dA$ hoặc thể tích $dV$.
