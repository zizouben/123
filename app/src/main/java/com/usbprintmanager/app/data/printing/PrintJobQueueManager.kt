package com.usbprintmanager.app.data.printing

import android.content.Context
import android.net.Uri
import com.usbprintmanager.app.data.usb.UsbPrinterManager
import com.usbprintmanager.app.domain.models.PrintHistory
import com.usbprintmanager.app.domain.models.PrintJobState
import com.usbprintmanager.app.domain.models.PrintSettings
import com.usbprintmanager.app.domain.models.Printer
import com.usbprintmanager.app.domain.repository.PrintHistoryRepository
import com.usbprintmanager.app.utils.ImageUtils
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch
import javax.inject.Inject
import javax.inject.Singleton

@Singleton
class PrintJobQueueManager @Inject constructor(
    private val context: Context,
    private val usbPrinterManager: UsbPrinterManager,
    private val printHistoryRepository: PrintHistoryRepository
) {
    private val scope = CoroutineScope(Dispatchers.Default)

    private val _jobState = MutableStateFlow<PrintJobState>(PrintJobState.Idle)
    val jobState: StateFlow<PrintJobState> = _jobState.asStateFlow()

    fun submitPrintJob(
        printer: Printer,
        fileUri: Uri,
        fileName: String,
        settings: PrintSettings
    ) {
        scope.launch {
            _jobState.value = PrintJobState.Waiting
            val startTime = System.currentTimeMillis()

            val usbDevice = usbPrinterManager.getUsbDeviceByHardwareId(printer.vendorId, printer.productId)
            if (usbDevice == null || !usbPrinterManager.hasPermission(usbDevice)) {
                _jobState.value = PrintJobState.Failed("Printer connection lost or permission missing.")
                saveHistory(printer.id, fileName, fileUri.toString(), settings, "Failed", startTime, 0)
                return@launch
            }

            val connection = usbPrinterManager.openConnection(usbDevice)
            if (connection == null) {
                _jobState.value = PrintJobState.Failed("Failed to open USB pipe.")
                saveHistory(printer.id, fileName, fileUri.toString(), settings, "Failed", startTime, 0)
                return@launch
            }

            val usbInterface = usbDevice.getInterface(0)
            connection.claimInterface(usbInterface, true)
            val endpoint = usbPrinterManager.getPrinterEndpoint(usbInterface)

            if (endpoint == null) {
                _jobState.value = PrintJobState.Printing(0.5f)
                val tempFile = ImageUtils.copyUriToTempFile(context, fileUri, fileName)
                if (tempFile != null) {
                    val printAdapter = AndroidPrintFrameworkAdapter(context)
                    printAdapter.printDocument(fileName, tempFile, settings)
                    _jobState.value = PrintJobState.Completed
                    saveHistory(printer.id, fileName, fileUri.toString(), settings, "Completed", startTime, 1)
                } else {
                    _jobState.value = PrintJobState.Failed("Failed to read file.")
                    saveHistory(printer.id, fileName, fileUri.toString(), settings, "Failed", startTime, 0)
                }
                connection.releaseInterface(usbInterface)
                connection.close()
                return@launch
            }

            try {
                _jobState.value = PrintJobState.Printing(0.2f)
                val driver = EscPosDriver(connection, endpoint)
                driver.initializePrinter()

                val bitmap = ImageUtils.getBitmapFromUri(context, fileUri)
                if (bitmap != null) {
                    _jobState.value = PrintJobState.Printing(0.6f)
                    for (i in 1..settings.copies) {
                        driver.printBitmap(bitmap)
                    }
                    _jobState.value = PrintJobState.Completed
                    saveHistory(printer.id, fileName, fileUri.toString(), settings, "Completed", startTime, 1)
                } else {
                    _jobState.value = PrintJobState.Failed("Unsupported document format for direct USB raw stream.")
                    saveHistory(printer.id, fileName, fileUri.toString(), settings, "Failed", startTime, 0)
                }
            } catch (e: Exception) {
                _jobState.value = PrintJobState.Failed(e.message ?: "Printer execution error")
                saveHistory(printer.id, fileName, fileUri.toString(), settings, "Failed", startTime, 0)
            } finally {
                connection.releaseInterface(usbInterface)
                connection.close()
            }
        }
    }

    fun cancelJob() {
        _jobState.value = PrintJobState.Idle
    }

    private suspend fun saveHistory(
        printerId: String,
        fileName: String,
        filePath: String,
        settings: PrintSettings,
        status: String,
        startTime: Long,
        pages: Int
    ) {
        val duration = System.currentTimeMillis() - startTime
        val history = PrintHistory(
            printerId = printerId,
            fileName = fileName,
            filePath = filePath,
            paperSize = settings.paperSize.name,
            copies = settings.copies,
            colorMode = settings.colorMode.name,
            orientation = settings.orientation.name,
            status = status,
            date = System.currentTimeMillis(),
            durationMs = duration,
            pageCount = pages
        )
        printHistoryRepository.insertHistory(history)
    }
}
