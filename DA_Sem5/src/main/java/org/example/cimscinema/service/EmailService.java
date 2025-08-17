package org.example.cimscinema.service;

import jakarta.mail.MessagingException;
import jakarta.mail.internet.MimeMessage;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.core.io.ByteArrayResource;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;

@Service
public class EmailService {
    @Autowired
    private JavaMailSender mailSender;

    public void sendPaymentSuccessEmail(String to, String orderCode, byte[] qrImage,
                                        String movieTitle, String seatNumbers,
                                        String auditoriumName, String branchName,
                                        String showDateTime, Long amount) throws MessagingException {
        MimeMessage message = mailSender.createMimeMessage();
        MimeMessageHelper helper = new MimeMessageHelper(message, true);

        helper.setTo(to);
        helper.setSubject("🎟️ Thanh toán thành công - Mã đơn hàng #" + orderCode);

        String htmlContent = "<p><strong>Thanh toán thành công!</strong></p>" +
                "<p>Dưới đây là thông tin vé xem phim của bạn:</p>" +
                "<ul>" +
                "<li><strong>Tên phim:</strong> " + movieTitle + "</li>" +
                "<li><strong>Ghế:</strong> " + seatNumbers + "</li>" +
                "<li><strong>Phòng chiếu:</strong> " + auditoriumName + "</li>" +
                "<li><strong>Rạp:</strong> " + branchName + "</li>" +
                "<li><strong>Thời gian chiếu:</strong> " + showDateTime + "</li>" +
                "<li><strong>Tổng tiền:</strong> " + String.format("%,d", amount) + " VND</li>" +
                "<li><strong>Mã đơn hàng:</strong> " + orderCode + "</li>" +
                "</ul>" +
                "<p><img src='cid:qrCode'></p>" +
                "<p>Cảm ơn bạn đã sử dụng dịch vụ của chúng tôi!</p>";

        helper.setText(htmlContent, true);
        helper.addInline("qrCode", new ByteArrayResource(qrImage), "image/png");

        mailSender.send(message);
    }

}
