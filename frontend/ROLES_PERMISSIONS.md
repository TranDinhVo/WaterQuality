# Tài liệu Phân quyền Hệ thống (Roles & Permissions)

Tài liệu này mô tả chi tiết các quyền hạn, chức năng và phạm vi truy cập của từng loại tài khoản (Role) trong hệ thống Quản lý Chất lượng Nước.

## Tổng quan về các Role

Hệ thống hiện tại hỗ trợ 3 loại tài khoản người dùng:

1.  **Admin (Quản trị viên)**: Quyền cao nhất, quản lý toàn bộ hệ thống.
2.  **Agency (Cơ quan quản lý)**: Quyền quản lý số liệu, báo cáo và nguồn nước trong phạm vi nhiệm vụ.
3.  **User (Người dân/Người dùng thường)**: Quyền xem thông tin và gửi báo cáo sự cố.

---

## Chi tiết Quyền hạn

### 1. User (Người dùng thường)
Người dùng phổ thông, thường là người dân truy cập hệ thống để tra cứu thông tin và phản ánh tình trạng nước.

| Chức năng | Quyền hạn chi tiết |
| :--- | :--- |
| **Báo cáo (Reports)** | - Xem danh sách báo cáo công khai.<br>- **Tạo báo cáo mới** về chất lượng nước (kèm hình ảnh, vị trí).<br>- Xem chi tiết báo cáo. |
| **Nguồn nước (Water Sources)** | - Xem danh sách các điểm quan trắc/nguồn nước.<br>- Xem bản đồ phân bố nguồn nước.<br>- Xem chi tiết thông số chất lượng của từng nguồn nước. |
| **Thông tin cá nhân** | - Cập nhật thông tin cá nhân (Họ tên, SĐT, Avatar).<br>- Thay đổi mật khẩu. |
| **Thông báo** | - Nhận thông báo về các báo cáo mình đã gửi. |

### 2. Agency (Cơ quan chuyên môn)
Cán bộ thuộc các cơ quan chức năng, có nhiệm vụ quản lý, giám sát và xử lý số liệu.

| Chức năng | Quyền hạn chi tiết |
| :--- | :--- |
| **Tổng quan (Dashboard)** | - Xem thống kê tổng quan về tình trạng báo cáo, chất lượng nước, cảnh báo. |
| **Báo cáo (Reports)** | - **Tất cả quyền của User**.<br>- **Xử lý báo cáo**: Cập nhật trạng thái (Tiếp nhận, Đang xử lý, Hoàn thành, Từ chối).<br>- Tính toán lại độ ưu tiên của báo cáo.<br>- Xóa báo cáo không hợp lệ. |
| **Nguồn nước (Water Sources)** | - **Tất cả quyền của User**.<br>- **Thêm nguồn nước mới** vào hệ thống.<br>- **Cập nhật thông tin** nguồn nước hiện có.<br>- Nhập số liệu quan trắc chất lượng nước định kỳ. |
| **Phân tích (Analytics)** | - Truy cập trang Phân tích số liệu chuyên sâu.<br>- Xem biểu đồ xu hướng, phân bố mức độ ô nhiễm. |
| **Cảnh báo (Alerts)** | - Xem và quản lý danh sách cảnh báo chất lượng nước. |

### 3. Admin (Quản trị viên hệ thống)
Người quản lý vận hành hệ thống, chịu trách nhiệm về người dùng và cấu hình.

| Chức năng | Quyền hạn chi tiết |
| :--- | :--- |
| **Toàn quyền hệ thống** | - Bao gồm **tất cả quyền hạn của Agency và User**. |
| **Quản lý Người dùng (Users)** | - Xem danh sách toàn bộ người dùng trong hệ thống.<br>- Tạo tài khoản mới (bao gồm tài khoản Agency).<br>- Khóa/Mở khóa tài khoản người dùng.<br>- Phân quyền, cập nhật thông tin người dùng. |
| **Cấu hình (Thresholds)** | - Thiết lập các ngưỡng chỉ số an toàn/cảnh báo cho các thông số nước (pH, độ đục, v.v.).<br>- Cấu hình hệ thống chung. |

---

## Ma trận Phân quyền (Role Matrix)

| Chức năng / Role | User | Agency | Admin |
| :--- | :---: | :---: | :---: |
| **Xem Dashboard** | ❌ | ✅ | ✅ |
| **Xem Báo cáo** | ✅ | ✅ | ✅ |
| **Tạo Báo cáo** | ✅ | ✅ | ✅ |
| **Xử lý/Xóa Báo cáo** | ❌ | ✅ | ✅ |
| **Xem Nguồn nước** | ✅ | ✅ | ✅ |
| **Thêm/Sửa Nguồn nước** | ❌ | ✅ | ✅ |
| **Nhập số liệu chất lượng**| ❌ | ✅ | ✅ |
| **Xem Phân tích (Analytics)**| ❌ | ✅ | ✅ |
| **Quản lý User** | ❌ | ❌ | ✅ |
| **Cấu hình Ngưỡng (Threshold)**| ❌ | ❌ | ✅ |

---
*Tài liệu này được cập nhật lần cuối vào ngày 18/01/2026*
