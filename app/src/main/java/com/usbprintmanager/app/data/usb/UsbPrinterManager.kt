package com.usbprintmanager.app.data.usb

import android.app.PendingIntent
import android.content.Context
import android.content.Intent
import android.hardware.usb.UsbConstants
import android.hardware.usb.UsbDevice
import android.hardware.usb.UsbDeviceConnection
import android.hardware.usb.UsbEndpoint
import android.hardware.usb.UsbInterface
import android.hardware.usb.UsbManager
import android.os.Build
import com.usbprintmanager.app.domain.models.Printer
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import javax.inject.Inject
import javax.inject.Singleton

@Singleton
class UsbPrinterManager @Inject constructor(
    private val context: Context
) {
    private val usbManager: UsbManager =
        context.getSystemService(Context.USB_SERVICE) as UsbManager

    private val _attachedPrinters = MutableStateFlow<List<Printer>>(emptyList())
    val attachedPrinters: StateFlow<List<Printer>> = _attachedPrinters.asStateFlow()

    companion object {
        const val ACTION_USB_PERMISSION = "com.usbprintmanager.app.USB_PERMISSION"
    }

    fun scanAttachedPrinters(): List<Printer> {
        val deviceList = usbManager.deviceList
        val printers = mutableListOf<Printer>()

        for ((_, device) in deviceList) {
            if (isPrinterDevice(device)) {
                val printer = convertToPrinterModel(device)
                printers.add(printer)
            }
        }
        _attachedPrinters.value = printers
        return printers
    }

    fun isPrinterDevice(device: UsbDevice): Boolean {
        for (i in 0 until device.interfaceCount) {
            val usbInterface = device.getInterface(i)
            if (usbInterface.interfaceClass == UsbConstants.USB_CLASS_PRINTER) {
                return true
            }
        }
        return device.deviceClass == UsbConstants.USB_CLASS_PRINTER || device.vendorId == 0x03f0 || device.vendorId == 0x04a9 // HP, Canon, Epson
    }

    fun hasPermission(device: UsbDevice): Boolean {
        return usbManager.hasPermission(device)
    }

    fun requestPermission(device: UsbDevice) {
        val flags = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
            PendingIntent.FLAG_MUTABLE or PendingIntent.FLAG_UPDATE_CURRENT
        } else {
            PendingIntent.FLAG_UPDATE_CURRENT
        }
        val intent = Intent(ACTION_USB_PERMISSION).apply {
            `package` = context.packageName
        }
        val permissionIntent = PendingIntent.getBroadcast(context, 0, intent, flags)
        usbManager.requestPermission(device, permissionIntent)
    }

    fun openConnection(device: UsbDevice): UsbDeviceConnection? {
        return usbManager.openDevice(device)
    }

    fun getUsbDeviceByHardwareId(vendorId: Int, productId: Int): UsbDevice? {
        return usbManager.deviceList.values.firstOrNull {
            it.vendorId == vendorId && it.productId == productId
        }
    }

    fun getPrinterEndpoint(usbInterface: UsbInterface): UsbEndpoint? {
        for (i in 0 until usbInterface.endpointCount) {
            val endpoint = usbInterface.getEndpoint(i)
            if (endpoint.type == UsbConstants.USB_ENDPOINT_XFER_BULK &&
                endpoint.direction == UsbConstants.USB_DIR_OUT
            ) {
                return endpoint
            }
        }
        return null
    }

    private fun convertToPrinterModel(device: UsbDevice): Printer {
        val id = "${device.vendorId}_${device.productId}"
        val name = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.L) {
            device.productName ?: "USB Document Printer (${device.vendorId}:${device.productId})"
        } else {
            "USB Document Printer (${device.vendorId}:${device.productId})"
        }
        val manufacturer = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.L) {
            device.manufacturerName ?: "Regular Desktop Vendor"
        } else {
            "Regular Desktop Vendor"
        }
        val serialNumber = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.L) {
            device.serialNumber ?: "SN-${device.deviceId}"
        } else {
            "SN-${device.deviceId}"
        }

        return Printer(
            id = id,
            name = name,
            manufacturer = manufacturer,
            vendorId = device.vendorId,
            productId = device.productId,
            serialNumber = serialNumber,
            connectionType = "USB",
            lastConnected = System.currentTimeMillis(),
            isConnected = true
        )
    }
}
