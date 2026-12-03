# Đạo hàm

## Định nghĩa và trực giác
Đạo hàm tại $x$ là giới hạn của tốc độ thay đổi trung bình:
$$
f'(x)=\lim_{h\to0}\frac{f(x+h)-f(x)}{h}.
$$
Về hình học, đây là hệ số góc tiếp tuyến; về ứng dụng, nó là tốc độ thay đổi tức thời.

Khả vi tại một điểm suy ra liên tục tại điểm đó, nhưng liên tục chưa chắc khả vi. Hàm $|x|$ liên tục tại 0 nhưng có góc nhọn nên không có đạo hàm ở đó.

## Các quy tắc đạo hàm
Đạo hàm có tính tuyến tính: $(af+bg)'=af'+bg'$. Quy tắc tích và thương là
$$
(fg)'=f'g+fg',\qquad
\left(\frac fg\right)'=\frac{f'g-fg'}{g^2}.
$$
Không được lấy đạo hàm tích bằng tích hai đạo hàm.

## Quy tắc dây chuyền
Nếu $y=f(g(x))$, thì
$$
\frac{dy}{dx}=f'(g(x))g'(x).
$$
Quy tắc dây chuyền nói rằng tốc độ thay đổi qua hai tầng bằng tích tốc độ của từng tầng. Ví dụ $(\sin x^2)'=2x\cos(x^2)$.

## Đạo hàm hàm lượng giác, mũ và logarithm
Một số công thức cơ bản là
$$
(\sin x)'=\cos x,\quad (\cos x)'=-\sin x,
$$
$$
(e^x)'=e^x,\quad (\ln x)'=\frac1x\;(x>0).
$$
Kết hợp với quy tắc dây chuyền, $(e^{u(x)})'=u'(x)e^{u(x)}$ và $(\ln u(x))'=u'(x)/u(x)$ khi $u(x)>0$.

## Đạo hàm ẩn và đạo hàm bậc cao
Khi $x,y$ liên hệ bởi một phương trình, ta có thể đạo hàm hai vế theo $x$ và coi $y$ là hàm của $x$. Mỗi khi đạo hàm một biểu thức chứa $y$, phải nhân thêm $y'$ theo quy tắc dây chuyền.

Đạo hàm bậc hai $f''$ mô tả tốc độ thay đổi của $f'$. Trong chuyển động, nếu vị trí là $s(t)$ thì vận tốc là $s'(t)$ và gia tốc là $s''(t)$.
