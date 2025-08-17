package org.example.cimscinema.controller;

import org.example.cimscinema.entity.Branch;
import org.example.cimscinema.service.BranchService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/branches")
public class BranchController {
    private final BranchService branchService;

    @Autowired
    public BranchController(BranchService branchService) {
        this.branchService = branchService;
    }

    @GetMapping
    public List<Branch> getAllBranches() {
        System.out.println("Fetching all branches...");
        List<Branch> branches = branchService.getAllBranches();
        System.out.println("Branches fetched: " + branches);
        return branches;
    }

    @GetMapping("/{id}")
    public Branch getBranchById(@PathVariable Long id) {
        System.out.println("Fetching branch by ID: " + id);
        Branch branch = branchService.getBranchById(id);
        System.out.println("Branch found: " + branch);
        return branch;
    }
}