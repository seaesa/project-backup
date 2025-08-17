package org.example.cimscinema.repository;

import org.example.cimscinema.entity.News;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface NewsRepository extends JpaRepository<News, Long> {

    // Lấy tất cả, mới nhất
    List<News> findAllByOrderByCreatedAtDesc();

    // Lấy tất cả, mới nhất, có phân trang
    Page<News> findAllByOrderByCreatedAtDesc(Pageable pageable);

    // Lấy theo category
    List<News> findByCategoryOrderByCreatedAtDesc(String category);

    // Lấy theo category, phân trang
    Page<News> findByCategoryOrderByCreatedAtDesc(String category, Pageable pageable);

    // Search
    List<News> findByTitleContainingIgnoreCaseOrContentContainingIgnoreCase(
            String title, String content);

    // Thống kê
    long countByCreatedAtAfter(LocalDateTime date);
}
