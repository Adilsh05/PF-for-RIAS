package com.parkingfinderapp

import android.app.Application
import com.facebook.react.PackageList
import com.facebook.react.ReactApplication
import com.facebook.react.ReactNativeHost
import com.facebook.react.ReactPackage
import com.facebook.react.defaults.DefaultNewArchitectureEntryPoint
import com.facebook.react.defaults.DefaultReactNativeHost
import com.facebook.soloader.SoLoader
import com.yandex.mapkit.MapKitFactory

class MainApplication : Application(), ReactApplication {

  // В Kotlin ReactApplication требует property reactNativeHost
  override val reactNativeHost: ReactNativeHost = object : DefaultReactNativeHost(this) {

    override fun getUseDeveloperSupport(): Boolean {
      return BuildConfig.DEBUG
    }

    override fun getPackages(): List<ReactPackage> {
      // автоматическая генерация списка пакетов
      return PackageList(this).packages
    }

    override fun getJSMainModuleName(): String {
      return "index"
    }

    // НЕ переопределяем isNewArchEnabled/isHermesEnabled,
    // чтобы избежать ошибок, если их сигнатуры отличаются по версии RN
  }

  override fun onCreate() {
    super.onCreate()

    // Инициализация Яндекс.Карт
      MapKitFactory.setApiKey("73f50ad7-9b5d-4f52-a616-6317e894c3e1")
    MapKitFactory.initialize(this)

    SoLoader.init(this, /* native exopackage */ false)

    // Проверяем флаг новой архитектуры (флаг должен быть в BuildConfig)
    if (BuildConfig.IS_NEW_ARCH_ENABLED) {
      DefaultNewArchitectureEntryPoint.load()
    }
  }
}
