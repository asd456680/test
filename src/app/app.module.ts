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
//import { Firebase } from '@ionic-native/firebase';
//import * as firebase from 'firebase';
// import { AngularFireModule } from '@angular/fire';
// import { AngularFireAuthModule, AngularFireAuth } from '@angular/fire/auth'; //angularfire2/auth';
// import { AngularFireDatabaseModule, AngularFireDatabase } from '@angular/fire/database'; //'angularfire2/database';
// import { AngularFireStorageModule, AngularFireStorage } from '@angular/fire/storage';

import { NgxQRCodeModule } from 'ngx-qrcode2';
import { ImagePicker } from '@ionic-native/image-picker/ngx';
import { Crop } from '@ionic-native/crop/ngx';
import { File } from '@ionic-native/file/ngx';
import { LocalNotifications } from '@ionic-native/local-notifications/ngx';

import { HTTP } from '@ionic-native/http/ngx';
import { HttpClientModule } from '@angular/common/http';

import { Clipboard } from '@ionic-native/clipboard/ngx';
//import { FetchService } from './fetch.service';
import { InAppBrowser } from '@ionic-native/in-app-browser/ngx';
//import { FCM } from '@ionic-native/fcm/ngx';
//import { Firebase } from '@ionic-native/firebase/ngx';
import { Push } from '@ionic-native/push/ngx';
import { AppVersion } from '@ionic-native/app-version/ngx';
// import { AdMobFree, AdMobFreeBannerConfig } from '@ionic-native/admob-free/ngx';
import { BluetoothSerial } from '@ionic-native/bluetooth-serial/ngx';
import { BLE } from '@ionic-native/ble/ngx';

import { NativeAudio } from '@ionic-native/native-audio/ngx';


// const firebaseConfig = {
//   apiKey: "AIzaSyAXOeJ6BmrhGINXNOLK4E5YkJ1lG-Bgr0k",
//   authDomain: "easypos-app.firebaseapp.com",
//   databaseURL: "https://easypos-app.firebaseio.com",
//   projectId: "easypos-app",
//   storageBucket: "easypos-app.appspot.com",
//   messagingSenderId: "513261524052",
//   appId: "1:513261524052:web:b32afc4b6fa7476c2609c1"
// };

@NgModule({
  declarations: [AppComponent],
  entryComponents: [],
  imports: [
    BrowserModule,
    IonicModule.forRoot(),
    AppRoutingModule,
    // AngularFireAuthModule,
    // AngularFireDatabaseModule,
    // AngularFireStorageModule,
    // AngularFireModule.initializeApp(firebaseConfig),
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
    ImagePicker, Crop,
    File,
    LocalNotifications,
    //FCM,
    //Firebase,
    Push,
    BLE,
    Clipboard,
    //FetchService,
    InAppBrowser,
    AppVersion,//AdMobFree,
    BluetoothSerial,
    NativeAudio,
    { provide: RouteReuseStrategy, useClass: IonicRouteStrategy }
  ],
  bootstrap: [AppComponent]
})
export class AppModule { }