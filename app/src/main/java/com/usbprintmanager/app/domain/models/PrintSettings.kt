package com.usbprintmanager.app.domain.models

enum class PaperSize { A4, LETTER, LEGAL, A5, EXECUTIVE }
enum class Orientation { PORTRAIT, LANDSCAPE }
enum class ColorMode { COLOR, GRAYSCALE, BLACK_AND_WHITE }

data class PrintSettings(
    val copies: Int = 1,
    val paperSize: PaperSize = PaperSize.A4,
    val orientation: Orientation = Orientation.PORTRAIT,
    val colorMode: ColorMode = ColorMode.COLOR,
    val marginMm: Int = 10,
    val fitToPage: Boolean = true
)
