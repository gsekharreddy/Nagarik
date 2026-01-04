import java.util.Properties
import java.io.FileInputStream //  FIXED: Added import to avoid 'java' keyword conflict

plugins {
    alias(libs.plugins.android.application)
    id("com.google.gms.google-services")
}

// Load local.properties
val localProperties = Properties()
val localPropertiesFile = rootProject.file("local.properties")
if (localPropertiesFile.exists()) {
    // 💀 FIXED: Now using FileInputStream directly without 'java.' prefix
    localProperties.load(FileInputStream(localPropertiesFile))
}

android {
    namespace = "com.example.nagarik"
    compileSdk = 36

    defaultConfig {
        applicationId = "com.example.nagarik"
        minSdk = 24
        targetSdk = 34
        versionCode = 1
        versionName = "1.0"

        testInstrumentationRunner = "androidx.test.runner.AndroidJUnitRunner"

        // Inject keys into BuildConfig
        val cloudName = localProperties.getProperty("CLOUDINARY_CLOUD_NAME") ?: ""
        val apiKey = localProperties.getProperty("CLOUDINARY_API_KEY") ?: ""
        val apiSecret = localProperties.getProperty("CLOUDINARY_API_SECRET") ?: ""

        buildConfigField("String", "CLOUDINARY_CLOUD_NAME", "\"$cloudName\"")
        buildConfigField("String", "CLOUDINARY_API_KEY", "\"$apiKey\"")
        buildConfigField("String", "CLOUDINARY_API_SECRET", "\"$apiSecret\"")
    }

    buildFeatures {
        viewBinding = true
        buildConfig = true
    }

    buildTypes {
        release {
            isMinifyEnabled = false
            proguardFiles(
                getDefaultProguardFile("proguard-android-optimize.txt"),
                "proguard-rules.pro"
            )
        }
    }
    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_11
        targetCompatibility = JavaVersion.VERSION_11
    }
}

dependencies {
    implementation(libs.appcompat)
    implementation(libs.material)
    implementation(libs.activity)
    implementation(libs.constraintlayout)
    implementation("com.google.android.gms:play-services-location:21.0.1")

    // Firebase
    implementation(platform("com.google.firebase:firebase-bom:33.1.2"))
    implementation("com.google.firebase:firebase-auth")
    implementation("com.google.firebase:firebase-database")
    implementation("com.github.bumptech.glide:glide:4.16.0")

    // Cloudinary
    implementation("com.cloudinary:cloudinary-android:2.3.1")

    testImplementation(libs.junit)
    androidTestImplementation(libs.ext.junit)
    androidTestImplementation(libs.espresso.core)
}