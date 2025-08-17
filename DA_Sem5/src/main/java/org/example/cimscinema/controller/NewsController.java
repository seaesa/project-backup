package org.example.cimscinema.controller;

import org.example.cimscinema.entity.News;
import org.example.cimscinema.service.NewsService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/news")
public class NewsController {

    @Autowired
    private NewsService newsService;

    @GetMapping
    public ResponseEntity<List<News>> getAllNews(
            @RequestParam(required = false) String category,
            @RequestParam(required = false) Long exclude,
            @RequestParam(required = false) Integer limit) {
        try {
            List<News> newsList = newsService.getAllNews(category, exclude, limit);
            return ResponseEntity.ok(newsList);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    @GetMapping("/{id}")
    public ResponseEntity<News> getNewsById(@PathVariable Long id) {
        try {
            Optional<News> news = newsService.getNewsById(id);
            return news.map(ResponseEntity::ok)
                    .orElse(ResponseEntity.notFound().build());
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    @PostMapping
    public ResponseEntity<?> createNews(@RequestBody News news) {
        try {
            if (news.getTitle() == null || news.getTitle().trim().isEmpty()) {
                return ResponseEntity.badRequest().body("Title is required");
            }
            if (news.getContent() == null || news.getContent().trim().isEmpty()) {
                return ResponseEntity.badRequest().body("Content is required");
            }
            if (news.getCategory() == null || news.getCategory().trim().isEmpty()) {
                return ResponseEntity.badRequest().body("Category is required");
            }
            if (news.getImageUrl() == null || news.getImageUrl().trim().isEmpty()) {
                return ResponseEntity.badRequest().body("Image URL is required");
            }

            if (!List.of("news", "promotion", "event").contains(news.getCategory())) {
                return ResponseEntity.badRequest().body("Invalid category");
            }

            // Đảm bảo ngày tạo
            news.setCreatedAt(java.time.LocalDateTime.now());

            News savedNews = newsService.saveNews(news);
            return ResponseEntity.status(HttpStatus.CREATED).body(savedNews);

        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("Failed to create news");
        }
    }


    @PutMapping("/{id}")
    public ResponseEntity<?> updateNews(@PathVariable Long id, @RequestBody News news) {
        try {
            Optional<News> existingNews = newsService.getNewsById(id);
            if (existingNews.isEmpty()) {
                return ResponseEntity.notFound().build();
            }

            // Validate category if provided
            if (news.getCategory() != null &&
                    !List.of("news", "promotion", "event").contains(news.getCategory())) {
                return ResponseEntity.badRequest().body("Invalid category");
            }

            news.setId(id);
            News updatedNews = newsService.updateNews(news);
            return ResponseEntity.ok(updatedNews);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("Failed to update news");
        }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteNews(@PathVariable Long id) {
        try {
            Optional<News> news = newsService.getNewsById(id);
            if (news.isEmpty()) {
                return ResponseEntity.notFound().build();
            }

            newsService.deleteNews(id);
            return ResponseEntity.ok().body("News deleted successfully");
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("Failed to delete news");
        }
    }

    @GetMapping("/search")
    public ResponseEntity<List<News>> searchNews(@RequestParam String keyword) {
        try {
            List<News> newsList = newsService.searchNews(keyword);
            return ResponseEntity.ok(newsList);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    @GetMapping("/statistics")
    public ResponseEntity<?> getNewsStatistics() {
        try {
            return ResponseEntity.ok(new Object() {
                public final long totalNews = newsService.getTotalNewsCount();
                public final long newsThisMonth = newsService.getNewsThisMonth();
                public final long promotionCount = newsService.getNewsByCategory("promotion").size();
                public final long eventCount = newsService.getNewsByCategory("event").size();
            });
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }
}
