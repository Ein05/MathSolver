# Kỳ vọng và phương sai

## Kỳ vọng
Kỳ vọng là giá trị trung bình dài hạn của biến ngẫu nhiên. Với biến rời rạc,
$$
E[X]=\sum_x xP(X=x),
$$
còn với biến liên tục, $E[X]=\int_{-\infty}^{\infty}xf(x)\,dx$ khi tích phân tồn tại.

Kỳ vọng không nhất thiết là một giá trị mà $X$ có thể nhận. Tung xúc xắc công bằng có kỳ vọng $3{,}5$, dù không thể tung ra $3{,}5$.

## Tính tuyến tính của kỳ vọng
Với các hằng số $a,b$, ta có $E[aX+b]=aE[X]+b$. Tổng quát hơn,
$$
E[X_1+\cdots+X_n]=E[X_1]+\cdots+E[X_n]
$$
mà không cần các biến độc lập. Tính chất này thường giúp tránh việc phải tìm phân phối của cả tổng.

## Phương sai và độ lệch chuẩn
Phương sai đo mức phân tán quanh kỳ vọng:
$$
\operatorname{Var}(X)=E[(X-E[X])^2]=E[X^2]-E[X]^2.
$$
Độ lệch chuẩn $\sigma_X=\sqrt{\operatorname{Var}(X)}$ có cùng đơn vị với $X$. Với $Y=aX+b$, $\operatorname{Var}(Y)=a^2\operatorname{Var}(X)$; cộng hằng số không làm thay đổi độ phân tán.

## Hiệp phương sai và tương quan
Hiệp phương sai
$$
\operatorname{Cov}(X,Y)=E[(X-E[X])(Y-E[Y])]
$$
đo xu hướng hai biến cùng tăng hoặc biến thiên ngược chiều. Hệ số tương quan chuẩn hóa là
$$
\rho_{X,Y}=\frac{\operatorname{Cov}(X,Y)}{\sigma_X\sigma_Y},
$$
nằm trong $[-1,1]$ khi hai độ lệch chuẩn khác 0.

Tương quan bằng 0 chỉ nói không có quan hệ tuyến tính; nó không đảm bảo độc lập. Độc lập thì suy ra hiệp phương sai bằng 0 khi các kỳ vọng tồn tại, nhưng chiều ngược lại thường sai.

## Phương sai của tổng
Ta có
$$
\operatorname{Var}(X+Y)=\operatorname{Var}(X)+\operatorname{Var}(Y)+2\operatorname{Cov}(X,Y).
$$
Nếu $X,Y$ độc lập, hiệp phương sai bằng 0 và phương sai được cộng. Đây là lý do nhiễu độc lập tích lũy theo phương sai, không theo độ lệch chuẩn.
