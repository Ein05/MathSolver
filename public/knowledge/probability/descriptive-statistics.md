# Thống kê mô tả

## Tổng thể, mẫu và loại dữ liệu
Tổng thể là toàn bộ đối tượng ta muốn nghiên cứu; mẫu là phần được quan sát. Một mẫu lớn nhưng thiên lệch vẫn có thể đại diện kém hơn một mẫu nhỏ được chọn đúng cách.

Dữ liệu định lượng biểu diễn số đo hoặc số đếm. Dữ liệu định tính biểu diễn nhóm hay nhãn. Việc nhận diện loại dữ liệu quyết định cách tóm tắt và biểu diễn phù hợp.

## Các đại lượng trung tâm
Trung bình mẫu là $\bar{x}=\frac1n\sum_{i=1}^n x_i$. Trung vị là giá trị chia dữ liệu đã sắp thứ tự thành hai nửa. Mốt là giá trị xuất hiện nhiều nhất.

Trung bình sử dụng mọi quan sát nhưng nhạy với ngoại lệ. Trung vị bền vững hơn khi phân phối lệch hoặc có giá trị cực đoan.

## Độ phân tán
Khoảng biến thiên là hiệu giữa giá trị lớn nhất và nhỏ nhất. Phương sai mẫu thường được tính bởi
$$
s^2=\frac{1}{n-1}\sum_{i=1}^n(x_i-\bar{x})^2,
$$
và độ lệch chuẩn mẫu là $s$.

Khoảng tứ phân vị $IQR=Q_3-Q_1$ đo độ rộng của 50% dữ liệu ở giữa và ít nhạy với ngoại lệ hơn độ lệch chuẩn.

## Phân vị và ngoại lệ
Phân vị thứ $p$ là ngưỡng mà khoảng $p\%$ quan sát không vượt quá. Quy tắc hộp thường đánh dấu các điểm nhỏ hơn $Q_1-1{,}5IQR$ hoặc lớn hơn $Q_3+1{,}5IQR$ là ngoại lệ tiềm năng.

Ngoại lệ không đồng nghĩa dữ liệu sai. Nó có thể là lỗi đo, trường hợp hiếm hoặc tín hiệu quan trọng, nên cần tìm nguyên nhân trước khi loại bỏ.

## Biểu diễn dữ liệu
Biểu đồ cột phù hợp với dữ liệu phân loại; histogram thể hiện hình dạng phân phối của dữ liệu số; boxplot giúp so sánh trung vị, độ phân tán và ngoại lệ; scatterplot thể hiện quan hệ giữa hai biến số.

Một biểu đồ tốt cần ghi rõ đơn vị, thang đo và cỡ mẫu. Trục bị cắt hoặc khoảng chia không đều có thể làm khác biệt trông lớn hơn thực tế.
