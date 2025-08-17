package org.example.cimscinema.service;

import org.example.cimscinema.dto.AuditoriumDTO;
import org.example.cimscinema.entity.Auditorium;
import org.example.cimscinema.entity.Branch;
import org.example.cimscinema.repository.AuditoriumRepository;
import org.example.cimscinema.repository.BranchRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
public class AuditoriumService {
    @Autowired
    private AuditoriumRepository auditoriumRepository;

    @Autowired
    private BranchRepository branchRepository;

    public List<AuditoriumDTO> getAllAuditoriums() {
        return auditoriumRepository.findAllWithBranchDetails();
    }

    public List<AuditoriumDTO> getAuditoriumsByStatus(String status) {
        return auditoriumRepository.findByStatus(status).stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    public Optional<AuditoriumDTO> getAuditoriumById(Integer id) {
        return auditoriumRepository.findByIdWithBranchDetails(id);
    }

    public Optional<Auditorium> getAuditoriumEntityById(Integer id) {
        return auditoriumRepository.findById(id);
    }

    public AuditoriumDTO createAuditorium(Auditorium auditorium) {
        validateAuditorium(auditorium);
        Branch branch = branchRepository.findById(auditorium.getBranch().getBranchId())
                .orElseThrow(() -> new IllegalArgumentException("Branch với ID " + auditorium.getBranch().getBranchId() + " không tồn tại"));
        auditorium.setBranch(branch);
        Auditorium savedAuditorium = auditoriumRepository.save(auditorium);
        return convertToDTO(savedAuditorium);
    }

    public AuditoriumDTO updateAuditorium(Integer id, Auditorium auditorium) {
        Optional<Auditorium> existing = auditoriumRepository.findById(id);
        if (existing.isPresent()) {
            validateAuditorium(auditorium);
            Branch branch = branchRepository.findById(auditorium.getBranch().getBranchId())
                    .orElseThrow(() -> new IllegalArgumentException("Branch với ID " + auditorium.getBranch().getBranchId() + " không tồn tại"));
            auditorium.setAuditoriumID(id);
            auditorium.setBranch(branch);
            auditorium.setCreatedAt(existing.get().getCreatedAt()); // Preserve original CreatedAt
            Auditorium updatedAuditorium = auditoriumRepository.save(auditorium);
            return convertToDTO(updatedAuditorium);
        }
        throw new IllegalArgumentException("Phòng chiếu với ID " + id + " không tồn tại");
    }

    public void deleteAuditorium(Integer id) {
        if (!auditoriumRepository.existsById(id)) {
            throw new IllegalArgumentException("Phòng chiếu với ID " + id + " không tồn tại");
        }
        auditoriumRepository.deleteById(id);
    }

    public List<AuditoriumDTO> getAuditoriumsByBranchId(Long branchId) {
        List<Auditorium> auditoriums = auditoriumRepository.findByBranchBranchId(branchId);
        return auditoriums.stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    public List<String> getAllDistinctStatuses() {
        return auditoriumRepository.findAllDistinctStatuses();
    }

    private void validateAuditorium(Auditorium auditorium) {
        if (auditorium.getBranch() == null || auditorium.getBranch().getBranchId() == null) {
            throw new IllegalArgumentException("Branch không được để trống");
        }
        if (auditorium.getName() == null || auditorium.getName().trim().isEmpty()) {
            throw new IllegalArgumentException("Tên phòng chiếu không được để trống");
        }
        if (auditorium.getCapacity() == null || auditorium.getCapacity() <= 0) {
            throw new IllegalArgumentException("Sức chứa phải lớn hơn 0");
        }
    }

    private AuditoriumDTO convertToDTO(Auditorium auditorium) {
        return new AuditoriumDTO(
                auditorium.getAuditoriumID(),
                auditorium.getBranch().getBranchId(),
                auditorium.getBranch().getName(),
                auditorium.getName(),
                auditorium.getCapacity(),
                auditorium.getEquipment(),
                auditorium.getStatus(),
                auditorium.getCreatedAt(),
                auditorium.getUpdatedAt()
        );
    }
}