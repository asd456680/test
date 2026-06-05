import { environment } from '../../environments/environment';
import { Component, OnInit, ViewChild } from '@angular/core';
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

import { format, resolve } from 'url';
import { rejects } from 'assert';
import { ChangeDetectorRef } from '@angular/core'


import { ImagePicker } from '@ionic-native/image-picker/ngx';
import { Crop } from '@ionic-native/crop/ngx';
import { File } from '@ionic-native/file/ngx';

import { IonContent as Content } from '@ionic/angular';
import * as ClipboardJS from 'clipboard/dist/clipboard.min.js';
import { InAppBrowser } from '@ionic-native/in-app-browser/ngx';
import { BLE } from '@ionic-native/ble/ngx';
import { TextEncoder, TextDecoder } from 'text-encoding';
import { BluetoothService } from '../bluetooth.service';

import { Push, PushObject, PushOptions } from '@ionic-native/push/ngx';

@Component({
  selector: 'app-store-detail',
  templateUrl: './store-detail.page.html',
  styleUrls: ['./store-detail.page.scss'],
})
export class StoreDetailPage implements OnInit {

  objectValues = Object.values;
  objectKeys = Object.keys;

  orderByTime(prop: string) {
    var spec = Object.values(prop).sort(function (one, two) {
      return one['createTime'] > two['createTime'] ? 1 : -1;
    });
    return spec;
    // return one['createTime'] - two['createTime'];
  }
  percent(one, two) {
    var percent = Math.round((one / two) * 1000) / 10;
    return percent;
  }

  substr(str: string, star, end) {
    return str.substring(star, end);
  }
  substrTag(str: string) {
    return str.substring(0, 12);
  }
  countDrink(orderItem) {
    // console.log(orderItem);
    var itemList = orderItem;
    return Object.values(itemList)
      // .filter(item => item['className'] != '價格調整')
      // .filter(item => item['selling'] == 1)
      .reduce((pre, item, i, array) => {
        return pre + item['quan'];
      }, 0);
  }

  includesDay(day: string) {
    return this.businessDay.includes(day);
  }

  //==========================
  url = environment.apiUrl;

  storeId;
  status;
  identity;
  pageName;
  pageType;
  //===========shopInfo==========
  unfilled = false;

  userForm;
  shopName: string;
  shopPhone: number;
  homePhone: number;
  lineURL: string;
  email: string;
  ownerID: string;
  ownerName: string;
  city: string;
  dist: string;
  road: string;
  openingHours = '00:00';
  closingTime = '00:00';
  businessDay = '';

  openStayIn = false;
  openTakeOut = false;
  openDelivery = false;

  timeSetting = false;
  timeReserve = false;
  shopStatus = false;
  deliCustSetting: boolean;
  isClosed = false;
  //===========QRCode==============
  online;
  shopUrl = '請完成驗證，獲得客戶端網址';
  inputShopUrl = '請完成驗證，獲得客戶端網址';
  storeUrl = '';

  //===========table==============
  tableCard = false;
  nameList = [];
  tableClassList = {};
  //===========fee==============
  deliveryArea = 1;
  serviceFee = 0;
  deliveryFee = 0;
  freeShipping = 0;
  freeShippingConditions = '';
  discount;
  DB_discount;
  //===========modifyPSW============

  newPsw: string;
  checkPsw: string;
  //===========encrypt============

  // menuPage = false;
  // orderListPage = false;
  reportPage = false;
  storePage = false;
  //===========invoicePayflow===========
  //===========bonus============
  //===========printArea==============
  printArea = {};
  printCard;
  print = {};
  printName;

  //============clientInfo==============
  userId: string;
  userName: string;
  userPhone: number;

  constructor(
    public alertController: AlertController, public toastController: ToastController,
    public navCtrl: NavController, private router: Router, private route: ActivatedRoute,
    public actionSheetController: ActionSheetController, private picker: PickerController,
    private navStorage: NativeStorage, private push: Push,
    private http: HTTP, private httpClient: HttpClient, public loading: LoadingController,
    private changeRef: ChangeDetectorRef// this.changeRef.detectChanges();
    , private imagePicker: ImagePicker, private crop: Crop, private file: File
    , private iab: InAppBrowser, private ble: BLE, private BTService: BluetoothService
  ) { }
  setDeli: string;

  showDeli = [];
  deliveryCard = false;
  lastPage;

  previewDeli() {
    if (this.setDeli) {
      this.showDeli = this.setDeli.split('\n');
    }
    //this.fetchURL('patch', this.url + '/fee/' + this.storeId + '/freeShipping', { freeShippingConditions: this.setDeli });
    console.log(this.showDeli);
    //alert(this.showDeli + '_' + JSON.stringify(this.setDeli));
    this.presentDeliveryCard();


  }

  presentDeliveryCard() {
    if (this.deliveryCard) {
      this.deliveryCard = false;
      console.log('關掉card');
    } else {
      this.deliveryCard = true;
      console.log('打開card');
    }
  }



  ngOnInit() { console.log('ngOnInit'); }

  ionViewDidEnter() { }//this.presentToast('ionViewWillEnter');}//console.log('ionViewWillEnter'); }
  ionViewWillEnter() {//this.presentToast('ionViewWillEnter');
    this.navStorage.getItem('shopInfo').then(
      data => {
        console.log(data);
        //alert(JSON.stringify(data));
        this.userId = data['nowUser'];
        this.storeId = data['storeId'];
        this.status = data['status'];
        this.identity = data['identity'];
        this.lastPage = data['lastPage'];
        //============================================
        this.initData();
        //============================================
      }, error => {
        console.log(error);
         /*  this.storeId = 'xinyitogo';//'store111';//'x01f5l4t';//'xinyitogo';
        this.userId = 'xinyitogo';
        this.identity = 'store';
        this.initData();
        //    */        alert('請重新整理或重新登入'); this.router.navigateByUrl('/login'); console.log('goToLogin');
      });
    console.log('ionViewDidEnter');
  }
  nextf(input) {
    console.log(input);
  }
  checkUber() {
    var path = this.url + '/shopInfo/2/' + this.storeId; //資訊
    this.fetchURL('get', path, {})
      .then(res => {
        // console.log(res);
        var item = res[0];
        this.uberStoreId = item['uber'];
        this.changeRef.detectChanges();
        if (this.uberStoreId && this.uberStoreId != 'work' && this.uberStoreId != 'no' && this.uberStoreId != 'want' && this.uberStoreId != 'stop' && this.uberStoreId != 'apply') {
          this.presentToast('已申請');
        } else {
          this.iab.create('https://login.uber.com/oauth/v2/authorize?client_id=CmWXpZqHSSGeK5naaUhBD-AmYrwDe6Aw&response_type=code&redirect_uri=https://www.freeshops.co/ubersucc');
        }
      });
  }

  shopUrlhttps

  copy1() {
    var clipboard = new ClipboardJS('.btn');
    this.presentLoading(1200).then(res => { this.presentToast('成功複製') });
  }
  @ViewChild('shopNameInput') shopNameInput;
  uber
  uber1
  initData() {
    this.navStorage.getItem('uber').then(
      data => {
        this.uber = data['storeId'];
      });
    this.navStorage.getItem('nowUser').then(
      data => {
        this.uber1 = data['storeId'];
      });
    var pageType = this.route.snapshot.paramMap.get('type');
    this.pageType = pageType;
    console.log(this.pageType);
    if (pageType == 'shopOnline') {
      this.pageName = '店鋪營業設定';
    } else if (pageType == 'QRcode') {
      this.pageName = '線上點餐管理';
      // } else if (pageType == 'discount') {
      //   this.pageName = '店舖公告';
    } else if (pageType == 'deliver') {
      this.pageName = '運費規則';
    } else if (pageType == 'newProd') {
      this.pageName = '新品上市';
    } else if (pageType == 'modifyPSW') {
      this.pageName = '更改密碼';
    } else if (pageType == 'showInBrand') {
      this.pageName = '申請商家曝光';
    } else if (pageType == 'cancelAccount') {
      this.pageName = '註銷帳號';
    } else if (pageType == 'plugIn') {
      this.pageName = '外掛模組申請';
    } else if (pageType == 'invoicePayflow') {
      this.pageName = '發票與金流作業';
    } else if (pageType == 'bonus') {
      this.pageName = '加值服務';
    } else if (pageType == 'encrypt') {
      this.pageName = '權限管理';
    } else if (pageType == 'printArea') {
      this.pageName = '列印設定';

    } else if (pageType == 'clientInfo') {
      this.pageName = '個人資料';
    } else if (pageType == 'freeshop') {
      this.pageName = '關於自由點';
    } else if (pageType == 'service') {
      this.pageName = '聯絡我們';
    } else {
      this.pageName = '其他';
    }
    this.getInfo(this.pageType);
  }
  ionViewWillLeave() { console.log('ionViewWillLeave'); }
  ionViewDidLeave() { console.log('ionViewDidLeave'); }
  ngOnDestroy() { console.log('ngOnDestroy'); }
  fee = {};
  getFee() {
    var path = this.url + '/fee/' + this.storeId;
    this.fetchURL('get', path, {})
      .then(res => {
        // console.log(res);
        for (const key in res) {
          const item = res[key];
          // console.log(item['feeKey'].includes(this.storeId));
          if (item['feeKey'].includes(this.storeId)) {
            this.ship[item['feeKey']] = item;
          } else {
            this.fee[item['feeKey']] = item;
            // console.log(item['fee'],Boolean(item['fee']))
            if (item['fee']) { } else { item['fee'] = 0; }
            if (item['feeKey'] == 'deliveryArea') { this.deliveryArea = item['fee']; }
            if (item['feeKey'] == 'serviceFee') { this.serviceFee = item['fee']; }
            if (item['feeKey'] == 'deliveryFee') { this.deliveryFee = item['fee']; }
            if (item['feeKey'] == 'freeShipping') {
              this.freeShipping = item['fee'];
              if (item['freeShippingConditions']) {
                this.setDeli = item['freeShippingConditions'];
              } else { this.setDeli = ''; }
            }
            if (item['feeKey'] == 'discount') {
              if (item['freeShippingConditions']) {
                this.discount = item['freeShippingConditions'];
              }
            }
          }
        }
      }).catch(e => { console.log('httpClient_error', e); });
  }
  getInfo(pageType) {
    var method = 'get';
    if (pageType == 'discount' || pageType == 'deliver' || pageType == 'newProd') {
      this.getFee();
    } else {
      if (pageType == 'shopOnline') {
        var path = this.url + '/shopInfo/2/' + this.storeId; //資訊
        var method = 'post';
        this.getFee();
        this.getOnline();
      } else if (pageType == 'QRcode') {
        this.getFee();
        this.getOnline();
        this.getTable();
      } else if (pageType == 'encrypt') {
      } else if (pageType == 'invoicePayflow') {
      } else if (pageType == 'bonus') {
      } else if (pageType == 'printArea') {
        var path = this.url + '/printArea/' + this.storeId;
        // this.navStorage.getItem('BLE').then(device => {
        //   this.printArea = device;
        // }).catch(error => { // console.log('error', error, typeof (error), Boolean(error));
        //   this.printArea = {};
        // })
      } else if (pageType == 'clientInfo') {
        var path = this.url + '/clientInfo/' + this.userId;
      } else if (pageType == 'freeshop') {
      } else if (pageType == 'service') {
      } else if (pageType == 'plugIn') {
        var path = this.url + '/shopInfo/2/' + this.storeId; //資訊
      } else if (pageType == 'cancelAccount') {
        // this.pageName = '註銷帳號';
      } else {
      }

      this.fetchURL(method, path, {})
        .then(res => {
          console.log(res);
          var item = res[0];
          if (pageType == 'shopOnline') {
            this.shopName = item['shopName'];
            this.shopPhone = item['shopPhone'];
            this.homePhone = item['homePhone'];
            this.lineURL = item['lineURL'];
            this.email = item['email'];
            this.city = item['city'];
            this.dist = item['dist'];
            this.road = item['road'];
            if (item['openingHours']) { this.openingHours = item['openingHours']; }
            if (item['closingTime']) { this.closingTime = item['closingTime']; }
            this.businessDay = item['businessDay']
            this.ownerID = item['ownerId'];
            this.ownerName = item['ownerName'];
            this.showImageSrc = item['shopLogo'];
          } else if (pageType == 'QRcode') {

          } else if (pageType == 'encrypt') {//} else if (pageType == 'fee') {
            this.reportPage = item['reportPage'];
            this.storePage = item['storePage'];
          } else if (pageType == 'invoicePayflow') {
          } else if (pageType == 'showInBrand') {
          } else if (pageType == 'plugIn') {
            this.shopUrlhttps = "https://www.freeshops.co/cs/" + this.storeId;
            this.uberStoreId = item['uber'];
          } else if (pageType == 'cancelAccount') {
            // this.pageName = '註銷帳號';
          } else if (pageType == 'bonus') {
          } else if (pageType == 'printArea') {
            if (res) {
              for (const key in res) {
                const element = res[key];
                let deviceId = element['deviceId'];
                this.printArea[deviceId] = element;
                this.autoConn(element).then(print => {
                  this.printArea[print['deviceId']]['isconn'] = true;
                  this.printBlueT(deviceId, print['serviceId'], print['charaId']);
                }).catch(error => {
                  if (error) {
                  } else {
                    this.presentToast('無法連線，請再試一次');
                    //this.presentToast('請再試一次'); 
                  }
                  // if (this.first) {
                  //   this.first = false;
                  //   reject(print);
                  //   this.ble.autoConnect(print['deviceId'], onConnected.bind(this), onDisconnected.bind(this));//this.printNewOrder(print), this.presentToast('請再試一次'));
                  // } else {
                  //   reject(false); this.presentToast('請再試一次');
                  //   //可能有密碼
                  //   this.checkConnect(print['deviceId']);
                  // }
                })
                // this.ble.isConnected(deviceId)
                //   .then(connected => {
                //     this.printArea[deviceId]['isconn'] = true;
                //   }, () => {
                //     this.printArea[deviceId]['isconn'] = false;
                //   })
              }
              this.changeRef.detectChanges();
            } else {
              this.printArea = {};
            }
            console.log('get printArea', JSON.stringify(item));
          } else if (pageType == 'clientInfo') {
            this.userId = item['userId'];
            this.userName = item['userName'];
            this.userPhone = item['userPhone'];
            this.email = item['email'];
            this.city = item['city'];
            this.dist = item['dist'];
            this.road = item['road'];
          } else if (pageType == 'freeshop') {
          } else if (pageType == 'service') {
          } else { }
        }).catch(e => { console.log('httpClient_error', e); });
    }
  }

  getOnline() {
    this.fetchURL('get', this.url + '/shopInfo/3/' + this.storeId, {})
      .then(res => {
        // console.log(res);
        var item = res[0];
        if (item['online']) {
          this.online = true;
          this.shopUrl = 'http://www.freeshops.co/cs/' + this.storeId;
          this.storeUrl = 'http://www.freeshops.co';
          this.inputShopUrl = this.shopUrl;
          this.openStayIn = item['openStayIn'];
          this.openTakeOut = item['openTakeOut'];
          this.openDelivery = item['openDelivery'];
          this.timeSetting = item['timeSetting'];
          this.timeReserve = item['timeReserve'];
          this.shopStatus = item['shopStatus'];
          this.isClosed = item['isClosed'];
          this.deliCustSetting = item['deliCustSetting'];
          if (this.deliCustSetting) { this.shipping = 'custom'; } else { this.shipping = 'fixed'; }
          this.fetchURL('get', this.url + '/shopInfo/2/' + this.storeId, {})
            .then(data => {
              this.shopName = data[0]['shopName'];
            });
        } else {
          this.online = false;
          this.shopUrl = '請完成驗證，獲得客戶端網址';
        }
      });
  }

  async deleteClient() {
    const alert = await this.alertController.create({
      header: '將無法回復資料，請確認註銷。',
      buttons: [{
        text: '註銷', cssClass: 'secondary', handler: () => {
          this.checkDelete();
        }
      }, {
        text: '取消', role: 'cancel', cssClass: 'secondary', handler: () => { console.log('Confirm Cancel'); }
      }]
    });
    await alert.present();
  }

  async checkDelete() {
    const alert = await this.alertController.create({
      header: '資料將永久刪除',
      buttons: [{
        text: '確定', cssClass: 'secondary', handler: () => {
          this.fetchURL('delete', this.url + '/shopInfo/' + this.storeId, {})
            .then(data => {
              this.presentToast('已註銷此帳戶');
              this.router.navigateByUrl('/login');
            });
        }
      }, {
        text: '取消', role: 'cancel', cssClass: 'secondary', handler: () => { console.log('Confirm Cancel'); }
      }]
    });
    await alert.present();
  }
  async checkField() {
    const alert = await this.alertController.create({
      header: '遇到問題了嗎？ 立即保存 或 LINE詢問',
      buttons: [
        {
          text: '立即LINE詢問', cssClass: 'secondary', handler: () => {
            this.goToLINE();
          }
        },
        {
          text: '保存', handler: data => {
            var pageType = this.pageType;
            if (pageType == 'shopOnline') {
              if (this.shopName && this.shopPhone && this.ownerID && this.ownerName && this.road && this.city && this.dist) {
                this.online = true;
                this.save('shopInfo');
                this.save('discount');
                this.unfilled = false;
              } else {
                this.unfilled = true;
                this.presentToast('必填欄位未填');
              }
              // } else if (pageType == 'deliver') {
              //   this.save(pageType);
              // } else if (pageType == 'discount') {
              //   // if (this.DB_discount) {
              //   this.save(pageType);
              //   /*} else {
              //        this.fetchURL('post', this.url + '/fee', {
              //          'storeId': this.storeId,
              //          'fee': 0,
              //          'feeName': '店舖公告',
              //          'feeKey': 'discount',
              //          'freeShippingConditions': this.discount
              //        }).then(data => { this.presentToast('新增成功') }).catch(e => { });
              //   }*/
            } else if (pageType == 'newProd') {
            } else if (pageType == 'modifyPSW') {
              if (this.newPsw == this.checkPsw) {
                this.save('modifyPSW');
              } else {
                this.newPsw = '';
                this.checkPsw = '';
                this.presentToast('密碼不一致，請重新輸入');
              }
            } else if (pageType == 'showInBrand') {

            } else if (pageType == 'QRcode') {
              this.save('QRcode');
              this.save('deliver');
              this.save('serviceFee');
            } else if (pageType == 'encrypt') {
              this.save(pageType);
            } else if (pageType == 'invoicePayflow') {
            } else if (pageType == 'bonus') {
            } else if (pageType == 'printArea') {
            } else if (pageType == 'clientInfo') {
              this.save(pageType);
            } else if (pageType == 'freeshop') {
            } else if (pageType == 'service') {
            } else if (pageType == 'cancelAccount') {
              this.navCtrl.back();
            } else { }
          }
        }
      ]
    });
    await alert.present();
  }


  patchMenu() {
    this.fetchURL('post', this.url + '/getwebhook/updateMenu/213b02fe-0d7a-4677-855f-844c68d9dd69/cola', {})
      .then(res => { this.presentToast(res); })
      .catch(e => { this.presentToast(e); });
  }
  menu() {
    this.fetchURL('get', this.url + '/getwebhook/getMenu/213b02fe-0d7a-4677-855f-844c68d9dd69', {})
      .then(res => { this.presentToast(res); })
      .catch(e => { this.presentToast(e); });
  }
  hour() {
    // this.fetchURL('get', this.url + '/getwebhook/holidayHours/213b02fe-0d7a-4677-855f-844c68d9dd69', {})
    //       .then(res => { this.presentToast(res); })
    //       .catch(e => { this.presentToast(e); });

    const holidayHoursData = {
      holiday_hours: {
        '2024-12-24': {
          open_time_periods: [
            { start_time: '09:00', end_time: '18:00' }
          ]
        },
        '2024-12-25': {
          open_time_periods: [
            { start_time: '00:00', end_time: '00:00' } // 餐厅在这一天关闭
          ]
        }
      }
    };
    this.fetchURL('post', this.url + '/getwebhook/holidayHours/213b02fe-0d7a-4677-855f-844c68d9dd69', holidayHoursData
    )
      .then(res => { this.presentToast(res); })
      .catch(e => { this.presentToast(e); });
  }

  setDB_fee(path, body) {
    return new Promise<void>((resolve, rejects) => {// console.log(path + '_body_' + JSON.stringify(body));
      this.fetchURL('patch', path, body)
        .then(data => {
          resolve();
        }).catch(e => {
          alert('errorCode:set_fee_error' + JSON.stringify(e));
        });
    });
  }

  save(pageType) {
    // console.log(pageType);
    if (pageType == 'shopInfo') {
      //if (this.showImageSrc) { this.uploadImage(this.showImageSrc); }
      var path = this.url + '/shopInfo/' + this.storeId;
      var body: Object = {
        storeId: this.storeId,
        'shopName': this.shopName,
        'shopPhone': this.shopPhone,
        'homePhone': this.homePhone,
        'lineURL': this.lineURL,
        'email': this.email,
        'ownerID': this.ownerID,
        'ownerName': this.ownerName,
        'city': this.city,
        'dist': this.dist,
        'road': this.road,
        'openingHours': this.openingHours,
        'closingTime': this.closingTime,
        'businessDay': this.businessDay,
        online: this.online
      };
    } else if (pageType == 'QRcode') {
      var path = this.url + '/shopInfo/' + this.storeId;
      /*if (this.openStayIn || this.openTakeOut || this.openDelivery) {
        var online = true;
      } else { var online = false; }*/
      let deliCustSetting; console.log(this.shipping);
      if (this.shipping == 'fixed') { deliCustSetting = 0; } else { deliCustSetting = 1; }
      var body: Object = {
        storeId: this.storeId,
        'openStayIn': this.openStayIn,
        'openTakeOut': this.openTakeOut,
        'openDelivery': this.openDelivery//,online: online
        , 'timeSetting': this.timeSetting
        , 'timeReserve': this.timeReserve
        , 'shopStatus': this.shopStatus
        , 'deliCustSetting': deliCustSetting,
        'isClosed': this.isClosed
      };

    } else if (pageType == 'serviceFee') {
      var path = this.url + '/fee/' + this.storeId + '/serviceFee';
      var body: Object = {
        'fee': this.serviceFee
      };
    } else if (pageType == 'deliver') {
      var path = this.url + '/fee/' + this.storeId + '/freeShipping';
      var body: Object = {
        'freeShippingConditions': this.setDeli,
        'feeKey': 'freeShipping',
      };
    } else if (pageType == 'discount') {
      var path = this.url + '/fee/' + this.storeId + '/discount';
      var body: Object = {
        'freeShippingConditions': this.discount,
        'feeKey': 'discount'
      }
    } else if (pageType == 'newProd') {
    } else if (pageType == 'modifyPSW') {
      var path = this.url + '/shopInfo/' + this.storeId;
      var body: Object = {
        'password': this.checkPsw
      }

    } else if (pageType == 'showInBrand') {
    } else if (pageType == 'cancelAccount') {

    } else if (pageType == 'encrypt') {/*
      var DBsetting = this.userId + '/setting/encrypt';
      //this.afDB.list(DBsetting).set('menuPage', this.menuPage);
      //this.afDB.list(DBsetting).set('orderListPage', this.orderListPage);
      //this.afDB.list(DBsetting).set('personPage', this.personPage);
      this.afDB.list(DBsetting).set('reportPage', this.reportPage);
      this.afDB.list(DBsetting).set('storePage', this.storePage);*/
    } else if (pageType == 'invoicePayflow') {
    } else if (pageType == 'bonus') {
    } else if (pageType == 'printArea') {
      //this.navCtrl.back();//this.goBack();

    } else if (pageType == 'clientInfo') {
      var path = this.url + '/clientInfo/' + this.userId;
      var body: Object = {
        'userName': this.userName,
        'userPhone': this.userPhone,
        'email': this.email,
        'city': this.city,
        'dist': this.dist,
        'road': this.road
      };
    } else if (pageType == 'freeshop') {
    } else if (pageType == 'service') {
    } else { }
    // console.log(body);
    if (pageType == 'printArea') {
    } else {
      this.fetchURL('patch', path, body)
        .then(res => {
          console.log(path);
          this.presentToast('保存成功');
          this.navCtrl.back();//this.goBack();
        }).catch(e => { this.presentToast('保存失敗，請勿輸入表情符號，或檢查網路連線') });
      //this.goBack();
    }


  }

  //==============================店舖上線================================
  openShop() {
    console.log('openShop', this.shopStatus);
  }
  changeOnlineMealstyle(type) {
    console.log(type, this.openStayIn, this.openTakeOut, this.openDelivery);
  }

  showImageSrc;

  pickerImages() {
    var options = { maximumImagesCount: 1, quality: 50 };
    this.imagePicker.getPictures(options).then(
      results => {
        for (var i = 0; i < results.length; i++) {
          this.cropImage(results[i]);
        }
      },
      err => { console.log(err); });
  }
  cropImage(imgPath) {
    this.crop.crop(imgPath, { quality: 10 }).then(
      newPath => { this.showCroppedImage(newPath.split('?')[0]) },
      error => { console.log('Error cropping image' + error); });
  }
  //croppedImagepath;
  showCroppedImage(ImagePath) {
    var splitPath = ImagePath.split('/');
    var imageName = splitPath[splitPath.length - 1];
    var filePath = ImagePath.split(imageName)[0];
    //const randomId = Math.random().toString(36).substring(2, 8); console.log('randomId', randomId);
    this.file.readAsDataURL(filePath, imageName).then(
      base64 => {
        this.showImageSrc = base64;
        this.uploadImage(base64);
      },
      error => { alert('Error in showing image' + error); });
  }
  uploadImage(imageURI) {
    // var that = this;
    // this.presentLoading();
    // return new Promise<any>((resolve, reject) => {
    //   var itemDBAddress = this.userId + '/shopInfo/shopLogo';
    //   var storageRef = //this.afStorage.ref(itemDBAddress);
    //   this.encodeImageUri(imageURI, function (image64) {
    //     var updateTack = storageRef//.putString(image64, 'data_url');
    //     updateTack.then(
    //       snapshot => {
    //         snapshot.ref.getDownloadURL().then(url => {//alert('url: ' + url);
    //           that.getImageSrc();
    //           //that.afDB.list(that.userId + '/shopInfo').set('shopLogo', url);
    //           resolve(url);
    //         });
    //       },
    //       err => { reject(err); })
    //   });
    // });
  }

  getImageSrc() {
    var itemDBAddress = this.userId + '/shopInfo/shopLogo';
    // this.afStorage.ref(itemDBAddress)
    //   .getDownloadURL().forEach(url => {
    //     console.log('url: ', url);
    //     this.showImageSrc = url;
    //   }).catch(err => {
    //     console.log(err);
    //     this.showImageSrc = false;
    //   });
  }

  async deleteImages() {
    const alert = await this.alertController.create({
      header: '確認刪除照片？',
      buttons: [
        {
          text: '取消', role: 'cancel', cssClass: 'secondary', handler: () => { /*console.log('Confirm Cancel'); */ }
        }, {
          text: '確定', handler: data => {
            var itemDBAddress = this.userId + '/shopInfo/shopLogo';
            // this.afStorage.ref(itemDBAddress).delete();
            // this.afDB.list(itemDBAddress).remove();
            this.showImageSrc = false;
          }
        }
      ]
    });
    await alert.present();
  }

  //this.presentLoading();
  async presentLoading(sec) {
    const loading = await this.loading.create({
      cssClass: 'my-custom-class',
      translucent: true,
      // message: '上傳中.....',
      duration: sec
    });
    await loading.present();
    const { role, data } = await loading.onDidDismiss();
  }

  encodeImageUri(imageUri, callback) {
    var c = document.createElement('canvas');
    var ctx = c.getContext("2d");
    var img = new Image();
    img.onload = function () {
      var aux: any = this;
      c.width = aux.width;
      c.height = aux.height;
      ctx.drawImage(img, 0, 0);
      var dataURL = c.toDataURL("image/jpeg");
      callback(dataURL);
    };
    img.src = imageUri;
  }

  //===========================================================================================

  checkInputField(type) {
    if (type == 'deliveryArea') {
      if (this.deliveryArea > 3) { this.presentToast('配送範圍不超過3公里'); }
      if (this.deliveryArea < 1) { this.presentToast('配送範圍小於1公里'); }
    }
  }

  async chooseCity() {
    var citys = [{ text: '台北市', value: '台北市' }, { text: '新北市', value: '新北市' }, { text: '基隆市', value: '基隆市' }, { text: '桃園市', value: '桃園市' }, { text: '新竹縣', value: '新竹縣' }, { text: '新竹市', value: '新竹市' }, { text: '苗栗縣', value: '苗栗縣' }, { text: '彰化縣', value: '彰化縣' }, { text: '臺中市', value: '臺中市' }, { text: '南投縣', value: '南投縣' }, { text: '雲林縣', value: '雲林縣' }, { text: '嘉義縣', value: '嘉義縣' }, { text: '嘉義市', value: '嘉義市' }, { text: '台南市', value: '台南市' }, { text: '高雄市', value: '高雄市' }, { text: '屏東縣', value: '屏東縣' }, { text: '宜蘭縣', value: '宜蘭縣' }, { text: '花蓮縣', value: '花蓮縣' }, { text: '臺東縣', value: '臺東縣' }, { text: '澎湖縣', value: '澎湖縣' }, { text: '金門縣', value: '金門縣' }, { text: '連江縣', value: '連江縣' }]
    const picker = await this.picker.create({
      columns: [{ name: 'city', options: citys }],
      buttons: [
        {
          text: '取消', role: 'cancel', cssClass: 'secondary', handler: () => { console.log('Confirm Cancel'); }
        }, {
          text: '確定', handler: data => {
            this.city = data['city'].value;
            //  this.afDB.list(this.userId + '/shopInfo').set('city', this.city);
            this.ngOnInit();
          }
        }]
    });
    await picker.present();
  }
  async chooseDist() {
    var dists;
    switch (this.city) {
      case '台北市': { //dists=['中正區','大同區','中山區','松山區','大安區','萬華區','信義區','士林區','北投區','內湖區','南港區','文山區'];
        dists = [{ text: '中正區', value: '中正區' }, { text: '大同區', value: '大同區' }, { text: '中山區', value: '中山區' }, { text: '松山區', value: '松山區' }, { text: '大安區', value: '大安區' }, { text: '萬華區', value: '萬華區' }, { text: '信義區', value: '信義區' }, { text: '士林區', value: '士林區' }, { text: '北投區', value: '北投區' }, { text: '內湖區', value: '內湖區' }, { text: '南港區', value: '南港區' }, { text: '文山區', value: '文山區' }]; break;
      } case '新北市': { //dists=['板橋區','新莊區','中和區','永和區','土城區','樹林區','三峽區','鶯歌區','三重區','蘆洲區','五股區','泰山區','林口區','八里區','淡水區','三芝區','石門區','金山區','萬里區','汐止區','瑞芳區','貢寮區','平溪區','雙溪區','新店區','深坑區','石碇區','坪林區','烏來區'];
        dists = [{ text: '板橋區', value: '板橋區' }, { text: '新莊區', value: '新莊區' }, { text: '中和區', value: '中和區' }, { text: '永和區', value: '永和區' }, { text: '土城區', value: '土城區' }, { text: '樹林區', value: '樹林區' }, { text: '三峽區', value: '三峽區' }, { text: '鶯歌區', value: '鶯歌區' }, { text: '三重區', value: '三重區' }, { text: '蘆洲區', value: '蘆洲區' }, { text: '五股區', value: '五股區' }, { text: '泰山區', value: '泰山區' }, { text: '林口區', value: '林口區' }, { text: '八里區', value: '八里區' }, { text: '淡水區', value: '淡水區' }, { text: '三芝區', value: '三芝區' }, { text: '石門區', value: '石門區' }, { text: '金山區', value: '金山區' }, { text: '萬里區', value: '萬里區' }, { text: '汐止區', value: '汐止區' }, { text: '瑞芳區', value: '瑞芳區' }, { text: '貢寮區', value: '貢寮區' }, { text: '平溪區', value: '平溪區' }, { text: '雙溪區', value: '雙溪區' }, { text: '新店區', value: '新店區' }, { text: '深坑區', value: '深坑區' }, { text: '石碇區', value: '石碇區' }, { text: '坪林區', value: '坪林區' }, { text: '烏來區', value: '烏來區' }]; break;
      } case '基隆市': { //dists=['仁愛區','中正區','信義區','中山區','安樂區','暖暖區','七堵區'];
        dists = [{ text: '仁愛區', value: '仁愛區' }, { text: '中正區', value: '中正區' }, { text: '信義區', value: '信義區' }, { text: '中山區', value: '中山區' }, { text: '安樂區', value: '安樂區' }, { text: '暖暖區', value: '暖暖區' }, { text: '七堵區', value: '七堵區' }]; break;
      } case '桃園市': { //dists=['桃園區','中壢區','平鎮區','八德區','楊梅區','蘆竹區','大溪區','龍潭區','龜山區','大園區','觀音區','新屋區','復興區'];
        dists = [{ text: '桃園區', value: '桃園區' }, { text: '中壢區', value: '中壢區' }, { text: '平鎮區', value: '平鎮區' }, { text: '八德區', value: '八德區' }, { text: '楊梅區', value: '楊梅區' }, { text: '蘆竹區', value: '蘆竹區' }, { text: '大溪區', value: '大溪區' }, { text: '龍潭區', value: '龍潭區' }, { text: '龜山區', value: '龜山區' }, { text: '大園區', value: '大園區' }, { text: '觀音區', value: '觀音區' }, { text: '新屋區', value: '新屋區' }, { text: '復興區', value: '復興區' }]; break;
      } case '新竹縣': { //dists=['竹北市','竹東鎮','新埔鎮','關西鎮','湖口鄉','新豐鄉','峨眉鄉','寶山鄉','北埔鄉','芎林鄉','橫山鄉','尖石鄉','五峰鄉'];
        dists = [{ text: '竹北市', value: '竹北市' }, { text: '竹東鎮', value: '竹東鎮' }, { text: '新埔鎮', value: '新埔鎮' }, { text: '關西鎮', value: '關西鎮' }, { text: '湖口鄉', value: '湖口鄉' }, { text: '新豐鄉', value: '新豐鄉' }, { text: '峨眉鄉', value: '峨眉鄉' }, { text: '寶山鄉', value: '寶山鄉' }, { text: '北埔鄉', value: '北埔鄉' }, { text: '芎林鄉', value: '芎林鄉' }, { text: '橫山鄉', value: '橫山鄉' }, { text: '尖石鄉', value: '尖石鄉' }, { text: '五峰鄉', value: '五峰鄉' }]; break;
      } case '新竹市': { //dists=['東區','北區','香山區'];
        dists = [{ text: '東區', value: '東區' }, { text: '北區', value: '北區' }, { text: '香山區', value: '香山區' }]; break;
      } case '苗栗縣': { //dists=['苗栗市','頭份市','竹南鎮','後龍鎮','通霄鎮','苑裡鎮','卓蘭鎮','造橋鄉','西湖鄉','頭屋鄉','公館鄉','銅鑼鄉','三義鄉','大湖鄉','獅潭鄉','三灣鄉','南庄鄉','泰安鄉'];
        dists = [{ text: '苗栗市', value: '苗栗市' }, { text: '頭份市', value: '頭份市' }, { text: '竹南鎮', value: '竹南鎮' }, { text: '後龍鎮', value: '後龍鎮' }, { text: '通霄鎮', value: '通霄鎮' }, { text: '苑裡鎮', value: '苑裡鎮' }, { text: '卓蘭鎮', value: '卓蘭鎮' }, { text: '造橋鄉', value: '造橋鄉' }, { text: '西湖鄉', value: '西湖鄉' }, { text: '頭屋鄉', value: '頭屋鄉' }, { text: '公館鄉', value: '公館鄉' }, { text: '銅鑼鄉', value: '銅鑼鄉' }, { text: '三義鄉', value: '三義鄉' }, { text: '大湖鄉', value: '大湖鄉' }, { text: '獅潭鄉', value: '獅潭鄉' }, { text: '三灣鄉', value: '三灣鄉' }, { text: '南庄鄉', value: '南庄鄉' }, { text: '泰安鄉', value: '泰安鄉' }]; break;
      } case '彰化縣': { //dists=['彰化市','員林市','和美鎮','鹿港鎮','溪湖鎮','二林鎮','田中鎮','北斗鎮','花壇鄉','芬園鄉','大村鄉','永靖鄉','伸港鄉','線西鄉','福興鄉','秀水鄉','埔心鄉','埔鹽鄉','大城鄉','芳苑鄉','竹塘鄉','社頭鄉','二水鄉','田尾鄉','埤頭鄉','溪州鄉'];
        dists = [{ text: '彰化市', value: '彰化市' }, { text: '員林市', value: '員林市' }, { text: '和美鎮', value: '和美鎮' }, { text: '鹿港鎮', value: '鹿港鎮' }, { text: '溪湖鎮', value: '溪湖鎮' }, { text: '二林鎮', value: '二林鎮' }, { text: '田中鎮', value: '田中鎮' }, { text: '北斗鎮', value: '北斗鎮' }, { text: '花壇鄉', value: '花壇鄉' }, { text: '芬園鄉', value: '芬園鄉' }, { text: '大村鄉', value: '大村鄉' }, { text: '永靖鄉', value: '永靖鄉' }, { text: '伸港鄉', value: '伸港鄉' }, { text: '線西鄉', value: '線西鄉' }, { text: '福興鄉', value: '福興鄉' }, { text: '秀水鄉', value: '秀水鄉' }, { text: '埔心鄉', value: '埔心鄉' }, { text: '埔鹽鄉', value: '埔鹽鄉' }, { text: '大城鄉', value: '大城鄉' }, { text: '芳苑鄉', value: '芳苑鄉' }, { text: '竹塘鄉', value: '竹塘鄉' }, { text: '社頭鄉', value: '社頭鄉' }, { text: '二水鄉', value: '二水鄉' }, { text: '田尾鄉', value: '田尾鄉' }, { text: '埤頭鄉', value: '埤頭鄉' }, { text: '溪州鄉', value: '溪州鄉' }]; break;
      } case '臺中市': { //dists=['中區','東區','南區','西區','北區','北屯區','西屯區','南屯區','太平區','大里區','霧峰區','烏日區','豐原區','后里區','石岡區','東勢區','新社區','潭子區','大雅區','神岡區','大肚區','沙鹿區','龍井區','梧棲區','清水區','大甲區','外埔區','大安區','和平區'];
        dists = [{ text: '中區', value: '中區' }, { text: '東區', value: '東區' }, { text: '南區', value: '南區' }, { text: '西區', value: '西區' }, { text: '北區', value: '北區' }, { text: '北屯區', value: '北屯區' }, { text: '西屯區', value: '西屯區' }, { text: '南屯區', value: '南屯區' }, { text: '太平區', value: '太平區' }, { text: '大里區', value: '大里區' }, { text: '霧峰區', value: '霧峰區' }, { text: '烏日區', value: '烏日區' }, { text: '豐原區', value: '豐原區' }, { text: '后里區', value: '后里區' }, { text: '石岡區', value: '石岡區' }, { text: '東勢區', value: '東勢區' }, { text: '新社區', value: '新社區' }, { text: '潭子區', value: '潭子區' }, { text: '大雅區', value: '大雅區' }, { text: '神岡區', value: '神岡區' }, { text: '大肚區', value: '大肚區' }, { text: '沙鹿區', value: '沙鹿區' }, { text: '龍井區', value: '龍井區' }, { text: '梧棲區', value: '梧棲區' }, { text: '清水區', value: '清水區' }, { text: '大甲區', value: '大甲區' }, { text: '外埔區', value: '外埔區' }, { text: '大安區', value: '大安區' }, { text: '和平區', value: '和平區' }]; break;
      } case '南投縣': { //dists=['南投市','埔里鎮','草屯鎮','竹山鎮','集集鎮','名間鄉','鹿谷鄉','中寮鄉','魚池鄉','國姓鄉','水里鄉','信義鄉','仁愛鄉'];
        dists = [{ text: '南投市', value: '南投市' }, { text: '埔里鎮', value: '埔里鎮' }, { text: '草屯鎮', value: '草屯鎮' }, { text: '竹山鎮', value: '竹山鎮' }, { text: '集集鎮', value: '集集鎮' }, { text: '名間鄉', value: '名間鄉' }, { text: '鹿谷鄉', value: '鹿谷鄉' }, { text: '中寮鄉', value: '中寮鄉' }, { text: '魚池鄉', value: '魚池鄉' }, { text: '國姓鄉', value: '國姓鄉' }, { text: '水里鄉', value: '水里鄉' }, { text: '信義鄉', value: '信義鄉' }, { text: '仁愛鄉', value: '仁愛鄉' }]; break;
      } case '雲林縣': { //dists=['斗六市','斗南鎮','虎尾鎮','西螺鎮','土庫鎮','北港鎮','林內鄉','古坑鄉','大埤鄉','莿桐鄉','褒忠鄉','二崙鄉','崙背鄉','麥寮鄉','臺西鄉','東勢鄉','元長鄉','四湖鄉','口湖鄉','水林鄉'];
        dists = [{ text: '斗六市', value: '斗六市' }, { text: '斗南鎮', value: '斗南鎮' }, { text: '虎尾鎮', value: '虎尾鎮' }, { text: '西螺鎮', value: '西螺鎮' }, { text: '土庫鎮', value: '土庫鎮' }, { text: '北港鎮', value: '北港鎮' }, { text: '林內鄉', value: '林內鄉' }, { text: '古坑鄉', value: '古坑鄉' }, { text: '大埤鄉', value: '大埤鄉' }, { text: '莿桐鄉', value: '莿桐鄉' }, { text: '褒忠鄉', value: '褒忠鄉' }, { text: '二崙鄉', value: '二崙鄉' }, { text: '崙背鄉', value: '崙背鄉' }, { text: '麥寮鄉', value: '麥寮鄉' }, { text: '臺西鄉', value: '臺西鄉' }, { text: '東勢鄉', value: '東勢鄉' }, { text: '元長鄉', value: '元長鄉' }, { text: '四湖鄉', value: '四湖鄉' }, { text: '口湖鄉', value: '口湖鄉' }, { text: '水林鄉', value: '水林鄉' }]; break;
      } case '嘉義縣': { //dists=['太保市','朴子市','布袋鎮','大林鎮','民雄鄉','溪口鄉','新港鄉','六腳鄉','東石鄉','義竹鄉','鹿草鄉','水上鄉','中埔鄉','竹崎鄉','梅山鄉','番路鄉','大埔鄉','阿里山鄉'];
        dists = [{ text: '太保市', value: '太保市' }, { text: '朴子市', value: '朴子市' }, { text: '布袋鎮', value: '布袋鎮' }, { text: '大林鎮', value: '大林鎮' }, { text: '民雄鄉', value: '民雄鄉' }, { text: '溪口鄉', value: '溪口鄉' }, { text: '新港鄉', value: '新港鄉' }, { text: '六腳鄉', value: '六腳鄉' }, { text: '東石鄉', value: '東石鄉' }, { text: '義竹鄉', value: '義竹鄉' }, { text: '鹿草鄉', value: '鹿草鄉' }, { text: '水上鄉', value: '水上鄉' }, { text: '中埔鄉', value: '中埔鄉' }, { text: '竹崎鄉', value: '竹崎鄉' }, { text: '梅山鄉', value: '梅山鄉' }, { text: '番路鄉', value: '番路鄉' }, { text: '大埔鄉', value: '大埔鄉' }, { text: '阿里山鄉', value: '阿里山鄉' }]; break;
      } case '嘉義市': { //dists=['東區','西區'];
        dists = [{ text: '東區', value: '東區' }, { text: '西區', value: '西區' }]; break;
      } case '台南市': { //dists=['中西區','東區','南區','北區','安平區','安南區','永康區','歸仁區','新化區','左鎮區','玉井區','楠西區','南化區','仁德區','關廟區','龍崎區','官田區','麻豆區','佳里區','西港區','七股區','將軍區','學甲區','北門區','新營區','後壁區','白河區','東山區','六甲區','下營區','柳營區','鹽水區','善化區','大內區','山上區','新市區','安定區'];
        dists = [{ text: '中西區', value: '中西區' }, { text: '東區', value: '東區' }, { text: '南區', value: '南區' }, { text: '北區', value: '北區' }, { text: '安平區', value: '安平區' }, { text: '安南區', value: '安南區' }, { text: '永康區', value: '永康區' }, { text: '歸仁區', value: '歸仁區' }, { text: '新化區', value: '新化區' }, { text: '左鎮區', value: '左鎮區' }, { text: '玉井區', value: '玉井區' }, { text: '楠西區', value: '楠西區' }, { text: '南化區', value: '南化區' }, { text: '仁德區', value: '仁德區' }, { text: '關廟區', value: '關廟區' }, { text: '龍崎區', value: '龍崎區' }, { text: '官田區', value: '官田區' }, { text: '麻豆區', value: '麻豆區' }, { text: '佳里區', value: '佳里區' }, { text: '西港區', value: '西港區' }, { text: '七股區', value: '七股區' }, { text: '將軍區', value: '將軍區' }, { text: '學甲區', value: '學甲區' }, { text: '北門區', value: '北門區' }, { text: '新營區', value: '新營區' }, { text: '後壁區', value: '後壁區' }, { text: '白河區', value: '白河區' }, { text: '東山區', value: '東山區' }, { text: '六甲區', value: '六甲區' }, { text: '下營區', value: '下營區' }, { text: '柳營區', value: '柳營區' }, { text: '鹽水區', value: '鹽水區' }, { text: '善化區', value: '善化區' }, { text: '大內區', value: '大內區' }, { text: '山上區', value: '山上區' }, { text: '新市區', value: '新市區' }, { text: '安定區', value: '安定區' }]; break;
      } case '高雄市': { //dists=['楠梓區','左營區','鼓山區','三民區','鹽埕區','前金區','新興區','苓雅區','前鎮區','旗津區','小港區','鳳山區','大寮區','鳥松區','林園區','仁武區','大樹區','大社區','岡山區','路竹區','橋頭區','梓官區','彌陀區','永安區','燕巢區','田寮區','阿蓮區','茄萣區','湖內區','旗山區','美濃區','內門區','杉林區','甲仙區','六龜區','茂林區','桃源區','那瑪夏區'];
        dists = [{ text: '楠梓區', value: '楠梓區' }, { text: '左營區', value: '左營區' }, { text: '鼓山區', value: '鼓山區' }, { text: '三民區', value: '三民區' }, { text: '鹽埕區', value: '鹽埕區' }, { text: '前金區', value: '前金區' }, { text: '新興區', value: '新興區' }, { text: '苓雅區', value: '苓雅區' }, { text: '前鎮區', value: '前鎮區' }, { text: '旗津區', value: '旗津區' }, { text: '小港區', value: '小港區' }, { text: '鳳山區', value: '鳳山區' }, { text: '大寮區', value: '大寮區' }, { text: '鳥松區', value: '鳥松區' }, { text: '林園區', value: '林園區' }, { text: '仁武區', value: '仁武區' }, { text: '大樹區', value: '大樹區' }, { text: '大社區', value: '大社區' }, { text: '岡山區', value: '岡山區' }, { text: '路竹區', value: '路竹區' }, { text: '橋頭區', value: '橋頭區' }, { text: '梓官區', value: '梓官區' }, { text: '彌陀區', value: '彌陀區' }, { text: '永安區', value: '永安區' }, { text: '燕巢區', value: '燕巢區' }, { text: '田寮區', value: '田寮區' }, { text: '阿蓮區', value: '阿蓮區' }, { text: '茄萣區', value: '茄萣區' }, { text: '湖內區', value: '湖內區' }, { text: '旗山區', value: '旗山區' }, { text: '美濃區', value: '美濃區' }, { text: '內門區', value: '內門區' }, { text: '杉林區', value: '杉林區' }, { text: '甲仙區', value: '甲仙區' }, { text: '六龜區', value: '六龜區' }, { text: '茂林區', value: '茂林區' }, { text: '桃源區', value: '桃源區' }, { text: '那瑪夏區', value: '那瑪夏區' }]; break;
      } case '屏東縣': { //dists=['屏東市','潮州鎮','東港鎮','恆春鎮','萬丹鄉','長治鄉','麟洛鄉','九如鄉','里港鄉','鹽埔鄉','高樹鄉','萬巒鄉','內埔鄉','竹田鄉','新埤鄉','枋寮鄉','新園鄉','崁頂鄉','林邊鄉','南州鄉','佳冬鄉','琉球鄉','車城鄉','滿州鄉','枋山鄉','霧臺鄉','瑪家鄉','泰武鄉','來義鄉','春日鄉','獅子鄉','牡丹鄉','三地門鄉'];
        dists = [{ text: '屏東市', value: '屏東市' }, { text: '潮州鎮', value: '潮州鎮' }, { text: '東港鎮', value: '東港鎮' }, { text: '恆春鎮', value: '恆春鎮' }, { text: '萬丹鄉', value: '萬丹鄉' }, { text: '長治鄉', value: '長治鄉' }, { text: '麟洛鄉', value: '麟洛鄉' }, { text: '九如鄉', value: '九如鄉' }, { text: '里港鄉', value: '里港鄉' }, { text: '鹽埔鄉', value: '鹽埔鄉' }, { text: '高樹鄉', value: '高樹鄉' }, { text: '萬巒鄉', value: '萬巒鄉' }, { text: '內埔鄉', value: '內埔鄉' }, { text: '竹田鄉', value: '竹田鄉' }, { text: '新埤鄉', value: '新埤鄉' }, { text: '枋寮鄉', value: '枋寮鄉' }, { text: '新園鄉', value: '新園鄉' }, { text: '崁頂鄉', value: '崁頂鄉' }, { text: '林邊鄉', value: '林邊鄉' }, { text: '南州鄉', value: '南州鄉' }, { text: '佳冬鄉', value: '佳冬鄉' }, { text: '琉球鄉', value: '琉球鄉' }, { text: '車城鄉', value: '車城鄉' }, { text: '滿州鄉', value: '滿州鄉' }, { text: '枋山鄉', value: '枋山鄉' }, { text: '霧臺鄉', value: '霧臺鄉' }, { text: '瑪家鄉', value: '瑪家鄉' }, { text: '泰武鄉', value: '泰武鄉' }, { text: '來義鄉', value: '來義鄉' }, { text: '春日鄉', value: '春日鄉' }, { text: '獅子鄉', value: '獅子鄉' }, { text: '牡丹鄉', value: '牡丹鄉' }, { text: '三地門鄉', value: '三地門鄉' }]; break;
      } case '宜蘭縣': { //dists=['宜蘭市','頭城鎮','羅東鎮','蘇澳鎮','礁溪鄉','壯圍鄉','員山鄉','冬山鄉','五結鄉','三星鄉','大同鄉','南澳鄉'];
        dists = [{ text: '宜蘭市', value: '宜蘭市' }, { text: '頭城鎮', value: '頭城鎮' }, { text: '羅東鎮', value: '羅東鎮' }, { text: '蘇澳鎮', value: '蘇澳鎮' }, { text: '礁溪鄉', value: '礁溪鄉' }, { text: '壯圍鄉', value: '壯圍鄉' }, { text: '員山鄉', value: '員山鄉' }, { text: '冬山鄉', value: '冬山鄉' }, { text: '五結鄉', value: '五結鄉' }, { text: '三星鄉', value: '三星鄉' }, { text: '大同鄉', value: '大同鄉' }, { text: '南澳鄉', value: '南澳鄉' }]; break;
      } case '花蓮縣': { //dists=['花蓮市','鳳林鎮','玉里鎮','新城鄉','吉安鄉','壽豐鄉','光復鄉','豐濱鄉','瑞穗鄉','富里鄉','秀林鄉','萬榮鄉','卓溪鄉'];
        dists = [{ text: '花蓮市', value: '花蓮市' }, { text: '鳳林鎮', value: '鳳林鎮' }, { text: '玉里鎮', value: '玉里鎮' }, { text: '新城鄉', value: '新城鄉' }, { text: '吉安鄉', value: '吉安鄉' }, { text: '壽豐鄉', value: '壽豐鄉' }, { text: '光復鄉', value: '光復鄉' }, { text: '豐濱鄉', value: '豐濱鄉' }, { text: '瑞穗鄉', value: '瑞穗鄉' }, { text: '富里鄉', value: '富里鄉' }, { text: '秀林鄉', value: '秀林鄉' }, { text: '萬榮鄉', value: '萬榮鄉' }, { text: '卓溪鄉', value: '卓溪鄉' }]; break;
      } case '臺東縣': { //dists=['臺東市','成功鎮','關山鎮','長濱鄉','池上鄉','東河鄉','鹿野鄉','卑南鄉','大武鄉','綠島鄉','太麻里鄉','海端鄉','延平鄉','金峰鄉','達仁鄉','蘭嶼鄉'];
        dists = [{ text: '臺東市', value: '臺東市' }, { text: '成功鎮', value: '成功鎮' }, { text: '關山鎮', value: '關山鎮' }, { text: '長濱鄉', value: '長濱鄉' }, { text: '池上鄉', value: '池上鄉' }, { text: '東河鄉', value: '東河鄉' }, { text: '鹿野鄉', value: '鹿野鄉' }, { text: '卑南鄉', value: '卑南鄉' }, { text: '大武鄉', value: '大武鄉' }, { text: '綠島鄉', value: '綠島鄉' }, { text: '太麻里鄉', value: '太麻里鄉' }, { text: '海端鄉', value: '海端鄉' }, { text: '延平鄉', value: '延平鄉' }, { text: '金峰鄉', value: '金峰鄉' }, { text: '達仁鄉', value: '達仁鄉' }, { text: '蘭嶼鄉', value: '蘭嶼鄉' }]; break;
      } case '澎湖縣': { //dists=['馬公市','湖西鄉','白沙鄉','西嶼鄉','望安鄉','七美鄉'];
        dists = [{ text: '馬公市', value: '馬公市' }, { text: '湖西鄉', value: '湖西鄉' }, { text: '白沙鄉', value: '白沙鄉' }, { text: '西嶼鄉', value: '西嶼鄉' }, { text: '望安鄉', value: '望安鄉' }, { text: '七美鄉', value: '七美鄉' }]; break;
      } case '金門縣': { //dists=['金城鎮','金湖鎮','金沙鎮','金寧鄉','烈嶼鄉','烏坵鄉'];
        dists = [{ text: '金城鎮', value: '金城鎮' }, { text: '金湖鎮', value: '金湖鎮' }, { text: '金沙鎮', value: '金沙鎮' }, { text: '金寧鄉', value: '金寧鄉' }, { text: '烈嶼鄉', value: '烈嶼鄉' }, { text: '烏坵鄉', value: '烏坵鄉' }]; break;
      } case '連江縣': { //dists=['南竿鄉','北竿鄉','莒光鄉','東引鄉'];
        dists = [{ text: '南竿鄉', value: '南竿鄉' }, { text: '北竿鄉', value: '北竿鄉' }, { text: '莒光鄉', value: '莒光鄉' }, { text: '東引鄉', value: '東引鄉' }]; break;
      }
      default: { console.log('其他縣市'); break; }
    }
    const picker = await this.picker.create({
      columns: [{ name: 'dist', options: dists }],
      buttons: [
        {
          text: '取消', role: 'cancel', cssClass: 'secondary', handler: () => { console.log('Confirm Cancel'); }
        }, {
          text: '確定', handler: data => {
            this.dist = data['dist'].value; console.log(this.dist);
            //this.afDB.list(this.userId + '/shopInfo').set('dist', this.dist);
            this.ngOnInit();
          }
        }]
    });
    await picker.present();
  }

  chooseDay(day: string) {
    let businessDay = this.businessDay;
    if (businessDay.includes(day)) {
      businessDay = businessDay.replace(new RegExp(day, 'g'), '');
    } else {
      businessDay += day;
    }
    businessDay = businessDay.split('').sort((a, b) => parseInt(a) - parseInt(b)).join('');
    this.businessDay = businessDay;
  }
  async chooseOpen() {
    var now = moment();//.add(9, 'months');
    var hour = [{ text: '時', value: (now.format('HH')) }];
    var startTime = 0; var endTime = 23;
    for (var i = 0; i < (endTime - startTime + 1); i++) {
      // hour[0]='時';
      if ((i + startTime) < 10) { var h = '0' + (i + startTime).toString(); } else { var h = (i + startTime).toString(); }
      hour.push({ text: h, value: h });
    } //console.log(hour);
    var min = [];
    min = [{ text: '分', value: '00' }, { text: '00', value: '00' }, { text: '15', value: '15' }, { text: '30', value: '30' }, { text: '45', value: '45' }];
    const picker = await this.picker.create({
      cssClass: 'centerPicker',
      columns: [//name: 'year',prefix: 'Year',options: [  { text: '2020', value: 1 },{ text: '2019', value: 2 }]
        { name: 'hours', options: hour, selectedIndex: parseInt(now.format('HH')) + 1 },//6-4},//parseInt(now.format('HH')) - 4 },
        { name: 'mins', options: min, selectedIndex: 1 },
      ], buttons: [{
        text: '取消', handler: () => { }
      }, {
        text: '確定', handler: data => {
          //openingHours
          this.openingHours = data.hours.value + ':' + data.mins.value;
          //closingTime
        }
      }]
    });
    picker.onDidDismiss();
    await picker.present();
  }

  async chooseClose() {
    var now = moment();//.add(9, 'months');
    var hour = [{ text: '時', value: (now.format('HH')) }];
    var startTime = 0; var endTime = 23;
    for (var i = 0; i < (endTime - startTime + 1); i++) {
      // hour[0]='時';
      if ((i + startTime) < 10) { var h = '0' + (i + startTime).toString(); } else { var h = (i + startTime).toString(); }
      hour.push({ text: h, value: h });
    } //console.log(hour);
    var min = [];
    min = [{ text: '分', value: '00' }, { text: '00', value: '00' }, { text: '15', value: '15' }, { text: '30', value: '30' }, { text: '45', value: '45' }];
    const picker = await this.picker.create({
      columns: [
        { name: 'hours', options: hour, selectedIndex: parseInt(now.format('HH')) + 1 },
        { name: 'mins', options: min, selectedIndex: 1 },
      ], buttons: [{
        text: '取消', handler: () => { }
      }, {
        text: '確定', handler: data => {
          this.closingTime = data.hours.value + ':' + data.mins.value;
        }
      }]
    });
    picker.onDidDismiss();
    await picker.present();
  }


  //============================ship===============================
  shipCard = false;
  shipping = '';
  ship = {};

  presentShip(shipping) {
    console.log(shipping)
    if (shipping) {
      this.shipping = shipping;
      if (this.shipCard) {
        this.shipCard = false;
        console.log('關掉card1');
        //  var feeList = ['serviceFee', 'deliveryFee', 'freeShipping', 'deliveryArea'];
        if (this.freeShipping == 0) {
          var feeName = '滿額免運';
        } else {
          var feeName = '滿' + this.freeShipping + '免運';
        }
        var feeList = {
          'freeShipping': {
            'storeId': this.storeId,
            'fee': this.freeShipping,
            'feeName': feeName,
            'feeKey': 'freeShipping'
          },
          'serviceFee': {
            'storeId': this.storeId,
            'fee': this.serviceFee,
            'feeKey': 'serviceFee'
          },
          'deliveryFee': {
            'storeId': this.storeId,
            'fee': this.deliveryFee,
            'feeKey': 'deliveryFee'
          },
          'deliveryArea': {
            'storeId': this.storeId,
            'fee': this.deliveryArea,
            'feeKey': 'deliveryArea'
          }
        };
        console.log(feeList);
        for (let i = 0; i < Object.values(feeList).length; i++) {
          const feeKey = Object.values(feeList)[i];
          var path = this.url + '/fee/' + this.storeId + '/' + feeKey['feeKey'];
          var body: Object = feeKey;
          this.setDB_fee(path, body).then(() => {
            i++;
          });
        }
      } else {
        this.shipCard = true;
        this.getTable();
        console.log('打開card');
      }
    } else {
      this.shipCard = false;
      console.log('關掉card');
    }
  }

  newSpecName: string;
  newSpecPrice: number;

  focusNewSpec() {
    this.showNext = true;
    this.showKeyboard = true;
    const newSpec = document.getElementById("newSpec");
    newSpec.scrollIntoView();
    const newPrice = document.getElementById("newPrice");
    newSpec.addEventListener("keypress", function (event) {
      // If the user presses the "Enter" key on the keyboard
      if (event.key === "Enter") {
        // Cancel the default action, if needed
        event.preventDefault();
        newPrice.focus();
      } else if (event.key === "return") {
        event.preventDefault();
        newPrice.focus();
      } else {
        //console.log(event);
      }
    });
  }
  focusNewPrice() {
    this.showNext = false;
    this.showKeyboard = true;
  }
  blurTofocus() {
    const newPrice = document.getElementById("newPrice");
    newPrice.focus();
  }
  showNext = false;
  blurNewSpec() {
    if (this.newSpecName) {
      this.presentToast('請輸入價格');
      this.blurTofocus();
    } else {
      this.showKeyboard = false;
      this.showNext = false;
    }   // this.showKeyboard = false;
    //   const newSpec = document.getElementById("newSpec");
    // const newPrice = document.getElementById("newPrice");
    // newPrice.focus();
    //   console.log('newSpec', newSpec);
    //   console.log('newPrice', newPrice);
  }
  checkfeeIndex(index) {
    if (Object.keys(this.ship).includes(this.storeId + index)) {
      return this.checkfeeIndex(parseInt(index + 1))
    } else {
      return index;
    }
  }
  blurNewPrice() {
    this.showKeyboard = false;
    var createTime = moment().format('YYYY-MM-DDTHH:mm:ss');
    if (this.newSpecName) {
      if (!this.newSpecPrice) { this.newSpecPrice = 0; }
      // console.log(Object.keys(this.ship),Object.values(this.ship).length);
      let feeKey = this.storeId + this.checkfeeIndex(Object.values(this.ship).length)
      //this.storeId + (Object.values(this.ship).length + 1);
      console.log('feeKey', feeKey);
      var path = this.url + '/fee';
      var newSpec = {};
      newSpec = {
        'storeId': this.storeId,
        'feeName': this.newSpecName,
        'fee': this.newSpecPrice,
        'feeKey': feeKey
      };
      this.ship[feeKey] = newSpec;
      this.ship[feeKey]['createTime'] = createTime;
      this.fetchURL('post', path, newSpec)
        .then(res => {
          this.newSpecName = undefined;
          this.newSpecPrice = undefined;
        }).catch(e => { console.log('httpClient_error', e); });
    } else {
      this.presentToast('請輸入運費規格名稱');
      const newSpec = document.getElementById("newSpec");
      newSpec.focus();
    }
  }
  oldSpecName: string | number;
  oldSpecPrice: any;
  focusOldName(oldSpec, id) {
    console.log(oldSpec); this.showKeyboard = true;
    let oldSpecId = document.getElementById('oldSpec' + id);
    //console.log(oldSpecId);
    oldSpecId.scrollIntoView();
    this.oldSpecName = oldSpec['specName'];
  }
  focusOldPrice(oldSpec) {
    console.log(oldSpec); this.showKeyboard = true;
    //newSpec.scrollIntoView();
    this.oldSpecName = oldSpec['specName'];
    this.oldSpecPrice = oldSpec['price'];
  }
  blurOldSpec(feeItem) {
    this.showKeyboard = false;
    console.log(feeItem, Boolean(feeItem), feeItem['feeName'], Boolean(feeItem['specName']))
    if (feeItem['feeName'] == this.oldSpecName) {
    } else {
      var specName = this.oldSpecName;
      if (feeItem) {
        // this.specifyList[specName]['price'] = feeItem['price'];
        var path = this.url + '/fee/' + this.storeId + '/' + feeItem['feeKey'];
        var body: Object = {
          'feeName': feeItem['feeName']
        }
        this.fetchURL('patch', path, body)
          .then(res => {
            // console.log(this.specifyList);
            // this.ship[feeItem['specName']] = this.specifyList[this.oldSpecName];
            // delete this.specifyList[this.oldSpecName];
            console.log(path, res);

          }).catch(e => {
            this.presentToast('相同規格已存在');
            console.log('httpClient_error', e);
          });
      } else {
        // =this.oldSpecName
      }
    }
  }

  blurOldPrice(feeItem) {
    this.showKeyboard = false;
    if (feeItem['fee'] == this.oldSpecPrice) {
    } else {
      this.ship[feeItem['feeKey']]['fee'] = feeItem['fee'];
      var path = this.url + '/fee/' + this.storeId + '/' + feeItem['feeKey'];
      var body: Object = {
        'fee': parseInt(feeItem['fee'])
      }
      this.fetchURL('patch', path, body)
        .then(res => {
          this.oldSpecName = undefined;
          this.oldSpecPrice = undefined;
          //console.log(path, res);

        }).catch(e => { console.log('httpClient_error', e); });
    }
  }
  async deleteSpec(feeItem: Object) {
    const alert = await this.alertController.create({
      header: '確定刪除' + feeItem['feeName'] + '？',
      buttons: [
        { text: '取消', role: 'cancel', handler: () => { console.log('Cancel', feeItem); } },
        {
          text: '刪除', handler: data => {
            console.log(feeItem);
            delete this.ship[feeItem['feeKey']];
            var path = this.url + '/fee/' + this.storeId + '/' + feeItem['feeKey'];
            this.fetchURL('delete', path, {}).then(res => {
              console.log(path, res);
            }).catch(e => { console.log('httpClient_error', e); });
          }
        }
      ]
    });
    await alert.present();
  }
  showKeyboard = false;
  focuskeyboard() {
    this.showKeyboard = true;
  }
  blurkeyboard() {
    this.showKeyboard = false;
  }
  //============================table===============================

  presentTable() {
    if (this.tableCard) {
      this.tableCard = false;
      console.log('關掉card');
    } else {
      this.tableCard = true;
      this.getTable();
      console.log('打開card');
    }
  }

  getTable() {
    this.fetchURL('get', this.url + '/tableClass/' + this.storeId, {})
      .then(res => {
        Object.values(res).forEach(item => {
          this.tableClassList[item['tableClass']] = item;
        });
        this.fetchURL('get', this.url + '/tableList/' + this.storeId, {})
          .then(res => {
            Object.values(res).forEach(item => {
              if (this.tableClassList[item['tableClass']]['tableList']) { } else { this.tableClassList[item['tableClass']]['tableList'] = {}; }
              this.tableClassList[item['tableClass']]['tableList'][item['tableNo']] = item;
              //console.log(item, this.tableClassList);
              this.nameList.push(item['tableNo']);
            });
          }).catch(e => { console.log('httpClient_error', e); });
      }).catch(e => { console.log('httpClient_error', e); });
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
              .then(res => { }).catch(e => { console.log('httpClient_error', e); });
            this.fetchURL('delete', this.url + '/tableList/' + this.storeId + '/' + oldTableClass, {})
              .then(res => { }).catch(e => { console.log('httpClient_error', e); });
            delete this.tableClassList[oldTableClass];
            this.changeRef.detectChanges();
          }
        }
      ]
    });
    await alert.present();
  }
  async addTable() {
    const alert = await this.alertController.create({
      header: '桌號名稱',
      subHeader: '輸入起始編號 及 結束編號',
      message: '(請勿使用「/ . % # []」，可能造成未知的錯誤)',
      inputs: [{ name: 'tableClass', type: 'text', placeholder: '座位區命名, 例：A' }, { name: 'startNumber', type: 'tel', placeholder: '起始編號, 例：1' }, { name: 'endNumber', type: 'tel', placeholder: '結束編號, 例：5' }],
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
              console.log('validaTable', validaTable, 'nameList', this.nameList);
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
                  var path = this.url + '/tableClass';
                  var body: Object = {
                    'storeId': this.storeId,
                    'tableClass': data.tableClass
                  }
                  this.fetchURL('post', path, body)
                    .then(res => { }).catch(e => { console.log('httpClient_error', e); });
                  this.tableClassList[data.tableClass]['tableList'] = {};
                  for (var i = startNumber; i <= endNumber; i++) {
                    var tableNumber = data.tableClass + i; console.log(tableNumber);
                    this.tableClassList[data.tableClass]['tableList'][tableNumber] = {
                      'tableClass': data.tableClass,
                      'tableNo': tableNumber,
                      createTime: createTime
                    };
                    var body: Object = {
                      'storeId': this.storeId,
                      'tableClass': data.tableClass,
                      'tableNo': tableNumber
                    }
                    this.fetchURL('post', this.url + '/tableList', body)
                      .then(res => { }).catch(e => { console.log('httpClient_error', e); });

                    this.changeRef.detectChanges(); console.log('addTable');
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
  //==============================plugInIn=============================
  uberStoreId
  removeUB() {
    this.navStorage.remove('uber');
  }
  removeIntege() {
    this.loading.create({ message: '申請中...' }).then(async (response) => {
      response.present();
      console.log(this.uberStoreId);
      this.fetchURL('delete', this.url + '/getwebhook/integerStore/' + this.storeId + '/' + this.uberStoreId, {})
        .then(then => {
          console.log('getwebhook/integerStore/delete', JSON.stringify(then));
          this.fetchURL('patch', this.url + '/shopInfo/' + this.storeId, { 'uber': 'stop' })
            .then(then => {
              this.navStorage.remove('uber');
              this.loading.dismiss();
              this.presentToast('成功取消');
              console.log('patch success');
              this.uberStoreId = 'stop';
              this.changeRef.detectChanges();
            }).catch(e => {
              this.loading.dismiss();
              this.presentToast('出現一些問題，請稍後再試或聯繫line');
              this.changeRef.detectChanges();
              console.log(e);
            })
        }).catch(e => {
          this.presentToast('出現一些問題，請稍後再試或聯繫line');
          this.loading.dismiss();
          console.log('getwebhook/integerStore/error', JSON.stringify(e));
        })
      // this.loading.dismiss().catch(() => { this.presentToast('網路不穩，請更換網路 或刷新重新嘗試') });//.then(res => { console.log(res); })
    });
  }
  UBstatus
  getStoreStatus() {
    this.fetchURL('get', this.url + '/getwebhook/getStoreStatus/' + this.uberStoreId, {})
      .then(status => {
        console.log(status['status']);
        this.UBstatus = status['status'];
        this.changeRef.detectChanges();
      }).catch(e => {
        console.log('getwebhook/getStoreStatus/error', JSON.stringify(e));
      })
  }
  setStoreStatus() {
    let status = 'OFFLINE';
    if (this.UBstatus == 'ONLINE') {
      status = 'OFFLINE';
    } else if (this.UBstatus == 'OFFLINE') {
      status = 'ONLINE';
    } else {
      status = 'OFFLINE';
    }
    this.fetchURL('post', this.url + '/getwebhook/getStoreStatus/' + this.uberStoreId, {
      'status': status
    }).then(v => {
      this.UBstatus = status;
      this.changeRef.detectChanges();
      this.presentToast('then' + this.UBstatus);
    }).catch(e => {
      this.presentToast('error' + this.UBstatus);
      console.log('getwebhook/setStoreStatus/error', JSON.stringify(e));
    })
  }
  //=============================列印設定================================

  deleteBLE() {
    this.navStorage.remove('BLE')
  }
  bluetoothList: any = {};
  selectedPrinter: any;

  // startScanBlueT() {
  //   this.ble.startScan([]).subscribe(device => {
  //     var alreadyHasItem = this.bluetoothList.some(item => {
  //       return item['name'] == device['name'];
  //     });
  //     if (!alreadyHasItem && device['name'] != '' && device['name']) {
  //       this.bluetoothList[device['id']] = device;
  //     } else { }
  //   });

  //   setTimeout(() => {
  //     this.ble.stopScan().then(() => { console.log('scan stopped'); });
  //   }, 3000);
  // }

  startScanBlueT() {
    this.loading.create({}).then((response) => {
      response.present();
      this.ble.isEnabled().then(
        (isenabled) => {
          console.log("Bluetooth is enabled", isenabled);
          this.ble.startScan([]).subscribe(device => {
            // console.log(device)
            // console.log(JSON.stringify(device), device['id'])
            // var alreadyHasItem = Object.values(this.bluetoothList).some(item => {
            //   return item['name'] == device['name'];
            // });
            if (this.printArea && (this.printArea.hasOwnProperty(device['id']))) {
            } else {
              if (this.bluetoothList && (this.bluetoothList.hasOwnProperty(device['id']))) {
              } else {
                if (device['name'] != '' && device['name']) {
                  this.bluetoothList[device['id']] = device;
                } else { }
              }
            }
            console.log('bluetoothList', JSON.stringify(this.bluetoothList));
            // this.changeRef.detectChanges();
          });
        },
        (notenabled) => {
          this.presentToast('請先開啟手機藍芽');
          console.log("Bluetooth is *not* enabled", notenabled);
        }).catch(e => {
          this.loading.dismiss();
        })
      setTimeout(() => {
        this.ble.stopScan().then(() => {
          this.loading.dismiss();//.then(() => { this.presentToast('請新增菜品，或更換網路後重新嘗試') });
          console.log('scan stopped');
        });
      }, 3000);
    });
  }
  connectBlueT(bt_id) {
    let name = this.bluetoothList[bt_id]['name'];
    this.loading.create({}).then((response) => {
      response.present();
      this.ble.connect(bt_id).subscribe(connect => {
        console.log(JSON.stringify(connect));
        let som = Object.values(connect['characteristics']).filter(aa => { return (aa['properties']).includes('Write'); })
        let charaId = som[0]['characteristic'];
        let serviceId = som[0]['service'];
        console.log('som', JSON.stringify((som)));
        // this.navStorage.getItem('BLE').then(data => {
        //   if (data) { } else { data = {}; }
        //   if (data[bt_id]) {
        //   } else {
        //     data[bt_id] = {
        //       id: bt_id,
        //       name: name,
        //       showname: name,
        //       serviceId: serviceId,
        //       charaId: charaId
        //     };
        //     this.navStorage.setItem('BLE', data)
        //   }
        // }).catch(error => { // console.log('error', error, typeof (error), Boolean(error));
        //   let ble = {};
        //   ble[bt_id] = {
        //     id: bt_id,
        //     name: name,
        //     showname: name,
        //     serviceId: serviceId,
        //     charaId: charaId
        //   };
        //   this.navStorage.setItem('BLE', ble)
        // })

        getToken.call(this).then(token => {
          this.token = token;
          console.log('getToken', token);
          let createTime = moment().format('YYYY-MM-DDTHH:mm:ss')
          let body = {
            storeId: this.storeId,
            token: token,
            printName: name,
            type: 'receipt',//kitchen',//sticker',
            deviceId: bt_id,
            serviceId: serviceId,
            charaId: charaId,
            printStatus: 1,
          };
          this.fetchURL('post', this.url + '/printArea', body)
            .then(data => {
              this.printArea[bt_id] = body; console.log(this.printArea);
              this.printArea[bt_id]['isconn'] = true;
              delete this.bluetoothList[bt_id];
              this.presentPrintCard(this.printArea[bt_id])
              this.changeRef.detectChanges();
              this.loading.dismiss().then(res => { /*console.log(res);*/ }).catch(e => { this.presentToast('網路不穩請重新嘗試') })
            })
          this.printBlueT(bt_id, serviceId, charaId);//[0]['services'], connect['characteristics'][0]['characteristic']);
        })
        // alert(JSON.stringify(peripheralData));
      }, disconnect => {
        this.loading.dismiss().then(res => { /*console.log(res);*/ }).catch(e => { this.presentToast('網路不穩請重新嘗試') })
        alert('disconnected');
      });

      function getToken() {
        return new Promise<string>((resolve, reject) => {
          const options: PushOptions = {
            android: {},
            ios: { alert: 'true', badge: true, sound: 'true' },
            windows: {},
            browser: { pushServiceURL: 'http://push.api.phonegap.com/v1/push' }
          }
          const pushObject: PushObject = this.push.init(options);
          pushObject.on('notification').subscribe((data: any) => { });
          pushObject.on('registration').subscribe((data: Data) => {
            console.log('data.registrationId', data.registrationId);
            resolve(data.registrationId)
          });
        });
      }
    });
  }
  token

  printBlueT(bt_id, serviceId, charaId) {
    var connect = "藍芽連接成功。bluetooth connect.\n\n\n\n\n";
    console.log('service:', serviceId, 'chara:', charaId);
    this.ble.write(bt_id, serviceId, charaId, stringToArrayBuffer(connect))
      .then(() => { console.log('success') }).catch(e => { console.log(e) })
    function stringToArrayBuffer(string) {
      var array = new TextEncoder('gb18030', { NONSTANDARD_allowLegacyEncoding: true }).encode(string);
      // var array = new TextEncoder().encode(string); console.log(JSON.stringify(array))
      // var array = new Uint8Array(string.length);
      // for (var i = 0, l = string.length; i < l; i++) {
      //   array[i] = encodeURIComponent(string).charCodeAt(i);
      // }
      return array.buffer as ArrayBuffer;
    }
  }

  async deleteBlueT(deviceId) {
    const alert = await this.alertController.create({
      header: '取消綁定後，可以重啟印表機開關，以重新配對',
      buttons: [
        {
          text: '取消', role: 'cancel', cssClass: 'secondary', handler: () => { console.log('Confirm Cancel'); }
        }, {
          text: '確定', handler: data => {
            this.loading.create({}).then((response) => {
              response.present();
              this.fetchURL('post', this.url + '/printArea/delete/' + this.storeId, { 'deviceId': deviceId }).then(() => {
                console.log('success')
                delete this.printArea[deviceId];
                this.changeRef.detectChanges();
                console.log(this.printArea);
                this.ble.disconnect(deviceId).then(() => {
                  console.log('Disconnected');
                  this.loading.dismiss();
                  this.presentPrintCard(false);
                }, (error) => {
                  delete this.printArea[deviceId];
                  this.changeRef.detectChanges();
                  this.loading.dismiss();
                  this.presentPrintCard(false);
                  console.log('error Disconnected');
                });
              });
            });
          }
        }
      ]
    });
    await alert.present();
    console.log('deviceId', deviceId)



  }


  changePrintStatus(className, status) {
    console.log(className, status);
    //  var DBPrintArea = this.userId + '/setting/printArea/' + this.printName + '/type'
    //this.afDB.list(DBPrintArea).set(className, status);
  }

  ionBackdropTap(e) {
    this.printCard = false;
    e.target.style.background = '#000';
    console.log(e, e.target.style.background);
  }

  async editPrintName() {
    var oldPrintName = this.print['name'];
    const alert = await this.alertController.create({
      header: '印表機名稱',
      inputs: [{ name: 'printName', type: 'text', value: oldPrintName }],
      buttons: [
        {
          text: '取消', role: 'cancel', cssClass: 'secondary', handler: () => { console.log('Confirm Cancel'); }
        }, {
          text: '確定', handler: data => {
            var print;
            var oldPrintName = this.print['name'];
            /*    this.afDB.database.ref(this.userId + '/setting/printArea/' + oldPrintName)
                  .once('value', snapshot => {
                    print = snapshot.val();
                    console.log('oldPrint', print);
                  }).then(e => {
                    print['name'] = data.printName;
                    this.afDB.list(this.userId + '/setting/printArea/' + oldPrintName).remove();
                    this.afDB.list(this.userId + '/setting/printArea').set(data.printName, print);
                    this.print['name'] = data.printName;
                    this.printName = data.printName;
                  });*/
          }
        }
      ]
    });
    await alert.present();
  }

  ESCcut(print) {
    let deviceId = print['deviceId'];
    let serviceId = print['serviceId'];
    let charaId = print['charaId'];
    // console.log('deviceId:', deviceId, 'service:', serviceId, 'chara:', charaId);
    // \x1D\x56\x42\x00  // ESC V 66 0，自动切纸
    // \x1D\x56\x01  // ESC V 1，半切纸

    const cutPaperCommand = [0x1D, 0x56, 0x01];  // ESC V 0，全切纸
    const uint8Array = new Uint8Array(cutPaperCommand);
    let cut = uint8Array.buffer as ArrayBuffer;
    this.ble.write(deviceId, serviceId, charaId, cut).then(() => {
      console.log('切纸指令发送成功');
    }).catch(error => {
      console.error('发送切纸指令时出错', error);
    });
  }
  testTSPL(print) {
    let deviceId = print['deviceId'];
    let serviceId = print['serviceId'];
    let charaId = print['charaId'];
    let order = this.order['testtest'];
    let text1 = "", text2 = "", text3 = "3", text4 = "4", text5 = "5", text6 = "6", text7 = "7", text8 = "8", text9 = "", text10 = "", text11 = "";



    const itemList = this.itemList[order['orderKey']];
    const contentArray = [];

    // 遍历订单列表并生成文本内容
    for (const key in itemList) {
      let content = "";
      const item = itemList[key];
      content += `    TEXT 10, 0,"TSS24.BF2",0,1,1,"x${item['quan']}  ${item['prodName']}"\n`;
      content += `    TEXT 10, 25,"TSS24.BF2",0,1,1,"(${item['specName']})"\n`;
      if (item['itemRemark']) {
        content += `    TEXT 10, 50,"TSS24.BF2",0,1,1,"(${item['itemRemark']})"\n`;
      } else {
        content += `    TEXT 10, 50,"TSS24.BF2",0,1,1,""\n`;
      }
      content += `    TEXT 10, 75,"TSS24.BF2",0,1,1,"------------------------------"\n`;

      contentArray.push(content);
    }

    // 每3组文本行发送一次 ble.write
    const batchSize = 3;
    for (let i = 0; i < contentArray.length; i += batchSize) {
      const batch = contentArray.slice(i, i + batchSize);
      const tsplCommands2 = `
        SIZE 50 mm,30 mm
        CLS
        GAP 1 mm
        ${batch.join('\n')}
        PRINT 1
      `;

      const dataArray = new TextEncoder('gb18030', { NONSTANDARD_allowLegacyEncoding: true }).encode(tsplCommands2).buffer;
      // 使用 ble.write 发送 dataArray 到蓝牙打印机
      this.ble.write(deviceId, serviceId, charaId, dataArray)
        .then(() => {
          console.log('testTSPL打印指令发送成功');
        })
        .catch(error => {
          console.error('发送打印指令时出错', error);
        });
    }

    //   for (const key in this.itemList[order['orderKey']]) {
    //     let content = "";
    //     const item = this.itemList[order['orderKey']][key];
    //     content += `    TEXT 10, 0,"TSS24.BF2",0,1,1,"x${item['quan']}  ${item['prodName']}"\n`//$${item['price']}\n
    //     content += `    TEXT 10, 25,"TSS24.BF2",0,1,1,"(${item['specName']})"\n`
    //     if (item['itemRemark']) { content += `    TEXT 10, 50,"TSS24.BF2",0,1,1,"(${item['itemRemark']})"\n` } else { { content += `    TEXT 10, 50,"TSS24.BF2",0,1,1,""\n` } }
    //     content += `    TEXT 10, 75,"TSS24.BF2",0,1,1,"------------------------------"\n`//connect += `${TextAlignRight}金額\n`
    //     const tsplCommands2 = `
    //   SIZE 50 mm,30 mm
    //   CLS
    //   GAP 1 mm
    //   ${content}
    //  PRINT 1
    // `;
    //     var dataArray = new TextEncoder('gb18030', { NONSTANDARD_allowLegacyEncoding: true }).encode(tsplCommands2).buffer;
    //     this.ble.write(deviceId, serviceId, charaId, dataArray).then(() => { console.log('testTSPL打印指令发送成功'); }).catch(error => { console.error('发送打印指令时出错', error); });
    //   }
    text1 = `${order['numberPlate']} ${order['mealStyle']}`
    text2 = `------------------------------`
    text3 = `出餐時間：${order['date']} ${(order['time']).toString().substring(0, 5)}`
    text4 = `客戶資料：${order['name']} ${order['phone']}`
    if (order['mealStyle'] == '外送') {
      if (order['custRemark']) {
        text5 = `外送地址：${order['city']}${order['dist']} ${order['road']}(${order['custRemark']})`
      } else {
        text5 = `外送地址：${order['city']}${order['dist']} ${order['road']}`
      }
    }
    text6 = `共 ${this.countDrink(this.itemList['testtest'])} 件`
    text7 += `    TEXT 10, 0,"TSS24.BF2",0,1,1,"訂單備註：${order['orderRemarks']}"\n`//$${item['price']}\n
    text8 += `    TEXT 10, 25,"TSS24.BF2",0,1,1,"${order['pament']}總計 $${order['subtotal']}"\n`//$${item['price']}\n
    const tsplCommands = `
    SIZE 50 mm,30 mm
    CLS
    GAP 1 mm
    TEXT 10, 0,"TSS24.BF2",0,1,1,"${text1}"
    TEXT 10, 25,"TSS24.BF2",0,1,1,"${text2}"
    TEXT 10, 50,"TSS24.BF2",0,1,1,"${text3}"
    TEXT 10, 75,"TSS24.BF2",0,1,1,"${text4}"
    TEXT 10, 100,"TSS24.BF2",0,1,1,"${text5}"
    TEXT 10, 125,"TSS24.BF2",0,1,1,"${text6}"
    TEXT 10, 150,"TSS24.BF2",0,1,1,"${text7}"
    TEXT 10, 175,"TSS24.BF2",0,1,1,"${text8}"
   PRINT 1
  `;
    var dataArray = new TextEncoder('gb18030', { NONSTANDARD_allowLegacyEncoding: true }).encode(tsplCommands).buffer;
    this.ble.write(deviceId, serviceId, charaId, dataArray).then(() => { console.log('testTSPL打印指令发送成功'); }).catch(error => { console.error('发送打印指令时出错', error); });

  }
  //================================================================

  // async test1(print) {
  //   const alert = await this.alertController.create({
  //     header: '列印張數？',
  //     inputs: [{ name: 'pages', type: 'tel', placeholder: '列印張數' }],
  //     buttons: [
  //       { text: '取消', role: 'cancel', handler: () => { console.log('Cancel clicked'); } },
  //       {
  //         text: '列印', cssClass: 'secondary', handler: data => {
  //           this.test2(print, data.pages);
  //         }
  //       }]
  //   });
  //   await alert.present();
  // }
  test1(print) {
    this.presentToast('列印處理中...');
    let deviceId = print['deviceId'];
    let serviceId = print['serviceId'];
    let charaId = print['charaId'];
    let type = this.printType;
    let pages = this.pages;
    if (type == 'sticker') {
      let count = 0;
      for (let i = 1; i <= pages; i++) {
        count++; console.log(`${count}`);
        let text1 = "", text2 = "", text3 = "", text4 = "", text5 = "", text6 = "", text7 = "", text8 = "";
        text1 = `酪農家芒果鮮奶酪` // \n;
        text2 = `牛奶鮮奶油芒果糖吉利丁`;
        text3 = `重量 500g+`; // \n
        text4 = `文山區指南路二段58號`; // \n
        text5 = `0919272932`;//\n
        text6 = `冷藏保存 期限三天`;//\n
        text7 = `製作日期7/22`; // \n

        // console.log(text1); console.log(text2); console.log(text3); console.log(text4); console.log(text5); console.log(text6); console.log(text7); console.log(text8);
        const tsplCommands = `
                  SIZE 40 mm,30 mm
                  GAP 2 mm
                  CLS
                  TEXT 20, 20,"TSS24.BF2",0,1,1,"${text1}"
                  TEXT 20, 45,"TSS24.BF2",0,1,1,"${text2}"
                  TEXT 20, 70,"TSS24.BF2",0,1,1,"${text3}"
                  TEXT 20, 100,"TSS24.BF2",0,1,1,"${text4}"
                  TEXT 20, 125,"TSS24.BF2",0,1,1,"${text5}"
                  TEXT 20, 155,"TSS24.BF2",0,1,1,"${text6}"
                  TEXT 20, 180,"TSS24.BF2",0,1,1,"${text7}"
                  PRINT 1
                `;
        console.log(tsplCommands);
        var dataArray = new TextEncoder('gb18030', { NONSTANDARD_allowLegacyEncoding: true }).encode(tsplCommands).buffer;
        // const encoder = new TextEncoder();
        // const dataArray = encoder.encode(tsplCommands).buffer;  // 将Uint8Array转换为ArrayBuffer
        this.ble.write(deviceId, serviceId, charaId, dataArray).then(() => {
          // this.presentToast('列印成功');
        }).catch(error => {
          console.error('出現錯誤。請重新嘗試列印，或重新配對', error);
        });                  // }
      }
    } else if (type == 'receipt') {
      const data1 = `酪農家芒果鮮奶酪\n
      牛奶鮮奶油芒果糖吉利丁\n
      文山區指南路二段58號\n
      0919272932\n
      冷藏保存 期限三天\n
      製作日期7/1\n`;
      let content = data1;
      for (let i = 1; i <= pages; i++) {
        this.ble.write(deviceId, serviceId, charaId, stringToArrayBuffer(content))
          .then(() => {
            console.log('success', content);
            // if (print['isAuto']) { this.notiTo0(order, date, orderKey); }
          }).catch(e => { console.log(JSON.stringify(e)); alert(JSON.stringify(e)); })
        this.ESCcut(print);
      }

    } else { }
    if (this.isIconPrint) { this.isIconPrint = false; }
    console.log(print['isAuto']);
    /* */
    // }

    //==============================================
    function stringToArrayBuffer(string) {
      var array = new TextEncoder('gb18030', { NONSTANDARD_allowLegacyEncoding: true }).encode(string);
      return array.buffer as ArrayBuffer;
    }
  }
  //================================================================
  itemClass = {}
  order
  itemList
  isIconPrint = false;
  printNewOrder(print) {
    let order = this.order["testtest"];
    // console.log(order, order['orderKey'])
    // console.log(this.itemList)
    this.itemClass[order['orderKey']] = this.itemList;
    // console.log(this.itemClass)

    this.presentToast('列印處理中...');
    let deviceId = print['deviceId'];
    let serviceId = print['serviceId'];
    let charaId = print['charaId'];

    let type = this.printType;
    let pages = this.pages;

    if (type == 'sticker') {
      let count = 0;
      for (let i = 1; i <= pages; i++) {
        for (const key in this.itemClass[order['orderKey']]) {
          const iClass = this.itemClass[order['orderKey']][key]; console.log(JSON.stringify(iClass));
          for (let index = 0; index < Object.values(iClass).length; index++) {
            const item = Object.values(iClass)[index];
            for (let i = 1; i <= item['quan']; i++) {
              count++; console.log(`${count}`);
              console.log('607', JSON.stringify(order)); console.log(JSON.stringify(item));
              let text1 = "", text2 = "", text3 = "", text4 = "", text5 = "", text6 = "", text7 = "", text8 = "";
              text1 = `${order['numberPlate']} ${order['mealStyle']}  ${count}/${this.countDrink(this.itemList[order['orderKey']])}` // \n;
              console.log(text1);
              text2 = `${item['prodName'].substring(0, 12)}`;
              if (item['specName'].length <= 12) {
                text3 = `(${item['specName']})` // \n
              } else {
                console.log(item['specName'], item['specName'].length);
                text3 = `(${item['specName'].substring(0, 11)}` // \n
                text4 = `${item['specName'].substring(11, 23)})` // \n
              }
              if (item['itemRemark']) {
                console.log(item['itemRemark'], item['itemRemark'].length);
                if (item['itemRemark'].length <= 12) {
                  text5 = `(${item['itemRemark']})` // \n
                  text7 = `$${item['price']}` // \n
                } else {
                  let maxIRlen = 0;
                  if (item['itemRemark'].length > 25) { maxIRlen = 23; } else { maxIRlen = item['itemRemark'].length; } console.log('maxIRlen', maxIRlen)
                  text5 = `(${item['itemRemark'].substring(0, 11)}` // \n
                  text6 = `${item['itemRemark'].substring(11, maxIRlen)})` // \n
                  text7 = `$${item['price']}` // \n
                }
              } else {
                text7 = `$${item['price']}` // \n
              }
              console.log(text1); console.log(text2); console.log(text3); console.log(text4); console.log(text5); console.log(text6); console.log(text7); console.log(text8);
              const tsplCommands = `
                  SIZE 40 mm,30 mm
                  GAP 2 mm
                  CLS
                  TEXT 20, 20,"TSS24.BF2",0,1,1,"${text1}"
                  TEXT 20, 45,"TSS24.BF2",0,1,1,"${text2}"
                  TEXT 20, 70,"TSS24.BF2",0,1,1,"${text3}"
                  TEXT 20, 95,"TSS24.BF2",0,1,1,"${text4}"
                  TEXT 20, 130,"TSS24.BF2",0,1,1,"${text5}"
                  TEXT 20, 155,"TSS24.BF2",0,1,1,"${text6}"
                  TEXT 20, 180,"TSS24.BF2",0,1,1,"${text7}"
                  TEXT 20, 205,"TSS24.BF2",0,1,1,"${text8}"
                 PRINT 1
                `;
              console.log(tsplCommands);
              var dataArray = new TextEncoder('gb18030', { NONSTANDARD_allowLegacyEncoding: true }).encode(tsplCommands).buffer;
              // const encoder = new TextEncoder();
              // const dataArray = encoder.encode(tsplCommands).buffer;  // 将Uint8Array转换为ArrayBuffer
              this.ble.write(deviceId, serviceId, charaId, dataArray).then(() => {
                // this.presentToast('列印成功');
              }).catch(error => {
                console.error('出現錯誤。請重新嘗試列印，或重新配對', error);
              });                  // }
            }
          }
        }
      }

    } else if (type == 'receipt') {
      let content = this.formatContent(type, order);//('receipt', order);
      for (let i = 1; i <= pages; i++) {
        this.ble.write(deviceId, serviceId, charaId, stringToArrayBuffer(content))
          .then(() => {
            console.log('success', content);
            // if (print['isAuto']) { this.notiTo0(order, date, orderKey); }
          }).catch(e => { console.log(JSON.stringify(e)) })
        this.ESCcut(print);
      }

    } else if (type == 'kitchen') {
      let content = this.formatContent(type, order); console.log(content);//('receipt', order);
      for (let i = 1; i <= pages; i++) {
        this.ble.write(deviceId, serviceId, charaId, stringToArrayBuffer(content))
          .then(() => {
            console.log('success', content);
            // if (print['isAuto']) { this.notiTo0(order, date, orderKey); }
          }).catch(e => { console.log(JSON.stringify(e)) })
        this.ESCcut(print);
      }
    } else { }
    if (this.isIconPrint) { this.isIconPrint = false; }
    console.log(print['isAuto']);
    /* */
    // }

    //==============================================
    function stringToArrayBuffer(string) {
      var array = new TextEncoder('gb18030', { NONSTANDARD_allowLegacyEncoding: true }).encode(string);
      return array.buffer as ArrayBuffer;
    }
  }
  //================================================================
  /*
    order
    itemList
    printNewOrder(print) {
      // console.log('printNewOrder', JSON.stringify(print));//, JSON.stringify(this.print));
      //console.log('printNewOrder', date, orderkey)
      let deviceId = print['deviceId'];
      let serviceId = print['serviceId'];
      let charaId = print['charaId'];
      // console.log('deviceId:', deviceId, 'service:', serviceId, 'chara:', charaId);
      //let type = 'sticker';
      if (this.printType == 'sticker') {
        let content = '';
        let count = 0;
        // this.fetchURL('get', this.url + '/orderList/98cgiccu/1694487893626', {})
        //   .then(data => {
        for (const key in this.itemList) {
          const iClass = this.itemList[key];//console.log(order['orderKey']);// console.log(itemList);// console.log(key);// console.log(iClass);
          if (this.order.hasOwnProperty(key)) {
            for (let index = 0; index < Object.values(iClass).length; index++) {
              const item = Object.values(iClass)[index];
              for (let i = 1; i <= item['quan']; i++) {
                count++; //console.log(`${count}`);
                // const order = data[0];
                // console.log(order); console.log(parseInt(order['adults']) + 20);
                let text1 = "", text2 = "", text3 = "", text4 = "", text5 = "", text6 = "", text7 = "", text8 = "";
                text1 = `${this.order[key]['numberPlate']} ${this.order[key]['mealStyle']}  ${count}/${this.countDrink(this.itemList['testtest'])}`;
                text2 = `${item['prodName'].substring(0, 12)}`;
                if (item['specName'].length <= 12) {
                  text3 = `(${item['specName']})`
                } else {
                  console.log(item['specName'], item['specName'].length);
                  text3 = `(${item['specName'].substring(0, 11)}`
                  text4 = `${item['specName'].substring(11, 23)})`
                }
                if (item['itemRemark']) {
                  console.log(item['itemRemark'], item['itemRemark'].length);
                  if (item['itemRemark'].length <= 12) {
                    text5 = `(${item['itemRemark']})`
                    text7 = `$${item['price']}`
                  } else {
                    let maxIRlen = 0;
                    if (item['itemRemark'].length > 25) { maxIRlen = 23; } else { maxIRlen = item['itemRemark'].length; } console.log('maxIRlen', maxIRlen)
                    text5 = `(${item['itemRemark'].substring(0, 11)}`
                    text6 = `${item['itemRemark'].substring(11, maxIRlen)})`
                    text7 = `$${item['price']}`
                  }
                } else {
                  text7 = `$${item['price']}`
                }
                console.log(text1); console.log(text2); console.log(text3); console.log(text4); console.log(text5); console.log(text6); console.log(text7); console.log(text8);
                const tsplCommands = `
                SIZE 40 mm,30 mm
                GAP 2 mm
                CLS
                TEXT 20, 20,"TSS24.BF2",0,1,1,"${text1}"
                TEXT 20, 45,"TSS24.BF2",0,1,1,"${text2}"
                TEXT 20, 70,"TSS24.BF2",0,1,1,"${text3}"
                TEXT 20, 95,"TSS24.BF2",0,1,1,"${text4}"
                TEXT 20, 130,"TSS24.BF2",0,1,1,"${text5}"
                TEXT 20, 155,"TSS24.BF2",0,1,1,"${text6}"
                TEXT 20, 180,"TSS24.BF2",0,1,1,"${text7}"
                TEXT 20, 205,"TSS24.BF2",0,1,1,"${text8}"
               PRINT 1
              `;
                var dataArray = new TextEncoder('gb18030', { NONSTANDARD_allowLegacyEncoding: true }).encode(tsplCommands).buffer;
                // const encoder = new TextEncoder();
                // const dataArray = encoder.encode(tsplCommands).buffer;  // 将Uint8Array转换为ArrayBuffer
                this.ble.write(deviceId, serviceId, charaId, dataArray).then(() => {
                  console.log('打印指令发送成功');
                }).catch(error => {
                  console.error('发送打印指令时出错', error);
                });                  // }
              }
            }
          }
        }
        // });
      } else if (this.printType == 'receipt') {
        let content = this.formatContent(this.printType, this.order['testtest']); console.log(content);//('receipt', order);
        this.ble.write(deviceId, serviceId, charaId, stringToArrayBuffer(content))
          .then(() => { console.log('success'); this.ESCcut(print); }).catch(error => {
            console.error('发送打印指令时出错', error);
          });
  
      } else if (this.printType == 'kitchen') {
        let content = this.formatContent(this.printType, this.order['testtest']); console.log(content);//('receipt', order);
        this.ble.write(deviceId, serviceId, charaId, stringToArrayBuffer(content))
          .then(() => { console.log('success'); this.ESCcut(print); }).catch(error => {
            console.error('发送打印指令时出错', error);
          });
      } else {
  
      }
      function stringToArrayBuffer(string) {
        var array = new TextEncoder('gb18030', { NONSTANDARD_allowLegacyEncoding: true }).encode(string);
        return array.buffer as ArrayBuffer;
      }
    }
    */
  checkConn(print) {
    this.autoConn(print).then(print => {
      let deviceId = print['deviceId'];
      this.printArea[print['deviceId']]['isconn'] = true;
      this.printBlueT(deviceId, print['serviceId'], print['charaId']);
    });
  }


  first = true;
  autoConn(print) {
    return new Promise<void>((resolve, reject) => {
      // this.loading.create({}).then(response => {
      //   response.present();
      console.log('autoConn', print['deviceId']);
      this.ble.isConnected(print['deviceId']).then(
        () => {
          console.log('connected');
          resolve(print);//this.printNewOrder(print);
          this.printArea[print['deviceId']]['isconn'] = true;
          this.changeRef.detectChanges();
          // this.first = true;
          //this.printBlueT(print['deviceId'], print['serviceId'], print['charaId']);
          this.loading.dismiss();
        },
        error => {
          this.printArea[print['deviceId']]['isconn'] = false;
          this.changeRef.detectChanges();
          console.log('not connected');
          let onConnected = function () {
            resolve(print);//this.printNewOrder(print);
            this.first = true;
          }
          let onDisconnected = function () {
            if (this.first) {
              this.first = false;
              reject(print);
              this.ble.autoConnect(print['deviceId'], onConnected.bind(this), onDisconnected.bind(this));//this.printNewOrder(print), this.presentToast('請再試一次'));
            } else {
              reject(false);
              //可能有密碼
              //this.checkConnect(print['deviceId']);
            }
          }
          this.ble.autoConnect(print['deviceId'], onConnected.bind(this), onDisconnected.bind(this));
          // }).then(() => {
          this.loading.dismiss();
        }).catch(e => {
          this.presentToast('藍芽不可用');
          this.loading.dismiss();
        })
      // });
    });
  }
  checkConnect(device_id) {
    this.ble.connect(device_id).subscribe(connect => {
      console.log(JSON.stringify(connect));
      let som = Object.values(connect['characteristics']).filter(aa => { return (aa['properties']).includes('Read'); })
      let serviceId = som[0]['service'];
      let charaId = som[0]['characteristic'];
      console.log('som', JSON.stringify((som)));
      this.ble.startNotification(device_id, serviceId, charaId);
      //, console.log('success'), console.log('error'));

    });

  }

  formatContent(type, order) {
    let ESC = "\u001B";
    let GS = "\u001D";
    let InitializePrinter = ESC + "@";
    let BoldOn = ESC + "E" + "\u0001";
    let BoldOff = ESC + "E" + "\0";
    let DoubleHeight = GS + "!" + "\u0001";
    let DoubleWidth = GS + "!" + "\u0010";
    let DoubleOn = GS + "!" + "\u0011"; // 2x sized text (double-high + double-wide)
    let DoubleOff = GS + "!" + "\0";
    let PrintAndFeedMaxLine = ESC + "J" + "\u00FF"; // 打印並走紙 最大255
    let TextAlignLeft = ESC + "a" + "0";
    let TextAlignCenter = ESC + "a" + "1";
    let TextAlignRight = ESC + "a" + "2";
    let content = '';
    if (type == 'receipt') {
      // content = `${TextAlignCenter}${DoubleOn}${order['numberPlate']} ${order['mealStyle']}${DoubleOff}\n`
      content = `${TextAlignCenter}${DoubleHeight}${order['numberPlate']} ${order['mealStyle']}${DoubleHeight}\n`
      content += `------------------------------\n`
      //content += `訂單狀態：${this.statusCN[order['status']]}\n`
      content += `${TextAlignLeft}出餐時間：${order['date']} ${(order['time']).substring(0, 5)}\n`
      content += `客戶資料：${order['name']} ${order['phone']}\n`
      if (order['mealStyle'] == '外送') {
        if (order['custRemark']) {
          content += `外送地址：${order['city']}${order['dist']} ${order['road']}(${order['custRemark']})\n`
        } else {
          content += `外送地址：${order['city']}${order['dist']} ${order['road']}\n`
        }
      }
      content += `共 ${this.countDrink(this.itemList['testtest'])} 件\n`
      // content += `數量\t品名\n`//connect += `${TextAlignRight}金額\n`
      for (const key in this.itemClass[order['orderKey']]) {
        const iClass = this.itemClass[order['orderKey']][key];
        content += `${BoldOn}${key}${BoldOff}\n`//$${item['price']}\n
        for (const key in iClass) {
          const item = iClass[key];
          content += `${TextAlignLeft}${BoldOn}x${DoubleHeight}${item['quan']}\t${item['prodName']}\t$${item['price']}${BoldOff}\n`//$${item['price']}\n
          // content += `${TextAlignLeft}${BoldOn}x${item['quan']}\t${item['prodName']}${BoldOff}\n`//$${item['price']}\n
          content += `${DoubleHeight}(${item['specName']})${DoubleHeight}\n`
          // content += `${DoubleOn}(${item['specName']})${DoubleOff}\n`
          // if (item['itemRemark']) { content += `${DoubleOn}(${item['itemRemark']})${DoubleOff}\n` }
          if (item['itemRemark']) { content += `${DoubleHeight}(${item['itemRemark']})${DoubleHeight}\n` }
          content += `${TextAlignCenter}______________________________${TextAlignLeft}\n`//connect += `${TextAlignRight}金額\n`
        }
      }
      content += `訂單備註：${BoldOn}${order['orderRemarks']}${BoldOff}\n`//$${item['price']}\n
      content += `${TextAlignRight}${BoldOn}${order['payment']}總計 $${order['subtotal']}${BoldOff}\n`//$${item['price']}\n
    } else if (type == 'sticker') {
    } else if (type == 'kitchen') {
      // content = `${TextAlignCenter}${DoubleOn}${order['numberPlate']} ${order['mealStyle']}${DoubleOff}\n`
      content = `${TextAlignCenter}${DoubleHeight}${order['numberPlate']} ${order['mealStyle']}${DoubleHeight}\n`
      content += `------------------------------\n`
      //content += `訂單狀態：${this.statusCN[order['status']]}\n`
      content += `${TextAlignLeft}${order['date']} ${(order['time']).substring(0, 5)}。${BoldOn}共 ${this.countDrink(this.itemList[order['orderKey']])} 件${BoldOff}\n`
      // content += `數量\t品名\n`//connect += `${TextAlignRight}金額\n`
      for (const key in this.itemClass[order['orderKey']]) {
        const iClass = this.itemClass[order['orderKey']][key];
        content += `${BoldOn}${key}${BoldOff}\n`//$${item['price']}\n
        for (const key in iClass) {
          const item = iClass[key];
          content += `${TextAlignLeft}${BoldOn}x${item['quan']}\t${item['prodName']}${BoldOff}\t$${item['price']}\n`//$${item['price']}\n
          // content += `${DoubleOn}(${item['specName']})${DoubleOff}\n`
          content += `${DoubleHeight}(${item['specName']})${DoubleHeight}\n`
          // if (item['itemRemark']) { content += `${DoubleOn}(${item['itemRemark']})${DoubleOff}\n` }
          if (item['itemRemark']) { content += `${DoubleHeight}(${item['itemRemark']})${DoubleHeight}\n` }
          content += `${TextAlignCenter}______________________________${TextAlignLeft}\n`//connect += `${TextAlignRight}金額\n`
        }
      }
      content += `訂單備註：${BoldOn}${order['orderRemarks']}${BoldOff}\n`//$${item['price']}\n
      // content += `${TextAlignRight}${BoldOn}${order['payment']}總計 $${order['subtotal']}${BoldOff}\n`//$${item['price']}\n
    } else {
    }
    content += `\n\n\n\n\n`
    console.log('content:', content);
    return content;
  }
  showTestCard
  showTest = 'sticker';
  showTestPrint(type) {
    this.showTest = type;
    console.log('showTest', this.showTest)
    if (type) {
      if (this.showTestCard) {
        this.showTestCard = false;
        console.log('關掉showTestCard');
      } else {
        this.showTestCard = true;

        console.log('打開showTestCard');
      }
    } else {
      this.showTestCard = false;
      console.log('關掉showTestCard');
    }
  }

  printType;
  selectPrintType() {
    console.log(this.printType);
    this.fetchURL('post', this.url + '/printArea/patch/' + this.storeId, {
      'deviceId': this.print['deviceId'],
      'type': this.printType
    }).then(() => {
      this.printArea[this.print['deviceId']]['type'] = this.printType;
      this.changeRef.detectChanges(); this.presentToast('修改成功'); console.log('success');
    })
  }
  isAuto = '';
  selectIsAuto() {
    console.log(this.printType);
    let isAuto = 0;
    if (this.isAuto == 'manualPrint') {
      isAuto = 0;
    } else if (this.isAuto == 'autoPrint') {
      isAuto = 1;
    } else if (this.isAuto == 'newInPrint') {
      isAuto = 2;
    } else {
      isAuto = 0;
    }
    this.fetchURL('post', this.url + '/printArea/patch/' + this.storeId, {
      'deviceId': this.print['deviceId'],
      'isAuto': isAuto
    }).then(() => {
      console.log('success');
      this.presentToast('修改成功');
    })
  }
  pages;

  blurPages() {
    // console.log(this.pages, this.pages == this.print['pages'], this.print['pages'])
    if (this.pages == this.print['pages']) {
    } else {
      this.fetchURL('post', this.url + '/printArea/patch/' + this.storeId, {
        'deviceId': this.print['deviceId'],
        'pages': this.pages
      }).then(() => {
        console.log('success');
        this.presentToast('修改成功');
      })
    }
  }

  // gotoPrintSetting() {
  //   //this.navCtrl.back();
  //   this.router.navigateByUrl('/printSetting');
  // }
  presentPrintCard(print) {
    console.log(print);

    // this.navStorage.setItem('print', print).then(() => {
    //   this.gotoPrintSetting()
    // })
    this.pages = print['pages'];
    if (print['isAuto']) {
      if (print['isAuto'] == 1) {
        this.isAuto = 'autoPrint';
      } else if (print['isAuto'] == 2) {
        this.isAuto = 'newInPrint';
      } else {

      }
    } else {
      this.isAuto = 'manualPrint';
    }
    if (print) {
      if (this.printCard) {
        this.printCard = false;
        console.log('關掉printCard');
      } else {
        this.printCard = true;
        this.print = print;
        if (print['type']) {
          this.printType = print['type'];
        } else {
          this.printType = print['type'];
        }
        console.log('打開printCard');
      }
    } else {
      this.printCard = false;
      console.log('關掉printCard');
    }
    this.order = {
      testtest: {
        orderKey: 'testtest',
        itemKey: 'testtest',
        numberPlate: 888,
        mealStyle: '外送',
        date: '2023-03-23',
        time: '17:00:00',
        name: '快速點餐',
        phone: '0900000000',
        city: '台北市',
        dist: '信義區',
        road: '信義路五段7號',
        custRemark: '101購物中心 打電話',
        orderRemarks: '需要收據',
        payment: '現金',
        shopName: '快速點餐餐餐',
        subtotal: 8888
      }
    };

    this.itemList = {
      testtest: {//orderKey
        test1: {
          orderKey: 'testtest',
          itemKey: 'test1',
          className: '特調飲品',
          prodName: '一二三四五六七八九十一二',
          specName: '半糖_微冰_加波霸',
          price: 60,
          quan: 2
        },
        test11: {
          orderKey: 'testtest',
          itemKey: 'test11',
          className: '特調飲品',
          prodName: '一二三四五六七八九十一二三四五六七八九一二三四五六七八九十一二三四五六七八九一二三四五六七八九',
          specName: '半糖_微冰_加波霸',
          price: 60,
          quan: 1
        },
        test2: {
          orderKey: 'testtest',
          itemKey: 'test2',
          className: '熱燙燙',
          prodName: '黃金魚丸湯',
          specName: '加胡椒',
          price: 40,
          quan: 1,
          itemRemark: '不要香菜'
        },
        test3: {
          orderKey: 'testtest',
          itemKey: 'test3',
          className: '熱燙燙',
          prodName: '一二三四五六七八九十一二三四五六七八九',
          specName: '一二三四五六七八九十一二三四五六七八九一二三四五六七八九十一二三四五六七八九一二三四五六七八九',
          price: 50,
          quan: 1,
          itemRemark: '不要油蔥'
        }
      },
      testtest2: {
        test22: {
          orderKey: 'testtest2',
          itemKey: 'test22',
          className: '特調飲品',
          prodName: '鮮奶茶',
          specName: '半糖_微冰',
          price: 60,
          quan: 1
        },
      }
    }/**/

  }

  async addPrintArea() {
    const alert = await this.alertController.create({
      header: '添加設備',
      inputs: [{ name: 'printName', type: 'text', placeholder: '印表機名稱' }],
      buttons: [
        {
          text: '取消', role: 'cancel', cssClass: 'secondary', handler: () => { console.log('Confirm Cancel'); }
        }, {
          text: '確定', handler: data => {
            var currenTime = moment().format('YYYYMMDDHHmmss');
            /* this.afDB.list(this.userId + '/setting/printArea')
               .set(data.printName, {
                 name: data.printName,
                 createTime: currenTime
               });*/
          }
        }
      ]
    });
    await alert.present();
  }

  testPrint() {
    this.presentToast('功能尚未啟用');
  }

  copy() {
    var clipboard = new ClipboardJS('.btn');
    this.presentToast('複製成功');
  }
  //=============================權限管理================================

  async changePagePsw() {
    const alert = await this.alertController.create({
      header: '輸入新密碼',
      inputs: [{ name: 'newPsw', type: 'password' }],
      buttons: [
        {
          text: '取消', role: 'cancel', cssClass: 'secondary', handler: () => { console.log('Confirm Cancel'); }
        }, {
          text: '確定', handler: data => {
            //    this.afDB.list(this.userId + '/setting/encrypt').set('pagePassW', data.newPsw);
          }
        }
      ]
    });
    await alert.present();
  }
  fogetPagePsw() {//this.printName;
    this.presentToast('功能尚未啟用');
  }
  selectPage() {      //ion-checkbox (ionChange)="selectPage()"

    // console.log(this.menuPage, this.orderListPage, this.reportPage, this.personPage, this.storePage);
  }
  goToLINE() {
    this.iab.create('http://line.me/ti/g/XoTKNh8RUO');//'http://line.me/ti/g/wGo-nd-ZUq');
    // window.open('http://line.me/ti/g/wGo-nd-ZUq');
  }
  //======================================================================

  @ViewChild(Content) content: Content;

  logScrolling(event) {
    this.scrollToPoint(0, event['detail']['currentY']);
  }
  logScrollEnd(event) {
    //console.log("logScrollEnd : When Scroll Ends", event);
  }
  scrollToPoint(X, Y) {
    this.content.scrollToPoint(X, Y, 1500);
  }

  goToShopOnline() {
    //this.navCtrl.back();
    this.router.navigateByUrl('/storeDetail/shopOnline');

  }

  async goBack() {
    const alert = await this.alertController.create({
      header: '遇到問題了嗎？ 立即詢問',
      buttons: [
        {
          text: 'LINE詢問', cssClass: 'secondary', handler: () => {
            this.goToLINE();
          }
        }, {
          text: '離開', handler: () => {
            this.navCtrl.back();
            // this.router.navigateByUrl('/tabs/(store:store)');
          }
        }
      ]
    });
    await alert.present();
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
    var headers = { 'Content-Type': 'application/x-www-form-urlencoded', 'charset': 'utf-8' };
    var option = { headers: new HttpHeaders({ 'Content-Type': 'application/json' }) };
    var proxy = '';//'https://cors-anywhere.herokuapp.com/';
    if (method == 'get') {
      return new Promise<Object>((resolve, reject) => {
        this.httpClient.get(proxy + path)//.subscribe(res => { resolve(res); }, error => { console.log('httpClient_error', error); reject(error); });
          .subscribe(res => { resolve(res); }, error => { reject(error); console.log('httpClient_error', JSON.stringify(error)); });
        // this.http.get(path, {}, headers).then(res => { resolve(res.data); })
      });
    } else if (method == 'post') {
      return new Promise<Object>((resolve, reject) => {
        this.httpClient.post(proxy + path, body, option)//.subscribe(res => { resolve(res); }, error => { console.log('httpClient_error', error); reject(error); });
          .subscribe(res => { resolve(res); }, error => { reject(error); console.log('httpClient_error', JSON.stringify(error)); });
        // this.http.post(path, body, headers).then(res => { resolve(res.data); })
      });
    } else if (method == 'patch') {
      return new Promise<Object>((resolve, reject) => {
        this.httpClient.patch(proxy + path, body, option)//.subscribe(res => { resolve(res); }, error => { console.log('httpClient_error', error); reject(error); });
          .subscribe(res => { resolve(res); }, error => { reject(error); console.log('httpClient_error', JSON.stringify(error)); });
        // this.http.patch(path, body, headers).then(res => { resolve(res.data); })
      });
    } else if (method == 'delete') {
      return new Promise<Object>((resolve, reject) => {
        this.httpClient.delete(proxy + path, option)//.subscribe(res => { resolve(res); }, error => { console.log('httpClient_error', error); reject(error); });
          .subscribe(res => { resolve(res); }, error => { reject(error); console.log('httpClient_error', JSON.stringify(error)); });
        // this.http.delete(path, {}, headers).then(res => { resolve(res.data); })
      });
    } else { alert('method不屬於其中'); }
    // if (method == 'get') {
    //   return new Promise<Object>((resolve, reject) => {
    //     this.http.get(path, {}, headers).then(res => { resolve(res.data); })
    //   });
    // } else if (method == 'post') {
    //   return new Promise<Object>((resolve, reject) => {
    //     // this.httpClient.post(proxy + path, body, option)//.subscribe(res => { resolve(res); }, error => { console.log('httpClient_error', error); reject(error); });
    //     //   .subscribe(res => { resolve(res); }, error => { reject(error); console.log('httpClient_error', JSON.stringify(error)); });
    //     this.http.post(path, body, headers).then(res => { resolve(res.data); })
    //   });
    // } else if (method == 'patch') {
    //   return new Promise<Object>((resolve, reject) => {
    //     // this.httpClient.patch(proxy + path, body, option)//.subscribe(res => { resolve(res); }, error => { console.log('httpClient_error', error); reject(error); });
    //     //   .subscribe(res => { resolve(res); }, error => { reject(error); console.log('httpClient_error', JSON.stringify(error)); });
    //     this.http.patch(path, body, headers).then(res => { resolve(res.data); })
    //   });
    // } else if (method == 'delete') {
    //   return new Promise<Object>((resolve, reject) => {
    //     // this.httpClient.delete(proxy + path, option)//.subscribe(res => { resolve(res); }, error => { console.log('httpClient_error', error); reject(error); });
    //     //   .subscribe(res => { resolve(res); }, error => { reject(error); console.log('httpClient_error', JSON.stringify(error)); });
    //     this.http.delete(path, {}, headers).then(res => { resolve(res.data); })
    //   });
    // } else { alert('method不屬於其中'); }
  }
}
