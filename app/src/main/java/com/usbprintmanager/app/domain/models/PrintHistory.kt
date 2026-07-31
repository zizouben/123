package com.usbprintmanager.app.domain.models

data class PrintHistory(
    val id: Long = 0,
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
