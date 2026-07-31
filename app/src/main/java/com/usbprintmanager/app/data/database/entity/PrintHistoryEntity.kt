package com.usbprintmanager.app.data.database.entity

import androidx.room.Entity
import androidx.room.PrimaryKey

@Entity(tableName = "print_history")
data class PrintHistoryEntity(
    @PrimaryKey(autoGenerate = true) val id: Long = 0,
    val printerId: String,
    val fileName: String,
    val filePath: String,
    val paperSize: String,
    val copies: Int,
    val colorMode: String,
    val orientation: String,
    val status: String,
    val date: Long,
    val durationMs: Long,
    val pageCount: Int
)
