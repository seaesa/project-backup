export default {
  // Overview section
  "manager.overview": "Tổng quan",
  "manager.totalRevenue": "Tổng doanh thu",
  "manager.ticketsSold": "Vé đã bán",
  "manager.nowShowingMovies": "Phim đang chiếu",
  "manager.members": "Thành viên",
  "manager.todaySchedule": "Lịch chiếu hôm nay",
  "manager.noShowtimesToday": "Không có suất chiếu nào hôm nay.",
  "manager.currentShiftStaff": "Nhân viên ca này",
  "manager.noStaffWithSelectedStatus": "Không có nhân viên nào trong chi nhánh này với trạng thái đã chọn.",
  "manager.unknown": "Không xác định",
  "manager.undetermined": "Chưa xác định",
  "manager.nowShowing": "Đang chiếu",
  "manager.finished": "Đã chiếu",
  "manager.working": "Đang làm",
  "manager.off": "Nghỉ",

  // Error messages
  "manager.invalidLoginInfo": "Thông tin đăng nhập không hợp lệ hoặc không có chi nhánh.",
  "manager.errorLoadingShowtimes": "Lỗi khi tải suất chiếu",
  "manager.branchNotFound": "Không tìm thấy chi nhánh của manager",
  "manager.noStaffInBranch": "Không tìm thấy nhân viên nào trong chi nhánh này.",
  "manager.errorLoadingStaff": "Lỗi khi tải danh sách nhân viên.",
  "manager.noScreeningPeriods": "Không có lịch chiếu nào cho chi nhánh này.",
  "manager.errorLoadingScreeningPeriods": "Lỗi khi tải lịch chiếu",
  "manager.errorLoadingBranches": "Lỗi khi tải chi nhánh",
  "manager.errorLoadingMovies": "Lỗi khi tải phim",
  "manager.errorLoadingRooms": "Lỗi khi tải phòng chiếu",
  "manager.errorFetchingData": "Lỗi khi tải dữ liệu",
  "manager.errorLoadingStatistics": "Lỗi khi tải dữ liệu thống kê",
  "manager.apiError": "Lỗi API",
  "manager.connectionError": "Lỗi kết nối",

  // Showtime management
  "manager.showtimeManagement": "Quản lý suất chiếu",
  "manager.allMovies": "Tất cả phim",
  "manager.noMoviesInBranch": "Không có phim tại chi nhánh này",
  "manager.allStatuses": "Tất cả trạng thái",
  "manager.addShowtime": "Thêm suất chiếu",
  "manager.editShowtime": "Chỉnh sửa suất chiếu",
  "manager.addNewShowtime": "Thêm suất chiếu mới",
  "manager.branch": "Chi nhánh",
  "manager.movie": "Phim",
  "manager.selectMovie": "Chọn phim",
  "manager.schedule": "Lịch chiếu",
  "manager.selectSchedule": "Chọn lịch chiếu",
  "manager.noSchedules": "Không có lịch chiếu",
  "manager.auditorium": "Phòng chiếu",
  "manager.selectAuditorium": "Chọn phòng chiếu",
  "manager.noAuditoriums": "Không có phòng chiếu",
  "manager.showDate": "Ngày chiếu",
  "manager.showTime": "Giờ chiếu",
  "manager.endTime": "Giờ kết thúc",
  "manager.status": "Trạng thái",

  // Validation messages
  "manager.pleaseSelectMovie": "Vui lòng chọn phim",
  "manager.pleaseSelectSchedule": "Vui lòng chọn lịch chiếu",
  "manager.pleaseSelectAuditorium": "Vui lòng chọn phòng chiếu",
  "manager.pleaseSelectDate": "Vui lòng chọn ngày chiếu",
  "manager.pleaseSelectTime": "Vui lòng chọn giờ chiếu",
  "manager.invalidSchedule": "Lịch chiếu không hợp lệ",
  "manager.dateOutOfRange": "Ngày chiếu phải nằm trong khoảng từ {{startDate}} đến {{endDate}}",
  "manager.invalidTime": "Giờ chiếu không hợp lệ",
  "manager.auditoriumConflict": "Phòng chiếu đã có suất chiếu tại thời điểm này",
  "manager.noValidMovieSelected": "Chưa chọn phim hợp lệ!",
  "manager.timeOverlap": "Suất chiếu trùng thời gian với suất khác trong cùng phòng!",

  // Success messages
  "manager.deleteShowtimeSuccess": "Xóa suất chiếu thành công!",
  "manager.updateShowtimeSuccess": "Cập nhật suất chiếu thành công!",
  "manager.addShowtimeSuccess": "Thêm suất chiếu thành công!",

  // Delete confirmation
  "manager.confirmDeleteShowtime": "Xác nhận xóa suất chiếu",
  "manager.confirmDeleteShowtimeText": "Bạn có chắc chắn muốn xóa suất chiếu cho phim \"{{movieTitle}}\" tại \"{{branchName}}\" vào \"{{showDateTime}}\" không?",

  // Table messages
  "manager.noShowtimesMatchFilter": "Không có suất chiếu nào phù hợp với bộ lọc.",
  "manager.totalShowtimes": "Tổng số: {{count}} lịch chiếu",

  // Staff management
  "manager.staffManagement": "Quản lý Nhân viên",
  "manager.active": "Hoạt động",
  "manager.banned": "Bị khóa",
  "manager.addAccount": "Thêm tài khoản",
  "manager.addStaffAccount": "Thêm tài khoản nhân viên",

  // Staff validation
  "manager.invalidEmail": "Email không hợp lệ",
  "manager.passwordTooShort": "Mật khẩu phải có ít nhất 8 ký tự",
  "manager.invalidPhoneNumber": "Số điện thoại phải có từ 10 đến 15 chữ số",
  "manager.fullNameRequired": "Họ và tên không được để trống",
  "manager.createAccountSuccess": "Tạo tài khoản thành công",
  "manager.errorCreatingAccount": "Lỗi khi tạo tài khoản",
  "manager.invalidTokenOrNoPermission": "Token không hợp lệ hoặc bạn không có quyền tạo tài khoản",
  "manager.noPermissionToCreateAccount": "Bạn không có quyền tạo tài khoản",
  "manager.cannotConnectToServer": "Không thể kết nối đến server. Vui lòng kiểm tra kết nối mạng.",

  // Screening period management
  "manager.screeningPeriodManagement": "Quản lý lịch chiếu",
  "manager.startDate": "Ngày bắt đầu",
  "manager.endDate": "Ngày kết thúc",
  "manager.notFound": "Không tìm thấy",
}; 