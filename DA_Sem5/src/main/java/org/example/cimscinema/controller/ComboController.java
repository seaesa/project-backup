package org.example.cimscinema.controller;

import org.example.cimscinema.dto.ComboDTO;
import org.example.cimscinema.service.ComboService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/combos")
public class ComboController {
    @Autowired
    private ComboService comboService;

    @GetMapping("/all")
    public ResponseEntity<List<ComboDTO>> getAllCombo() {
        return ResponseEntity.ok(comboService.getAllCombo());
    }

    @GetMapping
    public ResponseEntity<List<ComboDTO>> getAllCombos(@RequestParam(required = false) Integer branchId) {
        return ResponseEntity.ok(comboService.getAllCombos(branchId));
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN') or hasRole('MANAGER') or hasRole('STAFF')")
    public ResponseEntity<ComboDTO> createCombo(@RequestBody ComboDTO comboDTO) {
        return ResponseEntity.ok(comboService.createCombo(comboDTO));
    }

    @PutMapping("/{comboId}")
    @PreAuthorize("hasRole('ADMIN') or hasRole('MANAGER') or hasRole('STAFF')")
    public ResponseEntity<ComboDTO> updateCombo(@PathVariable Integer comboId, @RequestBody ComboDTO comboDTO) {
        return ResponseEntity.ok(comboService.updateCombo(comboId, comboDTO));
    }

}
