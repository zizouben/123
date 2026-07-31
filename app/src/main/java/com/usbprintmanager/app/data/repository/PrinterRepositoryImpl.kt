package com.usbprintmanager.app.data.repository

import com.usbprintmanager.app.data.database.dao.PrinterDao
import com.usbprintmanager.app.data.database.entity.PrinterEntity
import com.usbprintmanager.app.data.usb.UsbPrinterManager
import com.usbprintmanager.app.domain.models.Printer
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.map
import javax.inject.Inject
import javax.inject.Singleton

@Singleton
class PrinterRepositoryImpl @Inject constructor(
    private val printerDao: PrinterDao,
    private val usbPrinterManager: UsbPrinterManager
) {
    fun getAllSavedPrinters(): Flow<List<Printer>> {
        return printerDao.getAllPrinters().map { entities ->
            entities.map { entity ->
                Printer(
                    id = entity.id,
                    name = entity.name,
                    manufacturer = entity.manufacturer,
                    vendorId = entity.vendorId,
                    productId = entity.productId,
                    serialNumber = entity.serialNumber,
                    connectionType = entity.connectionType,
                    lastConnected = entity.lastConnected,
                    isConnected = false,
                    isDefault = entity.isDefault,
                    isFavorite = entity.isFavorite,
                    notes = entity.notes
                )
            }
        }
    }

    suspend fun savePrinter(printer: Printer) {
        val entity = PrinterEntity(
            id = printer.id,
            name = printer.name,
            manufacturer = printer.manufacturer,
            vendorId = printer.vendorId,
            productId = printer.productId,
            serialNumber = printer.serialNumber,
            connectionType = printer.connectionType,
            lastConnected = printer.lastConnected,
            isDefault = printer.isDefault,
            isFavorite = printer.isFavorite,
            notes = printer.notes
        )
        printerDao.insertOrUpdatePrinter(entity)
    }
}
