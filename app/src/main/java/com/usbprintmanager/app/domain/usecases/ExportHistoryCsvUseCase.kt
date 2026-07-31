package com.usbprintmanager.app.domain.usecases

import android.content.Context
import android.net.Uri
import com.usbprintmanager.app.domain.models.PrintHistory
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import java.io.OutputStreamWriter
import javax.inject.Inject

class ExportHistoryCsvUseCase @Inject constructor(
    private val context: Context
) {
    suspend operator fun invoke(historyList: List<PrintHistory>, outputUri: Uri): Boolean = withContext(Dispatchers.IO) {
        try {
            context.contentResolver.openOutputStream(outputUri)?.use { outputStream ->
                OutputStreamWriter(outputStream).use { writer ->
                    writer.write("ID,PrinterID,FileName,PaperSize,Copies,ColorMode,Status,Date\n")
                    historyList.forEach { h ->
                        writer.write("${h.id},\"${h.printerId}\",\"${h.fileName}\",${h.paperSize},${h.copies},${h.colorMode},${h.status},${h.date}\n")
                    }
                }
            }
            true
        } catch (e: Exception) {
            e.printStackTrace()
            false
        }
    }
}
