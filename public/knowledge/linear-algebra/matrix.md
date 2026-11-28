# Ma trận

## Ma trận là gì?
Ma trận là bảng số chữ nhật, nhưng bản chất hữu ích hơn là: ma trận biểu diễn một **phép biến đổi tuyến tính**. Với ma trận $A$, phép nhân $Ax$ biến vector đầu vào $x$ thành vector đầu ra. Các cột của $A$ chính là ảnh của các vector cơ sở.

Ví dụ $A=\begin{bmatrix}2&0\\0&1\end{bmatrix}$ kéo dãn mặt phẳng theo phương ngang 2 lần và giữ nguyên phương dọc.

## Phép nhân ma trận
Trong tích $AB$, ma trận $B$ tác động trước rồi đến $A$: $(AB)x=A(Bx)$. Vì thứ tự biến đổi quan trọng nên nói chung $AB\ne BA$.

Mỗi phần tử hàng $i$, cột $j$ của $AB$ là tích vô hướng giữa hàng $i$ của $A$ và cột $j$ của $B$. Điều kiện số cột của $A$ bằng số hàng của $B$ bảo đảm hai vector trong tích vô hướng có cùng số phần tử.

## Định thức
Định thức $\det(A)$ là hệ số thay đổi diện tích hoặc thể tích có hướng khi $A$ biến đổi không gian. Nếu $|\det(A)|=3$, diện tích sau biến đổi gấp 3 lần; dấu âm cho biết hướng bị đảo.

Nếu $\det(A)=0$, một vùng có diện tích hoặc thể tích bị ép xuống không gian thấp chiều hơn. Khi đó thông tin bị mất, các cột phụ thuộc tuyến tính và không thể đảo ngược phép biến đổi.

## Ma trận nghịch đảo
$A^{-1}$ là phép biến đổi hoàn tác $A$: $A^{-1}A=I$. Ma trận vuông có nghịch đảo khi và chỉ khi $\det(A)\ne0$. Nếu định thức bằng 0, nhiều đầu vào có thể bị đưa tới cùng đầu ra, nên không thể xác định duy nhất đầu vào ban đầu.

Với ma trận $2\times2$, $A=\begin{bmatrix}a&b\\c&d\end{bmatrix}$, ta có $A^{-1}=\frac{1}{ad-bc}\begin{bmatrix}d&-b\\-c&a\end{bmatrix}$ khi $ad-bc\ne0$.

## Hạng của ma trận
Hạng (rank) là số hướng độc lập còn lại sau phép biến đổi, đồng thời là số cột độc lập tuyến tính và số pivot khi khử Gauss. Ma trận $m\times n$ có hạng không vượt quá $\min(m,n)$.

Hạng đầy đủ nghĩa là phép biến đổi giữ được số hướng độc lập lớn nhất có thể. Hạng thiếu cho thấy có thông tin dư thừa trong cột hoặc ràng buộc dư thừa trong hàng.
