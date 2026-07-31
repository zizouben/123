package com.usbprintmanager.app.data.repository

import com.usbprintmanager.app.data.database.dao.PrintHistoryDao
import com.usbprintmanager.app.data.database.entity.PrintHistoryEntity
import com.usbprintmanager.app.domain.models.PrintHistory
import com.usbprintmanager.app.domain.repository.PrintHistoryRepository
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.map
import javax.inject.Inject
import javax.inject.Singleton

@Singleton
class PrintHistoryRepositoryImpl @Inject constructor(
    private val printHistoryDao: PrintHistoryDao
) : PrintHistoryRepository {

    override fun getAllHistory(): Flow<List<PrintHistory>> {
        return printHistoryDao.getAllHistory().map { entities ->
            entities.map { e ->
                PrintHistory(
                    id = e.id,
                    printerId = e.printerId,
                    fileName = e.fileName,
                    filePath = e.filePath,
                    paperSize = e.paperSize,
                    copies = e.copies,
                    colorMode = e.colorMode,
                    orientation = e.orientation,
                    status = e.status,
                    date = e.date,
                    durationMs = e.durationMs,
                    pageCount = e.pageCount
                )
            }
        }
    }

    override suspend fun insertHistory(history: PrintHistory) {
        val entity = PrintHistoryEntity(
            printerId = history.printerId,
            fileName = history.fileName,
            filePath = history.filePath,
            paperSize = history.paperSize,
            copies = history.copies,
            colorMode = history.colorMode,
            orientation = history.orientation,
            status = history.status,
            date = history.date,
            durationMs = history.durationMs,
            pageCount = history.pageCount
        )
        printHistoryDao.insertHistory(entity)
    }

    override suspend fun clearAllHistory() {
        printHistoryDao.clearAllHistory()
    }
}
