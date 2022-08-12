import { Component, OnInit, ViewChild } from '@angular/core';
import { Observable } from 'rxjs/Observable';
import { NavController } from '@ionic/angular';

import { AngularFireDatabase } from '@angular/fire/database';
import { AngularFireAuth } from 'angularfire2/auth';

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


@Component({
  selector: 'app-store',
  templateUrl: './store.page.html',
  styleUrls: ['./store.page.scss'],
})
export class StorePage implements OnInit {
  url = 'http://www.freeshops.co:3000';


  userId;
  storeId;
  status;
  identity;
  pageEncrypt: Boolean;
  shopName = "店名";

  constructor(public navCtrl: NavController,
    public alertController: AlertController, public toastController: ToastController,
    private afDB: AngularFireDatabase, public afAuth: AngularFireAuth,
    private router: Router, private route: ActivatedRoute,
    public actionSheetController: ActionSheetController, private navStorage: NativeStorage,
    private http: HTTP, private httpClient: HttpClient, public loading: LoadingController,
    public platform: Platform, private appVersion: AppVersion, private iab: InAppBrowser
    , private push: Push

  ) { }

  subscription;
  async ngOnInit() {
    console.log('ngOnInit');
    await this.onEnter();
    this.subscription = this.router.events.subscribe((event) => {
      if (event instanceof NavigationEnd && event.url === '/tabs/(store:store)') {
        this.onEnter();
      }
    });
  }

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
            });
          this.appVersion.getVersionNumber().then(value => {//比對version
            this.version = value;
          });          //============================================
          //this.checkPageEncrypt();
          //============================================
        }, error => {
          console.log(error);
            /*this.storeId = 'store111';
          this.userId = 'store111';
          this.identity = 'store';
          this.fetchURL('get', this.url + '/shopInfo/2/' + this.storeId, {})
            .then(data => {
              console.log(data);
              this.shopName = data[0]['shopName'];
            });
         // this.getDeviceToken();
          //   */  this.router.navigateByUrl('/login'); console.log('goToLogin');
        });
    });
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
          .then(res => { this.presentToast('已刪除此設備'); })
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
  fetchURL(method, path, body) {
    return new Promise<object>((resolve, reject) => {
      var headers = { 'Content-Type': 'application/x-www-form-urlencoded', 'charset': 'utf-8' };
      if (method == 'get') {
        //this.http.get(path, {}, headers).then(res => {resolve(res.data);}).catch(e => {
        this.http_client('get', path, body)
          .then(res => {
            resolve(res);
          }).catch(e => { alert('getURL' + path); reject(); console.log('httpClient_error', e); });
        //   });
      } else if (method == 'post') {
        //this.http.post(path, body, headers).then(res => {resolve(res.data);}).catch(e => {
        this.http_client('post', path, body)
          .then(res => {
            resolve(res);
          }).catch(e => { alert('postURL' + path); reject(); console.log('httpClient_error', e); });
        //  });
      } else if (method == 'patch') {
        //this.http.patch(path, body, headers).then(res => {resolve(res.data);}).catch(e => {
        this.http_client('patch', path, body)
          .then(res => {
            resolve(res);
          }).catch(e => { alert('patchURL' + path); reject(); console.log('httpClient_error', e); });
        //   });
      } else if (method == 'delete') {
        //this.http.delete(path, {}, headers).then(res => {resolve(res.data);}).catch(e => {
        this.http_client('delete', path, {})
          .then(res => {
            resolve(res);
          }).catch(e => { alert('deleteURL' + path); reject(); console.log('httpClient_error', e); });
        //   });
      } else { alert('method不屬於其中'); }
    });
  }
  //====================================http_client====================================================

  http_client(method: string, path: string, body: Object) {
    var option = { headers: new HttpHeaders({ 'Content-Type': 'application/json' }) };
    var proxy = '';//'https://cors-anywhere.herokuapp.com/';
    if (method == 'get') {
      return new Promise<Object>((resolve, reject) => {
        try {
          this.httpClient.get(proxy + path)
            .map(res => {
              resolve(res);
            }).subscribe(res => { });
        } catch (error) { console.log('httpClient_error', error); reject(error); }
      });
    } else if (method == 'post') {
      return new Promise<Object>((resolve, reject) => {
        try {
          this.httpClient.post(proxy + path, body, option)
            .map(res => {
              resolve(res);
            }).subscribe(res => { });
        } catch (error) { console.log('httpClient_error', error); reject(error); }
      });
    } else if (method == 'patch') {
      return new Promise<Object>((resolve, reject) => {
        try {
          this.httpClient.patch(proxy + path, body, option)
            .map(res => {
              resolve(res);
            }).subscribe(res => { });
        } catch (error) { console.log('httpClient_error', error); reject(error); }
      });
    } else if (method == 'delete') {
      return new Promise<Object>((resolve, reject) => {
        try {
          this.httpClient.delete(proxy + path, option)
            .map(res => {
              resolve(res);
            }).subscribe(res => { });
        } catch (error) { console.log('httpClient_error', error); reject(error); }
      });
    } else {

    }
  }

}/*checkPageEncrypt() {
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

