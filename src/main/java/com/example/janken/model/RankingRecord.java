package com.example.janken.model;

public class RankingRecord {
    private long id;
    private String playerName;
    private int winStreak;

    public RankingRecord() {
    }

    public RankingRecord(String playerName, int winStreak) {
        this.playerName = playerName;
        this.winStreak = winStreak;
    }

    public long getId() {
        return id;
    }

    public void setId(long id) {
        this.id = id;
    }

    public String getPlayerName() {
        return playerName;
    }

    public void setPlayerName(String playerName) {
        this.playerName = playerName;
    }

    public int getWinStreak() {
        return winStreak;
    }

    public void setWinStreak(int winStreak) {
        this.winStreak = winStreak;
    }
}
