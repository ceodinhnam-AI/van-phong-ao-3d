# Mô phỏng Văn phòng 3D NP Media

Mẫu tương tác dựng khuôn viên tám phòng ban với sảnh, góc giải trí, góc cà phê và đường phố phía trước. Các tình huống dùng dữ liệu mẫu và chỉ chạy trên trình duyệt. Văn phòng theo dõi phiên thật có hướng dẫn cài đặt riêng. [Trang chủ NP Media](https://ai-agent-np-media.vercel.app/) · [Cài ứng dụng theo dõi phiên](../HUONG-DAN-CHO-AGENT.md)

## Mở mẫu

- Đã tải repo về → mở trực tiếp `public/demo-3d/index.html` bằng trình duyệt. Mẫu dùng HTML, CSS và JavaScript, chạy được ngoại tuyến.
- Đang chạy ứng dụng bằng `npm start` → mở `http://localhost:7788/demo-3d/index.html`. Thay `7788` bằng cổng đã cấu hình. Nếu máy chủ có khóa xem, đăng nhập như khi mở các màn hình khác.
- Muốn xem bản đã xuất bản → mở trang chủ NP Media. Tab **Văn phòng 3D** ở vị trí đầu tiên.

## Thao tác trên màn hình

| Muốn làm gì | Thao tác |
|---|---|
| Xem tự động | Chọn kịch bản hoặc để mô phỏng tự chuyển sau bước duyệt cuối. |
| Kiểm tra bàn giao | Bảng bên cạnh hiện Agent, Skill, việc đang xử lý và đầu ra của bước. |
| Xem một bước cụ thể | Chọn bước trong bảng hoặc dùng **Bước trước / Bước tiếp**. Chọn **Tiếp tục** để chạy lại từ bước đang xem. |
| Xem phòng và khu sinh hoạt | Nhấp đúp vào phòng để đến gần hoặc bấm tên sảnh, góc giải trí, góc cà phê. |
| Điều khiển camera | Kéo để dịch chuyển, Shift + kéo hoặc kéo chuột phải để xoay, cuộn để zoom. Các nút xoay và thu phóng dùng được bằng bàn phím. |
| Quan sát Agent đang làm việc | Chọn **Theo Agent** để camera bám theo bước chính. Dùng **Toàn cảnh** để đặt lại. |
| Dừng chuyển động | Chọn **Tạm dừng**. Nếu hệ điều hành bật giảm chuyển động, chọn **Tiếp tục** để bắt đầu. |

## Quy trình thiết kế kịch bản phối hợp

1. **Xác định kết quả cuối.** Viết rõ đầu vào ban đầu, đầu ra cần nghiệm thu và người quyết định.
2. **Chọn các bước nghiệp vụ.** Với mỗi bước, chọn mã Skill theo đúng Agent và phòng ban trong danh mục. Ghi việc Agent thực hiện, đầu ra cần tạo và ai dùng đầu ra đó ở bước sau.
3. **Đặt điểm duyệt.** Thêm bước người duyệt ở cuối. Ghi thành phần cần kiểm, điều kiện chấp nhận và người nhận lại bản sửa nếu chưa đạt.
4. **Chạy thử mô hình.** Mở kịch bản mới, xem các điểm dừng và tuyến di chuyển. Hai bước liên tiếp do cùng một Agent thực hiện sẽ tiếp tục trên cùng vị trí. Khi đổi người phụ trách, vạch bàn giao nối hai đầu mối theo hành lang.
5. **Đối chiếu trên màn hình.** Kiểm tra tên phòng, Agent, mã Skill, đầu ra, nút tạm dừng và bước duyệt. Chờ mô phỏng tự chuyển kịch bản rồi dùng lại **Toàn cảnh** để kiểm tra toàn bộ khuôn viên.

Mẫu có sẵn năm quy trình gồm Digital Marketing, video chuyên gia, lớp học A.I, báo cáo doanh thu và tự động hóa. Trong lúc luồng chính chạy, các nhãn phụ minh họa việc Agent khác đang làm song song.

## Tạo kịch bản từ template

1. Mở template JSON và sao chép toàn bộ đối tượng vào cuối mảng `teamScenarios` trong `public/demo-3d/data.js`, thêm dấu phẩy sau mục trước đó.
2. Sửa `name`, `title`, `icon` và `color`. Mỗi mục của `steps` có thứ tự `[mã Skill, tiêu đề bước, việc thực hiện, đầu ra]`. Giữ mã Skill dạng chuỗi có số 0 đầu, ví dụ `"017"`. Bước người duyệt dùng `null`.
3. Dùng văn bản thuần cho tên bước và mô tả. Trong bước duyệt, nêu cách xử lý nếu đầu ra chưa đạt. Việc trả về sửa được mô tả trong nội dung bước, còn mô phỏng phát tuần tự theo thứ tự đã khai báo.
4. Lưu rồi tải lại trang. Các nút kịch bản được tạo từ dữ liệu. Chạy `node --check public/demo-3d/data.js` để phát hiện lỗi cú pháp.

[Template kịch bản JSON](../mau/kich-ban-phoi-hop-3d.json) · [Dữ liệu Agent, Skill và kịch bản](../public/demo-3d/data.js)

## Tệp chỉnh sửa

| Tệp | Nội dung |
|---|---|
| `public/demo-3d/data.js` | Danh mục phòng ban, Agent, Skill và thứ tự các bước phối hợp. |
| `public/demo-3d/office3d.js` | Mặt bằng, nội thất, góc nhìn, vị trí Agent, tuyến bàn giao và nhịp tự chạy. |
| `public/demo-3d/styles.css` | Màu sắc, nút điều khiển và bố cục trên màn hình nhỏ. |
| `public/demo-3d/demo.js` | Khởi động mẫu và mở chi tiết khi chọn Skill hoặc phòng ban. |
