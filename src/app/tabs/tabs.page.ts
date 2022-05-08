import { Component, ViewChild, AfterViewInit, ElementRef, OnInit } from '@angular/core';

import { Tabs, Tab } from '@ionic/angular';

import { Observable } from 'rxjs/Observable';
import * as moment from 'moment';

//=================================================
import { NavController } from '@ionic/angular';
import { ToastController } from '@ionic/angular';
import { AlertController } from '@ionic/angular';
import { LocalNotifications } from '@ionic-native/local-notifications/ngx';

import { Data, Router } from '@angular/router';
import { ActivatedRoute } from '@angular/router';

import { MenuPage } from '../menu/menu.page';
import { OrderListPage } from '../order-list/order-list.page';
import { ReportPage } from '../report/report.page';
import { StorePage } from '../store/store.page';


import { LoadingController } from '@ionic/angular';
import { NativeStorage } from '@ionic-native/native-storage/ngx';
import { HTTP } from '@ionic-native/http/ngx';
import { HttpClient, HttpHeaders, HttpErrorResponse } from '@angular/common/http';
import 'rxjs/add/observable/interval';
import 'rxjs/add/operator/mergeMapTo';
import 'rxjs/add/operator/map';

import { format, resolve } from 'url';
import { rejects } from 'assert';
import { ChangeDetectorRef } from '@angular/core'
import { Platform } from '@ionic/angular';
import { AppVersion } from '@ionic-native/app-version/ngx';
import { InAppBrowser } from '@ionic-native/in-app-browser/ngx';
import { Push, PushObject, PushOptions } from '@ionic-native/push/ngx';
import { promise } from 'selenium-webdriver';


@Component({
  selector: 'app-tabs',
  templateUrl: 'tabs.page.html',
  styleUrls: ['tabs.page.scss']
})



export class TabsPage implements OnInit {

  constructor(
    public alertController: AlertController, public toastController: ToastController, private localNotifications: LocalNotifications,
    private router: Router, private route: ActivatedRoute, public navCtrl: NavController,
    private navStorage: NativeStorage,
    private http: HTTP, private httpClient: HttpClient, public loading: LoadingController,
    private changeRef: ChangeDetectorRef// this.changeRef.detectChanges();
    , public platform: Platform, private appVersion: AppVersion, private iab: InAppBrowser
    , private push: Push

  ) { }
  url = 'http://www.freeshops.co:3000';

  //userId;
  nowUser;
  orderList;

  identity;
  showLabel1;
  showUrl1;
  showIcon1;
  showLabel2;
  showUrl2;
  showIcon2;
  showLabel3;
  showUrl3;
  showIcon3;

  @ViewChild(Tabs) tabs: Tabs;
  @ViewChild('orderList') orderListTab: ElementRef;
  ngOnInit() {
    // this.platform.ready().then(() => {
    //   this.check_shopInfo();
    // });
    console.log('tabs_ngOnInit');
  }
  ngAfterViewInit() {
    // this.platform.ready().then(() => {
    //   this.check_shopInfo();
    // });
    console.log('tabs_ngAfterViewInit');
  }
  ionViewWillEnter() {
    this.platform.ready().then(() => {
      this.check_shopInfo();
    });
    console.log('tabs_ionViewWillEnter');
    //手機 safari    iphone,ios,phablet,cordova,mobile,hybrid
    //app           iphone,ios,cordova,mobile,hybrid
    //電腦版 chrome  cordova,desktop,hybrid
    //電腦版 safari  tablet,desktop
    console.log('this.platform= ', this.platform.platforms());
    if (this.platform.is('ios')) {
      // this.appVersion.getAppName().then(value => { console.log('appname', value); });
      // this.appVersion.getPackageName().then(value => { console.log('PackageName', value); });
      // this.appVersion.getVersionCode().then(value => { console.log('versioncode', value); });

    }

  }

  async updataApp(msg) {
    const alert = await this.alertController.create({
      header: msg,//message: msg, subHeader: msg,
      buttons: [
        {
          text: '前往更新', role: 'cancel', cssClass: 'secondary', handler: () => {
            //console.log(this.orderList);
            const browser = this.iab.create('https://apps.apple.com/tw/app/%E5%BF%AB%E9%80%9F%E9%BB%9E%E9%A4%90/id1590713181');
            browser.on('loadstop').subscribe(event => {
              browser.insertCSS({ code: "body{color: red;" });
              console.log(event);
            });
          }
        }
      ]
    });
    await alert.present();

  }
  showNotification() {
    this.localNotifications.schedule({
      id: 1,
      text: '新接單_tabs',
      sound: 'bubble1.caf',
      data: { secret: 'key_data' }
    });
  }

  setBadge(count: number) {
    console.log('setBadge', count, this.orderListTab['badge']);
    if (count) {
      this.orderListTab['badge'] = 'N';
      //this.showNotification();
      this.changeRef.detectChanges();
    } else {
      this.orderListTab['badge'] = null;
      this.changeRef.detectChanges();
    }
  }

  checkOrder() {
    /*
    setInterval(() => {
      this.fetchURL('get', this.url + '/orderList/countStatus/' + this.nowUser + '/new', {})
        .then(data => {//console.log(data[0]['count(*)']);
          if (data[0]['count(*)']) {
            alert('有新接單！請至接單管理');
          } else {  }
        }).catch(e => { });
    }, 60000);
    */
    this.fetchURL('get', this.url + '/orderList/countStatus/' + this.nowUser + '/new', {})
      .then(res => {
        this.setBadge(res[0]['count(*)']);
      }).catch(e => { console.log('httpClient_error', e); });
  }

  selectTabPage(tab, tabs) {
    console.log('selectTabPage', tab['label'], tab['badge']);
    if (tab['label'] == '接單') {
      tab['badge'] = null;
    } else if (tab['label'] == '菜單') {
      //MenuPage.prototype.ngOnInit();
    } else if (tab['label'] == '財報') {
      //ReportPage.prototype.ngOnInit();
    } else if (tab['label'] == '帳戶') {
      //StorePage.prototype.ngOnInit();
    } else { }

  }


  checkLogin() {
    function userIDRandom() {
      var characters = "0123456789abcdefghijklmnopqrstuvwxyz"
      var passwordlength = 8
      var password = ""
      var n = 0
      var randomnumber = 0
      while (n < passwordlength) {
        n++
        randomnumber = Math.floor(characters.length * Math.random());
        password += characters.substring(randomnumber, randomnumber + 1)
      }//alert(password);
      return password;
    }
    return new Promise<string>((resolve, reject) => {
      this.navStorage.getItem('shopInfo')
        .then(nowUser => {
          //alert('tabs'+JSON.stringify(nowUser));
          //this.nowUser = nowUser;
          if (nowUser['nowUser']) {
            this.fetchURL('get', this.url + '/checkId/' + nowUser['nowUser'], {}).then(owerId => {//alert('已註冊' + nowUser['nowUser'] + JSON.stringify(owerId));
              if (owerId[0]['identity'] == 'store') {
                resolve(nowUser);
              } else {
                alert('請以商家帳號重新登入');
                this.router.navigateByUrl('/login');
              }
            }).catch(e => {//alert('請關閉頁面或重新整理');alert('未註冊' + data[0]['count(*)']);//alert('false data[count0]');
              //reject(userIDRandom());
              alert('無此用戶，請重新註冊');
              this.router.navigateByUrl('/login');
            });
          } else {//alert('false nowUser[nowUser]');
            //reject(userIDRandom());
            alert('未登入，請重新登入1');
            this.router.navigateByUrl('/login');
          }
        }, error => { //無資料//alert('checkLogin > nowUser> 無資料' + JSON.stringify(error));
          this.presentToast('網路不穩，正在為你加速！');
          this.fetchURL('get', this.url + '/checkId/' + this.nowUser, {}).then(owerId => {//alert('已註冊' + nowUser['nowUser'] + JSON.stringify(owerId));
            if (owerId[0]['identity'] == 'store') {
              resolve(this.nowUser);
            } else {
              alert('請以商家帳號重新登入');
              this.router.navigateByUrl('/login');
            }
          }).catch(e => {//alert('請關閉頁面或重新整理');alert('未註冊' + data[0]['count(*)']);//alert('false data[count0]');
            //reject(userIDRandom());
            alert('無此用戶，請重新註冊');
            this.router.navigateByUrl('/login');
          });
          //alert('未登入_error_tab');
          //reject(userIDRandom());
        });
    });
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
  check_shopInfo() {
    this.checkLogin().then(nowUser => {      //identity==store
      //alert('tabs'+JSON.stringify(nowUser));
      this.nowUser = nowUser['nowUser'];

      this.identity = 'store';
      this.showLabel1 = '接單';
      this.showUrl1 = '/tabs/(orderList:orderList)';
      this.showIcon1 = 'ios-paper';
      this.showLabel2 = '菜單';
      this.showUrl2 = '/tabs/(menu:menu)';
      this.showIcon2 = 'ios-book';
      this.showLabel3 = '財報';
      this.showUrl3 = '/tabs/(report:report)';
      this.showIcon3 = 'md-pie';
      this.changeRef.detectChanges();
      this.checkOrder();
      this.getDeviceToken();

    }).catch(e => {//identity==client
      this.router.navigateByUrl('/login'); console.log('goToLogin');
    });
  }


  getDeviceToken() {
    this.appVersion.getVersionNumber().then(value => {
      console.log('getshopInfo', this.url + '/shopInfo/' + this.nowUser);
      console.log('versionNumber', value);
    });

    this.push.hasPermission()
      .then((res: any) => {
        if (res.isEnabled) {
          console.log('We have permission to send push notifications');
        } else {
          console.log('We do not have permission to send push notifications');
        }
      });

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

    pushObject.on('notification').subscribe((data: any) => {
      console.log('message', data.message);
      console.log('title', data.title);
      console.log('count', data.count);
      console.log('sound', data.sound);
      console.log('image', data.image);
      console.log('additionalData', data.additionalData);
    });
    pushObject.on('registration').subscribe((data: Data) => {
      console.log('registrationId', data.registrationId);
      this.checkToken(data.registrationId);

    });
    pushObject.on('error').subscribe(error => console.error('Error with Push plugin', error));
  }
  checkToken(token) {
    this.fetchURL('get', this.url + '/deviceToken/count/' + this.nowUser, {})
      .then(res => {
        console.log(res[0]['count(*)'])
        if (res[0]['count(*)']) {
          this.patchToken(token);
        } else {
          this.registerToken(token);
        }
      }).catch(e => {
        this.registerToken(token);
      });
  }
  patchToken(token) {
    var updateDevice = {};
    //console.log(updateDevice, Boolean(Object.values(updateDevice).length))
    //console.log(this.url + '/deviceToken/' + this.nowUser);
    this.fetchURL('get', this.url + '/deviceToken/' + this.nowUser, {})
      .then(list => {//此帳號有一個以上的token
        console.log('此帳號有一個以上的token', list);
        //console.log('list_', JSON.stringify(list));
        this.fetchURL('get', this.url + '/deviceToken/' + this.nowUser + '/' + token, {})
          .then(isToken => {
            //checkT(list).then(isToken => {//確認此帳號有無 一個以上的storeId 
            //console.log('isToken_', JSON.stringify(isToken), Boolean(isToken),Boolean(isToken[0]['count(*)']));
            if (isToken[0]['count(*)']) {//比對是否有此裝置
              this.appVersion.getVersionNumber().then(value => {//比對version
                this.fetchURL('get', this.url + '/shopInfo/2/' + this.nowUser, {}).then(shopInfo => {
                  //console.log('shopInfo', JSON.stringify(shopInfo));
                  //console.log(shopInfo[0]['version'] > value, shopInfo[0]['version'], value)
                  if (shopInfo[0]['version'] > value) {
                    this.router.navigateByUrl('/updateApp');
                    //this.updataApp('有新版本，請前往更新');
                  }
                }).catch(e => { console.log('getshopInfo_error', e); });
                //console.log('getVersionNumber', isToken['version'] == value);
                updateDevice['loginTime'] = moment().format('YYYY/MM/DDTHH:mm:ss');
                if (isToken['version'] == value) {
                  this.fetchURL('patch', this.url + '/deviceToken/' + this.nowUser + '/' + token, updateDevice).then(res => { }).catch(e => { });
                } else {
                  updateDevice['version'] = value;
                  this.fetchURL('patch', this.url + '/deviceToken/' + this.nowUser + '/' + token, updateDevice).then(res => { }).catch(e => { });
                }
              });
            } else {//此token未註冊
              console.log('此token未註冊');
              this.registerToken(token);
            }
          });
        // function checkT(list) {
        //   return new Promise<Object>((resolve, reject) => {//console.log(Object.values(list))
        //     var isToken = Object.values(list).find(item => token == item['token']);
        //     //console.log('checkT isToken_', isToken, JSON.stringify(isToken));
        //     resolve(isToken);
        //   });
        // }
      }).catch(e => {///此帳號無token
        console.log('此帳號無token');
        this.registerToken(token);
      });
  }
  registerToken(token) {
    console.log('registerToken');
    this.appVersion.getVersionNumber().then(version => {//比對version
      this.fetchURL('post', this.url + '/deviceToken/' + this.nowUser, {
        storeId: this.nowUser,
        token: token,
        userName: this.nowUser,
        version: version
      }).then(res => { console.log('done_deviceToken') }).catch(e => {
        console.log('registerToken_post_error_', e);
      });
    });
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
}

/* console.log('checkOrder');
this.afDB.database.ref(this.userId + '/orderList').once('value', function (snapshot) {
  orderList = snapshot.val(); console.log('checkOrder', snapshot);
}).then(e => {
  if (orderList) {
    if (!this.oldList) {
      this.oldList = orderList;
      this.orderListTab['badge'] = "N";
      console.log('!this.oldList', Boolean(this.oldList == orderList));
    } else {
      if (JSON.stringify(this.oldList) == JSON.stringify(orderList)) {
        console.log('this.oldList==orderList');
        //this.orderListTab['badge'] = null;
      } else {
        console.log('this.oldList!=orderList');
        this.orderListTab['badge'] = "N";
        this.oldList = orderList;
      }
    }
  } else { }
});*/
/* this.tabs.ionChange.subscribe(ev => {
   this.tabs.getSelected().then(tab => {
     if (tab['label'] == '接單') {
       tab['badge'] = null;
     } else { }
   });
 });*/
/*
this.tabs.getSelected().then(tab => {
  this.selectedTabName = tab.label;
  tab.setAttribute('badge', this.badgeNumber);
  //tab.badgeColor="red";
  console.log('set', tab.label);
});*/
/*
  tabs.getSelected().then(tab => {
    if (tab.label == '接單') {
      tab.setAttribute('badge', null);
      console.log('remove', tab);
    }
  });*/

/* this.navStorage.getItem('nowUser').then(
    data => {
      console.log(data);
      this.nowUser = data['nowUser'];
      this.identity = 'store';
      this.showLabel1 = '接單';
      this.showUrl1 = '/tabs/(orderList:orderList)';
      this.showIcon1 = 'ios-paper';
      this.showLabel2 = '菜單';
      this.showUrl2 = '/tabs/(menu:menu)';
      this.showIcon2 = 'ios-book';
      this.showLabel3 = '財報';
      this.showUrl3 = '/tabs/(report:report)';
      this.showIcon3 = 'md-pie';
      this.checkOrder();
            }, error => {
      console.log(error);
      this.router.navigateByUrl('/login'); console.log('goToLogin');
            });
*/
/*
//============================================
var path = this.url + '/checkId/' + this.nowUser;
    this.fetchURL('get', path, {})
      .then(res => {
        console.log(res);
        this.identity = res[0]['identity'];
        if (res[0]['identity'] == 'store') {
          this.showLabel1 = '接單';
          this.showUrl1 = '/tabs/(orderList:orderList)';
          this.showIcon1 = 'ios-paper';
          this.showLabel2 = '菜單';
          this.showUrl2 = '/tabs/(menu:menu)';
          this.showIcon2 = 'ios-book';
          this.showLabel3 = '財報';
          this.showUrl3 = '/tabs/(report:report)';
          this.showIcon3 = 'md-pie';
        } else {
          this.showLabel1 = '商家列表';
          this.showUrl1 = '/tabs/(shopList:shopList)';
          this.showIcon1 = 'ios-home';
          this.showLabel2 = '購物車';
          this.showUrl2 = '/tabs/(cartList:cartList)';
          this.showIcon2 = 'ios-cart';
          this.showLabel3 = '接單';
          this.showUrl3 = '/tabs/(orderList:orderList)';
          this.showIcon3 = 'ios-paper';
        }
        this.checkOrder();
      }).catch(e => { console.log('httpClient_error', e); });
*/
    //============================================
/*
}, error => {
console.log(error);
this.router.navigateByUrl('/login'); console.log('goToLogin');
this.nowUser = 'client111';
var path = this.url + '/checkId/' + this.nowUser;
console.log(path);
    this.fetchURL('get', path, {})
      .then(res => {
        console.log(res);
        this.identity = res[0]['identity'];
        if (res[0]['identity'] == 'store') {
          this.showLabel1 = '接單';
          this.showUrl1 = '/tabs/(orderList:orderList)';
          this.showIcon1 = 'ios-paper';
          this.showLabel2 = '菜單';
          this.showUrl2 = '/tabs/(menu:menu)';
          this.showIcon2 = 'ios-book';
          this.showLabel3 = '財報';
          this.showUrl3 = '/tabs/(report:report)';
          this.showIcon3 = 'md-pie';
        } else {
          this.showLabel1 = '商家列表';
          this.showUrl1 = '/tabs/(shopList:shopList)';
          this.showIcon1 = 'ios-home';
          this.showLabel2 = '購物車';
          this.showUrl2 = '/tabs/(cartList:cartList)';
          this.showIcon2 = 'ios-cart';
          this.showLabel3 = '接單';
          this.showUrl3 = '/tabs/(orderList:orderList)';
          this.showIcon3 = 'ios-paper';
        }
        this.checkOrder();
      }).catch(e => { console.log('httpClient_error', e); });
  //
}); */