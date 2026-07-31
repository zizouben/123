package com.usbprintmanager.app.data.printing

import android.content.Context
import android.print.PrintAttributes
import android.print.PrintDocumentAdapter
import android.print.PrintManager
import com.usbprintmanager.app.domain.models.PaperSize
import com.usbprintmanager.app.domain.models.PrintSettings
import java.io.File

class AndroidPrintFrameworkAdapter(private val context: Context) {

    fun printDocument(jobName: String, file: File, settings: PrintSettings) {
        val printManager = context.getSystemService(Context.PRINT_SERVICE) as PrintManager

        val mediaSize = when (settings.paperSize) {
            PaperSize.LETTER -> PrintAttributes.MediaSize.NA_LETTER
            PaperSize.LEGAL -> PrintAttributes.MediaSize.NA_LEGAL
            PaperSize.A5 -> PrintAttributes.MediaSize.ISO_A5
            PaperSize.EXECUTIVE -> PrintAttributes.MediaSize.NA_EXECUTIVE
            else -> PrintAttributes.MediaSize.ISO_A4
        }

        val printAttributes = PrintAttributes.Builder()
            .setMediaSize(mediaSize)
            .setColorMode(
                if (settings.colorMode == com.usbprintmanager.app.domain.models.ColorMode.COLOR)
                    PrintAttributes.COLOR_MODE_COLOR
                else
                    PrintAttributes.COLOR_MODE_MONOCHROME
            )
            .setMinMargins(PrintAttributes.Margins.ZERO)
            .build()

        val printAdapter: PrintDocumentAdapter = StandardFilePrintDocumentAdapter(file, jobName)
        printManager.print(jobName, printAdapter, printAttributes)
    }
}
