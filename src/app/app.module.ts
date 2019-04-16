import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { RouteReuseStrategy } from '@angular/router';

import { IonicModule, IonicRouteStrategy } from '@ionic/angular';
import { SplashScreen } from '@ionic-native/splash-screen/ngx';
import { StatusBar } from '@ionic-native/status-bar/ngx';
import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';
import { IonicStorageModule } from '@ionic/storage';
import { NativeStorage } from '@ionic-native/native-storage/ngx';
import { FormsModule } from '@angular/forms';


import { HttpModule } from '@angular/http';
import { AngularFireDatabaseModule, AngularFireDatabase } from 'angularfire2/database';
import { AngularFireModule } from 'angularfire2';
import { Firebase } from '@ionic-native/firebase';
import * as firebase from 'firebase';

import { AngularFireAuthModule, AngularFireAuth } from 'angularfire2/auth';


import { NgxQRCodeModule } from 'ngx-qrcode2';



const firebaseConfig = {
  apiKey: "AIzaSyAXOeJ6BmrhGINXNOLK4E5YkJ1lG-Bgr0k",
  authDomain: "easypos-app.firebaseapp.com",
  databaseURL: "https://easypos-app.firebaseio.com",
  projectId: "easypos-app",
  storageBucket: "easypos-app.appspot.com",
  messagingSenderId: "513261524052"
};

@NgModule({
  declarations: [AppComponent],
  entryComponents: [],
  imports: [
    BrowserModule,
    IonicModule.forRoot(),
    AppRoutingModule,
    HttpModule,
    AngularFireDatabaseModule,
    AngularFireAuthModule,
    AngularFireModule.initializeApp(firebaseConfig),
    IonicStorageModule.forRoot(),
    FormsModule,
    NgxQRCodeModule
  ],
  providers: [
    StatusBar,
    SplashScreen,
    NativeStorage,
    AngularFireDatabase,
    { provide: RouteReuseStrategy, useClass: IonicRouteStrategy }
  ],
  bootstrap: [AppComponent]
})
export class AppModule { }