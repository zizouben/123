import { AndroidCodeFile } from '../types';

export const ANDROID_CODEBASE: AndroidCodeFile[] = [
  {
    path: 'app/src/main/AndroidManifest.xml',
    category: 'manifest',
    content: `<?xml version="1.0" encoding="utf-8"?>
<manifest xmlns:android="http://schemas.android.com/apk/res/android">

    <!-- STRICT OFFLINE PERMISSIONS: NO INTERNET, LOCATION, BLUETOOTH, OR CAMERA -->
    <uses-feature android:name="android.hardware.usb.host" android:required="true" />

    <!-- Post Notifications for Android 13+ -->
    <uses-permission android:name="android.permission.POST_NOTIFICATIONS" />

    <application
        android:name=".UsbPrintApp"
        android:allowBackup="false"
        android:icon="@mipmap/ic_launcher"
        android:label="USB Print Manager"
        android:roundIcon="@mipmap/ic_launcher_round"
        android:supportsRtl="true"
        android:theme="@android:style/Theme.Material.NoTitleBar">

        <activity
            android:name=".MainActivity"
            android:exported="true"
            android:launchMode="singleTop"
            android:theme="@android:style/Theme.Material.NoTitleBar">
            <intent-filter>
                <action android:name="android.intent.action.MAIN" />
                <category android:name="android.intent.category.LAUNCHER" />
            </intent-filter>

            <!-- USB Device Attached Filter -->
            <intent-filter>
                <action android:name="android.hardware.usb.action.USB_DEVICE_ATTACHED" />
            </intent-filter>

            <meta-data
                android:name="android.hardware.usb.action.USB_DEVICE_ATTACHED"
                android:resource="@xml/device_filter" />
        </activity>

        <receiver
            android:name=".data.usb.UsbDeviceReceiver"
            android:exported="false">
            <intent-filter>
                <action android:name="android.hardware.usb.action.USB_DEVICE_ATTACHED" />
                <action android:name="android.hardware.usb.action.USB_DEVICE_DETACHED" />
            </intent-filter>
        </receiver>

    </application>

</manifest>`
  },
  {
    path: 'app/build.gradle.kts',
    category: 'gradle',
    content: `plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
    id("com.google.devtools.ksp")
    id("com.google.dagger.hilt.android")
}

android {
    namespace = "com.usbprintmanager.app"
    compileSdk = 34

    defaultConfig {
        applicationId = "com.usbprintmanager.app"
        minSdk = 26
        targetSdk = 34
        versionCode = 1
        versionName = "1.0.0"

        testInstrumentationRunner = "androidx.test.runner.AndroidJUnitRunner"
        vectorDrawables {
            useSupportLibrary = true
        }
    }

    buildTypes {
        release {
            isMinifyEnabled = true
            isShrinkResources = true
            proguardFiles(
                getDefaultProguardFile("proguard-android-optimize.txt"),
                "proguard-rules.pro"
            )
        }
    }
    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }
    kotlinOptions {
        jvmTarget = "17"
    }
    buildFeatures {
        compose = true
    }
    composeOptions {
        kotlinCompilerExtensionVersion = "1.5.8"
    }
    packaging {
        resources {
            excludes += "/META-DIR/{AL2.0,LGPL2.1}"
        }
    }
}

dependencies {
    // AndroidX & Core
    implementation("androidx.core:core-ktx:1.12.0")
    implementation("androidx.lifecycle:lifecycle-runtime-ktx:2.7.0")
    implementation("androidx.lifecycle:lifecycle-viewmodel-compose:2.7.0")
    implementation("androidx.activity:activity-compose:1.8.2")

    // Compose Material 3 UI
    implementation(platform("androidx.compose:compose-bom:2024.02.00"))
    implementation("androidx.compose.ui:ui")
    implementation("androidx.compose.ui:ui-graphics")
    implementation("androidx.compose.ui:ui-tooling-preview")
    implementation("androidx.compose.material3:material3")
    implementation("androidx.compose.material:material-icons-extended")
    implementation("androidx.navigation:navigation-compose:2.7.7")

    // Room Database
    val roomVersion = "2.6.1"
    implementation("androidx.room:room-runtime:$roomVersion")
    implementation("androidx.room:room-ktx:$roomVersion")
    ksp("androidx.room:room-compiler:$roomVersion")

    // Hilt Dependency Injection
    val hiltVersion = "2.50"
    implementation("com.google.dagger:hilt-android:$hiltVersion")
    ksp("com.google.dagger:hilt-compiler:$hiltVersion")
    implementation("androidx.hilt:hilt-navigation-compose:1.1.0")

    // Coroutines
    implementation("org.jetbrains.kotlinx:kotlinx-coroutines-android:1.7.3")

    // Testing
    testImplementation("junit:junit:4.13.2")
    testImplementation("org.jetbrains.kotlinx:kotlinx-coroutines-test:1.7.3")
    testImplementation("org.mockito:mockito-core:5.10.0")
    testImplementation("org.mockito.kotlin:mockito-kotlin:5.2.1")
}`
  },
  {
    path: 'app/src/main/res/xml/device_filter.xml',
    category: 'manifest',
    content: `<?xml version="1.0" encoding="utf-8"?>
<resources>
    <!-- USB Class 7 corresponds to Printers -->
    <usb-device class="7" />
    <usb-device class="0" />
</resources>`
  },
  {
    path: 'app/src/main/java/com/usbprintmanager/app/UsbPrintApp.kt',
    category: 'presentation',
    content: `package com.usbprintmanager.app

import android.app.Application
import android.app.NotificationChannel
import android.app.NotificationManager
import android.content.Context
import android.os.Build
import dagger.hilt.android.HiltAndroidApp

@HiltAndroidApp
class UsbPrintApp : Application() {

    override fun onCreate() {
        super.onCreate()
        createNotificationChannel()
    }

    private fun createNotificationChannel() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            val name = "USB Printer Notifications"
            val descriptionText = "Notifications for USB printer state and status"
            val importance = NotificationManager.IMPORTANCE_DEFAULT
            val channel = NotificationChannel(CHANNEL_ID, name, importance).apply {
                description = descriptionText
            }
            val notificationManager: NotificationManager =
                getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager
            notificationManager.createNotificationChannel(channel)
        }
    }

    companion object {
        const val CHANNEL_ID = "usb_printer_channel"
    }
}`
  },
  {
    path: 'app/src/main/java/com/usbprintmanager/app/data/usb/UsbPrinterManager.kt',
    category: 'data',
    content: `package com.usbprintmanager.app.data.usb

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
        return device.deviceClass == UsbConstants.USB_CLASS_PRINTER || device.vendorId == 0x04b8 // Epson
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
            \`package\` = context.packageName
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
        val id = "\${device.vendorId}_\${device.productId}"
        val name = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.L) {
            device.productName ?: "USB Printer (\${device.vendorId}:\${device.productId})"
        } else {
            "USB Printer (\${device.vendorId}:\${device.productId})"
        }
        val manufacturer = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.L) {
            device.manufacturerName ?: "Generic Vendor"
        } else {
            "Generic Vendor"
        }
        val serialNumber = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.L) {
            device.serialNumber ?: "SN-\${device.deviceId}"
        } else {
            "SN-\${device.deviceId}"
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
}`
  },
  {
    path: 'app/src/main/java/com/usbprintmanager/app/data/printing/EscPosDriver.kt',
    category: 'data',
    content: `package com.usbprintmanager.app.data.printing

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
                        if (luminance < 128) { // Black pixel threshold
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
}`
  },
  {
    path: 'app/src/main/java/com/usbprintmanager/app/data/printing/PrintJobQueueManager.kt',
    category: 'data',
    content: `package com.usbprintmanager.app.data.printing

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
                        driver.cutPaper()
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
}`
  },
  {
    path: 'app/src/main/java/com/usbprintmanager/app/data/database/dao/PrinterDao.kt',
    category: 'data',
    content: `package com.usbprintmanager.app.data.database.dao

import androidx.room.Dao
import androidx.room.Insert
import androidx.room.OnConflictStrategy
import androidx.room.Query
import com.usbprintmanager.app.data.database.entity.PrinterEntity
import kotlinx.coroutines.flow.Flow

@Dao
interface PrinterDao {
    @Query("SELECT * FROM printers ORDER BY lastConnected DESC")
    fun getAllPrinters(): Flow<List<PrinterEntity>>

    @Query("SELECT * FROM printers WHERE id = :id LIMIT 1")
    suspend fun getPrinterById(id: String): PrinterEntity?

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insertOrUpdatePrinter(printer: PrinterEntity)

    @Query("UPDATE printers SET lastConnected = :timestamp WHERE id = :id")
    suspend fun updateLastConnected(id: String, timestamp: Long)

    @Query("UPDATE printers SET isDefault = (id = :id)")
    suspend fun setDefaultPrinter(id: String)

    @Query("SELECT * FROM printers WHERE isDefault = 1 LIMIT 1")
    suspend fun getDefaultPrinter(): PrinterEntity?

    @Query("DELETE FROM printers WHERE id = :id")
    suspend fun deletePrinter(id: String)
}`
  },
  {
    path: 'app/src/main/java/com/usbprintmanager/app/domain/usecases/ExportHistoryCsvUseCase.kt',
    category: 'domain',
    content: `package com.usbprintmanager.app.domain.usecases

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
                    writer.write("ID,PrinterID,FileName,PaperSize,Copies,ColorMode,Status,Date\\n")
                    historyList.forEach { h ->
                        writer.write("\${h.id},\\"\${h.printerId}\\",\\"\${h.fileName}\\",\${h.paperSize},\${h.copies},\${h.colorMode},\${h.status},\${h.date}\\n")
                    }
                }
            }
            true
        } catch (e: Exception) {
            e.printStackTrace()
            false
        }
    }
}`
  },
  {
    path: 'app/src/test/java/com/usbprintmanager/app/PrinterRepositoryTest.kt',
    category: 'test',
    content: `package com.usbprintmanager.app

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
import org.mockito.Mockito.\`when\`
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
            name = "Test Thermal",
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
        \`when\`(printerDao.getAllPrinters()).thenReturn(flowOf(listOf(entity)))
        \`when\`(usbPrinterManager.scanAttachedPrinters()).thenReturn(emptyList())

        val result = repository.getAllSavedPrinters().first()

        assertEquals(1, result.size)
        assertEquals("Test Thermal", result[0].name)
        assertEquals(false, result[0].isConnected)
    }
}`
  }
];
