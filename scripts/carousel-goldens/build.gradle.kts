plugins {
    kotlin("jvm") version "2.4.0"
    application
}

kotlin { jvmToolchain(21) }

dependencies {
    // Strategy.kt keeps its shift points in a FloatList. The rest of Compose that the copied files
    // use is stood in for by ComposeCompat.kt.
    implementation("androidx.collection:collection:1.5.0")
}

application { mainClass.set("MainKt") }

tasks.named<JavaExec>("run") {
    // The goldens land next to the TypeScript they test.
    workingDir = rootDir
    args = listOf("../../packages/core/src/carousel/__goldens__")
}
