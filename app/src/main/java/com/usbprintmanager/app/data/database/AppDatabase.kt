package com.usbprintmanager.app.data.database

import androidx.room.Database
import androidx.room.RoomDatabase
import com.usbprintmanager.app.data.database.dao.PrintHistoryDao
import com.usbprintmanager.app.data.database.dao.PrinterDao
import com.usbprintmanager.app.data.database.entity.PrintHistoryEntity
import com.usbprintmanager.app.data.database.entity.PrinterEntity

@Database(
    entities = [PrinterEntity::class, PrintHistoryEntity::class],
    version = 1,
    exportSchema = false
)
abstract class AppDatabase : RoomDatabase() {
    abstract fun printerDao(): PrinterDao
    abstract fun printHistoryDao(): PrintHistoryDao
}
