package com.usbprintmanager.app.domain.models

data class Printer(
    val id: String,
    val name: String,
    val manufacturer: String,
    val vendorId: Int,
    val productId: Int,
    val serialNumber: String,
    val connectionType: String,
    val lastConnected: Long,
    val isConnected: Boolean,
    val isDefault: Boolean = false,
    val isFavorite: Boolean = false,
    val notes: String = ""
)
