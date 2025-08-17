package org.example.cimscinema.service;

import org.example.cimscinema.entity.News;
import org.example.cimscinema.repository.NewsRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Service
public class NewsService {

    private final NewsRepository newsRepository;

    @Autowired
    public NewsService(NewsRepository newsRepository) {
        this.newsRepository = newsRepository;
    }

    public List<News> getAllNews(String category, Long exclude, Integer limit) {
        List<News> newsList;

        if (limit == null || limit <= 0) {
            // Không phân trang
            if (category != null && !category.equalsIgnoreCase("all")) {
                newsList = newsRepository.findByCategoryOrderByCreatedAtDesc(category);
            } else {
                newsList = newsRepository.findAllByOrderByCreatedAtDesc();
            }
        } else {
            // Phân trang
            Pageable pageable = PageRequest.of(0, limit); // Trang đầu tiên, size = limit
            Page<News> page;
            if (category != null && !category.equalsIgnoreCase("all")) {
                page = newsRepository.findByCategoryOrderByCreatedAtDesc(category, pageable);
            } else {
                page = newsRepository.findAllByOrderByCreatedAtDesc(pageable);
            }
            newsList = page.getContent();
        }

        if (exclude != null) {
            newsList = newsList.stream()
                    .filter(news -> !news.getId().equals(exclude))
                    .toList();
        }

        return newsList;
    }

    public Optional<News> getNewsById(Long id) {
        return newsRepository.findById(id);
    }

    public News saveNews(News news) {
        if (news.getId() == null) {
            news.setCreatedAt(LocalDateTime.now());
        }
        return newsRepository.save(news);
    }

    public News updateNews(News news) {
        news.setUpdatedAt(LocalDateTime.now());
        return newsRepository.save(news);
    }

    public void deleteNews(Long id) {
        newsRepository.deleteById(id);
    }

    public List<News> searchNews(String keyword) {
        return newsRepository.findByTitleContainingIgnoreCaseOrContentContainingIgnoreCase(
                keyword, keyword);
    }

    public List<News> getNewsByCategory(String category) {
        return newsRepository.findByCategoryOrderByCreatedAtDesc(category);
    }

    public long getTotalNewsCount() {
        return newsRepository.count();
    }

    public long getNewsThisMonth() {
        LocalDateTime startOfMonth = LocalDateTime.now()
                .withDayOfMonth(1)
                .withHour(0)
                .withMinute(0)
                .withSecond(0)
                .withNano(0);
        return newsRepository.countByCreatedAtAfter(startOfMonth);
    }
}
