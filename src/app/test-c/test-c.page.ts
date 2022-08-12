import { Component, OnInit } from '@angular/core';
import { Observable } from 'rxjs/Observable';

import { NavController } from '@ionic/angular';
import { Data, Router } from '@angular/router';
import { ActivatedRoute } from '@angular/router';
import { NavigationEnd } from '@angular/router';

import { AlertController } from '@ionic/angular';
import { ToastController } from '@ionic/angular';
import { LocalNotifications } from '@ionic-native/local-notifications/ngx';

import { ActionSheetController } from '@ionic/angular';
import { PickerController } from '@ionic/angular';

import * as moment from 'moment';

import { LoadingController } from '@ionic/angular';
import { NativeStorage } from '@ionic-native/native-storage/ngx';
import { HTTP } from '@ionic-native/http/ngx';
import { HttpClient, HttpHeaders, HttpErrorResponse } from '@angular/common/http';
import 'rxjs/add/observable/interval';
import 'rxjs/add/operator/mergeMapTo';
import 'rxjs/add/operator/map';


import { ChangeDetectorRef } from '@angular/core'
import { AngularFireAuth } from 'angularfire2/auth';
import * as ClipboardJS from 'clipboard/dist/clipboard.min.js';
import { FetchService } from '../fetch.service';//1. 增加HeroService並移除HEROES

import { Subject } from 'rxjs/Subject';
import { Platform } from '@ionic/angular';

import { InAppBrowser } from '@ionic-native/in-app-browser/ngx';
import { Clipboard } from '@ionic-native/clipboard/ngx';
//import { Firebase } from '@ionic-native/firebase/ngx';
import { Push, PushObject, PushOptions } from '@ionic-native/push/ngx';
import * as CryptoJS from 'crypto-js';

//import { ClientModule, Config, QuotationPayloadBuilder, OrderPayloadBuilder, IQuotation } from '../../delivery-nodejs-sdk/src';
import { AppVersion } from '@ionic-native/app-version/ngx';

@Component({
  selector: 'app-test-c',
  templateUrl: './test-c.page.html',
  styleUrls: ['./test-c.page.scss'],
})
export class TestCPage implements OnInit {


  constructor(private localNotifications: LocalNotifications,
    public alertController: AlertController, public toastController: ToastController,
    public navCtrl: NavController, private router: Router, private route: ActivatedRoute,
    public actionSheetController: ActionSheetController, private picker: PickerController,
    private navStorage: NativeStorage, private push: Push, //private firebase: Firebase
    private http: HTTP, private httpClient: HttpClient, public loading: LoadingController,
    private platform: Platform, private changeRef: ChangeDetectorRef// this.changeRef.detectChanges();
    , private appVersion: AppVersion
    , private iab: InAppBrowser, public afAuth: AngularFireAuth, private clipboard: Clipboard
    //, private sdkClient: ClientModule, private lalaQuotationPayload: QuotationPayloadBuilder
  ) { }

  order_sub: Observable<any[]>;
  url = 'http://www.freeshops.co:3000';
  pageType = "orderList";//orderList//groupBuying//kitchen
  storeId;
  identity;
  userId;
  status = 'new';
  orderList = {};
  orderList_client;

  //custDetail = {};
  openDetail = [];
  itemList = {};
  itemList_prepare = {};

  today = moment().format('YYYY-MM-DD');

  subscription;
  //=-------------------tableCard--------------------=

  tableCard;
  chooseItem;
  tableClassList;
  nameList;
  table;
  tableUpdate;
  orderKey;

  //=-------------------------------------------------=
  statusCN = {
    new: '新訂單',
    prepare: '準備中',
    success: '已完成',
    cancel: '已取消'
  }
  //==========================
  start = moment().format('YYYY/MM/DD');
  end;
  period = 'today';

  menuList = {};
  menuClass = {};
  className: string;

  quan: number = 0;
  quanPercent = 100;
  amount: number = 0;
  amountPercent = 100;
  orderQuan: number = 0;
  parseInt = parseInt;
  getLocalWeek(prop) {
    let weekdays = ['日', '一', '二', '三', '四', '五', '六'];
    return weekdays[moment(prop + 'T00:00:00').format('e')];
  }
  MtoKM(prop) {
    return prop / 10;
  }
  percent(one, two) {
    var percent = Math.round((one / two) * 1000) / 10;
    return percent;
  }
  //============deliverCard==============
  deliverCard = false;
  //==========================
  async ngOnInit() {
    console.log('ngOnInit');
    //this.changeRef.detectChanges();
    await this.onEnter();
    this.subscription = this.router.events.subscribe((event) => {
      if (event instanceof NavigationEnd && event.url === '/tabs/(orderList:orderList)') {
        this.onEnter();
      }
    });
  }

  ngOnDestroy() {
    console.log('ngOnDestroy');
    this.subscription.unsubscribe();
  }

  doRefresh(event) {
    this.showStatus(this.status);
    setTimeout(() => {
      event.target.complete();
    }, 2000);
  }

  async onEnter(): Promise<void> {
    console.log('onEnter');
    this.platform.ready().then(() => {
      this.navStorage.getItem('shopInfo').then(
        data => {
          this.identity = data['identity'];
          this.userId = data['nowUser'];
          this.storeId = data['storeId'];
          this.orderList = {};
          //============================================
          this.initData();
          //============================================
        }, error => {//console.log(error);
          this.userId = 'x01f5l4t';//faf3zmd8//'x01f5l4t';//'store111'
          this.storeId = 'x01f5l4t';
          this.identity = 'store';
          this.initData();
          //      /*     */ this.router.navigateByUrl('/login'); console.log('goToLogin'); alert('未登入');
        });
    });
  }
  openNoti = false;
  notiInterval: number;
  initData() {
    console.log('initData');
    this.localNotifications.requestPermission();
    this.showStatus('new');
    this.getFee();
    this.setReportAccount();
    this.getDeviceToken();
    this.getShopInfo()//.then(res => { console.log(res['data']); })
    // setInterval(() => {//20秒檢查一次
    //   this.fetchURL('get', this.url + '/orderList/countStatus/' + this.storeId + '/new', {})
    //     .then(async data => {
    //       console.log("order_setInterval", moment().format('HH:mm:ss'), data[0]['count(*)']);
    //       //TabsPage.prototype.setBadge(data[0]['count(*)']);
    //       console.log(this.notiInterval, data[0]['count(*)']);
    //       if (this.notiInterval) {
    //         if (this.notiInterval == data[0]['count(*)']) {
    //         } else {
    //           this.showNotification(this.notiInterval, '有等待確認訂單，請下拉更新');

    //           // const newToast = await this.toastController.create({
    //           //   position: 'bottom',  //default:"bottom" | "middle" | "top"
    //           //   message: '有新訂單，請下拉更新',
    //           //   duration: 5000,
    //           //   cssClass: 'newOrderToast',
    //           // });
    //           // newToast.present();
    //         }
    //       } else {
    //         //  this.showNotification(this.notiInterval, '有等待確認訂單，請下拉更新');

    //         // const newToast = await this.toastController.create({
    //         //   position: 'bottom',  //default:"bottom" | "middle" | "top"
    //         //   message: '有新訂單，請下拉更新',
    //         //   duration: 5000,
    //         //   cssClass: 'newOrderToast',
    //         // });
    //         // newToast.present();
    //       }
    //     });
    // }, 60000);//6000);//120000);
    // //this.getOrder();
    // //status = 'new';
    // //this.getCustDetail();
    // /*this.firebase.grantPermission();
    // this.firebase.hasPermission().then(device => {
    //   if (device.isEnabled) {//有權限
    //     this.openNoti = true;
    //   } else {//無權限
    //     this.openNoti = false;
    //   }
    //   //console.log(device.isEnabled, this.openNoti);
    // });*/

  }

  // cartCard;
  // cart_itemId = [];
  // cartTotal = 0;

  // waitFor = {};
  // presentCart(orderKey) {
  //   if (orderKey) {
  //     if (this.cartCard) {
  //       this.cartCard = false;
  //       console.log('關掉cart');
  //       this.cart_itemId = [];
  //     } else {
  //       console.log('itemList', this.itemList);//, this.itemList.length);
  //       this.cart_itemId = this.itemList[orderKey];
  //       console.log('cart_itemId', this.cart_itemId);
  //       this.cartCard = true; console.log('打開cart');
  //     }
  //   } else {
  //     this.cartCard = false;
  //     console.log('關掉cart');
  //     this.cart_itemId = [];
  //   }
  // }
  // cartAddQuan(item, quan, i) {
  //   console.log(this.cart_itemId, item, quan, i);
  //   console.log(this.itemList[this.cart_itemId[i]['orderKey']], item, quan, i);

  //   if (this.waitFor[this.cart_itemId[i]['itemKey']]) {
  //   } else {
  //     this.waitFor[this.cart_itemId[i]['itemKey']] = {};
  //     this.waitFor[this.cart_itemId[i]['itemKey']]['beforeQuan'] = quan;
  //   }
  //   quan++;
  //   this.cart_itemId[i]['quan'] = quan;
  //   this.waitFor[this.cart_itemId[i]['itemKey']]['afterQuan'] = quan;

  //   if (this.cart_itemId[i]['itemKey']) {
  //     this.setDB_itemQuan('patch', this.cart_itemId[i]['itemKey'], quan, i);
  //   }
  //   this.cartTotal = this.cartTotal + item['price'];
  // }
  // cartRmQuan(item, quan, i) {
  //   console.log(this.cart_itemId, item, quan, i);
  //   if (this.waitFor[this.cart_itemId[i]['itemKey']]) {
  //   } else {
  //     this.waitFor[this.cart_itemId[i]['itemKey']] = {};
  //     this.waitFor[this.cart_itemId[i]['itemKey']]['beforeQuan'] = quan;
  //   }
  //   this.waitFor[this.cart_itemId[i]['itemKey']]['afterQuan'] = quan--;

  //   if (quan > 1) {
  //     quan--;
  //     this.cart_itemId[i]['quan'] = quan;
  //     if (this.cart_itemId[i]['itemKey']) {
  //       this.setDB_itemQuan('patch', this.cart_itemId[i]['itemKey'], quan, i);
  //     }
  //   } else {
  //     if (this.cart_itemId[i]['itemKey']) {
  //       this.setDB_itemQuan('delete', this.cart_itemId[i]['itemKey'], {}, i);
  //     } this.cart_itemId.splice(i, 1);
  //   }
  //   if (this.cart_itemId) { } else { this.presentCart(false); }
  //   this.cartTotal = this.cartTotal - item['price'];
  // }
  // saveCart() {
  //   console.log('保存')
  // }
  async checkDelete(slidingItem, item, i, orderItem) {
    const alert = await this.alertController.create({
      header: '刪除後將無法回復，請確定刪除',//message: message,
      buttons: [
        {
          text: '確定', cssClass: 'secondary', handler: () => {
            this.deleteCartItem(slidingItem, item, i, orderItem);
          }
        },
        {
          text: '取消', handler: data => {
            slidingItem.close();
          }
        }
      ]
    });
    await alert.present();
  }
  async deleteCartItem(slidingItem, item, i, orderItem) {
    //console.log(slidingItem, item, i, orderItem);console.log(this.itemList, this.itemList[item['orderKey']][i])
    this.setDB_itemQuan('delete', this.itemList[item['orderKey']][i]['itemKey'], {}, i);
    delete this.itemList[item['orderKey']][i];
    //var total = item['price'] * item['quan'];
    // console.log(this.orderList['new'][orderItem['date']][orderItem['orderKey']]['subtotal']);
    this.orderList['new'][orderItem['date']][orderItem['orderKey']]['subtotal'] = orderItem['subtotal'] - item['price'];
    this.fetchURL('patch', this.url + '/orderList/' + this.storeId + '/' + orderItem['orderKey'],
      { 'subtotal': orderItem['subtotal'] - item['price'] }).then(data => {
        //this.presentCartReady = true;
        this.presentToast('已刪除');
      }).catch(e => { console.log('httpClient_error', e); });
    slidingItem.close(); // <-- this is the important bit!
  }


  setDB_itemQuan(method, itemKey, quan, i) {
    return new Promise<object | void>((resolve, reject) => {
      console.log('setDB_itemQuan', itemKey, quan, i);
      var path = this.url + '/itemList/' + this.storeId + '/' + itemKey;
      // this.waitFor[itemKey] = quan;
      // console.log(this.waitFor)
      // if (method == 'patch') {
      //   var body: Object = { 'quan': quan }
      //   this.fetchURL('patch', path, body)
      //     .then(data => {
      //       //this.presentCartReady = true;
      //       resolve();
      //     }).catch(e => { console.log('httpClient_error', e); });
      // } else {
      this.fetchURL('delete', path, {})
        .then(data => {
          //this.presentCartReady = true;
          this.presentToast('已刪除');
        }).catch(e => { console.log('httpClient_error', e); });

      // }
    });
  }

  ionBackdropTap(e) {
    console.log('ionBackdropTap', e);
    // this.cartCard = false;
    this.deliverCard = false;
    //e.target.style.background = '#000';
    //console.log(e, e.target.style.background);
  }

  showAnalysis() {
    if (this.pageType == "product") {
      this.pageType = "orderList";
    } else {
      this.pageType = "product";
    }
  }

  changeView() {
    if (this.pageType == 'orderList') {
      //this.pageType = 'kitchen';
      // } else if (this.pageType == 'kitchen') {
      this.pageType = 'groupBuying';
    } else if (this.pageType == 'groupBuying') {
      this.pageType = 'orderList';
    } else {
      this.pageType = 'orderList';
    }
    this.getOrder();
    this.changeRef.detectChanges();
  }

  getDeviceToken() {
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
      // console.log('notification', JSON.stringify(data));
      // console.log('message', data.message);
      // console.log('title', data.title);
      // console.log('count', data.count);
      // console.log('sound', data.sound);
      // console.log('image', data.image);
      // console.log('additionalData', data.additionalData);
    });
    pushObject.on('registration').subscribe((data: Data) => {
      // console.log('registration', JSON.stringify(data));
      // console.log('registrationId', data.registrationId);
      this.checkToken(data.registrationId);
    });
    pushObject.on('error').subscribe(error => console.error('Error with Push plugin', error));
  }
  checkToken(token) {
    this.fetchURL('get', this.url + '/deviceToken/count/' + this.storeId, {})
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
    this.fetchURL('get', this.url + '/deviceToken/' + this.storeId + '/' + token, {})
      .then(isToken => {
        console.log('patchToken_isToken', isToken)
        if (isToken[0]['count(*)']) {//比對是否有此裝置
          this.appVersion.getVersionNumber().then(value => {//比對version
            this.fetchURL('get', this.url + '/shopInfo/2/' + this.storeId, {}).then(shopInfo => {
              //console.log('shopInfo', JSON.stringify(shopInfo));
              //console.log(shopInfo[0]['version'] > value, shopInfo[0]['version'], value)
              if (shopInfo[0]['version'] > value) {
                this.router.navigateByUrl('/updateApp');
                this.updataApp('有新版本，請前往更新');
              }
            }).catch(e => { console.log('getshopInfo_error', e); });
            updateDevice['loginTime'] = moment().format('YYYY/MM/DDTHH:mm:ss');
            if (isToken['version'] == value) {// this.fetchURL('patch', this.url + '/deviceToken/' + this.storeId + '/' + token, updateDevice).then(res => { }).catch(e => { });
            } else {
              updateDevice['version'] = value;
            }
            this.fetchURL('patch', this.url + '/deviceToken/' + this.storeId + '/' + token, updateDevice).then(res => { }).catch(e => { });
          });
        } else {//此token未註冊
          console.log('此token未註冊');
          this.registerToken(token);
        }
      });
  }
  registerToken(token) {
    //console.log('registerToken');
    this.appVersion.getVersionNumber().then(version => {//比對version
      this.fetchURL('post', this.url + '/deviceToken/' + this.storeId, {
        storeId: this.storeId,
        token: token,
        userName: this.storeId,
        version: version
      }).then(res => { console.log('done_deviceToken') }).catch(e => {
        //console.log('registerToken_post_error_', e);
      });
    });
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
  checkNoti(DB_newOrder) {//每20秒 發現有新訂單有佇列時
    //this.showNotification(DBItem['numberPlate'], '你有新訂單');

    //  this.getOrder();//.then(() => this.changeRef.detectChanges());
    /*
        for (const key in DB_newOrder) {
          const DBItem = DB_newOrder[key];
          // const order_new = this.orderList['new'][DBItem['date']];
          //  console.log(DB_newOrder);
          //  console.log(Boolean(this.orderList['new']));
          //  console.log(this.orderList['new'].hasOwnProperty(DBItem['date']));
          //  console.log(this.orderList['new'][DBItem['date']].hasOwnProperty(DBItem['orderKey']));
         if (this.orderList['new'] && this.orderList['new'].hasOwnProperty(DBItem['date'])) {
              if (this.orderList['new'][DBItem['date']].hasOwnProperty(DBItem['orderKey'])) {
              const order_newDate = this.orderList['new'][DBItem['date']];
               //console.log(moment().format('HH:mm:ss'), order_newDate[DBItem['orderKey']]['numberPlate'], '_DB_', DBItem['notification'], order_newDate[DBItem['orderKey']]['notification'])
               if (DBItem['notification'] || this.orderList['new'][DBItem['date']][DBItem['orderKey']]['notification']) {
                 this.orderList['new'][DBItem['date']][DBItem['orderKey']]['notification'] = DBItem['notification'];
                 clearInterval(this.notiInterval);
                 this.notiInterval = setInterval(() => { //有一筆待確認的訂單 持續響鈴 5秒響一次
                   console.log(moment().format('HH:mm:ss'), 'notiInterval', order_newDate[DBItem['orderKey']]['numberPlate'] + '請點擊接單');
                   this.showNotification(order_newDate[DBItem['orderKey']]['numberPlate'], '有等待確認訂單，請點擊接單' + order_newDate[DBItem['orderKey']]['numberPlate'])
                 }, 5000);
               }
             } else {
               //新增一筆新訂單 
               console.log(moment().format('HH:mm:ss'), + DBItem['numberPlate'] + '你有新訂單');
               //this.showNotification(DBItem['numberPlate'], '你有新訂單');
               this.presentToast('有新訂單');
               this.getOrder().then(() => this.changeRef.detectChanges());
             }
           } else {
         //新增一筆新訂單 
          console.log(moment().format('HH:mm:ss'), + DBItem['numberPlate'] + '你有新訂單');
          //this.showNotification(DBItem['numberPlate'], '你有新訂單');
          this.presentToast('有新訂單');
          this.getOrder().then(() => this.changeRef.detectChanges());
          }
        }
      */
  }
  /*  
   if (data[0]['count(*)']) {
            var order_new_Len = 0;
            console.log(moment().format('HH:mm:ss'), 'checkNew');
            for (const key in this.orderList['new']) {
              const newItem = this.orderList['new'][key];
              for (const key in newItem) {
                order_new_Len++;
              }
            }
            if (order_new_Len == data[0]['count(*)']) { } else {
              this.getOrder().then(() => { this.changeRef.detectChanges(); });
            }
          } else { delete this.orderList['new']; }
  console.log("order_setInterval", moment().format('HH:mm:ss'),
       data[0]['count(*)'], Boolean(data[0]['count(*)'] == order_new_Len), order_new_Len);
      setInterval(() => {
  if (order_new_Len == data[0]['count(*)']) {
       var checkNoti1 = setInterval(() => {
         var clearNoti = true;
         console.log(moment().format('HH:mm:ss'), 'checkNew');
         if (this.orderList['new']) {
           for (const key in this.orderList['new']) {
             const newItem = this.orderList['new'][key];
             for (const key in newItem) {
               if (newItem[key]['notification']) {
                 clearNoti = false;
                 console.log(moment().format('HH:mm:ss'), newItem[key]['numberPlate'] + '請點擊接單');
                 this.showNotification(newItem[key]['numberPlate'], '請點擊接單' + newItem[key]['numberPlate'])
               } else { }
             }
             if (clearNoti){console.log('clearInterval');clearInterval(checkNoti1);}
           }
         }
       }, 10000);
     } else {
       this.showNotification(data[0]['count(*)'], '你有新訂單');
       this.presentToast('有新訂單');
       this.getOrder().then(() => this.changeRef.detectChanges());
     }
   } else { delete this.orderList['new']; }
  }).catch(e => { });
  }, 30000);*/

  showNotification(id, text) {
    this.localNotifications.schedule({
      id: id,
      text: text,
      sound: 'file://assets/sounds/bubble1.caf',
      data: { secret: 'key_data' }
    });
  }
  showStatus(status) {
    this.presentDeliver(false);
    console.log(status);
    this.status = status;
    if (this.openDetail) { this.openDetail = []; }

    // this.getOrder().then(() => {
    //   //console.log(this.orderList, Object.values(this.orderList), Boolean(Object.values(this.orderList)), Object.values(this.orderList).length, Boolean(Object.values(this.orderList).length));
    //   if (this.status == 'cancel') {
    //     //console.log(this.orderList['cancel']);
    //     var item: any[] = Object.values(this.orderList['cancel']).sort(function (one, two) {
    //       if (one['date'] == two['date']) {
    //         return one['time'] < two['time'] ? 1 : -1;
    //       } else {
    //         //console.log(one['date'], two['date'], one['date'] > two['date']);
    //       }
    //       return one['date'] > two['date'] ? 1 : -1;
    //     });
    //   }
    //   this.changeRef.detectChanges();
    // });
    this.getNewOrder();
  }
  checkPageStatus(orderItem) {
    if (this.identity == 'store') {
      if (this.status == 'new') {
        this.openItemDetail(orderItem);
      } else if (this.status == 'prepare') {

      } else if (this.status == 'deliver') {
        this.openItemDetail(orderItem);
      } else if (this.status == 'success') {
        this.openItemDetail(orderItem);
        //this.goToDetail(orderItem);
      } else if (this.status == 'cancel') {
        this.openItemDetail(orderItem);
        //this.goToDetail(orderItem);
      } else { }
    } else {
      this.goToDetail(orderItem);
    }
  }
  ionViewDidEnter() { console.log('ionViewDidEnter'); }
  ionViewWillLeave() { console.log('ionViewWillLeave'); }
  ionViewDidLeave() { console.log('ionViewDidLeave'); }

  ionViewWillEnter() { console.log('ionViewWillEnter'); }

  report = {};
  setReportAccount() {
    var path = this.url + '/accountList/' + this.storeId;
    this.fetchURL('get', path, {})
      .then(res => {
        for (const key in res) {
          var account = res[key];
          if (account['accounType'] == '支付方式' || account['accounType'] == '收款方式' || account['accounType'] == '員工代付') {
            if (account['account'] == '未收帳款') {
              this.report[account['account']] = '貨到付款';
            } else { this.report[account['account']] = account['account']; }
          } else {
            this.report[account['account']] = account['accounType'];
          }
        } //console.log('report', this.report);
      }).catch(e => { console.log('httpClient_error', e); });
  }
  refresh() {
    this.changeRef.detectChanges();
  }


  //========================================================================================
  //========================================================================================
  //========================================================================================
  //========================================================================================
  //========================================================================================
  //========================================================================================
  //========================================================================================
  //========================================================================================
  //========================================================================================
  //========================================================================================
  //========================================================================================
  //當app打開 預設 this.status = new 
  //getNewOrder() 
  // getlocalOrder() 先確認本地 有先載入 
  // getDBOrder() 若本地無單 
  //
  //========================================================================================
  keyList = {};
  getNewOrder() {
    //當app打開 先確認本地 有先載入
    // this.today = moment().format('YYYY-MM-DD');
    // return new Promise<void>((resovle, reject) => {
    //   this.navStorage.getItem('orderList').then(data => {
    //     console.log('getOrder_orderList', JSON.stringify(data));// console.log('getItemorderList', data);
    //     this.orderList = data;
    //     this.changeRef.detectChanges();
    //     resovle();
    //     this.navStorage.getItem('itemList').then(data => {
    //       this.itemList = data;
    //       this.changeRef.detectChanges();
    //       console.log('getOrder_itemList', JSON.stringify(data));
    //     }).catch(e => {
    //       console.log(JSON.stringify(e));//this.getItemList('')
    //     })
    //   }).catch(e => {
    //若本地無單 getDB status==new
    this.getDBOrder().then(DBkeyList => {
      console.log('getDBOrder', DBkeyList);
      console.log('keyList', JSON.stringify(this.keyList), Boolean(Object.values(this.keyList).length));
      //    如果keyList
      for (const order in DBkeyList) {//[003,005,006,007]
        const key = DBkeyList[order];
        console.log(key);
        if (Object.values(this.keyList).length) { //[...,...]
          //確認手機內曾經有無訂單 this.keyList 
          if (this.keyList.hasOwnProperty(key)) {//[002,003,005,006]
            //有此orderKey 改狀態 > getOrderStatus(orderKey)
            this.getOrderStatus(key).then(status => { console.log('keyList有此orderKey', status) });
          } else {
            //無此orderKey 加一筆 > getOrderItem(orderKey)
            this.getOrderItem(key).then(order => { console.log('keyList無此orderKey', order); });
          }
        } else {//console.log('如果完全沒單');
          this.getAllNewOrder();
        }
      }
      this.changeRef.detectChanges();
    }).catch(e => {

    })

    //v確認此商家新訂單數量 
    //v有  回傳orderKey []

    //如果this.keyList 
    //keyList有單 
    //    有此orderKey > getOrderStatus(orderKey)
    //    無此orderKey > getOrderItem(orderKey)

    //vkeyList完全無單 getAllNewOrder

    //v無  顯示無訂單 
    //   });
    // });
  }

  //========================================================================================

  getOrderStatus(orderKey) {//一筆變更狀態訂單
    return new Promise<Object>((resovle, reject) => {
      this.fetchURL('get', this.url + '/orderList/returnStatus/' + this.storeId + '/' + orderKey, {})
        .then(status => {
          console.log('getOrderStatus', orderKey, 'status', status);
          resovle(status);
        }).catch(e => { });
    });
  }
  getOrderItem(orderKey) {//一筆新訂單
    return new Promise<Object>((resovle, reject) => {
      this.fetchURL('get', this.url + '/orderList/' + this.storeId + '/' + orderKey, {})
        .then(data => {
          resovle(data);
        }).catch(e => { });
    });
  }
  getAllNewOrder() {//所有新訂單
    this.fetchURL('get', this.url + '/orderList/new/' + this.storeId + '/' + this.status, {})
      .then(data => {
        this.sortOrder(data).then(res => {
          this.navStorage.setItem('orderList', this.orderList);
        });
      }).catch(e => { });
  }
  //========================================================================================
  getDBOrder() {
    return new Promise<Object>((resovle, reject) => {
      //確認此商家新訂單數量
      this.fetchURL('get', this.url + '/orderList/returnkey/' + this.storeId + '/' + this.status, {})
        .then(data => {//[orderKey:123456,]
          //有  回傳orderKey
          resovle(data);
        }).catch(e => {//var error: HttpErrorResponse = e; console.log(error);if (error.status == 404) { console.log('error.message',error.message); }
          //無  顯示無訂單
          var error: HttpErrorResponse = e;
          if (error.status == 404) {
            if (this.orderList[this.status]) {
              delete this.orderList[this.status];
            }
          }
          this.presentToast('目前無訂單');
          reject(e);
        });
    });
  }
  //========================================================================================
  removeOrderList() {
    this.navStorage.remove('orderList');
    this.orderList = {};
    this.changeRef.detectChanges();
    console.log('removeOrderList');
  }
  //========================================================================================
  sortOrder(data) {
    return new Promise<void>((resovle, reject) => {
      for (const key in data) { // console.log('sortOrder', JSON.stringify(data));
        const orderItem = data[key]; //console.log('sortOrder', JSON.stringify(orderItem));
        //if (orderItem['status'] == 'prepare') { this.getItemList('prepare', orderItem); }
        if (orderItem['status'] == 'success') {
          if (orderItem['date'] == this.today) {
            if (this.orderList[orderItem['status']]) { } else { this.orderList[orderItem['status']] = {}; }
            if (this.orderList[orderItem['status']][orderItem['date']]) { } else {
              this.orderList[orderItem['status']][orderItem['date']] = {};
            }
            this.orderList[orderItem['status']][orderItem['date']][orderItem['orderKey']] = orderItem;
          }
        } else if (orderItem['status'] == 'cancel') {
          if (this.orderList[orderItem['status']]) { } else { this.orderList[orderItem['status']] = {}; }
          if (this.orderList[orderItem['status']][orderItem['date']]) { } else {
            this.orderList[orderItem['status']][orderItem['date']] = {};
          }
          this.orderList[orderItem['status']][orderItem['date']][orderItem['orderKey']] = orderItem;
        } else {
          if (this.pageType == 'groupBuying') { this.getItemList('prepare', orderItem); }
          if (this.orderList[orderItem['status']]) { } else { this.orderList[orderItem['status']] = {}; }
          if (this.orderList[orderItem['status']][orderItem['date']]) { } else {
            this.orderList[orderItem['status']][orderItem['date']] = {};
          }
          this.orderList[orderItem['status']][orderItem['date']][orderItem['orderKey']] = orderItem;
          if (this.orderList[orderItem['status']][orderItem['date']][orderItem['orderKey']]['notification']) {
            this.showNotification(this.orderList[orderItem['status']][orderItem['date']][orderItem['orderKey']]['numberPlate'], '有等待確認訂單，請點擊接單');
          }
        }
      }
      resovle();
    });

  }
  //========================================================================================
  getItemList(status, orderItem) {
    // console.log('getItemList', status, this.openDetail,);
    // console.log('itemList', JSON.stringify(this.itemList));
    // console.log('getItemList_orderItem',status, JSON.stringify(orderItem));
    if (status == 'prepare') {//分類統計＆團購模式
      //if (this.itemList_prepare[orderItem['orderKey']]) {} else { 
      var prod_quan = 0;
      var spec_quan = 0;
      var path = this.url + '/itemList/order/' + this.storeId + '/' + orderItem['orderKey'];
      this.fetchURL('get', path, {})
        .then(res => {
          for (let i = 0; i < Object.values(res).length; i++) {
            const element = res[i];
            if (this.order_group[orderItem['date']]) { } else {
              this.order_group[orderItem['date']] = {};
            }
            if (this.order_group[orderItem['date']][res[i]['prodName']]) { } else {
              this.order_group[orderItem['date']][res[i]['prodName']] = {};
              prod_quan = 0;
              this.order_group[orderItem['date']][res[i]['prodName']]['quan'] = 0;
              this.order_group[orderItem['date']][res[i]['prodName']]['prodName'] = res[i]['prodName'];
              this.order_group[orderItem['date']][res[i]['prodName']]['specList'] = {};
            }
            prod_quan = this.order_group[orderItem['date']][res[i]['prodName']]['quan'];
            prod_quan += res[i]['quan'];
            if (this.order_group[orderItem['date']][res[i]['prodName']]['specList'][res[i]['specName']]) { } else {
              this.order_group[orderItem['date']][res[i]['prodName']]['specList'][res[i]['specName']] = {};
              this.order_group[orderItem['date']][res[i]['prodName']]['specList'][res[i]['specName']]['specName'] = res[i]['specName'];
              this.order_group[orderItem['date']][res[i]['prodName']]['specList'][res[i]['specName']]['quan'] = 0;
            }

            spec_quan = this.order_group[orderItem['date']][res[i]['prodName']]['specList'][res[i]['specName']]['quan'];
            spec_quan += res[i]['quan'];
            this.order_group[orderItem['date']][res[i]['prodName']]['specList'][res[i]['specName']]['quan'] = spec_quan;

            //this.order_group[orderItem['date']][res[i]['prodName']]['itemList'][res[i]['itemKey']] = res[i];
            this.order_group[orderItem['date']][res[i]['prodName']]['quan'] = prod_quan;

            //this.itemList[res[i]['itemKey']] = res[i];
            if (this.itemList[res[i]['orderKey']]) { } else { this.itemList[res[i]['orderKey']] = {}; }
            this.itemList[res[i]['orderKey']][res[i]['itemKey']] = res[i];
          }
          //console.log(this.order_group);
          console.log('prepare_itemList', JSON.stringify(this.itemList))
          //console.log('itemList', this.itemList);
          this.changeRef.detectChanges();
        }).catch(e => { console.log('httpClient_error', JSON.stringify(e)); });
      //  }
    } else {//console.log(this.orderList['new'][orderItem['date']])
      if (status == 'new') {//如果是綠色未接單
        //this.orderList['new'][orderItem['date']][orderItem['orderKey']]['notification'] = true;
        if (this.orderList['new'][orderItem['date']][orderItem['orderKey']]['notification']) {
          var path = this.url + '/orderList/' + this.storeId + '/' + orderItem['orderKey'];
          var body: Object = {
            'notification': 0
          }
          this.fetchURL('patch', path, body)
            .then(res => {
              this.orderList['new'][orderItem['date']][orderItem['orderKey']]['notification'] = 0;
              //console.log(this.orderList);
              this.changeRef.detectChanges();
            }).catch(e => { console.log('httpClient_error', e); });
        }
      }
      // console.log('getItemList', Boolean(this.itemList[orderItem['orderKey']]));
      if (this.itemList[orderItem['orderKey']]) {
      } else {
        var path = this.url + '/itemList/order/' + orderItem['storeId'] + '/' + orderItem['orderKey'];
        this.fetchURL('get', path, {})
          .then(res => {
            if (orderItem['subtotal']) { } else {
              var subtotal = 0;
              for (const key in res) {
                const item = res[key];//console.log(item['price'], item['quan'], item['price'] * item['quan'])
                subtotal = subtotal + item['price'] * item['quan'];
              }
              console.log('subtotal', subtotal);
              var body: Object = {
                'subtotal': subtotal
              }
              this.fetchURL('patch', this.url + '/orderList/' + this.storeId + '/' + orderItem['orderKey'], body)
                .then(res => {
                  this.orderList['new'][orderItem['date']][orderItem['orderKey']]['subtotal'] = subtotal;
                  this.changeRef.detectChanges();
                }).catch(e => { console.log('httpClient_error', e); });
            }
            this.itemList[orderItem['orderKey']] = res;
            this.navStorage.setItem('itemList', this.itemList);
            // console.log('after.itemList', JSON.stringify(this.itemList));
            this.changeRef.detectChanges();
          }).catch(e => { console.log(/*'httpClient_error_itemList/order/' + orderItem['storeId'] + '/' + orderItem['orderKey'],*/JSON.stringify(e)); });
      }
    }
  }

  //========================================================================================
  //========================================================================================

  order_group;
  getOrder() {
    this.today = moment().format('YYYY-MM-DD');
    if (this.status == 'new') { } else { this.pageType = 'orderList'; }
    console.log('getOrder', moment().format('HH:mm:ss'), this.pageType);
    return new Promise<void>((resovle, reject) => {
      this.navStorage.getItem('orderList').then(data => {
        console.log('getOrder_orderList', JSON.stringify(data));// console.log('getItemorderList', data);
        this.orderList = data;
        this.changeRef.detectChanges();
        resovle();
        this.navStorage.getItem('itemList').then(data => {
          this.itemList = data;
          this.changeRef.detectChanges();
          console.log('getOrder_itemList', JSON.stringify(data));
        }).catch(e => {
          console.log(JSON.stringify(e));//this.getItemList('')
        })
      }).catch(e => {
        console.log('getDB', JSON.stringify(e));
        this.orderList = {};
        this.fetchURL('get', this.url + '/orderList/countStatus/' + this.storeId + '/' + this.status, {})
          .then(data => {
            console.log(data[0]['count(*)']);
            if (this.status == 'new') { this.notiInterval = data[0]['count(*)']; }
            if (data[0]['count(*)']) {
              this.order_group = {};
              this.fetchURL('get', this.url + '/orderList/new/' + this.storeId + '/' + this.status, {})
                .then(data => {//console.log(data);
                  this.sortOrder(data).then(res => {
                    this.navStorage.setItem('orderList', this.orderList);
                    resovle();
                  });
                }).catch(e => { console.log('httpClient_error', JSON.stringify(e)); });
            } else {
              if (this.orderList[this.status]) {
                delete this.orderList[this.status];
              }
              this.presentToast('目前無訂單');
            }
          }).catch(e => { });
        // }
      });
    });
  }


  openItemDetail(orderItem) {
    //console.log(orderItem, this.openDetail, orderItem.orderKey, this.status);
    var alreadyOpen = this.openDetail.some(item => item == orderItem['orderKey']);
    //console.log(alreadyOpen);console.log(this.openDetail);
    if (alreadyOpen) {
      this.openDetail = this.openDetail.filter(item => item != orderItem['orderKey']);
    } else {
      this.openDetail.push(orderItem['orderKey']);
      this.getItemList(orderItem['status'], orderItem);
    }
    //console.log(this.openDetail);
    /*
        if (this.openDetail) {
          if (this.openDetail == orderItem['orderKey']) {
            this.openDetail = false;
          } else {
            this.openDetail = orderItem['orderKey'];
            this.getItemList(orderItem['status'], orderItem);
          }
        } else {
          this.openDetail = orderItem['orderKey'];
          this.getItemList(orderItem['status'], orderItem);
        } //console.log('openDetail', this.openDetail);
        */
  }

  fee = {};
  getFee() {
    var path = this.url + '/fee/' + this.storeId;
    this.fetchURL('get', path, {})
      .then(res => {//console.log(res);
        Object.values(res).forEach(item => {
          if (item['feeKey'] == 'deliveryFee') {
            this.fee['deliveryFee'] = item['fee'];
          }
          if (item['feeKey'] == 'serviceFee') {
            this.fee['serviceFee'] = item['fee'];
          }
          if (item['feeKey'] == 'freeShipping') {
            this.fee['freeShipping'] = item['fee'];
          }
        });
      }).catch(e => { console.log('httpClient_error', e); });
  }

  async checkHistoryOrder() {
    if (this.status == 'cancel') {
      var msg = '刪除訂單？';
    } else if (this.status == 'new') {
      var msg = '刪除超時訂單？';
    } else { }
    const alert = await this.alertController.create({
      header: msg,//message: msg, subHeader: msg,
      buttons: [
        {
          text: '取消', role: 'cancel', cssClass: 'secondary', handler: () => {
            //console.log(this.orderList);
            console.log('取消');
          }
        }, {
          text: '確定', handler: data => {
            var today = moment().format('YYYY-MM-DD');
            //console.log(this.orderList);
            if (this.status == 'cancel') {
              Object.keys(this.orderList['cancel']).forEach(date__ => {
                Object.values(this.orderList['cancel'][date__]).forEach(orderKey => {
                  var path = this.url + '/orderList/' + this.storeId + '/' + orderKey['orderKey'];
                  delete this.orderList['cancel'][date__];
                  this.fetchURL('delete', path, {})
                    .then(res => { }).catch(e => { console.log('httpClient_error', e); });
                });
              });
            } else {
              Object.keys(this.orderList['new']).forEach(date__ => {
                //console.log(date__);
                if (date__ < today) {
                  Object.values(this.orderList['new'][date__]).forEach(orderKey => {
                    var path = this.url + '/orderList/' + this.storeId + '/' + orderKey['orderKey'];
                    //console.log(orderKey, path);
                    var body: Object = {
                      status: 'cancel'
                    };
                    this.fetchURL('patch', path, body)
                      .then(res => {
                        var temp = this.orderList['new'][date__];
                        if (this.orderList['cancel']) { } else { this.orderList['cancel'] = {}; }
                        this.orderList['cancel'][date__] = temp;
                        delete this.orderList['new'][date__];
                      }).catch(e => { console.log('httpClient_error', e); });
                  });
                } else { }
              });
            }
          }
        }
      ]
    });
    await alert.present();
  }
  async changeStatusTo(orderItem, newStatus) {
    //console.log(orderItem, newStatus);

    if (newStatus == 'new' || newStatus == 'prepare') {
      var path = this.url + '/orderList/' + this.storeId + '/' + orderItem['orderKey'];
      var body: Object = {
        'status': newStatus
      }
      this.fetchURL('patch', path, body)
        .then(res => {
          //console.log(this.orderList);
          var temp = this.orderList[orderItem['status']][orderItem['date']][orderItem['orderKey']];
          if (this.orderList[newStatus]) { } else { this.orderList[newStatus] = {}; }
          if (this.orderList[newStatus][orderItem['date']]) { } else { this.orderList[newStatus][orderItem['date']] = {}; }
          this.orderList[newStatus][orderItem['date']][orderItem['orderKey']] = temp;
          delete this.orderList[orderItem['status']][orderItem['date']][orderItem['orderKey']];
          if (Object.values(this.orderList[orderItem['status']][orderItem['date']]).length) { } else { delete this.orderList[orderItem['status']][orderItem['date']]; }
          if (Object.values(this.orderList[orderItem['status']]).length) { } else { delete this.orderList[orderItem['status']]; }
          //console.log(this.orderList);
          this.changeRef.detectChanges();
          //this.notiInterval = this.notiInterval + 1;
        }).catch(e => { console.log('httpClient_error', e); });
    } else if (newStatus == 'deliver') {
      const alert = await this.alertController.create({
        header: '前往配送',
        message: message,
        buttons: [
          {
            text: '商家自配送', cssClass: 'secondary', handler: () => {
              this.patchOrder(orderItem);
            }
          },
          // {
          //   text: '呼叫社區送', cssClass: 'secondary', handler: () => {
          //     this.patchOrder(orderItem);
          //   }
          // }, 
          {
            text: '使用拉拉外送', handler: data => {
              if (this.shopInfo['lalaStatus']) {
                this.presentDeliver(orderItem);
              } else {
                this.patchOrder(orderItem);
                this.iab.create('https://apps.apple.com/tw/app/lalamove-%E7%94%A8%E6%88%B6%E7%89%88-%E5%8D%B3%E6%99%82%E9%80%9F%E9%81%9E%E5%8F%8A%E8%B2%A8%E9%81%8Bcall%E8%BB%8A/id735701965')
              }
            }
          }
        ]
      });
      await alert.present();
    } else if (newStatus == 'success') {
      const alert = await this.alertController.create({
        header: '完成訂單並選擇客戶付款進度',
        message: message,
        buttons: [
          {
            text: '未付款', cssClass: 'secondary', handler: () => {
              console.log('未付款');
              var path = this.url + '/orderList/' + this.storeId + '/' + orderItem['orderKey'];
              var body: Object = {
                'status': newStatus,
                'payStatus': 0
              }
              this.fetchURL('patch', path, body)
                .then(res => {
                  //console.log(this.orderList);
                  var temp = this.orderList[orderItem['status']][orderItem['date']][orderItem['orderKey']];
                  if (this.orderList[newStatus]) { } else { this.orderList[newStatus] = {}; }
                  if (this.orderList[newStatus][orderItem['date']]) { } else { this.orderList[newStatus][orderItem['date']] = {}; }
                  this.orderList[newStatus][orderItem['date']][orderItem['orderKey']] = temp;
                  delete this.orderList[orderItem['status']][orderItem['date']][orderItem['orderKey']];
                  if (Object.values(this.orderList[orderItem['status']][orderItem['date']]).length) { } else { delete this.orderList[orderItem['status']][orderItem['date']]; }
                  if (Object.values(this.orderList[orderItem['status']]).length) { } else { delete this.orderList[orderItem['status']]; }
                  console.log(this.orderList);
                  if (this.status == 'new') { this.notiInterval = this.notiInterval - 1; }
                  this.changeRef.detectChanges();
                }).catch(e => { console.log('httpClient_error', e); });
            }
          }, {
            text: '已付款', handler: data => {
              var path = this.url + '/orderList/' + this.storeId + '/' + orderItem['orderKey'];
              var body: Object = {
                'status': newStatus,
                'payStatus': 1
              }
              this.fetchURL('patch', path, body)
                .then(res => {
                  //console.log(this.orderList);
                  var temp = this.orderList[orderItem['status']][orderItem['date']][orderItem['orderKey']];
                  if (this.orderList[newStatus]) { } else { this.orderList[newStatus] = {}; }
                  if (this.orderList[newStatus][orderItem['date']]) { } else { this.orderList[newStatus][orderItem['date']] = {}; }
                  this.orderList[newStatus][orderItem['date']][orderItem['orderKey']] = temp;
                  delete this.orderList[orderItem['status']][orderItem['date']][orderItem['orderKey']];
                  if (Object.values(this.orderList[orderItem['status']][orderItem['date']]).length) { } else { delete this.orderList[orderItem['status']][orderItem['date']]; }
                  if (Object.values(this.orderList[orderItem['status']]).length) { } else { delete this.orderList[orderItem['status']]; }
                  console.log(this.orderList);
                  if (this.status == 'new') { this.notiInterval = this.notiInterval - 1; }
                  this.changeRef.detectChanges();
                }).catch(e => { console.log('httpClient_error', e); });
            }
          }
        ]
      });
      await alert.present();
    } else {
      var message = '';
      if (newStatus == 'cancel') { var headerMsg = '取消訂單，請聯絡顧客！'; }
      else { var headerMsg = '例外狀況！！！！！！請截圖'; }
      const alert = await this.alertController.create({
        header: headerMsg,
        message: message,
        buttons: [
          {
            text: '退單', cssClass: 'secondary', handler: () => {
              var path = this.url + '/orderList/' + this.storeId + '/' + orderItem['orderKey'];
              var body: Object = {
                'status': newStatus
              }
              this.fetchURL('patch', path, body)
                .then(res => {
                  //console.log(this.orderList);
                  var temp = this.orderList[orderItem['status']][orderItem['date']][orderItem['orderKey']];
                  if (this.orderList[newStatus]) { } else { this.orderList[newStatus] = {}; }
                  if (this.orderList[newStatus][orderItem['date']]) { } else { this.orderList[newStatus][orderItem['date']] = {}; }
                  this.orderList[newStatus][orderItem['date']][orderItem['orderKey']] = temp;
                  delete this.orderList[orderItem['status']][orderItem['date']][orderItem['orderKey']];
                  if (Object.values(this.orderList[orderItem['status']][orderItem['date']]).length) { } else { delete this.orderList[orderItem['status']][orderItem['date']]; }
                  if (Object.values(this.orderList[orderItem['status']]).length) { } else { delete this.orderList[orderItem['status']]; }
                  //console.log(this.orderList);
                  if (this.status == 'new') { this.notiInterval = this.notiInterval - 1; }
                  this.changeRef.detectChanges();
                }).catch(e => { console.log('httpClient_error', e); });
            }
          }, {
            text: '修改時間', handler: data => {
              this.presentToast('修改出貨時間');
              this.orderItem = orderItem;
              this.datetimePicker();
            }
          }
        ]
      });
      await alert.present();
    }
  }

  patchOrder(orderItem) {
    var newStatus = 'deliver';
    var path = this.url + '/orderList/' + this.storeId + '/' + orderItem['orderKey'];
    var body: Object = {
      'status': newStatus
      , 'lalaOrderId': orderItem['lalaOrderId'],
      'lalaShareLink': orderItem['lalaShareLink']
    }
    this.fetchURL('patch', path, body)
      .then(res => {
        //console.log(this.orderList);
        var temp = this.orderList[orderItem['status']][orderItem['date']][orderItem['orderKey']];
        if (this.orderList[newStatus]) { } else { this.orderList[newStatus] = {}; }
        if (this.orderList[newStatus][orderItem['date']]) { } else { this.orderList[newStatus][orderItem['date']] = {}; }
        this.orderList[newStatus][orderItem['date']][orderItem['orderKey']] = temp;
        delete this.orderList[orderItem['status']][orderItem['date']][orderItem['orderKey']];
        if (Object.values(this.orderList[orderItem['status']][orderItem['date']]).length) { } else { delete this.orderList[orderItem['status']][orderItem['date']]; }
        if (Object.values(this.orderList[orderItem['status']]).length) { } else { delete this.orderList[orderItem['status']]; }
        console.log(this.orderList);
        this.changeRef.detectChanges();
        this.notiInterval = this.notiInterval - 1;
        this.presentDeliver(false);
      }).catch(e => { console.log('httpClient_error', e); });
  }


  async changePayStatus(orderItem) {
    const alert = await this.alertController.create({
      header: '付款進度',
      buttons: [{
        text: '未付款', cssClass: 'secondary', handler: () => {
          var path = this.url + '/orderList/' + this.storeId + '/' + orderItem['orderKey'];
          var body: Object = {
            'payStatus': 0
          }
          this.fetchURL('patch', path, body)
            .then(res => {
              console.log('未付款');
              this.orderList['success'][orderItem['date']][orderItem['orderKey']]['payStatus'] = 0;
              this.changeRef.detectChanges();
            });
        }
      }, {
        text: '已付款', handler: data => {
          var path = this.url + '/orderList/' + this.storeId + '/' + orderItem['orderKey'];
          var body: Object = {
            'payStatus': 1
          }
          this.fetchURL('patch', path, body)
            .then(res => {
              console.log('已付款');
              this.orderList['success'][orderItem['date']][orderItem['orderKey']]['payStatus'] = 1;
              this.changeRef.detectChanges();
            });
        }
      }]
    });
    await alert.present();

  }

  changeReserve(id) {
    // var DBorderDay = this.userId + '/orderList/' + id['date'] + '/' + id['date_'];
    // this.afDB.list(DBorderDay + '/new/' + id['key'] + '/other').set('reserve', '已預約');
  }

  address;
  copy(orderItem) {
    // console.log(orderItem['city'] + orderItem['dist'] + orderItem['road']);
    this.address = orderItem['city'] + orderItem['dist'] + orderItem['road'];
    var clipboard = new ClipboardJS('.btn');
    this.presentLoading(1500).then(res => { this.presentToast('成功複製') });
    // this.presentToast('成功複製');
  }

  targetphone;
  copyphone(orderItem) {
    // console.log(orderItem['phone']);
    this.targetphone = orderItem['phone']
    var clipboard = new ClipboardJS('.copyphone');
    this.presentLoading(1500).then(res => { this.presentToast('成功複製') });
    // this.presentToast('成功複製');
  }

  shareOrder;
  copy_pre(orderItem) {// console.log(orderItem);
    this.shareOrder = 'http://www.freeshops.co/order/' + orderItem['storeId'] + '/' + orderItem['orderKey'];
    var clipboard = new ClipboardJS('.btn1');
    this.presentLoading(1500).then(res=>{this.presentToast('成功複製')});
    // this.presentToast('成功複製');
  }

  /*
    async chooseAddressAction(orderItem) {
      console.log(orderItem);
      const actionSheet = await this.actionSheetController.create({
        buttons: [
          {
            text: "複製地址", icon: "ios-copy", handler: () => {
              this.copy(orderItem);
            }
          },
          {
            text: '開啟google Map', icon: 'ios-map', handler: () => {
              window.open(
                'https://www.google.com.tw/maps/place/' + orderItem['city'] + orderItem['dist'] + orderItem['road'],
                '_blank' // <- This is what makes it open in a new window.
              );
            }
          }, {
            text: '複製地址', icon: 'ios-map', handler: () => {
              this.clipboard.copy('https://www.google.com.tw/maps/place/' + orderItem['city'] + orderItem['dist'] + orderItem['road']);
              this.clipboard.paste().then(
                (resolve: string) => { this.presentToast('成功複製'); },
                (reject: string) => {
                  this.presentToast('請再試一次');
                  alert('Error: ' + reject);
                });
            }
          }, 
          { text: '取消', role: 'cancel', handler: () => { console.log('Cancel clicked', orderItem); } }
        ]
      });
      await actionSheet.present();
    }
  */

  fontType = 'standard';
  bigFont() {
    if (this.fontType == 'standard') {
      this.fontType = 'bigger';
    } else {
      this.fontType = 'standard';
    }
  }
  shopInfo;
  getShopInfo() {
    var path = this.url + '/shopInfo/2/' + this.storeId;
    this.fetchURL('get', path, {})
      .then(res => {
        this.shopInfo = res[0];
        //console.log('shopInfo', this.shopInfo);
      }).catch(e => { console.log('httpClient_error', e); });

    /*return new Promise<object>((resolve, reject) => {
      let porxy = 'https://cors-anywhere.herokuapp.com/';
      //https://rest.sandbox.lalamove.com/v3/cities
      let path = 'https://rest.sandbox.lalamove.com/v3/cities';
      var headers = new HttpHeaders({
        'Content-Type': 'application/json',
        'Authorization': auth(),
        'market': 'TW',
        'Request-ID': 'test11110'
      });
      function auth() {
        const SECRET = 'sk_test_onWMbsZOfcE4s89ibEfKy8pHQhpyufphEyDaiwoUZMAQQEgk7FLfZ2kCkMO4wLuz';
        let time = new Date().getTime().toString();//console.log("nowtime", time);
        const method = "GET";
        const path = "/v3/cities";
        //const rawSignature = `${time}\r\n${method}\r\n${path}\r\n\r\n${body}`;
        const rawSignature = `${time}\r\n${method}\r\n${path}\r\n\r\n`;
        const SIGNATURE = CryptoJS.HmacSHA256(rawSignature, SECRET).toString();
        const API_KEY = 'pk_test_42f221c5177cd6d9e94ec11829bfb417';
        const TOKEN = `hmac ${API_KEY}:${time}:${SIGNATURE}`//console.log(TOKEN);
        return TOKEN;
      }
      try {
        this.httpClient.get(porxy + path, { headers })
          .map(res => {
            resolve(res); //console.log('httpClient.post', res);
          }).subscribe(res => { });
      } catch (error) { console.log('httpClient_error', error); reject(error); }
    });        */
  }
  lala = {};
  quotations() {
    //"2022-04-11T02:07:39.00Z"    
    // console.log(this.lala[this.orderItem['orderKey']], newQuot, this.lala, this.orderItem, this.carType,);
    // console.log(this.lala[this.orderItem['orderKey']][this.carType], Boolean(this.lala[this.orderItem['orderKey']][this.carType]))
    //     let now = moment();
    //if (this.lala[this.orderItem['orderKey']][this.carType] && newQuot.hasOwnProperty('expiresAt')) {
    //   if (now.diff(this.lala[this.orderItem['orderKey']][this.carType]['expiresAt'], 'minutes') > 1) {
    //     console.log(now.diff(this.lala[this.orderItem['orderKey']][this.carType]['expiresAt'], 'minutes'));
    //     //  const co = { lat: "25.025504", lng: "121.569191" };
    //  const co2 = { lat: "24.9760811", lng: "121.5017688" };
    // const stop1 = { /* coordinates: co,*/address: "松仁路253巷1弄2號" };//, contact: { name: "", phone: "" } };
    // const stop2 = { /* coordinates: co2,*/ address: "指南路二段58號" };//, contact: { name: "", phone: "" } };
    var orderItem = this.orderItem; console.log(orderItem);
    let address1 = this.shopInfo['city'] + this.shopInfo['dist'] + this.shopInfo['road'];
    let address2 = orderItem['city'] + orderItem['dist'] + orderItem['road'];
    const stop1 = { address: address1 }//, contact: { name: this.shopInfo['shopName'], phone: this.shopInfo['shopPhone'] } };
    const stop2 = { address: address2 }//, contact: { name: orderItem['name'], phone: orderItem['phone'] } };
    let scheduleAt: string;
    if (this.deliverTime == '即刻') {
      //.setHours(8);//.getTime()//.toString();//moment().get. .toISOString().console.log(local.toLocaleString(), local.toISOString());//2022/4/2 上午1:07:31 // 2022-04-01T17:07:31.278Z // 2020-09-01T14:30:00.00Z"
      let local = new Date();
      local.setHours(local.getHours());// + 8);
      scheduleAt = ''; //local.toISOString();
    } else {//console.log(this.showDate);
      scheduleAt = moment(this.showDate).toISOString();
      //moment(this.showDate).add(8, "h").toISOString();//.format('YYYY-MM-DDTHH:mm:ss')
    }
    //console.log(scheduleAt);
    let body = {
      "scheduleAt": JSON.stringify(scheduleAt),
      "serviceType": this.carType,
      "language": "zh_TW",
      "stops": JSON.stringify([stop1, stop2]),
      "specialRequests": JSON.stringify(this.specialRequests)
    };

    this.loading.create({ message: '取得報價中...' }).then((response) => { response.present(); });
    this.fetchURL('post', this.url + '/quotation', body)
      .then(res => {
        this.loading.dismiss().then((response) => { }).catch((err) => {
          console.log('Error occured : ', err);
        });
        console.log(res['data']);
        console.log('quotations', res);
        if (res['data']['priceBreakdown']['surcharge']) { } else { res['data']['priceBreakdown']['surcharge'] = 0; }
        if (res['data']['priceBreakdown']['vat']) { } else { res['data']['priceBreakdown']['vat'] = 0; }
        this.lala[this.orderItem['orderKey']][this.carType] = res['data'];
        console.log('this.lala', this.lala);
      }).catch(e => {
        this.loading.dismiss().then((response) => { }).catch((err) => {
          console.log('Error occured : ', err);
        });
        console.log(e);
        this.presentToast('出現了一些問題，請聯繫我們並告知現在時間：' + moment().format('HH:mm'));
        //this.presentToast('五分鐘內報價不更新')
      })
    // } else {
    //   let expiresAt = moment(this.lala[this.orderItem['orderKey']][this.carType]['expiresAt']).format('HH:mm:ss');
    //   console.log(expiresAt, now.diff(this.lala[this.orderItem['orderKey']][this.carType]['expiresAt'], 'minutes'), now.format('HH:mm:ss'));

    //   console.log('5分鐘內.lala', this.lala);
    // }
    // } else {
    //   let address1 = this.shopInfo['city'] + this.shopInfo['dist'] + this.shopInfo['road'];
    //   let address2 = orderItem['city'] + orderItem['dist'] + orderItem['road'];
    //   const stop1 = { address: address1 }//, contact: { name: this.shopInfo['shopName'], phone: this.shopInfo['shopPhone'] } };
    //   const stop2 = { address: address2 }//, contact: { name: orderItem['name'], phone: orderItem['phone'] } };
    //   let scheduleAt: string;
    //   if (this.deliverTime == '即刻') {
    //     let local = new Date();
    //     local.setHours(local.getHours() + 8)
    //     scheduleAt = local.toISOString();
    //   } else {//console.log(this.showDate);
    //     scheduleAt = moment(this.showDate).add(8, "h").toISOString();//.format('YYYY-MM-DDTHH:mm:ss')
    //   }
    //   console.error(scheduleAt);
    //   let body = {
    //     "data": {
    //       "scheduleAt": scheduleAt,
    //       "serviceType": this.carType,
    //       "language": "zh_TW",
    //       "stops": [stop1, stop2],
    //       "specialRequests": this.specialRequests
    //     }
    //   };
    //   this.postlala('/v3/quotations', body)
    //     .then(res => {//console.log('quotations', res);
    //       console.log('this.lala', this.lala);
    //       this.lala[this.orderItem['orderKey']][this.carType] = res['data'];
    //       console.log('this.lala', this.lala);
    //     }).catch(e => { console.log(e); })
    // }
  }

  orderLALA() {
    if (this.lala[this.orderItem['orderKey']][this.carType]) {
      var phone = this.orderItem['phone'];
      if (Object.values(this.orderItem['phone']).length > 10) {
        var temp: string = this.orderItem['phone'];
        //const re = new RegExp('^09\\d{8}$');re.test(temp);console.log(re.test(temp));
        phone = temp.substring(0, 4) + temp.substring(5, 8) + temp.substring(9);
      } else {
        phone = this.orderItem['phone'];
      }
      console.log(phone);
      var sender = {
        "stopId": this.lala[this.orderItem['orderKey']][this.carType]['stops'][0]['stopId'],
        "name": this.shopInfo['shopName'],
        "phone": '+886' + (this.shopInfo['shopPhone']).substring(1)
      };

      var recipients = [
        {
          "stopId": this.lala[this.orderItem['orderKey']][this.carType]['stops'][1]['stopId'],
          "name": this.orderItem['name'],
          "phone": '+886' + (phone).substring(1),
        }
      ];

      if (this.orderItem['custRemark']) {
        recipients['remarks'] = this.orderItem['custRemark'];
      }
      console.log(recipients);
      let body = {
        "quotationId": this.lala[this.orderItem['orderKey']][this.carType]['id'],
        "sender": JSON.stringify(sender),
        "recipients": JSON.stringify(recipients),
        "isPODEnabled": true, // optional
        "isRecipientSMSEnabled": true, // optional
        "paymentMethod": "CASH"
      }

      this.loading.create({ message: '處理中...' }).then((response) => { response.present(); });
      this.fetchURL('post', this.url + '/order/' + this.lala[this.orderItem['orderKey']][this.carType]['id'], body)
        .then(res => {
          console.log(res['data']);
          this.orderItem['lalaOrderId'] = res['data']['id'];
          this.orderItem['lalaShareLink'] = res['data']['shareLink'];
          this.patchOrder(this.orderItem);
          this.loading.dismiss().then((response) => {
            this.showStatus('deliver');
          }).catch((err) => {
            console.log('Error occured : ', err);
          });
        }).catch(e => {
          this.presentToast('出現一些問題，請重新再試');
          this.presentDeliver(false);
          this.loading.dismiss().then((response) => { }).catch((err) => {
            console.log('Error occured : ', err);
          }); console.log(e);
        }); /* */
    } else {
      if (this.carType) {
        this.presentToast('尚未取得報價，請稍等');

      } else {
        this.presentToast('選擇車型');
      }
    }
  }

  openShareLink(orderItem) {
    console.log(orderItem);

    this.fetchURL('get', this.url + '/order/' + orderItem['lalaOrderId'], {})
      .then(async res => {
        console.log(res);

        const alert = await this.alertController.create({
          header: '現金支付運費：' + res['data']['priceBreakdown']['total'],
          subHeader: '若司機已接單，請聯繫LALA客服取消',
          buttons: [{
            text: '取消LALA', cssClass: 'secondary', handler: () => {
              this.deleteLALA(orderItem);
            }
          }, {
            text: '追蹤LALA', handler: data => {/**/
              this.iab.create(orderItem['lalaShareLink']);
            }
          }]
        });
        await alert.present();
      });
    /* */
  }

  async deleteLALA(orderItem) {
    const alert = await this.alertController.create({
      header: '若司機已接單，請聯繫LALA客服取消',
      buttons: [{
        text: '取消LALA', handler: data => {
          this.fetchURL('delete', this.url + '/order/' + orderItem['lalaOrderId'], {})
            .then(res => {
              if (res['success']) {
                this.presentToast('已取消LALA配送，請回「新訂單」確認');// console.log(res);
                var path = this.url + '/orderList/' + this.storeId + '/' + orderItem['orderKey'];
                var body: Object = {
                  'status': 'new',
                  'lalaOrderId': '',
                  'lalaShareLink': ''
                }
                this.fetchURL('patch', path, body)
                  .then(res => {
                    this.getOrder();
                    // console.log()
                    // this.orderList['deliver'][this.orderItem['date']][this.orderItem['orderKey']]['lalaOrderId'] = '';
                    // this.orderList['deliver'][this.orderItem['date']][this.orderItem['orderKey']]['lalaShareLink'] = '';
                    // this.changeRef.detectChanges();
                  }).catch(e => { })
              } else {
                this.presentToast('已複製LALA訂單編號，請利用APP「在線客服」取消訂單');
                this.copy2();
              }
            }).catch(e => {
              console.error(e);
              this.presentToast('已複製LALA訂單編號，請利用APP「在線客服」取消訂單');
              this.copy2();
            });
        }
      }, {
        text: '略過', cssClass: 'secondary', handler: () => {
        }
      }]
    });
    await alert.present();  /* */
  }
  copy2() {
    var clipboard = new ClipboardJS('.btn2');
    var goLALA = setTimeout(() => {
      this.iab.create('https://apps.apple.com/tw/app/lalamove-%E7%94%A8%E6%88%B6%E7%89%88-%E5%8D%B3%E6%99%82%E9%80%9F%E9%81%9E%E5%8F%8A%E8%B2%A8%E9%81%8Bcall%E8%BB%8A/id735701965')
    }, 3000)
  }
  presentDeliver(orderItem) {
    this.orderItem = orderItem; console.log(orderItem);
    if (orderItem) {
      if (this.deliverCard) {
        console.log('關掉card');
        this.deliverCard = false;
        this.carType = undefined;
        this.specialRequests = [];
      } else {
        this.deliverCard = true;
        console.log('打開card');
      }
    } else {
      console.log('關掉card');
      this.deliverCard = false;
      this.carType = undefined;
      this.specialRequests = [];
    }
    //this.checkRequired();
  }

  specialRequests = [];
  carType: string;//"MOTORCYCLE","SUV","VAN","TRUCK330" 
  pickerCarType(carType) {
    if (this.carType == carType) {
      this.carType = undefined;
      this.presentToast('選擇車型');
    } else {
      this.carType = carType;
      this.openCarType = true;
      this.priceDetail = false;
      if (this.lala[this.orderItem['orderKey']]) {
        this.quotations();
      } else {
        this.lala[this.orderItem['orderKey']] = {};
        this.quotations();
      }
    }
    console.log(this.carType, Boolean(this.carType));
  }
  pickerService(service) {
    if (this.checkRequired(service)) {
      let aa = this.specialRequests.filter(item => item != service)
      this.specialRequests = aa;
    } else {
      this.specialRequests.push(service);
    }
    //console.log(this.specialRequests);
  }
  checkRequired(prop) {
    return this.specialRequests.some(item => item == prop);
  }
  priceDetail = false;
  openCarType = false;
  openPriceDetail() {
    if (this.carType) {
      if (this.priceDetail) {
        this.priceDetail = false;
      } else {
        this.priceDetail = true;
        this.openCarType = false;
      }
    } else {
      this.presentToast('選擇車型');
    }
  }
  //================================================
  async presentLoading(sec) {
    const loading = await this.loading.create({
      cssClass: 'my-custom-class',
      translucent: true,
      //message: '更新中......',
      duration: sec
    });
    await loading.present();
    const { role, data } = await loading.onDidDismiss();
  }

  goToAnalysis() {
    this.router.navigateByUrl('/analysis');
  }


  async presentToast(message) {
    const toast = await this.toastController.create({
      position: 'middle',  //default:"bottom" | "middle" | "top"
      message: message,
      duration: 2000,
      cssClass: 'toastBlack'
    });
    toast.present();
  }
  arrivalNotice = 0;

  goToShareOrder(orderItem) {
    var key = orderItem['orderKey'];
    this.router.navigateByUrl('/order/' + orderItem['storeId'] + '/' + key);
  }

  goToDetail(orderItem) {
    if (this.identity == 'store') {
      console.log(orderItem);
      var key = orderItem['orderKey'];
      var format = this.dateFormat(orderItem.date);
      this.router.navigateByUrl('/orderDetail/' + format['year'] + format['mon'] + format['day'] + '/' + key);
    } else {
      var key = orderItem['orderKey'];
      this.router.navigateByUrl('/orderDetails/' + key);
    }
  }
  goToScheduleOrder() {
    console.log('scheduleOrder');
    this.router.navigateByUrl('/scheduleOrder');
  }

  goToMenu() {
    this.router.navigateByUrl('/cs/' + this.storeId);
  }

  objectValues = Object.values;
  objectKeys = Object.keys;

  checkSomeKey(orderKey) {
    return this.openDetail.some(item => item == orderKey);
  }
  orderBy(prop) {
    var item = Object.values(prop).sort(function (one, two) {
      if (one['time'] == two['time']) {
        return one['numberPlate'] > two['numberPlate'] ? 1 : -1;
      }
      return one['time'] > two['time'] ? 1 : -1;
    });
    return item;
  }
  orderByDay(prop) {
    //console.log(prop);
    var item = Object.values(prop).sort(function (one, two) {
      //console.log(Boolean(Object.keys(one)< Object.keys(two)));
      return Object.keys(one) > Object.keys(two) ? 1 : -1;
    });
    return item;
  }
  orderByTime(prop: string) { //console.log(prop);
    var spec = Object.values(prop).sort(function (one, two) {
      if (one['date'] == two['date']) {
        if (one['time'] == two['time']) {
          return one['numberPlate'] > two['numberPlate'] ? 1 : -1;
        }
        return one['time'] > two['time'] ? 1 : -1;
      }
      return one['date'] < two['date'] ? 1 : -1;
    });
    return spec;
  }
  orderByCreateTime(prop: string) {
    var spec = Object.values(prop).sort(function (one, two) {
      return parseInt(moment(one['createTime']).format('YYYYMMDDHHmmss')) - parseInt(moment(two['createTime']).format('YYYYMMDDHHmmss'));
    });
    return spec;
  }
  orderByClientTime(prop: object) {
    var item: any[] = Object.values(Object.values(prop)).sort(function (one, two) {
      if (one['date'] == two['date']) {
        return one['time'] < two['time'] ? 1 : -1;
      }
      return one['date'] > two['date'] ? 1 : -1;
    });
    return item;
  }
  dateToMonDate(prop: string) {
    //format('YYYY-MM-DDTHH:mm:ss');
    var year = prop.substring(0, 4);
    var mon = prop.substring(5, 7);
    var day = prop.substring(8);
    //    console.log(year, mon, date);
    var date = {};
    date['year'] = year;
    date['mon'] = mon;
    date['day'] = day;
    //  console.log(format['year'], format['mon'], format['date']);
    return date;
  }
  getlocalTime(prop: string) {
    return moment(prop)/*.add(9, 'h')*/.format('YYYY-MM-DD HH:mm');
  }
  countDrink(orderItem) {
    //console.log(orderItem);
    if (this.status == 'prepare') {
      return orderItem.reduce((pre, item, i, array) => {
        return pre + item['quan'];
      }, 0);
    } else {
      var itemList = orderItem;
      return Object.values(itemList).reduce((pre, item, i, array) => {
        return pre + item['quan'];
      }, 0);
    }
  }
  //============================datetime====================================
  deliverTime = '即刻';
  selectDeliverTime(time: string) {
    this.carType = undefined;
    this.lala = {}
    this.deliverTime = time;
    if (time == '預約') {
      this.lalaDatePicker();
    } else {
      this.showDate = '';
    }
  }

  async lalaDatePicker() {
    var now = moment();//.add(9, 'months');
    var nowMon = now.format('MM');
    var nextMon = now.add(1, 'months').format('MM');
    var mon = [];
    mon[0] = { text: parseInt(nowMon) + '月', value: nowMon };
    mon[1] = { text: parseInt(nextMon) + '月', value: nextMon };
    //console.log(mon);
    var day = [];
    for (var i = 0; i < 31; i++) {
      if (i < 9) { var d = '0' + (i + 1).toString(); } else { var d = (i + 1).toString(); }
      day[i] = { text: parseInt(d) + '日', value: d };//console.log(day[i]);
    } //console.log(day);
    var hour = [];
    var startTime = 8; var endTime = 23;
    hour[0] = { text: '時', value: '' };
    for (var i = 1; i < (endTime - startTime + 1); i++) {
      if ((i + startTime) < 10) { var h = '0' + (i + startTime).toString(); } else { var h = (i + startTime).toString(); }
      hour[i] = { text: h, value: h };
    } //console.log(hour);
    var min = [];
    min = [{ text: '分', value: '' }, { text: '00', value: '00' }, { text: '15', value: 15 }, { text: '30', value: 30 }, { text: '45', value: 45 }];
    const picker = await this.picker.create({
      columns: [//name: 'year',prefix: 'Year',options: [  { text: '2020', value: 1 },{ text: '2019', value: 2 }]
        { name: 'space', options: [{ text: '', value: '' }] }, { name: 'mons', options: mon }, { name: 'days', options: day, selectedIndex: parseInt(now.format('DD')) - 1 }, { name: 'hours', options: hour, selectedIndex: parseInt(now.format('HH')) - 8 },
        { name: 'mins', options: min, selectedIndex: 1 }, { name: 'space', options: [{ text: '', value: '' }] }
      ], buttons: [{
        text: '取消', handler: () => {
          //this.showDate = '選擇出餐時間';
          var nowDate = moment().format('YYYY-MM-DDTHH:mm:ss');
          //this.setDateTime(nowDate);
        }
      }, {
        text: '確定', handler: data => {
          var nowTime = moment().format('YYYYMMDDHHmmss');
          // console.log(parseInt(nowTime.substring(0, 4) + data.mons.value + data.days.value + data.hours.value + data.mins.value));
          // console.log(parseInt(nowTime.substring(0, 12)));
          // console.log(parseInt(nowTime.substring(0, 4) + data.mons.value + data.days.value + data.hours.value + data.mins.value) - parseInt(nowTime.substring(0, 12)));
          // console.log(parseInt(nowTime.substring(0, 4) + data.mons.value + data.days.value + data.hours.value + data.mins.value) - parseInt(nowTime.substring(0, 12)) < 30);
          if (parseInt(nowTime.substring(0, 4) + data.mons.value + data.days.value + data.hours.value + data.mins.value) - parseInt(nowTime.substring(0, 12)) < 30) {
            this.presentToast('預約「30分鐘」以後，或改為「即刻」');
            this.showDate = '';
            this.deliverTime = '即刻';
            this.changeRef.detectChanges();
          } else {
            this.showDate = moment(moment().format('YYYY') + data.mons.value + data.days.value + 'T' + data.hours.value + data.mins.value + '00').format('YYYYMMDDTHHmmss');
            this.deliverTime = '預約';
            this.presentToast('取貨時間' + data.mons.value + '月' + data.days.value + '日 ,' + data.hours.value + ':' + data.mins.value);
            this.changeRef.detectChanges();
          }
        }
      }]
    });
    await picker.present();
  }
  moment = moment;
  timeButton = '';
  orderItem;
  showDate = '';
  selectTimeButton(orderItem: string) {
    this.presentToast('請確認出貨時間');
    this.datetimePicker();
    this.orderItem = orderItem;
    this.changeRef.detectChanges();
    // this.presentToast('修改成功！');

  }
  async datetimePicker() {
    var now = moment();//.add(9, 'months');
    var nowMon = now.format('MM');
    var nextMon = now.add(1, 'months').format('MM');
    var mon = [];
    mon[0] = { text: parseInt(nowMon) + '月', value: nowMon };
    mon[1] = { text: parseInt(nextMon) + '月', value: nextMon };
    //console.log(mon);
    var day = [];
    for (var i = 0; i < 31; i++) {
      if (i < 9) { var d = '0' + (i + 1).toString(); } else { var d = (i + 1).toString(); }
      day[i] = { text: parseInt(d) + '日', value: d };//console.log(day[i]);
    } //console.log(day);
    var hour = [];
    var startTime = 8; var endTime = 23;
    for (var i = 0; i < (endTime - startTime + 1); i++) {
      if ((i + startTime) < 10) { var h = '0' + (i + startTime).toString(); } else { var h = (i + startTime).toString(); }
      hour[i] = { text: h, value: h };
    } //console.log(hour);
    var min = [];
    min = [{ text: '00', value: '00' }, { text: '15', value: 15 }, { text: '30', value: 30 }, { text: '45', value: 45 }];
    const picker = await this.picker.create({
      columns: [//name: 'year',prefix: 'Year',options: [  { text: '2020', value: 1 },{ text: '2019', value: 2 }]
        { name: 'space', options: [{ text: '', value: '' }] }, { name: 'mons', options: mon }, { name: 'days', options: day, selectedIndex: parseInt(now.format('DD')) - 1 }, { name: 'hours', options: hour, selectedIndex: parseInt(now.format('HH')) - 8 },
        { name: 'space', options: [{ text: ':', value: '' }] }, { name: 'mins', options: min }, { name: 'space', options: [{ text: '', value: '' }] }
      ], buttons: [{
        text: '取消', handler: () => {
          //this.showDate = '選擇出餐時間';
          var nowDate = moment().format('YYYY-MM-DDTHH:mm:ss');
          //this.setDateTime(nowDate);
        }
      }, {
        text: '確定', handler: data => {
          var nowTime = moment().format('YYYYMMDDHHmmss');
          console.log(parseInt(nowTime.substring(0, 4) + data.mons.value + data.days.value + data.hours.value + data.mins.value));
          console.log(parseInt(nowTime.substring(0, 12)));
          console.log(parseInt(nowTime.substring(0, 4) + data.mons.value + data.days.value + data.hours.value + data.mins.value) < parseInt(nowTime.substring(0, 12)));

          if (parseInt(nowTime.substring(0, 4) + data.mons.value + data.days.value + data.hours.value + data.mins.value) < parseInt(nowTime.substring(0, 12))) {
            this.presentToast('出貨時間已過，更改為「儘快出餐」');
            //this.showDate = '儘快出餐'; this.timeButton = '儘快出餐';
            this.deliverTime = '即刻';
            this.setDateTime(this.orderItem, this.formatDate(nowTime));
            this.changeRef.detectChanges();
          } else {
            this.showDate = data.mons.value + '月' + data.days.value + '日 ,' + data.hours.value + ':' + data.mins.value;
            this.deliverTime = '預約';
            this.setDateTime(this.orderItem, this.formatDate(nowTime.substring(0, 4) + data.mons.value + data.days.value + data.hours.value + data.mins.value + '00'));
            this.presentToast('出貨時間' + data.mons.value + '月' + data.days.value + '日 ,' + data.hours.value + ':' + data.mins.value + '取餐');
            this.changeRef.detectChanges();
          }
        }
      }]
    });
    await picker.present();
  }
  setDateTime(orderItem, nowTime) {
    var body: object = {
      mon: moment(nowTime).format('YYYY-MM'),
      day: moment(nowTime).format('YYYY-MM-DD'),
      date: moment(nowTime).format('YYYY-MM-DD'),
      date_: moment(nowTime).format('YYYY-MM-DD'),
      time: moment(nowTime).format('HH:mm')
    };
    //console.log(orderItem, this.orderList[orderItem['status']][orderItem['orderKey']]);
    this.fetchURL('patch', this.url + '/orderList/' + this.storeId + '/' + orderItem['orderKey'], body)
      .then(() => { this.showStatus(this.status); });
  }

  formatDate(date: string) {
    //2021 04 27 14 11 28 //moment("2014-02-27T10:00:00");
    var newDate = date.substring(0, 4) + '-' + date.substring(4, 6) + '-' + date.substring(6, 8) + 'T' + date.substring(8, 10) + ':' + date.substring(10, 12) + ':' + date.substring(12);
    return newDate;
  }

  dateFormat(orderDate) {
    //format('YYYY-MM-DDTHH:mm:ss');
    var year = orderDate.substring(0, 4);
    var mon = orderDate.substring(5, 7);
    var day = orderDate.substring(8);
    //    console.log(year, mon, date);
    var date = {};
    date['year'] = year;
    date['mon'] = mon;
    date['day'] = day;
    //  console.log(format['year'], format['mon'], format['date']);
    return date;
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
          }).catch(e => { reject(e); console.log('httpClient_error', e); });
        //   });
      } else if (method == 'post') {
        //this.http.post(path, body, headers).then(res => {resolve(res.data);}).catch(e => {
        this.http_client('post', path, body)
          .then(res => {
            resolve(res);
          }).catch(e => { reject(e); console.log('httpClient_error', e); });
        //  });
      } else if (method == 'patch') {
        //this.http.patch(path, body, headers).then(res => {resolve(res.data);}).catch(e => {
        this.http_client('patch', path, body)
          .then(res => {
            resolve(res);
          }).catch(e => { reject(e); console.log('httpClient_error', e); });
        //   });
      } else if (method == 'delete') {
        //this.http.delete(path, {}, headers).then(res => {resolve(res.data);}).catch(e => {
        this.http_client('delete', path, {})
          .then(res => {
            resolve(res);
          }).catch(e => { reject(e); console.log('httpClient_error', e); });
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
              resolve(res);//console.log('map___' ,res)
            }).subscribe(res => { }, error => { reject(error); });
        } catch (error) { console.log('httpClient_error', error); reject(error); }
      });
    } else if (method == 'post') {
      return new Promise<Object>((resolve, reject) => {
        try {
          this.httpClient.post(proxy + path, body, option)
            .map(res => {
              resolve(res);
            }).subscribe(res => { }, error => { reject(error); });
        } catch (error) { console.log('httpClient_error', error); reject(error); }
      });
    } else if (method == 'patch') {
      return new Promise<Object>((resolve, reject) => {
        try {
          this.httpClient.patch(proxy + path, body, option)
            .map(res => {
              resolve(res);
            }).subscribe(res => { }, error => { reject(error); });
        } catch (error) { console.log('httpClient_error', error); reject(error); }
      });
    } else if (method == 'delete') {
      return new Promise<Object>((resolve, reject) => {
        try {
          this.httpClient.delete(proxy + path, option)
            .map(res => {
              resolve(res);
            }).subscribe(res => { }, error => { reject(error); });
        } catch (error) { console.log('httpClient_error', error); reject(error); }
      });
    } else {

    }
  }



  //=-------------------tableCard--------------------=
  presentTable(orderItem) {
    console.log(orderItem);
    if (orderItem) {
      if (this.tableCard) {
        this.tableCard = false;
        console.log('關掉card');
      } else {
        if (!this.chooseItem) { this.chooseItem = '排位取號'; }
        this.table = orderItem['tableNo'];
        this.orderKey = orderItem['orderKey'];
        this.tableCard = true;
        this.getTable();
        console.log('打開card');
      }
    } else {
      this.tableCard = false;
      console.log('關掉card');
    }
  }

  getTable() {
    var path = this.url + '/tableClass/' + this.storeId;

    this.fetchURL('get', path, {})
      .then(res => {
        Object.values(res).forEach(item => {
          //  this.tableClassList[item['tableClass']] = {};
          this.tableClassList[item['tableClass']] = item;
        });
        var path = this.url + '/tableList/' + this.storeId;
        this.fetchURL('get', path, {})
          .then(res => {
            Object.values(res).forEach(item => {
              this.tableClassList[item['tableClass']]['tableList'] = {};
              this.tableClassList[item['tableClass']]['tableList'][item['tableNo']] = item;
              //console.log(item, this.tableClassList);
              this.nameList.push(item['tableNo']);
            });
          }).catch(e => { console.log('httpClient_error', e); });
      }).catch(e => { console.log('httpClient_error', e); });
  }

  chooseTable(item) {
    this.chooseItem = item;//console.log(item);
  }
  selectTable() {
    this.table = this.chooseItem;
    var path = this.url + '/cart/' + this.storeId + '/' + this.orderKey;
    var body: Object = {
      'tableNo': this.table
    }

    this.fetchURL('patch', path, body)
      .then(res => { }).catch(e => { console.log('httpClient_error', e); });
    this.presentTable(false);
  }

  async deleteTable(oldTableClass) {
    //console.log(oldTableClass);
    const alert = await this.alertController.create({
      header: '確定刪除「' + oldTableClass + '」區域？',
      buttons: [
        {
          text: '取消', role: 'cancel', cssClass: 'secondary', handler: () => { console.log('Confirm Cancel'); }
        }, {
          text: '確定', handler: data => {
            this.fetchURL('delete', this.url + '/tableClass/' + this.storeId + '/' + oldTableClass, {})
              .then(res => {
              }).catch(e => { console.log('httpClient_error', e); });

            this.fetchURL('delete', this.url + '/tableList/' + this.storeId + '/' + oldTableClass, {})
              .then(res => {
              }).catch(e => { console.log('httpClient_error', e); });

            // this.afDB.list(this.userId + '/setting/table/tableClass/' + oldTableClass).remove();
            // this.afDB.list(this.userId + '/setting/table/tableItem/' + oldTableClass).remove();
            this.tableUpdate = true;
            this.ngOnInit();//console.log('deleteTable', this.tableUpdate);
          }
        }
      ]
    });
    await alert.present();
  }
  async addTable() {
    const alert = await this.alertController.create({
      header: '桌號名稱',
      message: '輸入起始編號 及 結束編號',
      inputs: [{ name: 'tableClass', type: 'text', placeholder: '座位區命名' }, { name: 'startNumber', type: 'tel', placeholder: '起始編號' }, { name: 'endNumber', type: 'tel', placeholder: '結束編號' }],
      buttons: [
        {
          text: '取消', role: 'cancel', cssClass: 'secondary', handler: () => { console.log('Confirm Cancel'); }
        }, {
          text: '確定', handler: data => {
            if (!data.tableClass || !data.endNumber || !data.startNumber) {
              if (!data.tableClass) { this.presentToast('區域未命名'); }
              if (!data.startNumber) { this.presentToast('未輸入起始值'); }
              if (!data.endNumber) { this.presentToast('未輸入結束值'); }
            } else {

              var validaTable = this.nameList.some(item => { return item == data.tableClass; });
              //console.log('validaTable', validaTable, 'nameList', this.nameList);
              if (validaTable) {
                this.presentToast('區域名稱已存在');
              } else {
                var startNumber = parseInt(data.startNumber);
                var endNumber = parseInt(data.endNumber);
                if (startNumber > endNumber) {
                  var tmp = startNumber; startNumber = endNumber; endNumber = tmp;
                } else {
                  var createTime = moment().format('YYYYMMDDHHmmss');
                  this.tableClassList[data.tableClass] = {
                    'tableClass': data.tableClass,
                    createTime: createTime
                  };

                  var body: Object = {
                    'storeId': this.storeId,
                    'tableClass': data.tableClass,
                  }

                  this.fetchURL('post', this.url + '/tableClass', body)
                    .then(res => { }).catch(e => { console.log('httpClient_error', e); });

                  for (var i = startNumber; i <= endNumber; i++) {
                    var tableNumber = data.tableClass + i; console.log(tableNumber);
                    this.tableClassList[data.tableClass]['tableList'] = {};
                    this.tableClassList[data.tableClass]['tableList'][tableNumber] = {
                      'tableClass': data.tableClass,
                      'tableNo': tableNumber,
                      createTime: createTime
                    };
                    var body: Object = {
                      'storeId': 'store111',
                      'tableClass': data.tableClass,
                      'tableNo': tableNumber
                    }

                    this.fetchURL('post', this.url + '/tableList', body)
                      .then(res => { }).catch(e => { console.log('httpClient_error', e); });
                    //console.log(this.tableClassList);

                    this.tableUpdate = true;
                    this.ngOnInit(); console.log('addTable');
                  }
                }
              }
            }
          }
        }
      ]
    });
    await alert.present();
  }



  /*
  getCustDetail() {
    var path = this.url + '/custDetail/' + this.userId;
        this.fetchURL('get', path, {})
          .then(res => {
            for (const key in res) {
              const custItem = res[key];
              this.custDetail[custItem['custKey']] = custItem;
            }
            console.log(this.custDetail);
          }).catch(e => { console.log('httpClient_error', e); });
  } */
  /*
    this.firebase.onNotificationOpen().forEach(data => {
        console.log('onNotificationOpen__', data);
        if (data.wasTapped) {//如果app在前台
          console.log('Received in background');
        } else {//如果app在後台
          console.log('Received in foreground');
        }
      });
    this.firebase.onNotificationOpen().subscribe(
      async notification => {
        !notification.tap
          ? console.log('The user was using the app when the notification arrived...')
          : console.log('The app was closed when the notification arrived...');
        let notificationAlert = await this.alertController.create({
          header: notification.title,//message: msg, subHeader: msg,
          message: notification.body,
          buttons: ['Ok']
        });
        notificationAlert.present();
      },
      error => {
        console.error('Error getting the notification', error);
      });
 
    this.firebase.activateFetched().then(activated => {
      console.log('activateFetched__', activated);
    }).catch(error => {
      console.error('error__', error);
    });
    this.firebase.fetch().then(data => {
      console.log('fetch__', data);
    }).catch(error => {
      console.error('error__', error);
    });*/



  // postlala(path, body) {
  //   return new Promise<object>((resolve, reject) => {
  //     let porxy = 'https://cors-anywhere.herokuapp.com/';
  //     //https://rest.sandbox.lalamove.com/v3/cities
  //     let wholePath = 'https://rest.sandbox.lalamove.com' + path;
  //     var headers = new HttpHeaders({
  //       'Content-Type': 'application/json',
  //       'Authorization': auth(JSON.stringify(body)),
  //       'market': 'TW',
  //       'Request-ID': 'test11110'
  //     });
  //     function auth(body) {
  //       const SECRET = 'sk_test_onWMbsZOfcE4s89ibEfKy8pHQhpyufphEyDaiwoUZMAQQEgk7FLfZ2kCkMO4wLuz';
  //       let time = new Date().getTime().toString();//console.log("nowtime", time);
  //       const method = "POST";
  //       //const path = "/v3/quotations";
  //       const rawSignature = `${time}\r\n${method}\r\n${path}\r\n\r\n${body}`;
  //       //const rawSignature = `${time}\r\n${method}\r\n${path}\r\n\r\n`;
  //       const SIGNATURE = CryptoJS.HmacSHA256(rawSignature, SECRET).toString();
  //       const API_KEY = 'pk_test_42f221c5177cd6d9e94ec11829bfb417';
  //       const TOKEN = `hmac ${API_KEY}:${time}:${SIGNATURE}`//console.log(TOKEN);
  //       return TOKEN;
  //     }
  //     try {
  //       this.httpClient.post(porxy + wholePath, body, { headers })
  //         .map(res => {
  //           resolve(res); //console.log('httpClient.post', res);
  //         }).subscribe(res => { });
  //     } catch (error) { console.log('httpClient_error', error); reject(error); }
  //   });
  // }
  // deletelala(path) {
  //   return new Promise<object>((resolve, reject) => {
  //     let porxy = 'https://cors-anywhere.herokuapp.com/';
  //     //https://rest.sandbox.lalamove.com/v3/cities
  //     let wholePath = 'https://rest.sandbox.lalamove.com' + path;
  //     var headers = new HttpHeaders({
  //       'Content-Type': 'application/json',
  //       'Authorization': auth(),
  //       'market': 'TW',
  //       'Request-ID': 'test11110'
  //     });
  //     function auth() {
  //       const SECRET = 'sk_test_onWMbsZOfcE4s89ibEfKy8pHQhpyufphEyDaiwoUZMAQQEgk7FLfZ2kCkMO4wLuz';
  //       let time = new Date().getTime().toString();//console.log("nowtime", time);
  //       const method = "DELETE";
  //       const rawSignature = `${time}\r\n${method}\r\n${path}\r\n\r\n`;
  //       const SIGNATURE = CryptoJS.HmacSHA256(rawSignature, SECRET).toString();
  //       const API_KEY = 'pk_test_42f221c5177cd6d9e94ec11829bfb417';
  //       const TOKEN = `hmac ${API_KEY}:${time}:${SIGNATURE}`//console.log(TOKEN);
  //       return TOKEN;
  //     }
  //     try {
  //       this.httpClient.delete(porxy + wholePath, { headers })
  //         .map(res => {
  //           resolve(res); //console.log('httpClient.post', res);
  //         }).subscribe(
  //           res => { console.log('res', res); },
  //           error => {
  //             console.log(error);
  //             this.presentToast('無法取消，請參閱lalamove取消訂單');
  //           })
  //     } catch (error) {
  //       this.presentToast('無法取消，請參閱「lalamove」>「常見問題」>「取消訂單」');
  //       //https://www.lalamove.com/taiwan/taipei/zh/user-faq
  //       // 訂單尚未媒合到司機前，或媒合到司機之五分鐘內皆可直接點選「取消訂單」。

  //       // 未媒合成功前取消訂單
  //       // 訂單尚未媒合到司機前您都可以在媒合畫面直接長按「取消」鍵來取消該筆訂單。"

  //       // 訂單媒合成功五分鐘內
  //       // 點選右上方「取消」> 確認取消，該筆訂單即取消成功。

  //       // 訂單媒合成功五分鐘以上
  //       // 訂單已媒合到司機並超過五分鐘後欲取消訂單，請使用APP內文字客服，將有即時客服人員協助處理，為保障您與司機夥伴雙方的權益，您無法自行取消已媒合之訂單。

  //       // 如司機已達目的地後取消訂單，將有空車費用產生(該車種起跳價一半費用)
  //       console.log('httpClient_error', error); reject(error);
  //     }
  //   });
  // }
  //   this.getlala('/v3/cities').then(v=>{console.log(v)})
  // getlala(path) {
  //   return new Promise<object>((resolve, reject) => {
  //     let porxy = 'https://cors-anywhere.herokuapp.com/';
  //     //https://rest.sandbox.lalamove.com/v3/cities
  //     let wholePath = 'https://rest.lalamove.com' + path;
  //     var headers = new HttpHeaders({
  //       'Content-Type': 'application/json',
  //       'Authorization': auth(),
  //       'market': 'TW',
  //       'Request-ID': 'test11110'
  //     });
  //     function auth() {
  //       const SECRET = 'sk_prod_3cpvcjRWrxnVQRXT8NE7Qf8ryDxKVYBwdls8yov0T7nlbXlHouB+yZpeqW9vsEUc';
  //       let time = new Date().getTime().toString();//console.log("nowtime", time);
  //       const method = "GET";
  //       //const path = "/v3/quotations";
  //       //const rawSignature = `${time}\r\n${method}\r\n${path}\r\n\r\n${body}`;
  //       const rawSignature = `${time}\r\n${method}\r\n${path}\r\n\r\n`;
  //       const SIGNATURE = CryptoJS.HmacSHA256(rawSignature, SECRET).toString();
  //       const API_KEY = 'pk_prod_870ba79cc469a103dc0e4aa7ce9724b1';
  //       const TOKEN = `hmac ${API_KEY}:${time}:${SIGNATURE}`//console.log(TOKEN);
  //       return TOKEN;
  //     }
  //     try {
  //       this.httpClient.get(porxy + wholePath, { headers })
  //         .map(res => {
  //           resolve(res); //console.log('httpClient.get', res);
  //         }).subscribe(res => { });
  //     } catch (error) { console.log('httpClient_error', error); reject(error); }
  //   });
}