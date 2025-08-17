package org.example.cimscinema.service;

import jakarta.validation.Valid;
import org.example.cimscinema.dto.ComboDTO;
import org.example.cimscinema.entity.Account;
import org.example.cimscinema.entity.Branch;
import org.example.cimscinema.entity.Combo;
import org.example.cimscinema.entity.WorkHistory;
import org.example.cimscinema.repository.BranchRepository;
import org.example.cimscinema.repository.ComboRepository;
import org.example.cimscinema.repository.WorkHistoryRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class ComboService {

    @Autowired
    private ComboRepository comboRepository;

    @Autowired
    private BranchRepository branchRepository;

    @Autowired
    private AccountService accountService;

    @Autowired
    private WorkHistoryRepository workHistoryRepository;

    // Phương thức ghi lịch sử công việc
    private void logWorkHistory(String action, String details, Integer affectedComboId) {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || auth.getName() == null) {
            throw new IllegalStateException("Không tìm thấy thông tin xác thực để ghi lịch sử công việc.");
        }
        String email = auth.getName();
        Account currentUser = accountService.findByEmail(email);

        WorkHistory workHistory = new WorkHistory();
        workHistory.setAccount(currentUser);
        workHistory.setAction(action);
        workHistory.setDetails(details);
        workHistory.setTimestamp(LocalDateTime.now());
        workHistory.setAffectedAccountId(affectedComboId != null ? affectedComboId.longValue() : null);
        workHistoryRepository.save(workHistory);
    }

    public List<ComboDTO> getAllCombo() {

        return comboRepository.findAll().stream().map(this::convertToDTO).collect(Collectors.toList());
    }

    // Lấy danh sách combo
    public List<ComboDTO> getAllCombos(Integer branchId) {
        // Cho phép truyền branchId, bỏ kiểm tra account.getBranch()

        if (branchId == null) {
            throw new IllegalArgumentException("Thiếu branchId.");
        }

        // Kiểm tra sự tồn tại của chi nhánh
        branchRepository.findById(branchId.longValue())
                .orElseThrow(() -> new IllegalArgumentException("Chi nhánh không tồn tại: " + branchId));

        List<Combo> combos = comboRepository.findByBranchId(branchId);

        return combos.stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    // Thêm combo mới
    public ComboDTO createCombo(@Valid ComboDTO comboDTO) {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || auth.getName() == null) {
            throw new IllegalStateException("Không tìm thấy thông tin xác thực.");
        }

        Account account = accountService.findByEmail(auth.getName());
        Long userBranchIdLong = account.getBranch() != null ? account.getBranch().getBranchId() : null;
        Integer userBranchId = userBranchIdLong != null ? userBranchIdLong.intValue() : null;

        // Kiểm tra branchId trong payload
        if (comboDTO.getBranchId() == null || !comboDTO.getBranchId().equals(userBranchId)) {
            throw new IllegalArgumentException("Chi nhánh không hợp lệ hoặc bạn không có quyền thêm combo cho chi nhánh này");
        }

        // Kiểm tra sự tồn tại của chi nhánh
        branchRepository.findById(comboDTO.getBranchId().longValue())
                .orElseThrow(() -> new IllegalArgumentException("Chi nhánh không tồn tại: " + comboDTO.getBranchId()));

        Combo combo = new Combo();
        combo.setName(comboDTO.getName());
        combo.setPrice(comboDTO.getPrice());
        combo.setDescription(comboDTO.getDescription());
        combo.setStatus(comboDTO.getStatus());
        combo.setImage(comboDTO.getImage());
        combo.setBranchId(comboDTO.getBranchId());

        Combo savedCombo = comboRepository.save(combo);
        logWorkHistory("Tạo combo", "Tạo combo mới: " + savedCombo.getName(), savedCombo.getComboId());

        return convertToDTO(savedCombo);
    }

    // Cập nhật combo
    public ComboDTO updateCombo(Integer id, @Valid ComboDTO comboDTO) {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || auth.getName() == null) {
            throw new IllegalStateException("Không tìm thấy thông tin xác thực.");
        }

        Account account = accountService.findByEmail(auth.getName());
        Long userBranchIdLong = account.getBranch() != null ? account.getBranch().getBranchId() : null;
        Integer userBranchId = userBranchIdLong != null ? userBranchIdLong.intValue() : null;

        // Kiểm tra branchId trong payload
        if (comboDTO.getBranchId() == null || !comboDTO.getBranchId().equals(userBranchId)) {
            throw new IllegalArgumentException("Chi nhánh không hợp lệ hoặc bạn không có quyền cập nhật combo cho chi nhánh này");
        }

        Combo combo = comboRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Combo không tồn tại: " + id));

        // Kiểm tra combo thuộc chi nhánh của người dùng
        if (!combo.getBranchId().equals(userBranchId)) {
            throw new IllegalArgumentException("Bạn không có quyền cập nhật combo này");
        }

        // Kiểm tra sự tồn tại của chi nhánh
        branchRepository.findById(comboDTO.getBranchId().longValue())
                .orElseThrow(() -> new IllegalArgumentException("Chi nhánh không tồn tại: " + comboDTO.getBranchId()));

        combo.setName(comboDTO.getName());
        combo.setPrice(comboDTO.getPrice());
        combo.setDescription(comboDTO.getDescription());
        combo.setStatus(comboDTO.getStatus());
        combo.setImage(comboDTO.getImage());
        combo.setBranchId(comboDTO.getBranchId());

        Combo updatedCombo = comboRepository.save(combo);
        logWorkHistory("Cập nhật combo", "Cập nhật combo: " + updatedCombo.getName(), updatedCombo.getComboId());

        return convertToDTO(updatedCombo);
    }

    // Chuyển đổi Combo sang ComboDTO
    private ComboDTO convertToDTO(Combo combo) {
        ComboDTO dto = new ComboDTO();
        dto.setComboId(combo.getComboId());
        dto.setName(combo.getName());
        dto.setPrice(combo.getPrice());
        dto.setDescription(combo.getDescription());
        dto.setStatus(combo.getStatus());
        dto.setImage(combo.getImage());
        dto.setBranchId(combo.getBranchId());
        return dto;
    }
}