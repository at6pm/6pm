import type { Entry } from './catalogue-types';
import type { enAndroid } from './en-android';

export const viAndroid: { readonly [Key in keyof typeof enAndroid]: Entry } = {
  'ask.howTo.ways':
    'Có ba cách: Thêm nhanh (gõ hoặc nói), quét mã QR hoặc hoá đơn, và chuyển tiếp email hóa đơn. Những gì SpendMate tự bắt được sẽ chờ trong Inbox tới lúc chốt ngày.',
  'capture.share.headline':
    'Lưu biên lai thành ảnh, rồi chọn ảnh đó trong Quét. Mình sẽ đọc số tiền.',
  'capture.wallet.headline':
    'Điện thoại này không có Apple Pay. Chuyển tiếp email biên lai của thẻ là chúng tự xuất hiện.',
  'capture.widgets.headline':
    'Giữ một chỗ trống trên màn hình chính, chạm Tiện ích rồi thêm 6pm. Quét QR và Thêm nhanh cũng có ô trong Cài đặt nhanh.',

  'backup.row.on': 'Đã mã hoá, {when}',
  'backup.status.sub': { other: '{count} mục · đã mã hóa. SpendMate vẫn chạy tốt khi không có nó.' },
  'backup.status.neverSub': 'Đã mã hóa. SpendMate vẫn chạy tốt khi không có nó.',
  'backup.off.sub':
    'Được niêm phong ngay trên điện thoại trước khi gửi đi. Khóa nằm lại trên máy này, nên chúng tôi không đọc được gì.',
  'backup.tooLarge':
    'Bản sao lưu gần nhất quá lớn nên chưa gửi được. Mọi thứ vẫn nằm trên điện thoại.',
  'backup.note':
    'Sao lưu mỗi ngày một lần, sau khi bạn chốt ngày. Khóa không bao giờ rời điện thoại này, nên bản sao lưu chỉ mở được ở đây, không mở được trên máy mới.',
  'backup.paused':
    'Sao lưu tạm dừng khi không có Max. Bản sao lưu gần nhất vẫn an toàn, đã mã hoá.',
  'backup.found.title': 'Điện thoại này đã có một bản sao lưu.',
  'backup.found.sub': 'Nó đến từ lần cài trước. Sao lưu từ máy này sẽ thay thế nó.',
  'backup.found.restoreConfirm': 'Chạm lần nữa để thay các ngày trên điện thoại này',
  'backup.found.replace': 'Thay bằng điện thoại này',
  'backup.restore.sub': { other: '{count} mục · đã mã hóa.' },
  'backup.restore.none': 'Không tìm thấy bản sao lưu cho điện thoại này.',
  'backup.restore.wrongKey': 'Khóa trên điện thoại này không mở được bản sao lưu.',
  'backup.error.keychain': 'Điện thoại không lưu được khóa nên chưa sao lưu gì. Thử lại nhé.',
  'backup.error.tooLarge': 'Bản sao lưu quá lớn để gửi. Mọi thứ vẫn nằm trên điện thoại.',

  'capture.email.sub': 'Điện thoại này chưa có địa chỉ chuyển tiếp',
  'capture.scan.tip': 'Giữ nút quét để Thêm nhanh khi không có mã để quét.',
  'onboarding.catch.add.body': 'Giữ nút quét để Thêm nhanh rồi nói “cà phê {amount}”.',
  'today.list.empty': 'Chưa có khoản nào. Quét mã QR hay hoá đơn, hoặc chạm +.',

  'looks.restore.none': 'Không có gì để khôi phục trên tài khoản Google này.',
  'looks.restore.failed': 'Không kết nối được Google Play. Thử lại nhé.',
  'looks.legal':
    'Giao diện được mua một lần trên tài khoản Google của bạn. Max là gói đăng ký, huỷ lúc nào cũng được trong Google Play. Giá do Google Play hiển thị.',
  'look.buying': 'Đang chờ Google Play…',
  'look.noteStoreOff': 'Google Play chưa phản hồi, nên chưa thể mua giao diện này.',
  'max.cta.waiting': 'Đang chờ Google Play…',
  'max.terms.storeOff': 'Chưa thể mua Max lúc này: Google Play chưa phản hồi.',
  'max.sub.backup': 'Sao lưu mã hoá và toàn bộ lịch sử.',
  'max.note.backup': 'Sao lưu mã hoá',
  'max.welcome.win.more': 'Hũ, du lịch và Sách năm',

  'privacy.ai.device.title': 'Chỉ trên điện thoại này',
  'privacy.ai.device.unavailable': 'Trên Android, SpendMate không có mô hình chạy ngay trên máy.',
  'settings.ai.device': 'Trên điện thoại này',
  'privacy.leaves.device.none':
    'Không gì liên quan AI. Mọi thứ được tính ngay trên điện thoại này.',
  'receiptEmail.deviceMode': 'Tắt khi AI chạy ngay trên điện thoại',
  'receiptEmail.deviceMode.body':
    'Biên lai qua email cần máy chủ của chúng tôi đọc thư, nên tính năng này tắt khi SpendMate giữ AI ngay trên điện thoại. Bạn có thể quét biên lai thay thế.',
  'settings.privacyBody':
    'Tiền của bạn nằm trên điện thoại này, được mã hoá. Để đọc câu hỏi Ask và viết lời của bạn đồng hành, SpendMate gửi tới Anthropic, một dịch vụ AI, câu hỏi hoặc vài thông tin về ngày của bạn: số tiền, tên nơi chi và danh mục, không bao giờ cả danh sách khoản chi. Ảnh biên lai mà điện thoại không đọc được cũng gửi tới đó. Anthropic không dùng chúng để huấn luyện và xoá trong vòng 30 ngày. Khi bạn đọc một khoản chi, giọng nói được gửi tới Deepgram để chuyển thành chữ. Ở mục AI phía trên, bạn có thể giữ tất cả những điều này trên điện thoại. Bản sao lưu chỉ rời máy khi bạn bật, và được mã hoá đầu cuối. Báo cáo sự cố gửi đến Sentry, không kèm số tiền, tên hay ghi chú; RevenueCat xử lý việc mua.',

  'scan.handoff.store': 'Điện thoại này chưa có {wallet}',
  'scan.handoff.savedQr':
    'Đã lưu mã QR vào thư viện ảnh: quét từ ảnh trong app ngân hàng nhé. Quay lại mình hỏi.',
  'sharing.saved': 'Đã lưu vào thư viện ảnh.',
  'sharing.photosOff': 'SpendMate chưa được lưu vào thư viện ảnh.',

  'startup.failedSub': 'Không mất gì đâu. Thử lại nhé, nếu vẫn vậy thì khởi động lại điện thoại.',
  'voice.unavailable': 'Giọng nói cần tính năng đọc chính tả {language} trên điện thoại này',

  'onboarding.privacy.phone': 'Chỉ trên điện thoại này',
  'onboarding.privacy.backupSub': 'Khoá bằng chìa không bao giờ rời máy này',

  'capture.alerts.time': 'Mười giây, một lần',
  'capture.alerts.step1': 'Bật SpendMate trong Quyền truy cập thông báo',
  'capture.alerts.step1Chip': 'Quyền truy cập thông báo → SpendMate',
  'capture.alerts.step2': 'Để thông báo của ứng dụng ngân hàng và ví luôn bật',
  'capture.alerts.step3': 'Mỗi khoản chờ trong Hộp thư đến lúc chốt',
  'capture.alerts.step3Chip': 'Hộp thư',
  'capture.alerts.tip':
    'Mã OTP, giao dịch không thành công và khuyến mãi được bỏ qua. Khoản đã bắt qua email sẽ không bị ghi hai lần.',
  'capture.alerts.privacy':
    'Đọc trên máy trước. SpendMate chỉ đọc thông báo của ngân hàng và ví của bạn. Sau đó máy chủ của SpendMate đọc lại lần nữa: chữ và số tiền trong thông báo, cả số dư nếu có in. Các dãy số dài như số tài khoản, số thẻ, số điện thoại được che trước khi gửi.',
  // Android has no model to keep on the phone, so the step's card does not offer that.
  'onboarding.catch.alerts.body':
    'Thông báo của ngân hàng và ví tự ghi lại khoản tiền đi. Đọc trên máy trước, rồi máy chủ đọc lại lần nữa.',
  'capture.alerts.actionAdd': 'Cho phép truy cập thông báo',
  'capture.alerts.actionOpen': 'Cài đặt truy cập thông báo',

  'widgetsGuide.title': 'Tiện ích & ô nhanh',
  'widgetsGuide.home.title': 'Tiện ích màn hình chính',
  'widgetsGuide.home.largeWhat':
    'Số còn lại, các khoản mới nhất hôm nay, kèm Quét QR và Thêm nhanh.',
  'widgetsGuide.home.step1': 'Chạm và giữ một chỗ trống trên màn hình chính.',
  'widgetsGuide.home.step2': 'Chạm Tiện ích, rồi tìm 6pm.',
  'widgetsGuide.home.step3':
    'Giữ Hôm nay tiêu được hoặc Hôm nay rồi kéo vào chỗ. Kéo rộng Hôm nay tiêu được là có thêm Quét QR và Thêm nhanh.',
  'capture.settings.widgetsValue': 'Màn hình & ô nhanh',
  // Settings pages: the receipts read and the money kept on this phone.
  'catch.reading.explain':
    'Biên lai bạn chia sẻ hay quét được đọc ngay trên máy này. Dấu chấm đánh dấu tờ bạn phải sửa: số tiền hoặc tên quán.',
  'privacyPage.headline': 'Tiền của bạn ở lại trên máy này, được mã hoá.',
  'privacyPage.keep': 'Giữ tất cả trên máy này',

  // Capture: Android reads bank alerts through Notification access, not a Shortcuts automation.
  'notify.quiet.soft':
    '{count} ngày nay không có gì từ {way}. SpendMate còn quyền truy cập thông báo không?',
  'notify.quiet.cheeky':
    '{count} ngày nay {way} im re. Bạn tiết kiệm, hay SpendMate mất quyền truy cập thông báo?',
  'notify.quiet.roast':
    '{count} ngày nay {way} im re. Hoặc bạn là thánh, hoặc SpendMate mất quyền truy cập thông báo rồi.',
  'notify.quiet.plain':
    '{count} ngày nay không có gì từ {way}. Kiểm tra quyền truy cập thông báo của SpendMate.',
};
