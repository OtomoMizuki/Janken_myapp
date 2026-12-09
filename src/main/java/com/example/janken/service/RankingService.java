package com.example.janken.service;

import com.example.janken.mapper.RankingMapper;
import com.example.janken.model.RankingRecord;
import com.example.janken.model.RankingRow;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.text.Collator;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.HashSet;
import java.util.List;
import java.util.Locale;
import java.util.Set;

@Service
public class RankingService {
    private static final int MAX_PLAYER_NAME_LENGTH = 100;

    private final RankingMapper rankingMapper;

    public RankingService(RankingMapper rankingMapper) {
        this.rankingMapper = rankingMapper;
    }

    public void save(String playerName, Integer winStreak) {
        if (playerName == null || playerName.isBlank() || playerName.trim().length() > MAX_PLAYER_NAME_LENGTH) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "名前は1〜100文字で入力してください。");
        }
        if (winStreak == null || winStreak < 0) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "連勝数は0以上で指定してください。");
        }

        rankingMapper.insert(new RankingRecord(playerName.trim(), winStreak));
    }

    public List<RankingRow> getRanking() {
        Collator japaneseCollator = Collator.getInstance(Locale.JAPANESE);
        List<RankingRecord> records = new ArrayList<>(rankingMapper.findAll());
        records.sort(Comparator.comparingInt(RankingRecord::getWinStreak)
                .reversed()
                .thenComparing(RankingRecord::getPlayerName, japaneseCollator)
                .thenComparingLong(RankingRecord::getId));

        Set<String> seenNames = new HashSet<>();
        List<RankingRecord> bestRecords = new ArrayList<>(records.size());
        for (RankingRecord record : records) {
            if (seenNames.add(record.getPlayerName())) {
                bestRecords.add(record);
            }
        }

        List<RankingRow> ranking = new ArrayList<>(bestRecords.size());
        int currentRank = 0;
        int previousWinStreak = -1;
        for (int i = 0; i < bestRecords.size(); i++) {
            RankingRecord record = bestRecords.get(i);
            if (record.getWinStreak() != previousWinStreak) {
                currentRank = i + 1;
                previousWinStreak = record.getWinStreak();
            }
            ranking.add(new RankingRow(currentRank, record.getPlayerName(), record.getWinStreak()));
        }
        return List.copyOf(ranking);
    }
}
