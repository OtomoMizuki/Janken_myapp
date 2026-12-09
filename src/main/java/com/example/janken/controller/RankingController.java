package com.example.janken.controller;

import com.example.janken.model.RankingRow;
import com.example.janken.service.RankingService;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/rankings")
public class RankingController {
    private final RankingService rankingService;

    public RankingController(RankingService rankingService) {
        this.rankingService = rankingService;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public void save(@RequestBody RankingSubmission submission) {
        rankingService.save(submission.playerName(), submission.winStreak());
    }

    @GetMapping
    public List<RankingRow> getRanking() {
        return rankingService.getRanking();
    }

    public record RankingSubmission(String playerName, Integer winStreak) {
    }
}
