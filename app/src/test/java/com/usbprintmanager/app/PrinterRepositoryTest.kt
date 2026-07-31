package com.usbprintmanager.app

import com.usbprintmanager.app.data.database.dao.PrinterDao
import com.usbprintmanager.app.data.database.entity.PrinterEntity
import com.usbprintmanager.app.data.repository.PrinterRepositoryImpl
import com.usbprintmanager.app.data.usb.UsbPrinterManager
import kotlinx.coroutines.flow.first
import kotlinx.coroutines.flow.flowOf
import kotlinx.coroutines.runBlocking
import org.junit.Assert.assertEquals
import org.junit.Before
import org.junit.Test
import org.mockito.Mockito.`when`
import org.mockito.kotlin.mock

class PrinterRepositoryTest {

    private val printerDao: PrinterDao = mock()
    private val usbPrinterManager: UsbPrinterManager = mock()
    private lateinit var repository: PrinterRepositoryImpl

    @Before
    fun setup() {
        repository = PrinterRepositoryImpl(printerDao, usbPrinterManager)
    }

    @Test
    fun getAllSavedPrinters_returnsMappedDomainModels() = runBlocking {
        val entity = PrinterEntity(
            id = "100_200",
            name = "Test Printer",
            manufacturer = "Generic",
            vendorId = 100,
            productId = 200,
            serialNumber = "123",
            connectionType = "USB",
            lastConnected = 1000L,
            isDefault = true,
            isFavorite = false,
            notes = ""
        )
        `when`(printerDao.getAllPrinters()).thenReturn(flowOf(listOf(entity)))
        `when`(usbPrinterManager.scanAttachedPrinters()).thenReturn(emptyList())

        val result = repository.getAllSavedPrinters().first()

        assertEquals(1, result.size)
        assertEquals("Test Printer", result[0].name)
        assertEquals(false, result[0].isConnected)
    }
}
