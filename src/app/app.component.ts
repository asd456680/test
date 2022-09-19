import { Component } from '@angular/core';

import { Platform } from '@ionic/angular';
import { SplashScreen } from '@ionic-native/splash-screen/ngx';
import { StatusBar } from '@ionic-native/status-bar/ngx';
// import { AdMobFree, AdMobFreeBannerConfig } from '@ionic-native/admob-free/ngx';

@Component({
  selector: 'app-root',
  templateUrl: 'app.component.html'
})

export class AppComponent {
  constructor(
    private platform: Platform,
    private splashScreen: SplashScreen,
    private statusBar: StatusBar//, private admobFree: AdMobFree
  ) {
    this.initializeApp();
  }

  initializeApp() {
    this.platform.ready().then(() => {
      this.statusBar.styleDefault();
      this.splashScreen.hide(); 
      // this.showAdmobBannerAds();
    });
  }
  // showAdmobBannerAds() {
  //   const bannerConfig: AdMobFreeBannerConfig = {
  //     id: 'ca-app-pub-5419899923420985~1248308657',
  //     isTesting: true,
  //     autoShow: true
  //   };
  //   this.admobFree.banner.config(bannerConfig);

  //   this.admobFree.banner.prepare()
  //     .then(() => {
  //       this.admobFree.banner.show()
  //       // banner Ad is ready
  //       // if we set autoShow to false, then we will need to call the show method here
  //     })
  //     .catch(e => console.log(e));
  // }
}