# Nguyên hàm và tích phân

## Nguyên hàm
Hàm $F$ là một nguyên hàm của $f$ nếu $F'=f$. Mọi nguyên hàm trên một khoảng có dạng
$$
\int f(x)\,dx=F(x)+C,
$$
trong đó $C$ là hằng số. Bỏ $C$ sẽ làm mất các hàm có cùng đạo hàm.

## Tích phân xác định
Tích phân $\int_a^b f(x)\,dx$ là giới hạn của tổng Riemann, cộng các giá trị hàm nhân với độ rộng những khoảng rất nhỏ. Nó biểu diễn diện tích có dấu: phần dưới trục hoành đóng góp âm.

Tích phân có tính tuyến tính và tính cộng theo khoảng:
$$
\int_a^c f=\int_a^b f+\int_b^c f.
$$

## Định lý cơ bản của giải tích
Nếu $f$ liên tục và $F'=f$, thì
$$
\int_a^b f(x)\,dx=F(b)-F(a).
$$
Định lý nối hai ý tưởng tưởng như khác nhau: đạo hàm đo biến thiên tức thời, còn tích phân cộng dồn biến thiên.

Ngoài ra, $G(x)=\int_a^x f(t)\,dt$ thỏa $G'(x)=f(x)$.

## Phương pháp đổi biến
Đổi biến đảo ngược quy tắc dây chuyền. Nếu $u=g(x)$ và $du=g'(x)dx$, thì
$$
\int f(g(x))g'(x)\,dx=\int f(u)\,du.
$$
Với tích phân xác định, có thể đổi luôn hai cận sang biến $u$ để tránh quay lại biến $x$.

## Tích phân từng phần
Từ quy tắc đạo hàm tích suy ra
$$
\int u\,dv=uv-\int v\,du.
$$
Phương pháp phù hợp khi đạo hàm một thừa số làm nó đơn giản hơn, chẳng hạn đa thức nhân hàm mũ, lượng giác hoặc logarithm.
