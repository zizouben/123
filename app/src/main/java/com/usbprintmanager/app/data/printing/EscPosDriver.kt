package com.usbprintmanager.app.data.printing

import android.graphics.Bitmap
import android.graphics.Color
import android.hardware.usb.UsbDeviceConnection
import android.hardware.usb.UsbEndpoint
import java.io.ByteArrayOutputStream

class EscPosDriver(
    private val connection: UsbDeviceConnection,
    private val endpoint: UsbEndpoint
) {
    companion object {
        val ESC_INIT = byteArrayOf(0x1B, 0x40) // ESC @
        val ESC_CUT = byteArrayOf(0x1D, 0x56, 0x42, 0x00) // GS V 66 0
        val LINE_FEED = byteArrayOf(0x0A)
    }

    fun initializePrinter(): Boolean {
        return sendRawData(ESC_INIT)
    }

    fun printText(text: String): Boolean {
        val bytes = text.toByteArray(Charsets.UTF_8)
        return sendRawData(bytes)
    }

    fun printBitmap(bitmap: Bitmap): Boolean {
        val stream = ByteArrayOutputStream()
        val width = bitmap.width
        val height = bitmap.height
        val widthBytes = (width + 7) / 8

        stream.write(byteArrayOf(0x1D, 0x76, 0x30, 0x00)) // GS v 0 raster print
        stream.write(widthBytes and 0xFF)
        stream.write((widthBytes shr 8) and 0xFF)
        stream.write(height and 0xFF)
        stream.write((height shr 8) and 0xFF)

        for (y in 0 until height) {
            for (x in 0 until widthBytes) {
                var byteVal = 0
                for (b in 0 until 8) {
                    val pixelX = x * 8 + b
                    if (pixelX < width) {
                        val pixel = bitmap.getPixel(pixelX, y)
                        val r = Color.red(pixel)
                        val g = Color.green(pixel)
                        val bVal = Color.blue(pixel)
                        val luminance = (r * 0.299 + g * 0.587 + bVal * 0.114)
                        if (luminance < 128) {
                            byteVal = byteVal or (1 shl (7 - b))
                        }
                    }
                }
                stream.write(byteVal)
            }
        }
        return sendRawData(stream.toByteArray())
    }

    fun cutPaper(): Boolean {
        sendRawData(byteArrayOf(0x0A, 0x0A, 0x0A))
        return sendRawData(ESC_CUT)
    }

    private fun sendRawData(bytes: ByteArray): Boolean {
        val timeout = 5000
        val result = connection.bulkTransfer(endpoint, bytes, bytes.size, timeout)
        return result >= 0
    }
}
