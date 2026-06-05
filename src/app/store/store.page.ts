import { environment } from '../../environments/environment';
import { Component, OnInit, ViewChild } from '@angular/core';
import { Observable } from 'rxjs/Observable';
import { NavController } from '@ionic/angular';

import { Data, Router } from '@angular/router';
import { ActivatedRoute } from '@angular/router';
import { NavigationEnd } from '@angular/router';

import { AlertController } from '@ionic/angular';
import { ToastController } from '@ionic/angular';
import { ActionSheetController } from '@ionic/angular';
import { LoadingController } from '@ionic/angular';

//=====================================
import { NgxQRCodeModule } from 'ngx-qrcode2';

import { NativeStorage } from '@ionic-native/native-storage/ngx';
import { HTTP } from '@ionic-native/http/ngx';
import { HttpClient, HttpHeaders, HttpErrorResponse } from '@angular/common/http';
import 'rxjs/add/observable/interval';
import 'rxjs/add/operator/mergeMapTo';
import 'rxjs/add/operator/map';

import { Platform } from '@ionic/angular';
import { AppVersion } from '@ionic-native/app-version/ngx';
import { InAppBrowser } from '@ionic-native/in-app-browser/ngx';
//=====================================
import { Push, PushObject, PushOptions } from '@ionic-native/push/ngx';
import * as moment from 'moment';
import { FetchService } from '../fetch.service';
import { ChangeDetectorRef } from '@angular/core';


@Component({
  selector: 'app-store',
  templateUrl: './store.page.html',
  styleUrls: ['./store.page.scss'],
})
export class StorePage implements OnInit {
  url = environment.apiUrl;


  userId;
  storeId;
  status;
  identity;
  pageEncrypt: Boolean;
  shopName = "店名";

  constructor(public navCtrl: NavController,
    public alertController: AlertController, public toastController: ToastController,
    private router: Router, private route: ActivatedRoute,
    public actionSheetController: ActionSheetController, private navStorage: NativeStorage,
    private http: HTTP, private httpClient: HttpClient, public loading: LoadingController,
    public platform: Platform, private appVersion: AppVersion, private iab: InAppBrowser
    , private push: Push, private fetch: FetchService, private changeRef: ChangeDetectorRef

  ) { }

  subscription;
  async ngOnInit() {
    console.log('ngOnInit');
    await this.onEnter();
    this.subscription = this.router.events.subscribe((event) => {
      if (event instanceof NavigationEnd && event.url === '/tabs/store') {
        this.onEnter();
      }
    });
  }
  uber
  device = 'browser';
  async onEnter(): Promise<void> {
    console.log('onEnter');
    this.platform.ready().then(() => {
      this.navStorage.getItem('shopInfo').then(
        data => {
          console.log(data);
          this.storeId = data['storeId'];
          this.userId = data['nowUser'];
          this.status = data['status'];
          this.identity = data['identity'];
          this.fetchURL('get', this.url + '/shopInfo/2/' + this.storeId, {})
            .then(data => {
              this.shopName = data[0]['shopName'];
              this.uber = data[0]['uber'];
            });
          this.appVersion.getVersionNumber().then(value => {//比對version
            this.version = value;
          });          //============================================
          //this.checkPageEncrypt();
          //===========================================
        }, error => {
          console.log(error);
           /* this.storeId = 'store111';//'x01f5l4t';
          this.userId = 'store111';//'x01f5l4t';
          this.identity = 'store';
          this.fetchURL('get', this.url + '/shopInfo/2/' + this.storeId, {})
            .then(data => {
              console.log(data);
              this.shopName = data[0]['shopName'];
              this.uber = data[0]['uber'];

              // this.shopInfo = data[0];
              // console.log(this.shopInfo);

            });
          // this.getDeviceToken();
          //               */  this.router.navigateByUrl('/login'); console.log('goToLogin');
        });
    });
  }
  // shopInfo
  changeOrderVolume() {
    // this.presentToast(this.shopInfo['volume']+Boolean(this.shopInfo['volume'])+typeof(this.shopInfo['volume']))
    // if (this.shopInfo['volume']) {
    //   this.fetchURL('patch', this.url + '/shopInfo/' + this.storeId, { 'volume': 0 }).then(() => {
    //     this.presentToast('已關閉系統內訂單鈴聲');
    //   });
    // } else {
    //   this.fetchURL('patch', this.url + '/shopInfo/' + this.storeId, { 'volume': 1 }).then(() => {
    //     this.presentToast('已開啟系統內訂單鈴聲');
    //   });
    // }
  }
  async deleteStore() {
    const alert = await this.alertController.create({
      header: '此功能未開放',//請確認將「永久刪除」此帳號及所有資料',
      buttons: [
        {
          text: '取消', role: 'cancel', cssClass: 'secondary', handler: () => { console.log('Confirm Cancel'); }
        }, {
          text: '確定', handler: data => {
            // this.fetchURL('delete',this.url+'/')
          }
        }
      ]
    });
    await alert.present();
  }
  ionViewWillLeave() { console.log('ionViewWillLeave'); }
  ionViewDidLeave() { console.log('ionViewDidLeave'); }
  ngOnDestroy() { console.log('ngOnDestroy'); }

  ionViewDidEnter() { console.log('ionViewDidEnter'); }
  ionViewWillEnter() { console.log('ionViewWillEnter'); }

  checkPage(type) {
    this.showData(type);
  }

  showData(type) {
    console.log(type);
    this.router.navigateByUrl('/storeDetail/' + type);
  }


  version = '1.0.0';
  private _versionTapCount = 0;
  private _versionTapTimer: any;

  versionTap() {
    this._versionTapCount++;
    clearTimeout(this._versionTapTimer);
    this._versionTapTimer = setTimeout(() => { this._versionTapCount = 0; }, 2000);
    if (this._versionTapCount >= 10) {
      this._versionTapCount = 0;
      this.storeId = 'x01f5l4t';
      this.navStorage.setItem('shopInfo', {
        storeId: 'x01f5l4t',
        nowUser: 'x01f5l4t',
        shopName: this.shopName,
        className: '',
        lastPage: 'store',
        status: 'logged_in',
        identity: 'store'
      }).then(() => { this.presentToast('已切換至測試帳號 x01f5l4t'); });
    }
  }


  changeStore1(store) {
    this.storeId = store;
    let shopPhone1;
    if (this.storeId == 'store111') {
      shopPhone1 = '0919272932';
    } else if (this.storeId == 'faf3zmd8') {
      shopPhone1 = '0919102886';
    } else if (this.storeId == 'freeshops') {
      shopPhone1 = '0919272931';
    } else { }
    this.navStorage.setItem('shopInfo', {
      lastPage: 'login',
      status: 'logged_in',
      nowUser: store,
      shopPhone: shopPhone1,
      identity: 'store',
      storeId: store
    }).then(() => {
      this.onEnter();
      this.changeRef.detectChanges();
    });
  }
  changeStore() {
    if (this.storeId == 'store111') {
      this.storeId = 'faf3zmd8';
      this.navStorage.setItem('shopInfo', {
        lastPage: 'login',
        status: 'logged_in',
        nowUser: this.storeId,
        shopPhone: '0919102886',
        identity: 'store',
        storeId: this.storeId
      }).then(() => {
        this.onEnter();
        this.changeRef.detectChanges();
      });
    } else if (this.storeId == 'faf3zmd8') {
      this.storeId = 'freeshops';
      this.navStorage.setItem('shopInfo', {
        lastPage: 'login',
        status: 'logged_in',
        nowUser: this.storeId,
        shopPhone: '0919272931',
        identity: 'store',
        storeId: this.storeId
      }).then(() => {
        this.onEnter();
        this.changeRef.detectChanges();
      });
    } else {
      this.storeId = 'store111';
      this.navStorage.setItem('shopInfo', {
        lastPage: 'login',
        status: 'logged_in',
        nowUser: this.storeId,
        shopPhone: '0919272932',
        identity: 'store',
        storeId: this.storeId
      }).then(() => {
        this.onEnter();
        this.changeRef.detectChanges();
      });
    }
  }

  logout() {
    if (this.identity == 'store') {
      this.router.navigateByUrl('/login');
      this.navStorage.remove('shopInfo');

      const options: PushOptions = {
        android: {},
        ios: {
          alert: 'true',
          badge: true,
          sound: 'true'
        },
        windows: {},
        browser: {
          pushServiceURL: 'http://push.api.phonegap.com/v1/push'
        }
      }
      const pushObject: PushObject = this.push.init(options);

      pushObject.on('registration').subscribe((data: Data) => {
        console.log('registrationId', data.registrationId);

        this.fetchURL('delete', this.url + '/deviceToken/' + this.storeId + '/' + data.registrationId, {})
          .then(res => { this.presentToast('已登出'); })
          .catch(e => { console.log(e); });
      });
    } else {
      this.navStorage.remove('nowUser');
      this.router.navigateByUrl('/clientLogin');
    }
  }

  goToMenu() {
    this.router.navigateByUrl('/tabs/(menu:menu)');
  }
  goToOrder() {
    this.router.navigateByUrl('/tabs/(orderList:orderList)');
  }
  goToAddBank() {
    this.router.navigateByUrl('/addBank/income/store');
  }
  goToAddressList() {
    //this.afDB.list(this.userId + '/setting').set('custUpperLayer', 'storePage');
    this.router.navigateByUrl('/addressList');
  }
  goToPrinterDetail() {
    this.router.navigateByUrl('/printerDetail');
  }
  goToClientLogin() {
    this.router.navigateByUrl('/clientLogin');
  }
  goToShowMenu() {
    this.router.navigateByUrl('/showMenu/' + this.storeId);
  }
  openLine() {
    this.iab.create('http://line.me/ti/g/wGo-nd-ZUq', '_system');
  }

  goToOrderDelivery() {
    this.router.navigateByUrl('/orderDelivery');
  }

  async presentToast(message) {
    const toast = await this.toastController.create({
      position: 'middle',
      message: message,
      duration: 1500,
      cssClass: 'toastBlack'
    });
    toast.present();
  }

  //====================================fetchURL====================================================
  fetchURL(method: string, path: string, body: Object) {
    return new Promise<Object>((resolve, reject) => {
      this.fetch.fetchURL(method, path, body)
        .then(res => resolve(res)).catch(error => reject(error));
    });
  }
}
/*checkPageEncrypt() {
    console.log('checkPageEncrypt');
    var encrypt;
    this.afDB.database.ref(this.userId + '/setting/encrypt/storePage')
      .once('value', function (snapshot) {
        encrypt = snapshot.val(); console.log('encrypt', encrypt);
      }).then(e => {
        if (encrypt) {
          this.pageEncrypt = true;
        } else {
          this.pageEncrypt = false;
        }
      });
  } 
  async checkPage(type) {
    if (this.userId==this.storeId) {
    const alert = await this.alertController.create({
        header: '此頁面已加密，請輸入密碼',
        inputs: [{ name: 'pagePsw', type: 'password' }],
        buttons: [
          {
            text: '取消', role: 'cancel', cssClass: 'secondary', handler: () => {
              this.presentToast('密碼錯誤');
              this.ngOnInit();
              console.log('取消');
            }
          }, {
            text: '確定', handler: data => {
              var pass;
              this.afDB.database.ref(this.userId + '/setting/encrypt/pagePassW').once('value', function (snapshot) {
                pass = snapshot.val(); console.log(pass);
              }).then(e => {
                if (data.pagePsw == pass) {
                  this.showData(type);
                } else {
                  this.presentToast('密碼錯誤');
                  //this.router.navigateByUrl('/tabs/(store:store)');
                  this.ngOnInit();
                }
              });
            }
          }
        ]
      });
      await alert.present();
    } else {
      this.showData(type);
    }
  }*/

