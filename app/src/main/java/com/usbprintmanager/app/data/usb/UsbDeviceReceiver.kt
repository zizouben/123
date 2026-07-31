package com.usbprintmanager.app.data.usb

import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.hardware.usb.UsbDevice
import android.hardware.usb.UsbManager
import dagger.hilt.android.AndroidEntryPoint
import javax.inject.Inject

@AndroidEntryPoint
class UsbDeviceReceiver : BroadcastReceiver() {

    @Inject
    lateinit var usbPrinterManager: UsbPrinterManager

    override fun onReceive(context: Context, intent: Intent) {
        val action = intent.action
        val device: UsbDevice? = intent.getParcelableExtra(UsbManager.EXTRA_DEVICE)

        when (action) {
            UsbManager.ACTION_USB_DEVICE_ATTACHED -> {
                device?.let {
                    if (usbPrinterManager.isPrinterDevice(it)) {
                        usbPrinterManager.scanAttachedPrinters()
                    }
                }
            }
            UsbManager.ACTION_USB_DEVICE_DETACHED -> {
                usbPrinterManager.scanAttachedPrinters()
            }
            UsbPrinterManager.ACTION_USB_PERMISSION -> {
                synchronized(this) {
                    val granted = intent.getBooleanExtra(UsbManager.EXTRA_PERMISSION_GRANTED, false)
                    if (granted && device != null) {
                        usbPrinterManager.scanAttachedPrinters()
                    }
                }
            }
        }
    }
}
