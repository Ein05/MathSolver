# Trị riêng và vector riêng

## Ý tưởng cốt lõi
> Gợi ý bắt đầu: Hãy nhìn vào $Av=\lambda v$: vector $v\ne0$ giữ nguyên phương sau phép biến đổi, còn $\lambda$ là hệ số co giãn. Bạn đang muốn hiểu ý nghĩa của trị riêng hay tìm trị riêng cho một ma trận cụ thể?

Vector riêng $v\ne0$ của ma trận $A$ là hướng không bị xoay khỏi chính nó: $Av=\lambda v$. Trị riêng $\lambda$ cho biết hướng đó bị co giãn bao nhiêu; $\lambda<0$ còn đảo chiều, $\lambda=0$ làm hướng đó sụp về 0.

Phần lớn vector đổi cả độ dài lẫn hướng sau phép biến đổi. Vector riêng đặc biệt vì biến đổi phức tạp trở thành phép nhân với một số trên hướng đó.

## Cách tìm trị riêng
> Gợi ý bắt đầu: Để tìm trị riêng của ma trận vuông $A$, hãy bắt đầu bằng việc lập $A-\lambda I$: trừ $\lambda$ ở các phần tử trên đường chéo chính, giữ nguyên các phần tử còn lại. Sau đó ta sẽ xét điều kiện $\det(A-\lambda I)=0$. Bạn gửi ma trận $A$ hoặc thử viết $A-\lambda I$ trước nhé.

Từ $Av=\lambda v$, chuyển vế được $(A-\lambda I)v=0$. Muốn có nghiệm $v\ne0$, ma trận $A-\lambda I$ phải không khả nghịch, nên $\det(A-\lambda I)=0$. Đây là phương trình đặc trưng.

Sau khi tìm được $\lambda$, giải hệ $(A-\lambda I)v=0$ để tìm không gian riêng tương ứng. Không lấy vector 0 vì nó thỏa mọi giá trị $\lambda$ và không xác định một hướng.

## Ví dụ đường chéo
Với $A=\begin{bmatrix}3&0\\0&2\end{bmatrix}$, trục $x$ là hướng riêng có trị riêng 3, trục $y$ là hướng riêng có trị riêng 2. Phép biến đổi kéo dãn hai hướng này với tỷ lệ khác nhau.

Phương trình đặc trưng là $(3-\lambda)(2-\lambda)=0$, nên các trị riêng là 3 và 2. Đây là trường hợp dễ thấy vì ma trận đã ở dạng đường chéo.

## Chéo hóa
Nếu $A$ có đủ vector riêng độc lập để tạo thành cơ sở, đặt chúng thành các cột của $P$ thì $A=PDP^{-1}$, với $D$ là ma trận đường chéo chứa các trị riêng.

Chéo hóa giúp tính $A^k=PD^kP^{-1}$ rất nhanh vì lũy thừa ma trận đường chéo chỉ cần nâng từng phần tử đường chéo lên lũy thừa. Nó cũng tách động lực phức tạp thành các hướng phát triển độc lập.

## Ứng dụng
Trị riêng xuất hiện trong phân tích ổn định hệ động lực, PageRank, dao động, phương trình vi phân và PCA. Trong PCA, các vector riêng của ma trận hiệp phương sai chỉ ra các hướng dữ liệu biến thiên mạnh nhất; trị riêng đo lượng phương sai trên từng hướng.
