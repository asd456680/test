// [Bug #2] 移除所有 Firebase / AngularFire / AdMobFree 相關廢棄 import 和設定
// [Bug #8] 移除大量被 comment 掉的無用 import
import { AppComponent } from './app.component';
import { AppRoutingModule } from './app-routing.module';
import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { RouteReuseStrategy } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { IonicStorageModule } from '@ionic/storage';
import { IonicModule, IonicRouteStrategy } from '@ionic/angular';
import { SplashScreen } from '@ionic-native/splash-screen/ngx';
import { StatusBar } from '@ionic-native/status-bar/ngx';
import { NativeStorage } from '@ionic-native/native-storage/ngx';

import { NgxQRCodeModule } from 'ngx-qrcode2';
import { ImagePicker } from '@ionic-native/image-picker/ngx';
import { Crop } from '@ionic-native/crop/ngx';
import { File } from '@ionic-native/file/ngx';
import { LocalNotifications } from '@ionic-native/local-notifications/ngx';

import { HTTP } from '@ionic-native/http/ngx';
import { HttpClientModule } from '@angular/common/http';

import { Clipboard } from '@ionic-native/clipboard/ngx';
import { InAppBrowser } from '@ionic-native/in-app-browser/ngx';
import { Push } from '@ionic-native/push/ngx';
import { AppVersion } from '@ionic-native/app-version/ngx';
import { BluetoothSerial } from '@ionic-native/bluetooth-serial/ngx';
import { BLE } from '@ionic-native/ble/ngx';
import { NativeAudio } from '@ionic-native/native-audio/ngx';
import { AdMob } from 'admob-plus-cordova'; // AdMob Plus 廣告服務

@NgModule({
  declarations: [AppComponent],
  entryComponents: [],
  imports: [
    BrowserModule,
    IonicModule.forRoot(),
    AppRoutingModule,
    IonicStorageModule.forRoot(),
    FormsModule,
    NgxQRCodeModule,
    HttpClientModule
  ],
  providers: [
    HTTP,
    StatusBar,
    SplashScreen,
    NativeStorage,
    ImagePicker,
    Crop,
    File,
    LocalNotifications,
    Push,
    BLE,
    Clipboard,
    InAppBrowser,
    AppVersion,
    BluetoothSerial,
    NativeAudio,
    AdMob, // AdMob Plus
    { provide: RouteReuseStrategy, useClass: IonicRouteStrategy }
  ],
  bootstrap: [AppComponent]
})
export class AppModule { }
