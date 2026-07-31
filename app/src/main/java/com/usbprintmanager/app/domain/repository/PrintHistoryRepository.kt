package com.usbprintmanager.app.domain.repository

import com.usbprintmanager.app.domain.models.PrintHistory
import kotlinx.coroutines.flow.Flow

interface PrintHistoryRepository {
    fun getAllHistory(): Flow<List<PrintHistory>>
    suspend fun insertHistory(history: PrintHistory)
    suspend fun clearAllHistory()
}
