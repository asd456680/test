import { Component } from '@angular/core';

import { Platform } from '@ionic/angular';
import { SplashScreen } from '@ionic-native/splash-screen/ngx';
import { StatusBar } from '@ionic-native/status-bar/ngx';

import { AdMob, BannerAd } from 'admob-plus-cordova';
import { environment } from '../environments/environment';

@Component({
  selector: 'app-root',
  templateUrl: 'app.component.html'
})
export class AppComponent {

  constructor(
    private platform: Platform,
    private splashScreen: SplashScreen,
    private statusBar: StatusBar,
    private admob: AdMob,
  ) {
    this.initializeApp();
  }

  initializeApp() {
    this.platform.ready().then(() => {
      this.statusBar.styleDefault();
      this.splashScreen.hide();
      this.initAdMob().catch(() => {});
    });
  }

  async initAdMob() {
    // iOS 14+ 請求 ATT 追蹤授權
    if (this.platform.is('ios')) {
      await this.admob.requestTrackingAuthorization().catch(() => {});
    }

    // 初始化 SDK
    await this.admob.start();

    const adUnitId = environment.admob.bannerIos;

    const bannerAd = new BannerAd({
      adUnitId: adUnitId,
      position: 'bottom',
    });

    await bannerAd.show();
  }
}
