package com.usbprintmanager.app.data.database.dao

import androidx.room.Dao
import androidx.room.Insert
import androidx.room.OnConflictStrategy
import androidx.room.Query
import com.usbprintmanager.app.data.database.entity.PrintHistoryEntity
import kotlinx.coroutines.flow.Flow

@Dao
interface PrintHistoryDao {
    @Query("SELECT * FROM print_history ORDER BY date DESC")
    fun getAllHistory(): Flow<List<PrintHistoryEntity>>

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insertHistory(history: PrintHistoryEntity)

    @Query("DELETE FROM print_history")
    suspend fun clearAllHistory()
}
