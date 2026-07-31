package com.usbprintmanager.app.data.database.entity

import androidx.room.Entity
import androidx.room.PrimaryKey

@Entity(tableName = "printers")
data class PrinterEntity(
    @PrimaryKey val id: String,
    val name: String,
    val manufacturer: String,
    val vendorId: Int,
    val productId: Int,
    val serialNumber: String,
    val connectionType: String,
    val lastConnected: Long,
    val isDefault: Boolean,
    val isFavorite: Boolean,
    val notes: String
)
