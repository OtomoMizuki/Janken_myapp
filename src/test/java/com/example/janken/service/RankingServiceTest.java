package com.example.janken.service;

import com.example.janken.mapper.RankingMapper;
import com.example.janken.model.RankingRecord;
import com.example.janken.model.RankingRow;
import org.junit.jupiter.api.Test;

import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.mockito.ArgumentMatchers.argThat;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

class RankingServiceTest {
    @Test
    void ranksByWinStreakThenJapaneseNameAndSharesRankForTies() {
        RankingMapper mapper = mock(RankingMapper.class);
        when(mapper.findAll()).thenReturn(List.of(
                record(1, "さくら", 3),
                record(2, "かな", 3),
                record(3, "あおい", 3),
                record(4, "ゆき", 1)
        ));
        RankingService service = new RankingService(mapper);

        assertEquals(List.of(
                new RankingRow(1, "あおい", 3),
                new RankingRow(1, "かな", 3),
                new RankingRow(1, "さくら", 3),
                new RankingRow(4, "ゆき", 1)
        ), service.getRanking());
    }

    @Test
    void savesTrimmedNameAndWinStreak() {
        RankingMapper mapper = mock(RankingMapper.class);
        RankingService service = new RankingService(mapper);

        service.save(" あおい ", 3);

        verify(mapper).insert(argThat(record ->
                record.getPlayerName().equals("あおい") && record.getWinStreak() == 3));
    }

    @Test
    void showsOnlyTheBestRecordForEachName() {
        RankingMapper mapper = mock(RankingMapper.class);
        when(mapper.findAll()).thenReturn(List.of(
                record(1, "あおい", 2),
                record(2, "かな", 4),
                record(3, "あおい", 5),
                record(4, "ゆき", 1)
        ));
        RankingService service = new RankingService(mapper);

        assertEquals(List.of(
                new RankingRow(1, "あおい", 5),
                new RankingRow(2, "かな", 4),
                new RankingRow(3, "ゆき", 1)
        ), service.getRanking());
    }

    private RankingRecord record(long id, String playerName, int winStreak) {
        RankingRecord record = new RankingRecord(playerName, winStreak);
        record.setId(id);
        return record;
    }
}
