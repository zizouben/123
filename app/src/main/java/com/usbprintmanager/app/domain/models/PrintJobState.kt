package com.usbprintmanager.app.domain.models

sealed class PrintJobState {
    object Idle : PrintJobState()
    object Waiting : PrintJobState()
    data class Printing(val progress: Float) : PrintJobState()
    object Completed : PrintJobState()
    data class Failed(val error: String) : PrintJobState()
}
