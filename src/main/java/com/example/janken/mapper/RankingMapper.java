package com.example.janken.mapper;

import com.example.janken.model.RankingRecord;
import org.apache.ibatis.annotations.Mapper;

import java.util.List;

@Mapper
public interface RankingMapper {
    int insert(RankingRecord record);

    List<RankingRecord> findAll();
}
