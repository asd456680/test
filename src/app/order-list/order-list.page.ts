import { environment } from '../../environments/environment';
import { Component, OnInit } from '@angular/core';
import { Observable } from 'rxjs/Observable';

import { NavController } from '@ionic/angular';
import { Data, Router } from '@angular/router';
import { ActivatedRoute } from '@angular/router';
import { NavigationEnd } from '@angular/router';

import { AlertController } from '@ionic/angular';
import { ToastController } from '@ionic/angular';
// import { LocalNotifications } from '@ionic-native/local-notifications/ngx';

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
import * as ClipboardJS from 'clipboard/dist/clipboard.min.js';
import { FetchService } from '../fetch.service';//1. 增加HeroService並移除HEROES
import { Platform } from '@ionic/angular';

import { InAppBrowser } from '@ionic-native/in-app-browser/ngx';
import { Clipboard } from '@ionic-native/clipboard/ngx';
import { Push, PushObject, PushOptions } from '@ionic-native/push/ngx';
import * as CryptoJS from 'crypto-js';

//import { ClientModule, Config, QuotationPayloadBuilder, OrderPayloadBuilder, IQuotation } from '../../delivery-nodejs-sdk/src';
import { AppVersion } from '@ionic-native/app-version/ngx';
import { BLE } from '@ionic-native/ble/ngx';
import { TextEncoder, TextDecoder } from 'text-encoding';

import { NativeAudio } from '@ionic-native/native-audio/ngx';


@Component({
  selector: 'app-order-list',
  templateUrl: './order-list.page.html',
  styleUrls: ['./order-list.page.scss'],
})
export class OrderListPage implements OnInit {

  constructor(//private localNotifications: LocalNotifications,
    public alertController: AlertController, public toastController: ToastController,
    public navCtrl: NavController, private router: Router, private route: ActivatedRoute,
    public actionSheetController: ActionSheetController, private picker: PickerController,
    private navStorage: NativeStorage, private push: Push,
    private http: HTTP, private httpClient: HttpClient, public loading: LoadingController,
    private platform: Platform, private changeRef: ChangeDetectorRef// this.changeRef.detectChanges();
    , private appVersion: AppVersion
    , private iab: InAppBrowser, private clipboard: Clipboard
    , private fetch: FetchService, private ble: BLE
    , private nativeAudio: NativeAudio
    //, private sdkClient: ClientModule, private lalaQuotationPayload: QuotationPayloadBuilder,
  ) { }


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
  private _weekCache: { [date: string]: string } = {};
  getLocalWeek(prop) {
    if (!prop) return '';
    if (this._weekCache[prop]) return this._weekCache[prop];
    let weekdays = ['日', '一', '二', '三', '四', '五', '六'];
    const idx = parseInt((moment as any)(prop + 'T00:00:00').format('e'), 10) || 0;
    const w = weekdays[idx];
    this._weekCache[prop] = w;
    return w;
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

  //============UberCard==============

  UberCard = false;
  isUber = '';
  isPanda = '';
  isPrint: boolean;

  uberOrderFirstSeen: { [orderKey: string]: number } = {};
  uberReminderFired: { [orderKey: string]: number } = {};
  uberLastChecked: { [orderKey: string]: number } = {};
  UBER_CHECK_THROTTLE_MS = 30000;

  // ===== itemList 批次預抓：替代每張訂單發一個 /itemList/order/ 請求 =====
  prefetchItemListBatch(status: string): Promise<void> {
    return new Promise<void>((resolve) => {
      if (!this.storeId || !status) { resolve(); return; }
      this.fetchURL('get', this.url + '/itemList/orders/' + this.storeId + '/' + status, {})
        .then((items: any) => {
          if (items && (Array.isArray(items) || typeof items === 'object')) {
            const arr = Array.isArray(items) ? items : Object.values(items);
            const itemList: any = this.itemList;
            const itemClass: any = this.itemClass;
            for (const item of arr) {
              if (!item || !item['orderKey']) { continue; }
              const ok = item['orderKey'];
              const cn = item['className'];
              const ik = item['itemKey'];
              if (!itemClass[ok]) { itemClass[ok] = {}; }
              if (!itemClass[ok][cn]) { itemClass[ok][cn] = {}; }
              if (itemClass[ok][cn][ik]) { continue; } // 已存在則略過
              itemClass[ok][cn][ik] = item;
              if (!itemList[ok]) { itemList[ok] = {}; }
              const i = Object.keys(itemList[ok]).length;
              itemList[ok][i] = item;
            }
          }
          resolve();
        })
        .catch(() => { resolve(); });
    });
  }

  // ===== navStorage 寫入 debounce（避免每次訂單變動都序列化整棵 orderList） =====
  private _saveOrderListTimer: any = null;
  saveOrderListDebounced() {
    if (this._saveOrderListTimer) { clearTimeout(this._saveOrderListTimer); }
    this._saveOrderListTimer = setTimeout(() => {
      this._saveOrderListTimer = null;
      if (this.storeId) {
        this.navStorage.setItem(this.storeId, this.orderList).catch(e => { console.log('saveOrderList error', e); });
      }
    }, 1000);
  }

  selectU(type) {
    this.isUber = type;
    console.log(this.isUber);
  }
  selectP(type) {
    this.isPanda = type;
    console.log(this.isPanda);
  }
  sendShip() {
    if (this.isUber && this.isPanda) {
      this.fetchURL('patch', this.url + '/shopInfo/' + this.storeId, {
        'uber': this.isUber,
        'panda': this.isPanda
      }).then(v => {
        this.UberCard = false;
      }).catch(e => { console.log(e); })
    } else {
      this.presentToast('請先選擇後送出');
    }
  }

  splitSpac(prop) {
    return prop.split('_');
  }
  patchUberItem(item) {
    let currentDate = new Date();
    currentDate.setMinutes(currentDate.getMinutes() + 10);
    currentDate.setHours(currentDate.getHours() + 8);
    let suspendUntil = currentDate.toISOString();
    let itemKey = item['itemKey'].split("&__")[0];

    console.log(suspendUntil); // 例如：2024-10-06T08:36:23.000Z
    this.fetchURL('post', this.url + '/getwebhook/resolve_Fulfillment/' + item["orderKey"], {
      "fulfillment_issues": [
        {
          "issue_type": "OUT_OF_ITEM",//“OUT_OF_ITEM” “PARTIAL_AVAILABILITY” “OUT_OF_MODIFIER_OPTION” “CANNOT_FULFILL_ALLERGY_REQUEST” “CANNOT_FULFILL_MERCHANT_INSTRUCTION”
          "action_type": "ASK_CUSTOMER",
          "item": {
            "cart_item_id": itemKey
          },
          // "item_availability": {
          //   "items_requested": {
          //     "amount": 1,
          //     "unit": "POUND"
          //   },
          //   "items_available": {
          //     "amount": 1,
          //     "unit": "POUND"
          //   }
          // },
          // "item_substitute": {
          //   "id": "pizza_cheese",
          //   "quantity": {
          //     "amount": 1,
          //     "unit": "POUND"
          //   }
          // },
          "suspend_until": suspendUntil
          // ,
          // "store_response": "The store ran out of romaine lettuce."
        }
      ]
    }).then(v => {
      // alert(v);
    }).catch(e => {
      // alert(e);
    });
  }
  //============UberCard==============

  shoptypeCard = false;
  shopType;
  selectT(type) {
    this.shopType = type;
    console.log(this.shopType);
  }

  sendType() {
    if (this.shopType) {
      this.fetchURL('patch', this.url + '/shopInfo/' + this.storeId, {
        'shopType': this.shopType,
      }).then(v => {
        this.shoptypeCard = false;
      }).catch(e => { console.log(e); })
    } else {
      this.presentToast('請先選擇後送出');
    }
  }
  //==========================


  filterClass(iClass) {
    const filteredItems = Object.keys(iClass).filter(item => item === '價格調整');
    // console.log(filteredItems);
    // console.log(Boolean(filteredItems.length))
    return Boolean(filteredItems.length);
  }

  showSubtotal(orderItem) {
    let iClass = this.itemClass[orderItem['orderKey']];
    let subtotal = 0;
    for (const className in iClass) {
      if (className !== '價格調整') {
        const items = iClass[className];
        for (const itemKey in items) {
          if (items[itemKey]['selling']) {
            subtotal += items[itemKey].price * items[itemKey].quan;
          }
        }
      }
    }
    return subtotal;
  }
  //==========================
  async ngOnInit() {
    console.log('ngOnInit');
    //this.changeRef.detectChanges();
    await this.onEnter();
    this.subscription = this.router.events.subscribe((event) => {
      if (event instanceof NavigationEnd && event.url === '/tabs/(orderList:orderList)') {
        this.onEnter();
      }
      document.addEventListener('onNotification', async (e) => {
        if (e['wasTapped']) {
          // 通知被點擊時的處理邏輯
          // this.presentToast('Notification was tapped:' + JSON.stringify(e));
        } else {
          // 應用程式在前景運行且收到通知時的處理邏輯
        }
      });
    });
  }
  checkProp(prop) {
    return Boolean(prop);
  }
  ngOnDestroy() {
    console.log('ngOnDestroy');
    this.subscription.unsubscribe();
  }
  clear() {
    this.orderList = {};
    this.keyList = {};
    this.saveOrderListDebounced();
  }

  //============================================


  isOnline;
  ubstatus = false;
  getStoreStatus() {
    // console.log('getStoreStatus');
    if (this.shopInfo) {
      // if (this.shopInfo['uber'] && this.shopInfo['uber'] != 'want' && this.shopInfo['uber'] != 'no' && this.shopInfo['uber'] != 'stop' && this.shopInfo['uber'] != 'work') {
      if (this.shopInfo['uber'] && this.shopInfo['uber'] != 'stop' && this.shopInfo['uber'] != 'want' &&
        this.shopInfo['uber'] != 'apply' && this.shopInfo['uber'] !== 'no' &&
        this.shopInfo['uber'] !== 'work' && this.shopInfo['uber'] !== 'null') {
        this.getUBstatus();
      }
    } else {
      this.getShopInfo().then(() => {
        if (this.shopInfo && this.shopInfo['uber']) {
          this.getUBstatus();
        }
      });
    }
  }
  getUBstatus() {
    if (this.shopInfo['uber']) {
      // this.ubStatuswebhook();
      this.fetchURL('get', this.url + '/getwebhook/getStoreStatus/' + this.shopInfo['uber'], {})
        .then(status => {
          // console.log(status['status']);
          if (this.isOnline && this.isOnline == status['status']) {
          } else {
            if (status['status'] == 'ONLINE') {
              this.presentToast('UberEats_ ' + status['status']);
            } else {
              this.presentToast('UberEats_ ' + status['status'] + '\n' + status['offline_reason']);
            }
          }
          this.isOnline = status['status'];
          if (this.isOnline == 'online') { this.ubstatus = true; } else { this.ubstatus = false; }
          this.changeRef.detectChanges();
        }).catch(e => {
          console.log('getwebhook/getStoreStatus/error', JSON.stringify(e));
        });
    } else {
    }
  }
  // ubStatuswebhook() {
  //   console.log('ubStatuswebhook', this.shopInfo['uber']);
  //   try {
  //     this.fetchURL('post', this.url + '/getwebhook/openStatuswebhook/' + this.shopInfo['uber'], {})
  //       .then(status => {
  //         console.log(status);
  //       });

  //   } catch (error) {
  //     console.log(error);
  //   }
  // }
  patchinteg() {
    console.log('patchinteg', this.shopInfo['uber']);
    try {
      this.fetchURL('patch', this.url + '/getwebhook/updateInteger/' + this.storeId + '/' + this.shopInfo['uber'],
        { 'integration_enabled': false })
        .then(status => {
          console.log(status);
        });

    } catch (error) {
      console.log(error);
    }
  }

  async setStoreStatus() {
    this.getStoreStatus();
    let status = 'OFFLINE';
    const actionSheet = await this.actionSheetController.create({
      header: 'UberEats營業狀態：' + this.isOnline,
      buttons: [
        {
          text: '改為上線',/* icon: prodStatusIcon,*/ handler: () => {
            if (this.isOnline == 'ONLINE') {
            } else {
              status = 'ONLINE';
              this.fetchURL('post', this.url + '/getwebhook/getStoreStatus/' + this.shopInfo['uber'], {
                'status': status
              }).then(v => {
                this.isOnline = status;
                if (this.isOnline == 'online') { this.ubstatus = true; } else { this.ubstatus = false; }
                this.changeRef.detectChanges();
                this.presentToast('修改成功');
              }).catch(e => {
                this.presentToast('出現錯誤，請重新嘗試後截圖通知我們' + this.isOnline);
                console.log('getwebhook/setStoreStatus/error', JSON.stringify(e));
              })
            }
          }
        },
        {
          text: '改為離線', handler: () => {
            if (this.isOnline == 'OFFLINE') {
            } else {
              status = 'OFFLINE';
              this.fetchURL('post', this.url + '/getwebhook/getStoreStatus/' + this.shopInfo['uber'], {
                'status': status
              }).then(v => {
                this.isOnline = status;
                if (this.isOnline == 'online') { this.ubstatus = true; } else { this.ubstatus = false; }
                this.changeRef.detectChanges();
                this.presentToast('修改成功');
              }).catch(e => {
                this.presentToast('出現錯誤，請重新嘗試後截圖通知我們' + this.isOnline);
                console.log('getwebhook/setStoreStatus/error', JSON.stringify(e));
              })
            }
          }
        },
        { text: '取消', role: 'cancel', handler: () => { console.log('Cancel clicked'); } }
      ]
    });
    await actionSheet.present();
  }

  doRefresh(event) {
    // 下拉刷新前先確認 storeId 是否與 shopInfo 一致（防止帳號切換後沒同步）
    this.navStorage.getItem('shopInfo').then(data => {
      if (data && data['storeId']) { this.storeId = data['storeId']; }
    }).catch(() => { }).then(() => {
      this.orderList = {};
      this.order_group = {};
      this.groupBuying = [];
      this.orderItem = {};
      this.itemList = {};
      this.itemClass = {};
      this.keyDetail = {};
      this.changeOrder = {};
      this.getAllOrder().then(() => {
        this.saveOrderListDebounced();
        this.getStoreStatus();
        this.changeRef.detectChanges();
      });
    });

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
          this.updateTime = false;
          this.orderList = {};
          this.order_group = {};
          this.groupBuying = [];
          //============================================
          this.initData();
          //============================================
        }, error => {//console.log(error);
   /* this.userId = 'x01f5l4t';//faf3zmd8';//'x01f5l4t';//'store111'
          this.storeId = 'x01f5l4t';//
          this.identity = 'store'; console.log(this.storeId);
          this.initData();
          //               */ this.router.navigateByUrl('/login'); console.log('goToLogin'); //alert('未登入');
        });
    });
  }
  url = environment.apiUrl;

  openNoti = false;
  private _pushInited = false;
  //notiInterval = [];

  //newOrderKeyList = [];
  updateTime;
  //updateKey = [];
  initData() {
    console.log('initData');
    //this.localNotifications.requestPermission();
    // 關鍵路徑：先取 shopInfo + 顯示新訂單
    this.getShopInfo();
    this.showStatus('new');
    // 裝飾性請求延後 300ms 發，避免進頁面瞬間 8+ 並行 HTTP 競爭
    setTimeout(() => {
      this.getFee();
      this.setReportAccount();
      this.getDeviceToken();
      this.getStoreStatus();
    }, 300);
    setInterval(() => { this.checkUberReminders(); }, 30000);
    /*  setInterval(() => {//60秒檢查一次
       //   //this.updateKey = []; let newOrder = []; let changeOrder = [];
       //   this.fetchURL('get', this.url + '/orderList/orderKeyList/' + this.storeId + '/new', {})
       //     // this.fetchURL('get', this.url + '/orderList/countStatus/' + this.storeId + '/new', {})
       //     .then(async data => {
 
       console.log("order_setInterval", moment().format('HH:mm:ss'));//, data);//, this.newOrderKeyList);
       this.getOrder().then(() => {
         this.saveOrderListDebounced();
         this.changeRef.detectChanges();
       });
       //     });
     }, 60000);//30000);//6000);//120000);
  */
  }

  showStatus(status) {
    if (this.pageType == 'groupBuying') { this.changeView(); }
    //this.order_group = {};
    this.presentDeliver(false);
    // console.log(status);
    this.status = status;
    if (this.openDetail) { this.openDetail = []; }

    this.checkNewOrder().then(() => {
      this.changeRef.detectChanges();
    });
  }

  // newOrder = [];
  // updateOrder = [];

  order_group = {};
  keyList = {};
  keyDetail = {};
  changeOrder = {};
  getOrder() {
    return new Promise<Object>((resovle, reject) => {
      // console.log(this.updateTime, Boolean(this.updateTime));
      this.getUpdateOrder().then(updateOrder => {
        console.log('updateOrder > this.updateTime', updateOrder, updateOrder > this.updateTime, this.updateTime)
        this.navStorage.getItem(this.storeId).then(data => {
          //   this.updateTime = data;
          for (const key in data[this.status]) {
            // console.log(JSON.stringify(data))
            let item = data[this.status][key];
            for (const orderkey in item) {
              let orderItem = item[orderkey];
              // Uber 狀態檢查改由 checkNewOrder() → checkUberOrderStatus() 統一處理，避免重複請求
              if (this.keyDetail[orderkey]) {
              } else {
                // console.log('keyDetail_', JSON.stringify(this.keyDetail));
                this.keyDetail[orderkey] = {};
                this.keyDetail[orderkey]['date'] = orderItem['date'];
                this.keyDetail[orderkey]['status'] = orderItem['status'];
                if (this.orderList[orderItem['status']]) { } else { this.orderList[orderItem['status']] = {}; }
                if (this.orderList[orderItem['status']][orderItem['date']]) { } else { this.orderList[orderItem['status']][orderItem['date']] = {}; }
                this.orderList[orderItem['status']][orderItem['date']][orderkey] = orderItem;
                resovle(orderItem);
                // this.localNotifications.requestPermission();
                // this.showNotification(1,`你有新訂單${orderItem['numberPlate']}${orderItem['mealStyle']}`);
              }
            }
          }
          this.changeRef.detectChanges();
        }).catch(e => { console.log(e); });
        if (this.updateTime) {
          // console.log('updateOrder > this.updateTime', updateOrder, updateOrder > this.updateTime, this.updateTime)
          //console.log(this.status)
          if (this.status == 'new') {
            if (updateOrder > this.updateTime) {
              this.checkNewOrder().then(orderItem => {
                resovle(orderItem);
                //console.log('checkNewOrder');
              })
            } else {
              // console.log('orderList', JSON.stringify(this.orderList));
            }
          } else {
            this.checkNewOrder().then(orderItem => {
              resovle(orderItem);
              //console.log('checkNewOrder');
            })
          }
        } else {
          this.getAllOrder()
        }
      });
    });
  }

  getUpdateOrder() {
    return new Promise<string>((resovle, reject) => {
      this.fetchURL('get', this.url + '/shopInfo/checkupdate/' + this.storeId, {}).then(data => {
        resovle(moment(data[0]['updateOrder']).format('YYYY-MM-DDTHH:mm:ss'));
        console.log('getUpdateOrder', moment(data[0]['updateOrder']).format('YYYY-MM-DDTHH:mm:ss')
        )
      })
    });

  }

  checkNewOrder() {
    this.today = moment().format('YYYY-MM-DD');
    if (this.status == 'new') { } else { this.pageType = 'orderList'; }
    //console.log('getOrder', moment().format('HH:mm:ss'), this.pageType);
    return new Promise<object>((resovle, reject) => {
      this.fetchURL('get', this.url + '/orderList/orderKeyList/' + this.storeId + '/' + this.status, {})
        .then(DBKeyList => {
          return new Promise<object>((resovle, reject) => {
            let keyList = {}; let changeStatus = {};
            for (const date in this.orderList[this.status]) {
              for (const keys in this.orderList[this.status][date]) {
                const orderItem = this.orderList[this.status][date][keys];
                if (keyList.hasOwnProperty(keys)) { } else {
                  keyList[keys] = {};
                  keyList[keys]['date'] = date;
                  keyList[keys]['status'] = orderItem['status'];
                }
              }
            }
            //console.log(keyList);console.log(DBKeyList);
            if (Object.values(DBKeyList).length) {
              for (const key in keyList) {
                const keyItem = keyList[key];// console.log(keyItem);//console.log(Object.values(DBKeyList).includes(key),Object.values(DBKeyList),key)
                if (Object.values(DBKeyList).includes(key)) {
                } else {
                  if (changeStatus[key]) { } else {
                    changeStatus[key] = keyItem;
                  }
                }
              }
            }
            resovle(changeStatus)
          });
        }).then(changeStatus => {
          //console.log(changeStatus);
          if (Object.values(changeStatus).length) {
            for (const key in changeStatus) {
              const orderItem = changeStatus[key];
              delete this.orderList[orderItem['status']][orderItem['date']][key];
              if (Object.values(this.orderList[orderItem['status']][orderItem['date']]).length) { } else { delete this.orderList[orderItem['status']][orderItem['date']]; }
              if (Object.values(this.orderList[orderItem['status']]).length) { } else { delete this.orderList[orderItem['status']]; }
            }
          }
        }).then(() => {
          this.fetchURL('get', this.url + '/orderList/countStatus/' + this.storeId + '/' + this.status, {})
            .then(async data => {
              this.updateTime = moment().format('YYYY-MM-DDTHH:mm:ss');
              // console.log(data[0]['count(*)']);
              const _itemPrefetch = this.prefetchItemListBatch(this.status);
              if (this.status == 'deliver') {
                const _callPrefetch = this.prefetchItemListBatch('call');
                this.fetchURL('get', this.url + '/orderList/new/' + this.storeId + '/call', {})
                  .then(async data => {//console.log(data);
                    await _callPrefetch;
                    this.orderList['call'] = {};
                    for (const key in data) {
                      const orderItem = data[key]; //console.log(orderItem);
                      this.getItemList('prepare', orderItem);
                      if (this.orderList[orderItem['status']]) { } else { this.orderList[orderItem['status']] = {}; }
                      if (this.orderList[orderItem['status']][orderItem['date']]) { } else {
                        this.orderList[orderItem['status']][orderItem['date']] = {};
                      }
                      this.orderList[orderItem['status']][orderItem['date']][orderItem['orderKey']] = orderItem;
                    }
                  }).catch(e => { console.log('httpClient_error', e); });
              }

              this.fetchURL('get', this.url + '/orderList/new/' + this.storeId + '/' + this.status, {})
                .then(async data => {//console.log(data);
                  await _itemPrefetch;
                  for (const key in data) {
                    const orderItem = data[key]; //console.log(orderItem);
                    // console.log(orderItem['mealStyle']);
                    if (this.keyDetail[orderItem['orderKey']]) {// 改狀態||update
                      if (this.keyDetail[orderItem['orderKey']]['date'] == orderItem['date']) { } else {
                        this.changeOrder[orderItem['orderKey']] = this.keyDetail[orderItem['orderKey']]['date'];
                      }
                    } else {
                      this.keyDetail[orderItem['orderKey']] = {} // 新訂單 手機沒有
                      this.keyDetail[orderItem['orderKey']]['date'] = orderItem['date'];
                      this.keyDetail[orderItem['orderKey']]['status'] = orderItem['status'];
                      // console.log("orderItem['notification']", orderItem['notification'])
                      resovle(orderItem);
                      if (orderItem['notification']) {
                        //this.localNotifications.requestPermission(); console.log('numberPlate', parseInt(orderItem['numberPlate']))
                        let notiId;
                        if (/[a-zA-Z]/.test(orderItem['numberPlate'])) { notiId = 1; } else { notiId = parseInt(orderItem['numberPlate']); }
                        this.showNotification(notiId, `${orderItem['shopName']}有未確認訂單${orderItem['numberPlate']}${orderItem['mealStyle']}`);
                      }      //  console.log("orderItem['notification']",orderItem['notification'],Boolean(orderItem['notification']))
                      // if (orderItem['notification']) {
                      //   this.openItemDetail(orderItem);
                      //   //   this.printNewOrder(orderItem['date'], orderItem['orderKey'])
                      // }
                    }
                    if (orderItem['status'] == 'success') {
                      if (orderItem['date'] == this.today) {
                        if (this.orderList[orderItem['status']]) { } else { this.orderList[orderItem['status']] = {}; }
                        if (this.orderList[orderItem['status']][orderItem['date']]) { } else {
                          this.orderList[orderItem['status']][orderItem['date']] = {};
                        }
                        this.orderList[orderItem['status']][orderItem['date']][orderItem['orderKey']] = orderItem;
                      }
                    } else {
                      if (orderItem['status'] == 'cancel' && orderItem['mealStyle'] == 'UberEats') {
                      } else {
                        if (orderItem['mealStyle'] == 'UberEats') { this.checkUberOrderStatus(orderItem); }

                        this.getItemList('prepare', orderItem);
                        if (this.orderList[orderItem['status']]) { } else { this.orderList[orderItem['status']] = {}; }
                        if (this.orderList[orderItem['status']][orderItem['date']]) { } else {
                          this.orderList[orderItem['status']][orderItem['date']] = {};
                        }
                        //orderItem['notification'] = 1;
                        this.orderList[orderItem['status']][orderItem['date']][orderItem['orderKey']] = orderItem;
                        // if (this.status == 'new') {
                        //   if (this.keyList_new.includes(orderItem['orderKey'])) { } else { this.keyList_new.push(orderItem['orderKey']); }
                        // }
                      }
                    }
                  }
                  // console.log('changeOrder', this.changeOrder)
                  // console.log('keyDetail', this.keyDetail)
                  // console.log(this.keyList);
                  for (const key in this.changeOrder) {
                    const date = this.changeOrder[key];
                    // console.log(detail, detail['date'], key)
                    // console.log(this.orderList[this.status][date][key])
                    if (this.orderList[this.status][date][key]) { delete this.orderList[this.status][date][key]; }
                    if (Object.values(this.orderList[this.status][date]).length) { } else { delete this.orderList[this.status][date]; }
                    if (Object.values(this.orderList[this.status]).length) { } else { delete this.orderList[this.status]; }
                    delete this.changeOrder[key];
                  }
                }).catch(e => { console.log('httpClient_error', e); });
            });
        });
    });
  }
  checkUberOrderStatus(orderItem) {
    if (orderItem['mealStyle'] == 'UberEats') {
      const orderKey = orderItem['orderKey'];
      const now = Date.now();
      const last = this.uberLastChecked[orderKey] || 0;
      if (now - last < this.UBER_CHECK_THROTTLE_MS) { return; }
      this.uberLastChecked[orderKey] = now;
      this.fetchURL('get', `${environment.apiUrl}/getwebhook/orderDetail/${orderItem['orderKey']}`, {})
        .then(uberOrder => {
          // console.log(uberOrder);
          let body = {};
          if (uberOrder['order']['state'] == 'ACCEPTED') {
            if (orderItem['arrivalNotice']) { } else {
              this.orderList[orderItem['status']][orderItem['date']][orderItem['orderKey']]['arrivalNotice'] = 1;
              body = { 'arrivalNotice': 1 };
            }
            if (uberOrder['order']['preparation_status'] == 'READY_FOR_HANDOFF') {
              if (!orderItem['arrivalNotice']) {
                this.toastArrival('UberEats 外送員已抵達，請確認備餐完成！');
              }
              if (orderItem['status'] == 'new') {
                var temp = this.orderList[orderItem['status']][orderItem['date']][orderItem['orderKey']];
                if (this.orderList['deliver']) { } else { this.orderList['deliver'] = {}; }
                if (this.orderList['deliver'][orderItem['date']]) { } else { this.orderList['deliver'][orderItem['date']] = {}; }
                this.orderList['deliver'][orderItem['date']][orderItem['orderKey']] = temp;
                delete this.orderList[orderItem['status']][orderItem['date']][orderItem['orderKey']];
                if (Object.values(this.orderList[orderItem['status']][orderItem['date']]).length) { } else { delete this.orderList[orderItem['status']][orderItem['date']]; }
                if (Object.values(this.orderList[orderItem['status']]).length) { } else { delete this.orderList[orderItem['status']]; }
                //console.log(this.orderList);
                this.saveOrderListDebounced();
                body = { 'status': 'deliver' };
              } else { }
            }
            var path = this.url + '/orderList/' + this.storeId + '/' + orderItem['orderKey'];
            this.fetchURL('patch', path, body)
              .then(res => {
                this.changeRef.detectChanges();
              });
          } else if (uberOrder['order']['state'] == 'SUCCEEDED') {
            var temp = this.orderList[orderItem['status']][orderItem['date']][orderItem['orderKey']];
            if (this.orderList['success']) { } else { this.orderList['success'] = {}; }
            if (this.orderList['success'][orderItem['date']]) { } else { this.orderList['success'][orderItem['date']] = {}; }
            this.orderList['success'][orderItem['date']][orderItem['orderKey']] = temp;
            delete this.orderList[orderItem['status']][orderItem['date']][orderItem['orderKey']];
            if (Object.values(this.orderList[orderItem['status']][orderItem['date']]).length) { } else { delete this.orderList[orderItem['status']][orderItem['date']]; }
            if (Object.values(this.orderList[orderItem['status']]).length) { } else { delete this.orderList[orderItem['status']]; }
            //console.log(this.orderList);
            this.saveOrderListDebounced();
            var path = this.url + '/orderList/' + this.storeId + '/' + orderItem['orderKey'];
            let body = { 'status': 'success' };
            this.fetchURL('patch', path, body)
              .then(res => {
                this.changeRef.detectChanges();
              });
          } else if (uberOrder['order']['state'] == "FAILED") {
            var temp = this.orderList[orderItem['status']][orderItem['date']][orderItem['orderKey']];
            if (this.orderList['cancel']) { } else { this.orderList['cancel'] = {}; }
            if (this.orderList['cancel'][orderItem['date']]) { } else { this.orderList['cancel'][orderItem['date']] = {}; }
            this.orderList['cancel'][orderItem['date']][orderItem['orderKey']] = temp;
            delete this.orderList[orderItem['status']][orderItem['date']][orderItem['orderKey']];
            if (Object.values(this.orderList[orderItem['status']][orderItem['date']]).length) { } else { delete this.orderList[orderItem['status']][orderItem['date']]; }
            if (Object.values(this.orderList[orderItem['status']]).length) { } else { delete this.orderList[orderItem['status']]; }
            //console.log(this.orderList);
            this.saveOrderListDebounced();
            var path = this.url + '/orderList/' + this.storeId + '/' + orderItem['orderKey'];
            let body = { 'status': 'cancel' };
            this.fetchURL('patch', path, body)
              .then(res => {
                this.changeRef.detectChanges();
              });
          } else { }
        }).catch(e => {
          console.log(e);
          if (orderItem['status'] == 'new' || orderItem['status'] == 'deliver') {
            var temp = this.orderList[orderItem['status']][orderItem['date']][orderItem['orderKey']];
            if (this.orderList['cancel']) { } else { this.orderList['cancel'] = {}; }
            if (this.orderList['cancel'][orderItem['date']]) { } else { this.orderList['cancel'][orderItem['date']] = {}; }
            this.orderList['cancel'][orderItem['date']][orderItem['orderKey']] = temp;
            delete this.orderList[orderItem['status']][orderItem['date']][orderItem['orderKey']];
            if (Object.values(this.orderList[orderItem['status']][orderItem['date']]).length) { } else { delete this.orderList[orderItem['status']][orderItem['date']]; }
            if (Object.values(this.orderList[orderItem['status']]).length) { } else { delete this.orderList[orderItem['status']]; }
            //console.log(this.orderList);
            this.saveOrderListDebounced();
            var path = this.url + '/orderList/' + this.storeId + '/' + orderItem['orderKey'];
            let body = { 'status': 'cancel' };
            this.fetchURL('patch', path, body)
              .then(res => {
                this.changeRef.detectChanges();
              });
          } else { }
        });
    }
  }


  close() {
    console.log('close')
    this.orderList = JSON.parse(JSON.stringify(this.nowOrderList));
  }
  nowOrderList;
  temp;
  searchInput(e) {
    const value = e.target.value;
    // console.log(e);console.log(this.orderList);
    if (this.nowOrderList) {
      this.orderList = JSON.parse(JSON.stringify(this.nowOrderList));
    } else {
      this.nowOrderList = JSON.parse(JSON.stringify(this.orderList));
    }
    // console.log(this.nowOrderList);
    function searchByPhone(obj, phone) {
      const foundRecords = [];
      const popRecord = [];
      for (const date in obj) {
        const records = obj[date];
        for (const key in records) {
          const record = records[key];
          // console.log(record);
          let nameLowerCase;
          if (record.name) { nameLowerCase = record.name.toLowerCase(); } else { nameLowerCase = '現場顧客'; }

          if (
            (record.phone && record.phone.indexOf(phone) > -1) ||
            (record.name && nameLowerCase.includes(phone.toLowerCase())) ||
            (record.city && record.city.includes(phone)) ||
            (record.dist && record.dist.includes(phone)) ||
            (record.road && record.road.includes(phone))
          ) { // if (record.phone && record.phone.indexOf(phone) > -1) {//record.phone.startsWith(phone)) {
            foundRecords.push(record);
          } else {
            popRecord.push(record);
          }
        }
      }
      return popRecord;
    }
    if (value && value.trim() != '') {
      const phoneToSearch = e.target.value;
      // const foundRecords = searchByPhone(this.orderList['new'], phoneToSearch);
      const popRecord = searchByPhone(this.orderList['new'], phoneToSearch);
      // console.log(popRecord);
      for (const key in popRecord) {
        const aa = popRecord[key];
        delete this.orderList['new'][aa['date']][aa['orderKey']];
        if (Object.values(this.orderList['new'][aa['date']]).length) { } else { delete this.orderList['new'][aa['date']] }
        if (Object.values(this.orderList['new']).length) { } else { delete this.orderList['new'] }
      }
      // console.log(this.orderList);
      // console.log(this.nowOrderList);
    } else {
      console.log('cancel')
      this.orderList = JSON.parse(JSON.stringify(this.nowOrderList));
      this.nowOrderList = undefined;
      // console.log(this.orderList);
      // console.log(this.nowOrderList);
    }
  }

  getPrinter() {
    return new Promise<any[]>((resolve, reject) => {
      this.fetchURL('get', this.url + '/printArea/' + this.storeId, {}).then(item => {
        // console.log('getPrinter_token', this.token);
        // console.log(item);
        if (item) {
          let printList = Object.values(item).filter(print => {
            return print['storeId'] == this.storeId;
          });
          // console.log(printList)
          resolve(printList);
        }
      })
    }).then(printList => {
      // console.log('printList', JSON.stringify(printList), Boolean(printList));
      let first = true;
      if (printList) {
        for (const key in printList) {
          const print = printList[key];
          // console.log('for_printList', JSON.stringify(print));
          this.autoConn(print).then(printer => {
            // console.log('autoConnTHEN', JSON.stringify(printer))
            this.printArea[printer['deviceId']] = printer;
            this.printArea[printer['deviceId']]['isconn'] = true;
            this.printIcon = true;
            this.changeRef.detectChanges();
            //console.log('autoConn_then_printArea', JSON.stringify(this.printArea));
          }).catch(e => {
            console.log('autoConn_error', JSON.stringify(e))
          })/*     */
        }
      }
    });
  }

  isIconPrint = false;
  iconPrintOne(date, orderKey) {
    this.isIconPrint = true;
    this.printNewOrder(date, orderKey)
  }
  printIcon = false;
  printArea = {};
  printNewOrder(date, orderKey) {
    if (this.printIcon) {
      this.presentToast('列印處理中...');
      // return new Promise<any[]>((resolve, reject) => {
      //   this.fetchURL('get', this.url + '/printArea/' + this.storeId, {}).then(item => {
      //     if (item) {
      //       console.log(item);
      //       let printList = Object.values(item).filter(print => {
      //         return print['token'] == this.token;
      //       });
      //       // console.log(printList)
      //       resolve(printList);
      //     }
      //   })
      // }).then(printList => {
      //   this.printArea[print['deviceId']]['isconn'] = true;
      console.log('printNewOrder_printArea', JSON.stringify(this.printArea));
      let order = this.orderList[this.status][date][orderKey];

      for (const key in this.printArea) {
        const print = this.printArea[key];
        // console.log(JSON.stringify(print));
        //      this.autoConn(printer).then(print => {
        // let deviceId = print['deviceId'];
        let type = print['type'];
        // printNewOrder(type, date, orderKey) {
        //console.log(this.printArea);
        // console.log('printType', type);
        // console.log('printNewOrder', date, orderKey)
        let deviceId = print['deviceId'];
        let serviceId = print['serviceId'];
        let charaId = print['charaId'];
        let pages = 1;
        if (type != 'manualPrint' && this.isIconPrint) {
          pages = 1;
        } else {
          pages = print['pages'];
        }
        console.log(this.itemClass[order['orderKey']]);
        // console.log('deviceId:', deviceId, 'service:', serviceId, 'chara:', charaId);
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
                  text1 = `${order['numberPlate']} ${order['mealStyle']}  ${count}/${this.countDrink(this.itemList[order['orderKey']])}`/*\n*/;
                  console.log(text1);
                  text2 = `${item['prodName'].substring(0, 12)}`;
                  if (item['specName'].length <= 12) {
                    text3 = `(${item['specName']})`/*\n*/
                  } else {
                    console.log(item['specName'], item['specName'].length);
                    text3 = `(${item['specName'].substring(0, 11)}`/*\n*/
                    text4 = `${item['specName'].substring(11, 23)})`/*\n*/
                  }
                  if (item['itemRemark']) {
                    console.log(item['itemRemark'], item['itemRemark'].length);
                    if (item['itemRemark'].length <= 12) {
                      text5 = `(${item['itemRemark']})`/*\n*/
                      text7 = `$${item['price']}`/*\n*/
                    } else {
                      let maxIRlen = 0;
                      if (item['itemRemark'].length > 25) { maxIRlen = 23; } else { maxIRlen = item['itemRemark'].length; } console.log('maxIRlen', maxIRlen)
                      text5 = `(${item['itemRemark'].substring(0, 11)}`/*\n*/
                      text6 = `${item['itemRemark'].substring(11, maxIRlen)})`/*\n*/
                      text7 = `$${item['price']}`/*\n*/
                    }
                  } else {
                    text7 = `$${item['price']}`/*\n*/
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

          /*let ESC = "\u001B";
          let BoldOn = ESC + "E" + "\u0001";
          let BoldOff = ESC + "E" + "\0";
          let content = '';
          let count = 0;
          for (const key in this.itemClass[order['orderKey']]) {
            const iClass = this.itemClass[order['orderKey']][key];
            for (let index = 0; index < Object.values(iClass).length; index++) {
              const item = Object.values(iClass)[index];
              for (let i = 1; i <= item['quan']; i++) {
                count++;
                content += `\t${order['numberPlate']} ${order['mealStyle']}\t${count}/${this.countDrink(this.itemList[order['orderKey']])}\n`
                content += `\t${BoldOn}${item['prodName'].substring(0, 12)}${BoldOff}\n`//$${item['price']}\n
                if (item['specName'].length <= 12) {
                  content += `\t(${item['specName']})\n`
                } else {
                  content += `\t(${item['specName'].substring(0, 12)}`
                  content += `\t${item['specName'].substring(12)})\n`
                }
                if (item['itemRemark']) {
                  content += `\t(${item['itemRemark']})\n`
                  content += `\t$${item['price']}\n`
                  content += `\n\n\n\n`
                } else {
                  content += `\t$${item['price']}\n`
                  content += `\n\n\n\n\n`
                }
                // console.log('foreach', content)
              }
            }
          }
          this.ble.write(deviceId, serviceId, charaId, stringToArrayBuffer(content))
            .then(() => {
              console.log('success', content);
              this.testcut(print);
              // if (print['isAuto']) { this.notiTo0(order, date, orderKey); }
            })
          console.log('forend', content)*/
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
      }
      // }
    } else {
      this.errorPrint()
      // this.presentToast('未連線，請至 「帳戶」>「列印設定」中確認');
    }
    //==============================================
    function stringToArrayBuffer(string) {
      var array = new TextEncoder('gb18030', { NONSTANDARD_allowLegacyEncoding: true }).encode(string);
      return array.buffer as ArrayBuffer;
    }
  }
  async errorPrint() {
    console.log('errorPrint')
    // if (orderItem['payment'] == 'linepay' || orderItem['payment'] == 'linePay') {
    //   msg += `<div style="font-size:14px; color:#32cd32;">
    //   <div>linepay無法重新請款</div>
    //   <div>或利用「退單退款」發起linepay退款</div>
    //   </div>`;
    // }
    // <div style="font-size:16px;font-weight:bold;">將無法復原！</div>`;
    let msg = ``;
    msg = ` 
    <div style="font-size:16px;font-weight:bold; ">未連線</div>
    <div style="font-size:16px;font-weight:bold; "> 
    請至 「帳戶」>「列印設定」中確認
    </div>
    <div style="font-size:16px;font-weight:bold; "> 
    <a href="http://www.freeshops.co/cs/freeshops">查看機型</a> </div>
    `;

    const alert = await this.alertController.create({
      // header: headers,
      message: msg,
      buttons: [
        // {
        //   text: '我知道了', role: 'cancel', handler: () => {
        //     // this.iab.create('http://www.freeshops.co/cs/freeshops')
        //   }
        // },
        {
          text: '立即詢問', handler: () => {
            // this.router.navigateByUrl('/storeDetail/printArea');
            this.iab.create('http://line.me/ti/g/wGo-nd-ZUq')
          }
        }, {
          text: '列印設定', cssClass: 'secondary', handler: () => {
            this.router.navigateByUrl('/storeDetail/printArea');
            // this.iab.create('http://www.freeshops.co/cs/freeshops')
          }
        }]
      // ,backdropDismiss: false
    });
    await alert.present();
  }
  async presentPrintNoti() {
    console.log('presentPrintNoti')
    // if (orderItem['payment'] == 'linepay' || orderItem['payment'] == 'linePay') {
    //   msg += `<div style="font-size:14px; ">
    //   <div>linepay無法重新請款</div>
    //   <div>或利用「退單退款」發起linepay退款</div>
    //   </div>`;
    // }
    // <a href="http://www.freeshops.co/cs/freeshops">查看機型</a>
    // <div style="font-size:16px;font-weight:bold;">將無法復原！</div>`;
    let msg = ``;
    msg = `
    <div style="font-size:16px;font-weight:bold; color:#32cd32;"> 
      請至「帳戶」>「列印設定」>「前往訂購>」設定
    </div>
    `;
    this.fetchURL('patch', this.url + '/shopInfo/' + this.storeId, {
      'isPrint': 1
    }).then(v => { }).catch(e => { console.log(e); })
    const alert = await this.alertController.create({
      header: '標籤貼紙機上線',
      message: msg,
      buttons: [
        // {
        //   text: '我知道了', handler: () => {

        //   }
        // },
        {
          text: '立即詢問', handler: () => {
            this.iab.create('http://line.me/ti/g/wGo-nd-ZUq');

          }
        },
        {
          text: '查看機型', cssClass: 'secondary', handler: () => {
            this.iab.create('http://www.freeshops.co/cs/freeshops')
          }
        }]
      , backdropDismiss: false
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
  notiTo0(order, date, orderKey) {
    if (order['notification']) {
      var path = this.url + '/orderList/' + this.storeId + '/' + orderKey;
      var body: Object = {
        'notification': 0,
        'arrivalNotice': 1
      }
      this.fetchURL('patch', path, body)
        .then(res => {
          this.orderList[this.status][date][orderKey]['notification'] = 0;
          //console.log(this.orderList);
          this.changeRef.detectChanges();
        }).catch(e => { console.log('httpClient_error', e); });    //      }).catch(e => { console.log('autoConn_catch', JSON.stringify(e)) })
    }
  }


  first = true;
  autoConn(print) {
    return new Promise<void>((resolve, reject) => {
      // this.loading.create({}).then(response => {
      //   response.present();
      // console.log('autoConn', print['deviceId']);
      this.ble.isConnected(print['deviceId']).then(
        () => {
          console.log('connected');
          resolve(print);//this.printNewOrder(print);
          // this.printArea[print['deviceId']]['isconn'] = true;
          // this.changeRef.detectChanges();
          // this.first = true;
          //this.printBlueT(print['deviceId'], print['serviceId'], print['charaId']);
          // this.loading.dismiss();
        },
        error => {
          // this.printArea[print['deviceId']]['isconn'] = false;
          // this.changeRef.detectChanges();
          console.log('not connected');
          let onConnected = function () {
            resolve(print);//this.printNewOrder(print);
            this.first = true;
            // this.loading.dismiss();
          }
          let onDisconnected = function () {
            if (this.first) {
              this.first = false;
              this.ble.autoConnect(print['deviceId'], onConnected.bind(this), onDisconnected.bind(this));//this.printNewOrder(print), this.presentToast('請再試一次'));
            } else {
              reject(false);//可能有密碼
            }
          }
          this.ble.autoConnect(print['deviceId'], onConnected.bind(this), onDisconnected.bind(this));
        });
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
      } else if (order['mealStyle'] == '內用') {
        content += `桌號：${order['tableNo']}\n`
      } else {

      }
      content += `共 ${this.countDrink(this.itemList[order['orderKey']])} 件\n`
      // content += `數量\t品名\n`//connect += `${TextAlignRight}金額\n`
      for (const key in this.itemClass[order['orderKey']]) {
        const iClass = this.itemClass[order['orderKey']][key];
        content += `${BoldOn}${key}${BoldOff}\n`//$${item['price']}\n
        for (const key in iClass) {
          const item = iClass[key];
          content += `${TextAlignLeft}${BoldOn}x${DoubleHeight}${item['quan']}\t${item['prodName']}\t$${item['price']}${BoldOff}\n`//$${item['price']}\n
          // content += `${TextAlignLeft}${BoldOn}x${item['quan']}\t${item['prodName']}\t$${item['price']}${BoldOff}\n`//$${item['price']}\n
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
      if (order['mealStyle'] == '內用') {
        content = `${TextAlignCenter}${DoubleHeight}${order['numberPlate']} ${order['mealStyle']} ${order['tableNo']}${DoubleHeight}\n`
      } else {
        content = `${TextAlignCenter}${DoubleHeight}${order['numberPlate']} ${order['mealStyle']}${DoubleHeight}\n`
      }
      content += `------------------------------\n`
      //content += `訂單狀態：${this.statusCN[order['status']]}\n`
      content += `${TextAlignLeft}${order['date']} ${(order['time']).substring(0, 5)}。${BoldOn}共 ${this.countDrink(this.itemList[order['orderKey']])} 件${BoldOff}\n`
      // content += `數量\t品名\n`//connect += `${TextAlignRight}金額\n`
      for (const key in this.itemClass[order['orderKey']]) {
        const iClass = this.itemClass[order['orderKey']][key];
        content += `${BoldOn}${key}${BoldOff}\n`//$${item['price']}\n
        for (const key in iClass) {
          const item = iClass[key];
          content += `${TextAlignLeft}${BoldOn}x${item['quan']}\t${item['prodName']}\t$${item['price']}${BoldOff}\n`//$${item['price']}\n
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

  getAllOrder() {
    // console.log('getAllOrder', this.status)
    return new Promise<void>((resovle, reject) => {
      if (this.status == 'deliver') {
        this.fetchURL('get', this.url + '/orderList/countStatus/' + this.storeId + '/call', {})
          .then(async data => {
            if (data[0]['count(*)']) {
              const _callPrefetch = this.prefetchItemListBatch('call');
              this.fetchURL('get', this.url + '/orderList/new/' + this.storeId + '/call', {})
                .then(async data => {//console.log(data);
                  await _callPrefetch;
                  for (const key in data) {
                    const orderItem = data[key]; //console.log(orderItem['orderKey']);
                    this.getItemList('prepare', orderItem);
                    if (this.orderList[orderItem['status']]) { } else { this.orderList[orderItem['status']] = {}; }
                    if (this.orderList[orderItem['status']][orderItem['date']]) { } else {
                      this.orderList[orderItem['status']][orderItem['date']] = {};
                    }
                    this.orderList[orderItem['status']][orderItem['date']][orderItem['orderKey']] = orderItem;
                  }
                }).catch(e => { });
            } else { }
          }).catch(e => { });
      }
      this.fetchURL('get', this.url + '/orderList/countStatus/' + this.storeId + '/' + this.status, {})
        .then(async data => {
          if (data[0]['count(*)']) {
            // if (this.status == 'new') { this.keyList_new = []; }
            this.updateTime = moment().format('YYYY-MM-DDTHH:mm:ss');
            const _itemPrefetch = this.prefetchItemListBatch(this.status);
            this.fetchURL('get', this.url + '/orderList/new/' + this.storeId + '/' + this.status, {})
              .then(async data => {//console.log(data);
                await _itemPrefetch;
                for (const key in data) {
                  const orderItem = data[key]; //console.log(orderItem['orderKey']);
                  if (orderItem['status'] == 'success') {
                    if (orderItem['date'] == this.today) {
                      if (this.orderList[orderItem['status']]) { } else { this.orderList[orderItem['status']] = {}; }
                      if (this.orderList[orderItem['status']][orderItem['date']]) { } else {
                        this.orderList[orderItem['status']][orderItem['date']] = {};
                      }
                      this.orderList[orderItem['status']][orderItem['date']][orderItem['orderKey']] = orderItem;
                    }
                  } else {
                    if (orderItem['mealStyle'] == 'UberEats') { this.checkUberOrderStatus(orderItem); }
                    this.getItemList('prepare', orderItem);
                    if (this.orderList[orderItem['status']]) { } else { this.orderList[orderItem['status']] = {}; }
                    if (this.orderList[orderItem['status']][orderItem['date']]) { } else {
                      this.orderList[orderItem['status']][orderItem['date']] = {};
                    }
                    //orderItem['notification'] = 1;
                    this.orderList[orderItem['status']][orderItem['date']][orderItem['orderKey']] = orderItem;
                    if (this.status == 'new') {
                      if (orderItem['notification']) {
                        //this.localNotifications.requestPermission(); console.log('numberPlate', parseInt(orderItem['numberPlate']))
                        let notiId;
                        if (/[a-zA-Z]/.test(orderItem['numberPlate'])) { notiId = 1; } else { notiId = parseInt(orderItem['numberPlate']); }
                        this.showNotification(notiId, `${orderItem['shopName']}有未確認訂單${orderItem['numberPlate']}${orderItem['mealStyle']}`);
                      }            // if (this.keyList_new.includes(orderItem['orderKey'])) { } else { this.keyList_new.push(orderItem['orderKey']); }
                    }
                  }
                }
                //console.log(this.orderList);//,this.orderList['new'], this.orderList['prepare'], this.orderList['deliver'], this.orderList['success'], this.orderList['cancel']);
                resovle();
              }).catch(e => { console.log('httpClient_error', e); });
          } else {
            this.updateTime = moment().format('YYYY-MM-DDTHH:mm:ss');
            reject();
          }
        }).catch(e => {
          reject(); this.presentToast('網路不穩，請更換網路後繼續');
          console.log('httpClient_error', e);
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

      if (this.orderList[orderItem['status']][orderItem['date']][orderItem['orderKey']]['notification']) {
        for (const key in this.printArea) {
          const print = this.printArea[key]; console.log(print['isAuto'])
          if (print['isAuto']) {
            if (print['isAuto'] == '1') {
              this.printNewOrder(orderItem['date'], orderItem['orderKey']);
            } else {

            }
          }
        }
        var path = this.url + '/orderList/' + this.storeId + '/' + orderItem['orderKey'];
        var body: Object = {
          'notification': 0,
          'arrivalNotice': 1
        }
        this.fetchURL('patch', path, body)
          .then(res => {
            this.orderList[orderItem['status']][orderItem['date']][orderItem['orderKey']]['notification'] = 0;
            this.saveOrderListDebounced();
            //console.log(this.orderList);
            this.changeRef.detectChanges();
          }).catch(e => { console.log('httpClient_error', e); });
      }
      // console.log(orderItem['orderKey'], this.orderList['new'][orderItem['date']][orderItem['orderKey']]['notification']);
      this.navStorage.setItem(this.storeId, this.orderList).then(() => {
        this.patchOrder(orderItem);
        this.navStorage.getItem(this.storeId).then(data => {
          //console.log(JSON.stringify(data['new'][orderItem['date']][orderItem['orderKey']]));
        })
      })
    }
  }
  itemClass = {};
  groupBuying = [];//groupBuying[itemKey]
  getItemList(status, orderItem) {
    //console.log('this.pageType', this.pageType)
    // console.log(this.)
    if (this.itemList[orderItem['orderKey']]) {
      if (this.pageType == 'groupBuying') {
        var prod_quan = 0;
        var spec_quan = 0;
        for (let i = 0; i < Object.values(this.itemList[orderItem['orderKey']]).length; i++) {
          const item = Object.values(this.itemList[orderItem['orderKey']])[i];
          if (item['selling']) {
            // console.log('itemList groupBuying',this.groupBuying)
            if (this.groupBuying.includes(item['itemKey'])) {
            } else {
              this.groupBuying.push(item['itemKey']);
              if (this.order_group[orderItem['date']]) { } else { this.order_group[orderItem['date']] = {}; }
              if (this.order_group[orderItem['date']][item['className']]) { } else {
                this.order_group[orderItem['date']][item['className']] = {};
                prod_quan = 0;
                this.order_group[orderItem['date']][item['className']]['class'] = item['className'];
                this.order_group[orderItem['date']][item['className']]['date'] = orderItem['date'];
                this.order_group[orderItem['date']][item['className']]['numList'] = {};
                this.order_group[orderItem['date']][item['className']]['prodList'] = {};
              }
              // console.log('item', item, 'orderItem', orderItem);
              if (this.order_group[orderItem['date']][item['className']]['numList'][orderItem['orderKey']]) {
              } else {
                this.order_group[orderItem['date']][item['className']]['numList'][orderItem['orderKey']] = orderItem['numberPlate'];
              }
              if (this.order_group[orderItem['date']][item['className']]['prodList'][item['prodName']]) { } else {
                this.order_group[orderItem['date']][item['className']]['prodList'][item['prodName']] = {};
                prod_quan = 0;
                this.order_group[orderItem['date']][item['className']]['prodList'][item['prodName']]['quan'] = 0;
                this.order_group[orderItem['date']][item['className']]['prodList'][item['prodName']]['prodName'] = item['prodName'];
                this.order_group[orderItem['date']][item['className']]['prodList'][item['prodName']]['specList'] = {};
              }

              prod_quan = this.order_group[orderItem['date']][item['className']]['prodList'][item['prodName']]['quan'];
              prod_quan += item['quan'];

              if (this.order_group[orderItem['date']][item['className']]['prodList'][item['prodName']]['specList'][item['specName']]) { } else {
                this.order_group[orderItem['date']][item['className']]['prodList'][item['prodName']]['specList'][item['specName']] = {};
                this.order_group[orderItem['date']][item['className']]['prodList'][item['prodName']]['specList'][item['specName']]['specName'] = item['specName'];
                this.order_group[orderItem['date']][item['className']]['prodList'][item['prodName']]['specList'][item['specName']]['quan'] = 0;
                this.order_group[orderItem['date']][item['className']]['prodList'][item['prodName']]['specList'][item['specName']]['numList'] = {};
              }

              spec_quan = this.order_group[orderItem['date']][item['className']]['prodList'][item['prodName']]['specList'][item['specName']]['quan'];
              spec_quan += item['quan'];
              if (this.order_group[orderItem['date']][item['className']]['prodList'][item['prodName']]['specList'][item['specName']]['numList'][orderItem['numberPlate']]) { } else {
                this.order_group[orderItem['date']][item['className']]['prodList'][item['prodName']]['specList'][item['specName']]['numList'][orderItem['numberPlate']] = {};
                this.order_group[orderItem['date']][item['className']]['prodList'][item['prodName']]['specList'][item['specName']]['numList'][orderItem['numberPlate']]['quan'] = 0;
                this.order_group[orderItem['date']][item['className']]['prodList'][item['prodName']]['specList'][item['specName']]['numList'][orderItem['numberPlate']]['num'] = orderItem['numberPlate'];
                this.order_group[orderItem['date']][item['className']]['prodList'][item['prodName']]['specList'][item['specName']]['numList'][orderItem['numberPlate']]['orderKey'] = orderItem['orderKey'];
              }
              this.order_group[orderItem['date']][item['className']]['prodList'][item['prodName']]['specList'][item['specName']]['numList'][orderItem['numberPlate']]['quan'] += item['quan'];
              this.order_group[orderItem['date']][item['className']]['prodList'][item['prodName']]['specList'][item['specName']]['quan'] = spec_quan;
              this.order_group[orderItem['date']][item['className']]['prodList'][item['prodName']]['quan'] = prod_quan;
            }
          } else { }
          // this.order_group[orderItem['date']][item['className']]['prodList'][item['prodName']]['specList'][item['specName']]['numList'][orderItem['numberPlate']] = { 'num': , 'orderKey': orderItem['orderKey'] };
        }
        // console.log(this.order_group[orderItem['date']]);
      }
    } else {
      var prod_quan = 0;
      var spec_quan = 0;
      var path = this.url + '/itemList/order/' + this.storeId + '/' + orderItem['orderKey'];
      this.fetchURL('get', path, {})
        .then(res => {//console.log(res);
          for (let i = 0; i < Object.values(res).length; i++) {
            const item = Object.values(res)[i];
            if (this.itemClass[item['orderKey']]) { } else { this.itemClass[item['orderKey']] = {}; }
            if (this.itemClass[item['orderKey']][item['className']]) { } else { this.itemClass[item['orderKey']][item['className']] = {}; }
            if (this.itemClass[item['orderKey']][item['className']][item['itemKey']]) { } else { this.itemClass[item['orderKey']][item['className']][item['itemKey']] = {}; }
            this.itemClass[item['orderKey']][item['className']][item['itemKey']] = item;
            if (item['selling']) {
              // console.log('get groupBuying',this.groupBuying)
              if (this.groupBuying.includes(item['itemKey'])) {
              } else {
                this.groupBuying.push(item['itemKey']);
                if (this.order_group[orderItem['date']]) { } else { this.order_group[orderItem['date']] = {}; }
                if (this.order_group[orderItem['date']][item['className']]) { } else {
                  this.order_group[orderItem['date']][item['className']] = {};
                  prod_quan = 0;
                  this.order_group[orderItem['date']][item['className']]['class'] = item['className'];
                  this.order_group[orderItem['date']][item['className']]['date'] = orderItem['date'];
                  this.order_group[orderItem['date']][item['className']]['numList'] = [];
                  this.order_group[orderItem['date']][item['className']]['prodList'] = {};
                }
                // console.log('item', item, 'orderItem', orderItem);
                if ((this.order_group[orderItem['date']][item['className']]['numList']).includes(orderItem['numberPlate'])) {
                } else {
                  this.order_group[orderItem['date']][item['className']]['numList'].push(orderItem['numberPlate']);
                }
                if (this.order_group[orderItem['date']][item['className']]['prodList'][item['prodName']]) { } else {
                  this.order_group[orderItem['date']][item['className']]['prodList'][item['prodName']] = {};
                  prod_quan = 0;
                  this.order_group[orderItem['date']][item['className']]['prodList'][item['prodName']]['quan'] = 0;
                  this.order_group[orderItem['date']][item['className']]['prodList'][item['prodName']]['prodName'] = item['prodName'];
                  this.order_group[orderItem['date']][item['className']]['prodList'][item['prodName']]['specList'] = {};
                }

                prod_quan = this.order_group[orderItem['date']][item['className']]['prodList'][item['prodName']]['quan'];
                prod_quan += item['quan'];

                if (this.order_group[orderItem['date']][item['className']]['prodList'][item['prodName']]['specList'][item['specName']]) { } else {
                  this.order_group[orderItem['date']][item['className']]['prodList'][item['prodName']]['specList'][item['specName']] = {};
                  this.order_group[orderItem['date']][item['className']]['prodList'][item['prodName']]['specList'][item['specName']]['specName'] = item['specName'];
                  this.order_group[orderItem['date']][item['className']]['prodList'][item['prodName']]['specList'][item['specName']]['quan'] = 0;
                  this.order_group[orderItem['date']][item['className']]['prodList'][item['prodName']]['specList'][item['specName']]['numList'] = {};
                }

                spec_quan = this.order_group[orderItem['date']][item['className']]['prodList'][item['prodName']]['specList'][item['specName']]['quan'];
                spec_quan += item['quan'];
                if (this.order_group[orderItem['date']][item['className']]['prodList'][item['prodName']]['specList'][item['specName']]['numList'][orderItem['numberPlate']]) { } else {
                  this.order_group[orderItem['date']][item['className']]['prodList'][item['prodName']]['specList'][item['specName']]['numList'][orderItem['numberPlate']] = {};
                  this.order_group[orderItem['date']][item['className']]['prodList'][item['prodName']]['specList'][item['specName']]['numList'][orderItem['numberPlate']]['quan'] = 0;
                  this.order_group[orderItem['date']][item['className']]['prodList'][item['prodName']]['specList'][item['specName']]['numList'][orderItem['numberPlate']]['num'] = orderItem['numberPlate'];
                  this.order_group[orderItem['date']][item['className']]['prodList'][item['prodName']]['specList'][item['specName']]['numList'][orderItem['numberPlate']]['orderKey'] = orderItem['orderKey'];
                }
                this.order_group[orderItem['date']][item['className']]['prodList'][item['prodName']]['specList'][item['specName']]['numList'][orderItem['numberPlate']]['quan'] += item['quan'];
                this.order_group[orderItem['date']][item['className']]['prodList'][item['prodName']]['specList'][item['specName']]['quan'] = spec_quan;
                this.order_group[orderItem['date']][item['className']]['prodList'][item['prodName']]['quan'] = prod_quan;
                if (this.itemList[res[i]['orderKey']]) { } else { this.itemList[res[i]['orderKey']] = {}; }
                this.itemList[res[i]['orderKey']] = res;
              }
            } else { }
          }
          //console.log(this.order_group);
          //console.log('itemList', this.itemList)
          // console.log('itemClass',this.itemClass);
          this.changeRef.detectChanges();
          // }).then(()=>{
          //   this.printNewOrder(orderItem['date'], orderItem['orderKey'])
        }).catch(e => { console.log('httpClient_error', e); });
    }
  }
  patchOrder(orderItem) {
    var path = this.url + '/orderList/' + this.storeId + '/' + orderItem['orderKey'];
    this.fetchURL('patch', path, { 'arrivalNotice': 1 })
      .then(res => {
        //console.log(this.orderList);
        this.changeRef.detectChanges();
      }).catch(e => { console.log('httpClient_error', e); });
  }

  openGroup = {};
  openGroupDetail(classList) {
    //console.log(classList);
    if (Object.values(this.openGroup).length) {
      if (this.openGroup['date'] == classList['date']) {
        if (this.openGroup['class'] == classList['class']) {
          this.openGroup = {};
        } else {
          this.openGroup['class'] = classList['class'];
        }
      } else {
        this.openGroup['date'] = classList['date'];
        this.openGroup['class'] = classList['class'];
      }
    } else {
      this.openGroup['date'] = classList['date'];
      this.openGroup['class'] = classList['class'];
    }
    //console.log('openGroup', this.openGroup);
    /*  */
  }

  async checkDelete(item, i, orderItem) {
    // async checkDelete(slidingItem, item, i, orderItem) {
    // console.log(slidingItem, item, i, orderItem);
    let button = ''; let msg = '';
    if (item['selling']) {
      button = '停賣';
      // var msg = `<img src="${payURL}" alt="${orderItem['payment']}" style="border-radius: 2px">`
      msg = `<div style="font-size:16px;font-weight:bold; color:#32cd32;">
      「${item['prodName']}  (  ${item['specName']}  )」
      </div>
      `;
      // if (orderItem['payment'] == 'linepay' || orderItem['payment'] == 'linePay') {
      //   msg += `<div style="font-size:14px; ">
      //   <div>linepay無法重新請款</div>
      //   <div>或利用「退單退款」發起linepay退款</div>
      //   </div>`;
      // }
      // <div style="font-size:16px;font-weight:bold;">將無法復原！</div>`;
    } else { button = '復原'; msg = '復原品項'; }
    // console.log(this.orderList)
    // console.log(this.itemList[orderItem['orderKey']][i]);
    // console.log(this.orderList['new'][orderItem['date']][orderItem['orderKey']]['subtotal']);
    // console.log(this.orderList['new'][orderItem['date']][orderItem['orderKey']]['subtotal'] - item['price']);
    const alert = await this.alertController.create({
      header: `停賣後將無法復原`,
      // subHeader:'linepay退部分差額請利用「新增折扣項目」，或利用「退單退款」發起訂單全額退款',
      message: msg,//message: msg, subHeader: msg,
      buttons: [
        {
          text: '取消', role: 'cancel', cssClass: 'secondary', handler: () => {
          }
        }, {
          text: button, handler: () => {
            this.loading.create({ message: '處理中...' }).then((response) => {
              response.present();
              //console.log(this.url + '/itemList/' + orderItem['storeId'] + '/' + item['itemKey']);
              if (item['selling']) {
                this.fetchURL('patch', this.url + '/itemList/' + orderItem['storeId'] + '/' + item['itemKey'], { 'selling': 0 }).then(res => {
                  this.itemList[orderItem['orderKey']][i]['selling'] = 0;
                  this.itemClass[orderItem['orderKey']][item['className']][item['itemKey']]['selling'] = 0;
                  // delete this.itemList[orderItem['orderKey']][i];
                  // delete this.itemClass[orderItem['orderKey']][item['className']][item['itemKey']];
                  this.getItemList('new', orderItem);
                  // this.order_group[orderItem['date']][item['className']]
                  let temp = item['price'] * item['quan'];
                  let newPrice = orderItem['subtotal'] - temp;
                  this.fetchURL('patch', this.url + '/orderList/' + orderItem['storeId'] + '/' + orderItem['orderKey'], {
                    'subtotal': newPrice,
                    'arrivalNotice': 1
                  }).then(res => {
                    this.orderList['new'][orderItem['date']][orderItem['orderKey']]['subtotal'] = newPrice;
                    this.saveOrderListDebounced();
                    this.updateOrder();
                    this.changeRef.detectChanges();
                  });
                });
              } else {
                this.fetchURL('patch', this.url + '/itemList/' + orderItem['storeId'] + '/' + item['itemKey'], { 'selling': 1 }).then(res => {
                  this.itemList[orderItem['orderKey']][i]['selling'] = 1;
                  this.itemClass[orderItem['orderKey']][item['className']][item['itemKey']]['selling'] = 1;
                  this.getItemList('new', orderItem);
                  // this.order_group[orderItem['date']][item['className']]
                  let temp = item['price'] * item['quan'];
                  let newPrice = orderItem['subtotal'] + temp;
                  this.fetchURL('patch', this.url + '/orderList/' + orderItem['storeId'] + '/' + orderItem['orderKey'], {
                    'subtotal': newPrice,
                    'arrivalNotice': 1
                  }).then(res => {
                    this.orderList['new'][orderItem['date']][orderItem['orderKey']]['subtotal'] = newPrice;
                    this.saveOrderListDebounced();
                    this.updateOrder();
                    this.changeRef.detectChanges();
                  });
                });
              }
              this.loading.dismiss().then(res => { /*console.log(res);*/ }).catch(e => { this.presentToast('網路不穩請重新嘗試') })
            });
            // slidingItem.close();
          }
        }
      ]
    });
    await alert.present();
  }
  minusDiscount(price: number) {
    return `-$${price - price * 2}`;
  }
  returnDeliveryFee(orderItem) {
    let deliveryFee = 0;
    if (orderItem.deliveryFee && (orderItem.deliveryFee != 'false')) {
      if (orderItem.deliveryFee == 'deliveryFee' || orderItem.deliveryFee == 1 || orderItem.deliveryFee == 0) {
        deliveryFee = this.fee['deliveryFee'];
      } else {
        if (orderItem.deliveryFee.indexOf('_&$')) {
          deliveryFee = this.substrFee(orderItem.deliveryFee)['fee']
        } else {
          deliveryFee = this.ship[orderItem.deliveryFee]['fee'];
        }
      }
    }
    return deliveryFee;
  }
  async chooseDiscount(orderItem) {
    let btn1 = '';
    if (orderItem['freeShipping']) { btn1 = '取消免運'; } else { btn1 = '新增免運'; }
    const actionSheet = await this.actionSheetController.create({
      // header: '編輯  ' + item['prodName'],
      buttons: [
        {
          text: btn1,/* icon: prodStatusIcon,*/ handler: () => {
            let deliveryFee = this.returnDeliveryFee(orderItem).toString();
            if (orderItem['freeShipping']) {
              let newtotal = parseInt(orderItem['subtotal']) + parseInt(deliveryFee);
              let body = {
                'subtotal': newtotal,
                'freeShipping': 0
              }
              this.fetchURL('patch', this.url + '/orderList/' + this.storeId + '/' + orderItem['orderKey'], body)
                .then(() => {
                  // let orderItem = this.orderItem;
                  this.orderList[orderItem['status']][orderItem['date']][orderItem['orderKey']]['subtotal'] = newtotal;
                  this.orderList[orderItem['status']][orderItem['date']][orderItem['orderKey']]['freeShipping'] = 0;
                  this.updateOrder();
                  this.changeRef.detectChanges();
                });
            } else { this.openFreeShip(orderItem); }
          }
        },
        { text: '新增折扣(如:九折、第二件半價)', handler: () => { this.discountItem(orderItem); } },
        { text: '新增費用(如:運費、價格調整)', handler: () => { this.discountItem(orderItem); console.log('新增費用'); } },
        { text: '取消', role: 'cancel', handler: () => { console.log('Cancel clicked'); } }
      ]
    });
    await actionSheet.present();
  }


  async deleteDiscount(orderItem, item) {
    const alert = await this.alertController.create({
      header: '確定刪除「 價格調整 ' + item['prodName'] + ' 」？',
      buttons: [
        {
          text: '取消',
          role: 'cancel',
          cssClass: 'secondary',
          handler: () => {
            console.log('取消刪除', item['prodName']);
            // console.log(this.itemClass, item, item['orderKey']);
            // console.log('itemKey', item['itemKey'])
          }
        }, {
          text: '確定',
          handler: data => {
            // console.log(this.orderList[this.status][orderItem['date']])
            this.fetchURL('delete', this.url + '/itemList/' + this.storeId + '/' + item['itemKey'], {})
              .then(() => {
                // console.log(this.itemClass, item, item['orderKey'])
                let newSubtotal = parseInt(this.orderList[this.status][orderItem['date']][orderItem['orderKey']]['subtotal']) - (parseInt(item['price']));
                let body = {
                  'subtotal': newSubtotal
                }
                this.fetchURL('patch', this.url + '/orderList/' + this.storeId + '/' + orderItem['orderKey'], body).then(() => {
                  delete this.itemClass[orderItem['orderKey']]['價格調整'][item['itemKey']];
                  if (Object.values(this.itemClass[orderItem['orderKey']]['價格調整']).length) { } else { delete this.itemClass[orderItem['orderKey']]['價格調整']; }
                  this.orderList[this.status][orderItem['date']][orderItem['orderKey']]['subtotal'] = newSubtotal;
                  this.changeRef.detectChanges();
                  console.log('done');
                });
              }).catch(e => { console.log('error', e); })
          }
        }
      ]
    });
    await alert.present();
  }
  async discountItem(orderItem) {
    const alert = await this.alertController.create({
      header: `新增價格調整`,
      inputs: [
        { name: 'name', type: 'text', placeholder: '九折/第二件半價/滿額免運' },
        { name: 'price', type: 'number', placeholder: '折扣:「-40」或 費用:「50」' }],
      buttons: [
        {
          text: '取消', role: 'cancel', cssClass: 'secondary', handler: () => {
            console.log('this.itemList', this.itemList)
            console.log('this.itemClass', this.itemClass)
          }
        }, {
          text: '確定', handler: data => {
            if (typeof (this.parseInt(data.price)) == 'number' && (!Number.isNaN(data.price))) {
              // console.log(data.name, data.price);
              // this.fetchURL('patch', this.url + '/itemList/' + orderItem['storeId'] + '/' + item['itemKey'], { 'selling': 1 }).then(res => {
              console.log('this.itemList', this.itemList)
              console.log('this.itemClass', this.itemClass)
              var itemKey = moment().valueOf();
              var body: Object = {
                'prodName': data.name,
                'className': '價格調整',
                'specName': '價格調整',
                'quan': 1,
                'price': data.price,
                'itemRemark': '',
                'storeId': this.storeId,
                'identity': orderItem['identity'],
                'orderkey': orderItem['orderKey'],
                'itemKey': itemKey,
              };
              console.log(body);//alert(JSON.stringify(body));
              this.fetchURL('post', this.url + '/itemList', body)
                .then(itemId => {//console.log(itemId);
                  if (this.itemClass[orderItem['orderKey']]['價格調整']) { } else { this.itemClass[orderItem['orderKey']]['價格調整'] = {}; }
                  this.itemClass[orderItem['orderKey']]['價格調整'][itemKey] = body;
                  let i = Object.values(this.itemList[orderItem['orderKey']]).length;
                  this.itemList[orderItem['orderKey']][i] = body;
                  let newPrice = orderItem['subtotal'] + this.parseInt(data.price);
                  this.fetchURL('patch', this.url + '/orderList/' + orderItem['storeId'] + '/' + orderItem['orderKey'], {
                    'subtotal': newPrice
                  }).then(res => {
                    this.orderList['new'][orderItem['date']][orderItem['orderKey']]['subtotal'] = newPrice;
                    this.updateOrder();
                    this.changeRef.detectChanges();
                  });
                  console.log(orderItem['orderKey'], this.itemList, this.itemClass)
                }).catch(e => {
                  console.log(e);
                })
              // this.itemList[orderItem['orderKey']][i]['selling'] = 1;
              //   this.itemClass[orderItem['orderKey']][item['className']][item['itemKey']]['selling'] = 1;
              // this.getItemList('new', orderItem);
              // // this.order_group[orderItem['date']][item['className']]
              // let temp = item['price'] * item['quan'];
              // let newPrice = orderItem['subtotal'] + temp;
              // this.fetchURL('patch', this.url + '/orderList/' + orderItem['storeId'] + '/' + orderItem['orderKey'], {
              //   'subtotal': newPrice,
              //   'arrivalNotice': 1
              // }).then(res => {
              //   this.orderList['new'][orderItem['date']][orderItem['orderKey']]['subtotal'] = newPrice;
              //   this.saveOrderListDebounced();
              this.changeRef.detectChanges();
              // });
            } else {
              this.presentToast('請確認格式，僅准輸入數字及半形負號(-)')
            }
          }
        }
      ]
    });
    await alert.present();
  }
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
    return new Promise<object>((resolve, reject) => {
      var path = this.url + '/shopInfo/2/' + this.storeId;
      this.fetchURL('get', path, {})
        .then(res => {
          this.shopInfo = res[0];
          // this.isUber = res[0]['uber']; console.log('this.isUber', this.isUber)
          this.isPrint = res[0]['isPrint']; console.log('this.isPrint', this.isPrint)
          // console.log(this.isPrint)
          if (this.isPrint) { } else { this.presentPrintNoti(); }

          // if ((this.shopInfo['shopType'] != 'restaurant') && (this.shopInfo['shopType'] != 'fresh') || !(this.shopInfo['shopType'])) {
          //   this.shoptypeCard = false;
          // } else { this.shoptypeCard = true; }
          // if (this.isUber) {
          //   this.UberCard = false;
          // } else { this.UberCard = true; }
          console.log('shopInfo', this.shopInfo);
          resolve(this.shopInfo);
        }).catch(e => { reject(e); console.log('httpClient_error', e); });
    });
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
      // console.log(this.status);
      // console.log('orderList', JSON.stringify(this.orderList[this.status]));
      // console.log('order_group', JSON.stringify(this.order_group));
      // console.log('length', Object.values(this.order_group).length)
      if (this.orderList[this.status]) {
        if (Object.values(this.order_group).length) { } else {
          for (const date in this.orderList[this.status]) {
            for (const key in this.orderList[this.status][date]) {
              const orderItem = this.orderList[this.status][date][key];
              this.getItemList(this.status, orderItem);
            }
          }
          console.log('order_group', JSON.stringify(this.order_group));
        }
      }
    } else if (this.pageType == 'groupBuying') {
      this.pageType = 'kitchen';
    } else if (this.pageType == 'kitchen') {
      this.pageType = 'orderList';
    } else {
      this.pageType = 'orderList';
    }
    this.getOrder().then(() => {
      this.changeRef.detectChanges();
    });
  }

  getDeviceToken() {
    if (this._pushInited) { return; }
    this._pushInited = true;
    this.push.hasPermission().then(async (res: any) => {
      if (res.isEnabled) {
        console.log('We have permission to send push notifications');
      } else {
        const alert = await this.alertController.create({
          header: '將主動通知「您有新訂單！」',//message: msg,
          subHeader: '點擊「開啟通知」來開啟訂單響鈴',
          buttons: [
            {
              text: '開啟通知', role: 'cancel', cssClass: 'secondary', handler: () => {
                // this.localNotifications.requestPermission().catch(e => {
                //   console.log('We do not have permission to send push notifications', e);
                // });
              }
            }
          ]
        });
        await alert.present();
      }
    });

    const options: PushOptions = {
      android: {},
      ios: { alert: 'true', badge: true, sound: true },//'file://assets/sounds/bubble1.caf' },
      windows: {},
      browser: { pushServiceURL: 'http://push.api.phonegap.com/v1/push' }
    }

    const pushObject: PushObject = this.push.init(options);

    pushObject.on('registration').subscribe((data: Data) => {
      // console.log('registration', JSON.stringify(data));
      console.log('registrationId', data.registrationId);
      this.checkToken(data.registrationId);
      this.token = data.registrationId;
      this.getPrinter();
    });

    pushObject.on('notification').subscribe((data: any) => {
      // this.presentToast('notification_' + JSON.stringify(data));
      this.uberLastChecked = {}; // 推播觸發時清空節流紀錄，確保下一輪 checkUberOrderStatus 一定查 Uber
      let nowtime = moment().format('YYYY-MM-DD HH:mm:ss')
      this.fetchURL('patch', this.url + '/shopInfo/' + this.storeId, { updateOrder: nowtime }).then(async () => {
        console.log(nowtime);
        await this.getOrder().then(async orderItem => {
          let msg;
          if (orderItem) {
            msg = `${orderItem['mealStyle']}有新訂單 ${orderItem['numberPlate']}`;
          } else {
            msg = `你有新訂單！`;
          }
          await this.toastNewOrder(msg);
          for (const key in this.printArea) {
            const print = this.printArea[key]; //console.log(print['isAuto'])

            // const toast = await this.toastController.create({
            //   position: 'bottom',  //default:"bottom" | "middle" | "top"
            //   message: print['printName'] + ' isAuto ' + print['isAuto'],
            //   duration: 5000,
            //   cssClass: 'toastNewOrder'
            // });   toast.present();

            this.platform.ready().then(() => {
              let timestamp = moment().valueOf().toString();
              this.nativeAudio.preloadComplex(timestamp, 'assets/sounds/bubble.caf', 1, 1, 0).then(() => {
                // this.nativeAudio.preloadSimple(timestamp, 'assets/sounds/bubble.caf').then(() => {
                this.nativeAudio.play(timestamp).then(() => {
                  console.log('sound played');
                }, (error) => {
                  console.error(error);
                });
              });
            });
            if (print['isAuto'] && print['isAuto'] == '2') {
              // await this.getItemList('new', orderItem);
              var path = this.url + '/itemList/order/' + this.storeId + '/' + orderItem['orderKey'];
              this.fetchURL('get', path, {})
                .then(res => {//console.log(res);
                  for (let i = 0; i < Object.values(res).length; i++) {
                    const item = Object.values(res)[i];
                    if (this.itemClass[item['orderKey']]) { } else { this.itemClass[item['orderKey']] = {}; }
                    if (this.itemClass[item['orderKey']][item['className']]) { } else { this.itemClass[item['orderKey']][item['className']] = {}; }
                    if (this.itemClass[item['orderKey']][item['className']][item['itemKey']]) { } else { this.itemClass[item['orderKey']][item['className']][item['itemKey']] = {}; }
                    this.itemClass[item['orderKey']][item['className']][item['itemKey']] = item;
                  }
                  this.printNewOrder(orderItem['date'], orderItem['orderKey']);
                });
            }
          }
          // this.saveOrderListDebounced();
          this.changeRef.detectChanges();
        });
      });

      // console.log('count', data.count);
      // console.log('sound', data.sound);
      // console.log('image', data.image);
      // console.log('additionalData', data.additionalData);
    });
    pushObject.on('error').subscribe(error => console.error('Error with Push plugin', error));
  }

  //============================================
  async toastNewOrder(msg) {
    const toast = await this.toastController.create({
      position: 'top',  //default:"bottom" | "middle" | "top"
      message: msg,
      duration: 5000,
      cssClass: 'toastNewOrder'
    });
    this.platform.ready().then(() => {
      let timestamp = moment().valueOf().toString();
      this.nativeAudio.preloadComplex(timestamp, 'assets/sounds/bubble.caf', 1, 1, 0).then(() => {
        // this.nativeAudio.preloadSimple(timestamp, 'assets/sounds/bubble.caf').then(() => {
        this.nativeAudio.play(timestamp).then(() => {
          console.log('sound played');
        }, (error) => {
          console.error(error);
        });
      });
    });
    toast.present();
  }
  async toastArrival(msg) {
    const toast = await this.toastController.create({
      position: 'top',
      message: msg,
      duration: 8000,
      cssClass: 'toastNewOrder'
    });
    this.platform.ready().then(() => {
      let timestamp = moment().valueOf().toString();
      this.nativeAudio.preloadComplex(timestamp, 'assets/sounds/bubble.caf', 1, 1, 0).then(() => {
        this.nativeAudio.play(timestamp).then(() => {
          console.log('arrival sound played');
        }, (error) => { console.error(error); });
      });
    });
    toast.present();
  }

  checkUberReminders() {
    const now = Date.now();
    const currentKeys = new Set<string>();
    if (this.orderList['new']) {
      for (const date in this.orderList['new']) {
        for (const orderKey in this.orderList['new'][date]) {
          const orderItem = this.orderList['new'][date][orderKey];
          if (orderItem['mealStyle'] !== 'UberEats') { continue; }
          currentKeys.add(orderKey);
          if (!this.uberOrderFirstSeen[orderKey]) {
            this.uberOrderFirstSeen[orderKey] = now;
          }
          const elapsed = now - this.uberOrderFirstSeen[orderKey];
          const fired = this.uberReminderFired[orderKey] || 0;
          if (elapsed >= 5 * 60 * 1000 && !(fired & 2)) {
            this.uberReminderFired[orderKey] = fired | 2;
            this.toastNewOrder('UberEats 訂單已超過5分鐘未接單，請盡快處理！');
          } else if (elapsed >= 3 * 60 * 1000 && !(fired & 1)) {
            this.uberReminderFired[orderKey] = fired | 1;
            this.toastNewOrder('UberEats 訂單已超過3分鐘未接單，請注意！');
          }
        }
      }
    }
    for (const key in this.uberOrderFirstSeen) {
      if (!currentKeys.has(key)) {
        delete this.uberOrderFirstSeen[key];
        delete this.uberReminderFired[key];
        delete this.uberLastChecked[key];
      }
    }
  }

  token;
  checkToken(token) {
    // console.log(this.url + '/deviceToken/count/' + this.storeId)
    // console.log(token);
    this.fetchURL('get', this.url + '/deviceToken/count/' + this.storeId, {})
      .then(res => {
        //console.log('orderList checkToken_count', res[0]['count(*)'])
        if (res[0]['count(*)']) {
          this.patchToken(token);
        } else {
          this.registerToken(token);
        }
      }).catch(e => {
        this.registerToken(token);
        console.log('orderList_count', e)
      });
  }


  patchToken(token) {
    var updateDevice = {};
    this.fetchURL('post', this.url + '/deviceToken/count/' + this.storeId, { 'token': token })
      .then(isToken => {
        //console.log(isToken, '比對是否有此裝置', isToken[0]['count(*)'])
        if (isToken[0]['count(*)']) {//比對是否有此裝置
          this.appVersion.getVersionNumber().then(value => {//比對version
            this.fetchURL('get', this.url + '/shopInfo/2/' + this.storeId, {}).then(shopInfo => {
              if (shopInfo[0]['version'] > value) {
                this.router.navigateByUrl('/updateApp');
                this.updataApp('有新版本，請前往更新');
              }
            }).catch(e => { console.log('getshopInfo_error', e); });
            updateDevice['loginTime'] = moment().format('YYYY/MM/DDTHH:mm:ss');
            if (isToken['version'] == value) {
              this.fetchURL('patch', this.url + '/deviceToken/' + this.storeId + '/' + token, updateDevice).then(res => { }).catch(e => { });
            } else {
              updateDevice['version'] = value;
              this.fetchURL('patch', this.url + '/deviceToken/' + this.storeId + '/' + token, updateDevice).then(res => { }).catch(e => { });
            }
          });
        } else {//此token未註冊
          console.log('此token未註冊');
          this.registerToken(token);
        }
      });
  }
  registerToken(token) {
    console.log('registerToken');
    const os = this.platform.is('android') ? 'android' : 'ios';
    this.appVersion.getVersionNumber().then(version => {//比對version
      this.fetchURL('post', this.url + '/deviceToken/' + this.storeId, {
        storeId: this.storeId,
        token: token,
        userName: this.storeId,
        version: version,
        os: os
      }).then(res => { console.log('done_deviceToken') }).catch(e => {
        console.log('registerToken_post_error_', e);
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
              browser.insertCSS({ code: "body{color: red;}" });
              console.log(event);
            });
          }
        }
      ]
    });
    await alert.present();
  }
  checkNoti(DB_newOrder) {//每20秒 發現有新訂單有佇列時

  }

  showNotification(id, text) {
    // console.log('showNotification', id, text)
    // this.localNotifications.schedule({
    //   id: id,
    //   text: text,
    //   sound: 'file://assets/sounds/bubble1.caf',
    //   // data: { secret: 'key_data' }
    // });
  }


  deliPhone = {};
  callDeliver(orderItem) {
    this.fetchURL('get', this.url + '/deliverInfo/2/' + orderItem['deliverId'], {})
      .then(data => {
        // console.log(data);

        this.deliPhone[orderItem['orderKey']] = data[0]['phone'];
        // console.log(this.deliPhone);
        document.getElementById('deliverPhone').click();
      })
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
  ionViewWillEnter() {
    console.log('ionViewWillEnter');
    // 偵測帳號是否切換：storeId 不一致時重新載入
    this.navStorage.getItem('shopInfo').then(data => {
      if (data && data['storeId'] && data['storeId'] !== this.storeId) {
        console.log('storeId changed:', this.storeId, '→', data['storeId']);
        this.itemList = {};
        this.itemClass = {};
        this.keyDetail = {};
        this.changeOrder = {};
        this.uberLastChecked = {};
        this.uberOrderFirstSeen = {};
        this.uberReminderFired = {};
        this._weekCache = {};
        this.onEnter();
      }
    }).catch(() => { });
  }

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
  checkTime(order) {
    let orderTime = order['date'] + 'T' + order['time'];
    let nowTime = moment().format('YYYY-MM-DDTHH:mm:ss');
    //console.log(orderTime,orderTime > nowTime,nowTime);
    return orderTime > nowTime;//nowTime-orderTime;
  }
  substrFee(str: string) {
    let feeName = str.substring(0, str.indexOf('_&$'));
    let fee = parseInt(str.substring(str.indexOf('_&$') + 3));
    return { 'feeName': feeName, 'fee': fee };
  }
  indexOf(str: string, search) {
    return str.indexOf(search);
  }
  fee = {};
  ship = {};
  getFee() {
    var path = this.url + '/fee/' + this.storeId;
    this.fetchURL('get', path, {})
      .then(res => {//console.log(res);
        for (const key in res) {
          const item = res[key];
          if (item['feeKey'].includes(this.storeId)) {
            this.ship[item['feeKey']] = item;//console.log(this.ship)
          } else {
            this.fee[item['feeKey']] = item;
            if (item['feeKey'] == 'deliveryFee') {
              this.fee['deliveryFee'] = item['fee'];
            }
            if (item['feeKey'] == 'serviceFee') {
              this.fee['serviceFee'] = item['fee'];
            }
            if (item['feeKey'] == 'freeShipping') {
              this.fee['freeShipping'] = item['fee'];
            }
          }
        }
      }).catch(e => { /*console.log('httpClient_error', e);*/ });
  }

  async openFreeShip(orderItem) {
    console.log(orderItem);
    // console.log(this.ship[orderItem.deliveryFee]['fee'], this.fee['deliveryFee']);
    /* let deliveryFee = 0;
     if (orderItem.deliveryFee && (orderItem.deliveryFee != 'false')) {
       if (orderItem.deliveryFee == 'deliveryFee' || orderItem.deliveryFee == 1 || orderItem.deliveryFee == 0) {
         deliveryFee = this.fee['deliveryFee'];
       } else {
         if (orderItem.deliveryFee.indexOf('_&$')) {
           deliveryFee = this.substrFee(orderItem.deliveryFee)['fee']
         } else {
           deliveryFee = this.ship[orderItem.deliveryFee]['fee'];
         }
       }
     }
     console.log('deliveryFee', deliveryFee);
 */
    let deliveryFee = this.returnDeliveryFee(orderItem);
    const alert = await this.alertController.create({
      header: '請確定將' + orderItem['numberPlate'] + '免運',
      subHeader: orderItem['subtotal'] + "-" + deliveryFee + " = " + (orderItem['subtotal'] - deliveryFee).toString(),
      buttons: [
        {
          text: '取消', role: 'cancel', handler: () => {
            console.log(this.orderList)
            console.log(orderItem)
            console.log('Cancel clicked');
          }
        },
        {
          text: '確定免運', cssClass: 'secondary', handler: data => {
            let newtotal = orderItem['subtotal'] - deliveryFee;
            let body = {
              'subtotal': newtotal,
              'freeShipping': 1
            }
            this.fetchURL('patch', this.url + '/orderList/' + this.storeId + '/' + orderItem['orderKey'], body)
              .then(() => {
                // let orderItem = this.orderItem;
                this.orderList[orderItem['status']][orderItem['date']][orderItem['orderKey']]['subtotal'] = newtotal;
                this.orderList[orderItem['status']][orderItem['date']][orderItem['orderKey']]['freeShipping'] = 1;
                this.updateOrder();
                this.changeRef.detectChanges();
              });
          }
        }]
    });
    await alert.present();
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
            } this.updateOrder();

          }
        }
      ]
    });
    await alert.present();
  }
  async patchmuzhafee(orderItem) {
    const alert = await this.alertController.create({
      header: '修改運費',
      inputs: [{ name: 'muzhafee', type: 'number', placeholder: '運費' }],
      buttons: [
        {
          text: '取消', cssClass: 'secondary', handler: () => { }
        },
        {
          text: '確定修改', handler: data => {
            this.deliveryFee = data.muzhafee;
            var path = this.url + '/orderList/' + this.storeId + '/' + orderItem['orderKey'];
            var body: Object = {
              'lalaOrderId': 'muzhadeli_&$' + this.deliveryFee
              // , 'lalaOrderId': orderItem['lalaOrderId'],
              // 'lalaShareLink': orderItem['lalaShareLink'],
              , 'arrivalNotice': 1
            }
            this.fetchURL('patch', path, body)
              .then(res => {
                //console.log(this.orderList);
                this.saveOrderListDebounced();
                this.changeRef.detectChanges();
                // console.log(this.newOrderKeyList, this.newOrderKeyList.indexOf(orderItem['orderKey']));
                // console.log(this.newOrderKeyList)
                this.presentDeliver(false);
              }).catch(e => { console.log('httpClient_error', e); });
            this.updateOrder();

            // this.patchMuzhaOrder(orderItem, 'call');
          }
        }
      ]
    });
    await alert.present();
  }

  async changeStatusTo(orderItem, newStatus) {
    //console.log(orderItem, newStatus);
    // if (orderItem.date <= this.today) { } else {  }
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
          this.saveOrderListDebounced();
          this.changeRef.detectChanges();
        }).catch(e => { console.log('httpClient_error', e); });
    } else if (newStatus == 'deliver') {
      // alert(this.shopInfo['dist']);
      if (this.shopInfo['dist'] == '文山區') {
        const alert = await this.alertController.create({
          header: '前往配送',
          message: message,
          buttons: [
            {
              text: '商家自配送', cssClass: 'secondary', handler: () => {
                this.patchlalaOrder(orderItem, 'deliver');
              }
            },
            {
              text: '呼叫木柵送', cssClass: 'secondary', handler: () => {
                // this.patchMuzhaOrder(orderItem, 'call');
                this.presentDeliver(orderItem);
              }
            }
          ]
        });
        await alert.present();
      } else {
        const alert = await this.alertController.create({
          header: '前往配送',
          message: message,
          buttons: [
            {
              text: '商家自配送', cssClass: 'secondary', handler: () => {
                this.patchlalaOrder(orderItem, 'deliver');
              }
            },
            // {
            //   text: '呼叫社區送', cssClass: 'secondary', handler: () => {
            //     this.patchlalaOrder(orderItem, 'call');
            //   }
            // },
            {
              text: '使用拉拉外送', handler: data => {
                if (this.shopInfo['lalaStatus']) {
                  this.presentDeliver(orderItem);
                } else {
                  this.patchlalaOrder(orderItem, 'deliver');
                  this.iab.create('https://apps.apple.com/tw/app/lalamove-%E7%94%A8%E6%88%B6%E7%89%88-%E5%8D%B3%E6%99%82%E9%80%9F%E9%81%9E%E5%8F%8A%E8%B2%A8%E9%81%8Bcall%E8%BB%8A/id735701965')
                }
              }
            }
          ]
        });
        await alert.present();
      }
    } else if (newStatus == 'success') {

      if (orderItem['status'] == 'call') {
        const alert = await this.alertController.create({
          header: '退回新訂單？',
          message: message,
          buttons: [
            { text: '取消', role: 'cancel', handler: () => { console.log('Cancel clicked', orderItem); } },
            {
              text: '退回新訂單', cssClass: 'secondary', handler: () => {
                console.log('回新訂單');
                var path = this.url + '/orderList/' + this.storeId + '/' + orderItem['orderKey'];
                var body: Object = {
                  'status': 'new'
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
                    // console.log(this.orderList);
                    this.saveOrderListDebounced();
                    this.changeRef.detectChanges();
                  }).catch(e => { console.log('httpClient_error', e); });
              }
            }]
        });
        await alert.present();
      } else {
        const alert = await this.alertController.create({
          header: '完成訂單並選擇客戶付款進度',
          message: message,
          buttons: [
            { text: '取消', role: 'cancel', handler: () => { console.log('Cancel clicked', orderItem); } },
            {
              text: '退回新訂單', cssClass: 'secondary', handler: () => {
                console.log('回新訂單');
                newStatus = 'new';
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
                    // console.log(this.orderList);
                    this.saveOrderListDebounced();
                    this.changeRef.detectChanges();
                  }).catch(e => { console.log('httpClient_error', e); });
              }
            },
            {
              text: '未付款', cssClass: 'secondary', handler: () => {
                console.log('未付款');
                var path = this.url + '/orderList/' + this.storeId + '/' + orderItem['orderKey'];
                var body: Object = {
                  'status': newStatus,
                  'payStatus': 0,
                  'arrivalNotice': 1
                }
                this.fetchURL('patch', path, body)
                  .then(res => {
                    //console.log(this.orderList);
                    var temp = this.orderList[orderItem['status']][orderItem['date']][orderItem['orderKey']];
                    if (this.orderList[newStatus]) { } else { this.orderList[newStatus] = {}; }
                    if (this.orderList[newStatus][orderItem['date']]) { } else { this.orderList[newStatus][orderItem['date']] = {}; }
                    this.orderList[newStatus][orderItem['date']][orderItem['orderKey']] = temp;
                  }).then(() => {
                    delete this.orderList[orderItem['status']][orderItem['date']][orderItem['orderKey']];
                    if (Object.values(this.orderList[orderItem['status']][orderItem['date']]).length) { } else { delete this.orderList[orderItem['status']][orderItem['date']]; }
                    if (Object.values(this.orderList[orderItem['status']]).length) { } else { delete this.orderList[orderItem['status']]; }
                    //console.log(this.orderList);
                    this.saveOrderListDebounced();
                    this.changeRef.detectChanges();
                  }).catch(e => { console.log('httpClient_error', e); });
              }
            }, {
              text: '已付款', handler: data => {
                var path = this.url + '/orderList/' + this.storeId + '/' + orderItem['orderKey'];
                var body: Object = {
                  'status': newStatus,
                  'payStatus': 1,
                  'arrivalNotice': 1
                }
                this.fetchURL('patch', path, body)
                  .then(res => {
                    //console.log(this.orderList);
                    var temp = this.orderList[orderItem['status']][orderItem['date']][orderItem['orderKey']];
                    if (this.orderList[newStatus]) { } else { this.orderList[newStatus] = {}; }
                    if (this.orderList[newStatus][orderItem['date']]) { } else { this.orderList[newStatus][orderItem['date']] = {}; }
                    this.orderList[newStatus][orderItem['date']][orderItem['orderKey']] = temp;
                    this.orderList[newStatus][orderItem['date']][orderItem['orderKey']]['payStatus'] = 1;
                  }).then(res => {
                    // console.log(orderItem['status'],this.orderList['deliver'][orderItem['date']][orderItem['orderKey']])
                    delete this.orderList[orderItem['status']][orderItem['date']][orderItem['orderKey']];
                    if (Object.values(this.orderList[orderItem['status']][orderItem['date']]).length) { } else { delete this.orderList[orderItem['status']][orderItem['date']]; }
                    if (Object.values(this.orderList[orderItem['status']]).length) { } else { delete this.orderList[orderItem['status']]; }
                    //console.log(this.orderList);
                    this.saveOrderListDebounced();
                    this.changeRef.detectChanges();
                  }).catch(e => { console.log('httpClient_error', e); });
              }
            }
          ]
        });
        await alert.present();
      }

    } else {
      var message = '';
      if (newStatus == 'cancel') { var headerMsg = '取消訂單，請聯絡顧客！'; }
      else { var headerMsg = '例外狀況！！！！！！請截圖'; }
      const alert = await this.alertController.create({
        header: headerMsg,
        message: message,
        buttons: [
          {
            text: '修改資料', handler: data => {
              // this.presentToast('修改出貨時間');
              this.orderItem = orderItem;
              this.patchData(orderItem);
            }
          },
          {
            text: '修改時間', handler: data => {
              this.presentToast('修改出貨時間');
              this.orderItem = orderItem;
              this.datetimePicker();
            }
          },
          {
            text: '修改付款方式', handler: data => {
              this.orderItem = orderItem;
              this.paycard(orderItem);
            }
          },
          // {
          //   text: '修改訂單備註', handler: data => {
          //     // this.presentToast('修改訂單備註');
          //     // this.orderItem = orderItem;
          //     this.patchOrderData(orderItem, 'orderRemarks');
          //   }
          // }, 
          {
            text: '退單退款', cssClass: 'secondary', handler: async () => {
              // if (orderItem['payment'] == 'linepay' || orderItem['payment'] == 'linePay') {
              //   this.linepayRefund(orderItem);
              // } else {
              let msg = `<div style="font-size:14px;">
                <div>如已付款，請聯繫客人進行退款。</div>
                <div>折價或部分退款，也可使用<span style="font-weight:bold;">「新增折扣項目」</span> </div>
                </div>`;
              const alert = await this.alertController.create({
                header: '請確定退單',
                // subHeader: '',
                message: msg,
                buttons: [
                  { text: '取消', role: 'cancel', handler: () => { console.log('Cancel clicked'); } },
                  {
                    text: '退單退款', cssClass: 'secondary', handler: data => {
                      // if (orderItem['mealStyle'] == 'UberEats') {
                      //   this.cancelUberOrder(orderItem, newStatus);
                      // } else {
                      this.cancelOrder(orderItem, newStatus);
                      // }
                    }
                  }]
              });
              await alert.present();
              // }
            }
          }
        ]
      });
      await alert.present();
    }
    this.updateOrder();
  }

  acceptUber(orderItem) {
    console.log('acceptUberOrder_', orderItem['orderKey'])
    this.fetchURL('post', `${environment.apiUrl}/getwebhook/acceptUber/${orderItem['orderKey']}`, {})
      .then(res => {
        console.log(res);
        console.log('success uber accept'); this.presentToast('成功接受UberEats訂單');
        this.orderList[orderItem['status']][orderItem['date']][orderItem['orderKey']]['arrivalNotice'] = 1;
        this.patchOrder(orderItem);
      }).catch(e => {
        this.presentToast('訂單已過期，無法接受UberEats訂單'); console.log('acceptUber_error', e);
        this.cancelOrder(orderItem, 'cancel');
      });

  }
  readyUber(orderItem) {
    console.log('readyUberOrder_', orderItem['orderKey'])
    this.fetchURL('post', `${environment.apiUrl}/getwebhook/readyUber/${orderItem['orderKey']}`, {})
      .then(res => {
        console.log(res);
        console.log('success uber ready');
        let body = {
          'status': 'deliver'
        };

        this.fetchURL('patch', this.url + '/orderList/' + this.storeId + '/' + orderItem['orderKey'], body).then(res => {
          this.presentToast('標記為已準備好，等待配對外送員');
          //==========================
          var temp = this.orderList[orderItem['status']][orderItem['date']][orderItem['orderKey']];
          if (this.orderList['deliver']) { } else { this.orderList['deliver'] = {}; }
          if (this.orderList['deliver'][orderItem['date']]) { } else { this.orderList['deliver'][orderItem['date']] = {}; }
          this.orderList['deliver'][orderItem['date']][orderItem['orderKey']] = temp;
          delete this.orderList[orderItem['status']][orderItem['date']][orderItem['orderKey']];
          if (Object.values(this.orderList[orderItem['status']][orderItem['date']]).length) { } else { delete this.orderList[orderItem['status']][orderItem['date']]; }
          if (Object.values(this.orderList[orderItem['status']]).length) { } else { delete this.orderList[orderItem['status']]; }
          //console.log(this.orderList);
          this.saveOrderListDebounced();
          //==========================
          this.changeRef.detectChanges();
        }).catch(e => { this.presentToast('無法標記為已準備好UberEats訂單'); console.log('readyUber_error', e); });
      }).catch(e => {
        console.log('readyUber_error', e);
        this.presentToast('訂單已過期，無法標記為已準備好訂單');
        this.cancelOrder(orderItem, 'cancel');
      });
  }
  async cancelUber(orderItem) {
    console.log('cancelUberOrder', orderItem['orderKey'])
    const alert = await this.alertController.create({
      header: '請確認取消原因',
      buttons: [
        {
          text: '產品問題(已售完、無法完成特殊指示)', handler: data => {
            this.cancelUberOrder(orderItem, 'cancel', 'ITEM_ISSUE');
          }
        }, {
          text: '客戶致電取消', handler: data => {
            this.cancelUberOrder(orderItem, 'cancel', 'CUSTOMER_CALLED_TO_CANCEL');
          }
        }, {
          text: '餐廳營業時間已過', handler: data => {
            this.cancelUberOrder(orderItem, 'cancel', 'STORE_CLOSED');
          }
        }, {
          text: '其他', handler: data => {
            this.cancelUberOrder(orderItem, 'cancel', 'OTHER');
          }
        }, { text: '取消', role: 'cancel', handler: () => { console.log('Cancel clicked'); } }

      ]
    });
    await alert.present();
  }


  cancelUberOrder(orderItem, newStatus, type) {
    console.log('cancelUberOrder')
    this.fetchURL('post', `${environment.apiUrl}/getwebhook/cancelUber/${orderItem['orderKey']}/${type}`, {})
      .then(res => {
        console.log(res);
        console.log('success uber cancel'); this.presentToast('成功取消UberEats訂單');
        this.cancelOrder(orderItem, newStatus);
      }).catch(e => {
        // alert(JSON.stringify(e));
        if (e.error === 'not_found') {
          // this.fetchURL('get', `${environment.apiUrl}/getwebhook/orderDetail/${orderItem['orderKey']}`, {})
          //   .then(uberOrder => {
          //     console.log(uberOrder);
          //     this.presentToast('請下拉重新整理');

          //   }).catch(e => {
          // alert(JSON.stringify(e));
          // if (e.error=== 'not_found'||e.error=== 'undefined') {
          this.cancelOrder(orderItem, newStatus);
          this.presentToast(`${orderItem['numberPlate']}訂單已取消。`);

        } else if (e.error === 'undefined') {
          this.cancelOrder(orderItem, newStatus);
          this.presentToast(`${orderItem['numberPlate']}訂單已過期。`);
          // }
          // });
        } else {
          this.presentToast('無法取消UberEats訂單');
        }
        console.log('cancelUber_error', e);
      });
  }

  cancelOrder(orderItem, newStatus) {
    //Enum: "ITEM_ISSUE" "KITCHENCLOSED" "CUSTOMER_CALLED_TO_CANCEL" "RESTAURANT_TOO_BUSY" "ORDER_VALIDATION" "STORE_CLOSED" "TECHNICAL_FAILURE" "POS_NOT_READY" "POS_OFFLINE" "CAPACITY" "ADDRESS" "SPECIAL_INSTRUCTIONS" "PRICING" "UNKNOWN" "OTHER"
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
        this.saveOrderListDebounced();
        this.changeRef.detectChanges();
      }).catch(e => { console.log('httpClient_error', e); });
  }

  async patchUber(orderItem) {
    console.log('cancelUberOrder', orderItem['orderKey'])
    const alert = await this.alertController.create({
      header: '請確認取消原因',
      buttons: [
        {
          text: '產品問題(停售、無法完成特殊指示)', handler: data => {
            this.cancelUberOrder(orderItem, 'cancel', 'ITEM_ISSUE');
          }
        }, {
          text: '客戶致電取消', handler: data => {
            this.cancelUberOrder(orderItem, 'cancel', 'CUSTOMER_CALLED_TO_CANCEL');
          }
        }, {
          text: '餐廳營業時間已過', handler: data => {
            this.cancelUberOrder(orderItem, 'cancel', 'STORE_CLOSED');
          }
        }, {
          text: '其他', handler: data => {
            this.cancelUberOrder(orderItem, 'cancel', 'OTHER');
          }
        }, { text: '取消', role: 'cancel', handler: () => { console.log('Cancel clicked'); } }

      ]
    });
    await alert.present();
  }

  async patchData(orderItem) {
    const alert = await this.alertController.create({
      header: '選擇要修改的欄位',
      buttons: [
        {
          text: '修改姓名', handler: data => {
            this.orderItem = orderItem;
            this.patchOrderData(orderItem, 'name');
          }
        },
        {
          text: '修改電話', handler: data => {
            this.orderItem = orderItem;
            this.patchOrderData(orderItem, 'phone');
          }
        },
        {
          text: '修改地址', handler: data => {
            this.orderItem = orderItem;
            this.patchOrderData(orderItem, 'address');
          }
        }
        // ,{
        //   text: '修改付款方式', handler: data => {
        //     this.orderItem = orderItem;
        //     this.patchOrderData(orderItem, 'payments');
        //   }
        // }
      ]
    });
    await alert.present();
  }
  async linepayRefund(orderItem) {
    // <div>如要部分退款請<span style="font-weight:bold;">「重新下單」</span>使用linePay付款</div>
    let msg = `<div style="font-size:14px;">
    <div>折價或部分退款</div>
    <div>也可使用<span style="font-weight:bold;">「新增折扣項目」</span> </div>
    </div>`;
    const alert = await this.alertController.create({
      header: 'linepay將會取消已付款的交易',//取消請款',
      message: msg,//'如要部分退款請「重新下單」使用linePay付款，或利用「新增折扣項目」商家自行退現金，以維持報表正確。',
      // inputs: [{ name: 'itemRemark', type: 'text', placeholder: '改價/特規/備註', value: item['itemRemark'] }],
      buttons: [
        { text: '取消', role: 'cancel', handler: () => { console.log('Cancel clicked'); } },
        {
          text: '退單退款', cssClass: 'secondary', handler: data => {
            var path = this.url + '/linepay/refund/' + orderItem['transactionId'];
            var body: Object = {};
            this.fetchURL('post', path, body)
              .then(res => {
                if (res['returnCode'] == '0000') {
                  console.log('成功');
                  var path = this.url + '/orderList/' + this.storeId + '/' + orderItem['orderKey'];
                  var body: Object = {
                    'payStatus': 0
                  }
                  this.fetchURL('patch', path, body)
                    .then(res => {
                      this.orderList[orderItem['status']][orderItem['date']][orderItem['orderKey']]['payStatus'] = 0;
                      console.log('成功');
                      this.changeRef.detectChanges();
                    });
                } else if (res['returnCode'] == '1165') {
                  this.presentToast('已經退款而關閉的交易');
                } else if (res['returnCode'] == '1150' || res['returnCode'] == '1155' || res['returnCode'] == '1163') {
                  this.presentToast('無法退款，請核對');
                  // '請輸入訂單金額'
                  // 1124	金額有誤（scale）   
                  // 1164	退款金額超過限制金額

                  // 1165	已經退款而關閉的交易

                  // 1150	交易記錄不存在
                  // 1155	交易編號不符合退款資格
                  // 1163	可退款期限已過無法退款
                } else {

                }
              });
          }
        }]
    });
    await alert.present();
  }
  async patchitemRemark(item) {
    //console.log(item); console.log(this.itemClass);
    const alert = await this.alertController.create({
      header: '修改「' + item['prodName'] + '」備註',
      inputs: [{ name: 'itemRemark', type: 'text', placeholder: '改價/特規/備註', value: item['itemRemark'] }],
      buttons: [
        { text: '取消', role: 'cancel', handler: () => { console.log('Cancel clicked'); } },
        {
          text: '確定修改', cssClass: 'secondary', handler: data => {
            let body = {
              itemRemark: data.itemRemark
            }
            this.fetchURL('patch', this.url + '/itemList/' + this.storeId + '/' + item['itemKey'], body)
              .then(() => {
                this.itemClass[item['orderKey']][item['className']][item['itemKey']]['itemRemark'] = data.itemRemark;
                this.fetchURL('patch', this.url + '/orderList/' + this.storeId + '/' + item['orderKey'], { 'arrivalNotice': 1 })
                  .then(() => { this.updateOrder(); });
                this.changeRef.detectChanges();
              });
          }
        }]
    });
    await alert.present();
  }
  async paycard(orderItem) {

    this.orderItem = orderItem;
    await this.getAccount().then(async accountList => {
      interface AlertButton {
        text: string;
        role?: string;
        cssClass?: string | string[];
        handler?: (value: any) => boolean | void | {
          [key: string]: any;
        };
      }
      console.log(Object.values(accountList))
      const selectfield: AlertButton[] = Object.values(accountList)
        .filter(account => account['showInCheckOut'] && ((account['categoryType'] === 'income') || (account['categoryType'] === 'share')))
        .map(account => {
          if (account['account'] === 'linePayMoney') {
            account['account'] = 'iPassMoney';
          }
          const alertButton: AlertButton = {
            text: account['account'],
            handler: () => {
              // console.log('Selected account:', account);
              orderItem['payment'] = account['account'];
              this.patchOrderData(orderItem, 'payment');
            }
          };
          return alertButton;
        });
      if (orderItem['payment'] == 'linePayMoney') { orderItem['payment'] = 'iPassMoney' }
      const alert = await this.alertController.create({
        header: `目前為${orderItem['payment']}，請選擇新的付款方式`,
        buttons: selectfield
      });
      await alert.present();
    });

  }

  async patchOrderData(orderItem, type) {
    let headmsg, placeholdermsg, inputObject;
    if (type == 'address') {
      headmsg = '修改地址';
      placeholdermsg = '修改地址';
      inputObject = [
        { name: 'city', type: 'text', placeholder: '縣/市', value: orderItem['city'] },
        { name: 'dist', type: 'text', placeholder: '鄉/鎮/區', value: orderItem['dist'] },
        { name: 'road', type: 'text', placeholder: '完整地址', value: orderItem['road'] },
        { name: 'custRemark', type: 'text', placeholder: '客戶備註（按門鈴/打電話/管理室）', value: orderItem['custRemark'] }
      ]
    } else if (type == 'payment') {

    } else {
      if (type == 'orderRemarks') {
        headmsg = '新增/修改訂單備註';
        placeholdermsg = '訂單備註';
      } else if (type == 'phone') {
        headmsg = '修改電話';
        placeholdermsg = '填寫新電話';
      } else if (type == 'name') {
        headmsg = '新增/修改姓名';
        placeholdermsg = '姓名 ';
      }
      inputObject = [{ name: 'orderNewItem', type: 'text', placeholder: placeholdermsg, value: orderItem[type] }]
    }
    if (type == 'payment') {
      if (orderItem['payment'] == 'iPassMoney') { orderItem['payment'] = 'linePayMoney' }
      let body = { 'payment': orderItem['payment'] }
      this.fetchURL('patch', this.url + '/orderList/' + this.storeId + '/' + orderItem['orderKey'], body)
        .then(() => {
          this.orderList[orderItem['status']][orderItem['date']][orderItem['orderKey']]['payment'] = orderItem['payment'];
          this.updateOrder();
          this.changeRef.detectChanges();
        });
    } else {
      const alert = await this.alertController.create({
        header: headmsg,
        inputs: inputObject,
        buttons: [
          { text: '取消', role: 'cancel', handler: () => { console.log('Cancel clicked'); } },
          {
            text: '確定修改', cssClass: 'secondary', handler: data => {
              let body;
              if (type == 'orderRemarks') {
                let bodytype = type;
                body = {
                  'orderRemarks': data.orderNewItem,
                  'arrivalNotice': 1
                }
              } else if (type == 'phone') {
                body = { 'phone': data.orderNewItem }
              } else if (type == 'name') {
                body = { 'name': data.orderNewItem }
              } else if (type == 'address') {
                body = { 'city': data.city, 'dist': data.dist, 'road': data.road, 'custRemark': data.custRemark }
              } else { body = { type: data.orderNewItem } }
              this.fetchURL('patch', this.url + '/orderList/' + this.storeId + '/' + orderItem['orderKey'], body)
                .then(() => {
                  if (type == 'address') {
                    this.orderList[orderItem['status']][orderItem['date']][orderItem['orderKey']]['city'] = data.city;
                    this.orderList[orderItem['status']][orderItem['date']][orderItem['orderKey']]['dist'] = data.dist;
                    this.orderList[orderItem['status']][orderItem['date']][orderItem['orderKey']]['road'] = data.road;
                    this.orderList[orderItem['status']][orderItem['date']][orderItem['orderKey']]['custRemark'] = data.custRemark;
                  } else if (type == 'payment') {
                    this.orderList[this.orderItem['status']][this.orderItem['date']][this.orderItem['orderKey']][type] = data.orderNewItem;
                  } else {
                    this.orderList[orderItem['status']][orderItem['date']][orderItem['orderKey']][type] = data.orderNewItem;
                  }
                  this.updateOrder();
                  this.changeRef.detectChanges();
                });
            }
          }]
      });
      await alert.present();
    }
  }

  updateOrder() {
    let nowTime = moment().format('YYYY-MM-DD HH:mm:ss');
    let body: Object = {
      'updateOrder': nowTime
    }
    this.fetchURL('patch', this.url + '/shopInfo/' + this.storeId, body)
      .then(res => { console.log('updateOrder') });
  }
  patchlalaOrder(orderItem, newStatus) {
    var path = this.url + '/orderList/' + this.storeId + '/' + orderItem['orderKey'];
    var body: Object = {
      'status': newStatus
      , 'lalaOrderId': orderItem['lalaOrderId'],
      'lalaShareLink': orderItem['lalaShareLink'],
      'arrivalNotice': 1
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
        this.saveOrderListDebounced();
        this.changeRef.detectChanges();
        // console.log(this.newOrderKeyList, this.newOrderKeyList.indexOf(orderItem['orderKey']));
        // console.log(this.newOrderKeyList)
        this.presentDeliver(false);
      }).catch(e => { console.log('httpClient_error', e); });
    this.updateOrder();
  }
  orderMuzha(orderItem, newStatus) {
    if (this.deliveryFee) {
      this.patchMuzhaOrder(orderItem, newStatus)
    } else {
      this.presentToast('請輸入運費');
    }
  }
  deliveryFee
  patchMuzhaOrder(orderItem, newStatus) {
    var path = this.url + '/orderList/' + this.storeId + '/' + orderItem['orderKey'];
    var body: Object = {
      'status': newStatus
      , 'lalaOrderId': 'muzhadeli_&$' + this.deliveryFee
      // , 'lalaOrderId': orderItem['lalaOrderId'],
      // 'lalaShareLink': orderItem['lalaShareLink'],
      , 'arrivalNotice': 1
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
        this.saveOrderListDebounced();
        this.changeRef.detectChanges();
        // console.log(this.newOrderKeyList, this.newOrderKeyList.indexOf(orderItem['orderKey']));
        // console.log(this.newOrderKeyList)
        this.presentDeliver(false);
      }).catch(e => { console.log('httpClient_error', e); });
    this.updateOrder();
  }
  accountList = {};
  getAccount() {
    return new Promise<object>((resolve, reject) => {
      this.fetchURL('get', this.url + '/accountList/' + this.storeId, {})
        .then(res => {
          for (const key in res) {
            var account = res[key];

            if (account['bankQR']) {
              account['bankQR'] = 'data:image/jpeg;base64,' + account['bankQR'];
            } else {
              account['bankQR'] = null;
            }
            // console.log(account)
            if (account['account'] == 'linePayMoney') { account['account'] = 'iPassMoney' }

            this.accountList[account['account']] = account;
          } resolve(this.accountList);
        }).catch(e => { console.log('httpClient_error', e); });
    });

  }

  async changePayStatus(orderItem) {
    var payURL;
    await this.getAccount().then(accountList => {
      if (orderItem['payment'] == 'linePayMoney') { orderItem['payment'] = 'iPassMoney' }
      payURL = accountList[orderItem['payment']]['bankQR'];
      //  console.log(accountList, orderItem['payment']['bankQR']);// console.log(payURL);
    });

    if (payURL) {
      var msg = `<img src="${payURL}" alt="${orderItem['payment']}" style="border-radius: 2px">`
      var header = '掃描付款 ' + orderItem['payment'] + '＄' + orderItem['subtotal'];
    } else {
      var msg = '';
      var header = '付款狀態 ' + orderItem['payment'] + '＄' + orderItem['subtotal'];
    }
    //console.log(payURL);
    const alert = await this.alertController.create({
      header: header,
      message: msg,
      buttons: [{
        text: '未付款', cssClass: 'secondary', handler: () => {
          var path = this.url + '/orderList/' + this.storeId + '/' + orderItem['orderKey'];
          var body: Object = {
            'payStatus': 0,
            'arrivalNotice': 1
          }
          this.fetchURL('patch', path, body)
            .then(res => {
              console.log('未付款');
              this.orderList[orderItem['status']][orderItem['date']][orderItem['orderKey']]['payStatus'] = 0;
              this.saveOrderListDebounced();
              this.changeRef.detectChanges();
            });
          this.updateOrder();

        }
      }, {
        text: '已付款', handler: data => {
          var path = this.url + '/orderList/' + this.storeId + '/' + orderItem['orderKey'];
          var body: Object = {
            'payStatus': 1,
            'arrivalNotice': 1
          }
          this.fetchURL('patch', path, body)
            .then(res => {
              // console.log('已付款');
              this.orderList[orderItem['status']][orderItem['date']][orderItem['orderKey']]['payStatus'] = 1;
              this.saveOrderListDebounced();
              this.changeRef.detectChanges();
            });
          this.updateOrder();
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
    this.presentLoading(1200).then(res => { this.presentToast('成功複製') });
    // this.presentToast('成功複製');
  }

  targetphone;
  copyphone(orderItem) {
    // console.log(orderItem['phone']);
    this.targetphone = orderItem['phone']
    var clipboard = new ClipboardJS('.copyphone');
    this.presentLoading(1200).then(res => { this.presentToast('成功複製') });
    // this.presentToast('成功複製');
  }

  shareOrder: string;
  copy_pre(orderItem) {//target1
    // console.log(orderItem);
    if (orderItem['payStatus']) { var payStatus = ''; } else { var payStatus = '__未付款'; }
    this.shareOrder =
      orderItem['numberPlate'] + payStatus + '\n' +
      "姓名: " + orderItem['name'] + '\n' +
      "電話: " + orderItem['phone'] + '\n' +
      "地址: " + orderItem['city'] + orderItem['dist'] + orderItem['road'] + '\n' +
      "(" + orderItem['custRemark'] + ")" + '\n' +
      'http://www.freeshops.co/order/' + orderItem['storeId'] + '/' + orderItem['orderKey'];
    console.log(this.shareOrder);
    var clipboard = new ClipboardJS('.btn1');
    this.presentLoading(1200).then(res => { this.presentToast('成功複製') });
    // this.presentToast('成功複製');
  }


  changeMoreStatus() {
    this.loading.create().then((response) => {
      response.present();
      for (const key in this.moreOrderList) {
        const orderItem = this.moreOrderList[key];
        // console.log(orderItem)
        // console.log(orderItem['status'],orderItem['numberPlate'])
        let newStatus = 'success';
        var path = this.url + '/orderList/' + this.storeId + '/' + orderItem['orderKey'];
        var body: Object = {
          'status': newStatus,
          'payStatus': 1,
          'arrivalNotice': 1
        }
        this.fetchURL('patch', path, body)
          .then(res => {
            //console.log(this.orderList);
            var temp = this.orderList[orderItem['status']][orderItem['date']][orderItem['orderKey']];
            if (this.orderList[newStatus]) { } else { this.orderList[newStatus] = {}; }
            if (this.orderList[newStatus][orderItem['date']]) { } else { this.orderList[newStatus][orderItem['date']] = {}; }
            this.orderList[newStatus][orderItem['date']][orderItem['orderKey']] = temp;
            this.orderList[newStatus][orderItem['date']][orderItem['orderKey']]['payStatus'] = 1;
          }).then(res => {
            // console.log(orderItem['status'],this.orderList['deliver'][orderItem['date']][orderItem['orderKey']])
            delete this.orderList[orderItem['status']][orderItem['date']][orderItem['orderKey']];
            if (Object.values(this.orderList[orderItem['status']][orderItem['date']]).length) { } else { delete this.orderList[orderItem['status']][orderItem['date']]; }
            if (Object.values(this.orderList[orderItem['status']]).length) { } else { delete this.orderList[orderItem['status']]; }
            //console.log(this.orderList);
            this.saveOrderListDebounced();
            this.changeRef.detectChanges();
          }).catch(e => { console.log('httpClient_error', e); });
      };
      this.loading.dismiss().then(res => { })
    });
  }


  copyMore() {
    for (const key in this.moreOrderList) {
      const item = this.moreOrderList[key];
      if (item['payStatus']) { var payStatus = ''; } else { var payStatus = `__未付款 ${item['subtotal']}`; }
      this.moreOrder +=
        item['numberPlate'] + payStatus + '\n' +
        "姓名: " + item['name'] + '\n' +
        "電話: " + item['phone'] + '\n' +
        "地址: " + item['city'] + item['dist'] + item['road'] + '\n' +
        "(" + item['custRemark'] + ")" + '\n' +
        'http://www.freeshops.co/order/' + item['storeId'] + '/' + item['orderKey'] +
        '\n' + '\n';
    };
    console.log(this.moreOrder);
    //this.changeRef.detectChanges();
    // console.log(orderItem['city'] + orderItem['dist'] + orderItem['road']);
    var clipboard = new ClipboardJS('.btnmore');
    this.presentLoading(3000).then(res => { this.presentToast('成功複製'); this.openShare(); });
    // this.presentToast('成功複製');
  }

  checkMore(orderKey) {
    return Object.values(this.moreOrderList).some(item => { return item == orderKey; });
  }

  shareList = {};
  selectOrder(classList) {
    this.moreOrderList = {};
    if (this.shareList[classList['date']] && this.shareList[classList['date']][classList['class']]) {
      delete this.shareList[classList['date']][classList['class']];//.splice(this.shareList[classList['date']][classList['class']].indexOf(keyItem),1);
    } else {
      for (const key in Object.keys(classList['numList'])) {
        // console.log(Object.keys(classList['numList']), key)
        const keyItem = Object.keys(classList['numList'])[key];
        // console.log('key', keyItem, this.moreOrderList[keyItem]);
        //  if (this.moreOrderList[keyItem]) { //如果列表裡有表示要刪除，
        // delete this.moreOrderList[keyItem];
        // } else {
        //  this.moreOrderList[keyItem] = this.orderList['new'][classList['date']][keyItem];
        // if (this.shareList[classList['date']]) { } else { this.shareList[classList['date']] = {}; }
        // if (this.shareList[classList['date']][classList['class']]) { } else { this.shareList[classList['date']][classList['class']] = {}; }
        // if (this.shareList[classList['date']][classList['class']][keyItem]) { } else { this.shareList[classList['date']][classList['class']][keyItem] = keyItem; }
        // }
        // } else {
        // this.moreOrderList[keyItem] = this.orderList['new'][classList['date']][keyItem];
        if (this.shareList[classList['date']]) { } else { this.shareList[classList['date']] = {}; }
        if (this.shareList[classList['date']][classList['class']]) { } else { this.shareList[classList['date']][classList['class']] = []; }
        if (this.shareList[classList['date']][classList['class']].includes(keyItem)) { } else { this.shareList[classList['date']][classList['class']].push(keyItem); }
      }
      // console.log((Object.values(this.shareList[classList['date']][classList['class']]).length));
      if (Object.values(this.shareList[classList['date']][classList['class']]).length) { } else { delete this.shareList[classList['date']][classList['class']] }
      // console.log('shareList', this.shareList);
      // console.log('moreOrderList', this.moreOrderList);
    }
    for (const key in this.shareList) {
      const date = this.shareList[key];
      for (const keys in date) {
        const clas = date[keys];
        for (const i in clas) {
          const orderKey = clas[i];
          this.moreOrderList[orderKey] = this.orderList['new'][classList['date']][orderKey];
        }
      }
    }
    // console.log(this.moreOrderList);
  }

  orderCard;
  openOrder(spec) {
    // console.log(spec);
    // openGroup { date: '2022-10-14', class: '肉類' }
    // console.log(this.orderList['new'][this.openGroup['date']][spec['orderKey']])
    if (spec) {
      if (this.orderCard) {
        this.orderCard = false;
      } else {
        this.orderCard = spec['orderKey'];
      }
    } else {
      this.orderCard = spec['orderKey'];
    }
    this.orderItem = this.orderList['new'][this.openGroup['date']][this.orderCard];
    // console.log(this.orderItem);
    // console.log(this.orderCard);
  }
  shareMore = false;
  moreOrderList = {};//'';
  moreOrder = '';
  selectMore(orderItem) {
    this.moreOrder = '';
    // console.log(orderItem);
    if (this.moreOrderList[orderItem['orderKey']]) {
      delete this.moreOrderList[orderItem['orderKey']]
    } else {
      this.moreOrderList[orderItem['orderKey']] = orderItem;
    }
    // console.log(this.moreOrderList, Object.values(this.moreOrderList).length);

    //this.changeRef.detectChanges();
  }
  openShare() {
    if (this.shareMore) {
      this.shareMore = false;
      this.moreOrderList = {};
      this.moreOrder = '';
      this.shareList = {};
    } else {
      this.shareMore = true;
    }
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

  // ===== 模板輔助函式快取（每幀內重用，避免 *ngFor 重複計算） =====
  private _viewCacheTs = 0;
  private _valuesCache = new WeakMap<object, any[]>();
  private _keysCache = new WeakMap<object, string[]>();
  private _sortByTimeCache = new WeakMap<object, any[]>();
  private _ensureCacheFresh() {
    const now = Date.now();
    if (now - this._viewCacheTs > 16) {
      this._viewCacheTs = now;
      this._valuesCache = new WeakMap();
      this._keysCache = new WeakMap();
      this._sortByTimeCache = new WeakMap();
    }
  }
  objectValues = (prop: any): any[] => {
    if (!prop || typeof prop !== 'object') return Object.values(prop || {});
    this._ensureCacheFresh();
    const cached = this._valuesCache.get(prop);
    if (cached) return cached;
    const v = Object.values(prop);
    this._valuesCache.set(prop, v);
    return v;
  };
  objectKeys = (prop: any): string[] => {
    if (!prop || typeof prop !== 'object') return Object.keys(prop || {});
    this._ensureCacheFresh();
    const cached = this._keysCache.get(prop);
    if (cached) return cached;
    const k = Object.keys(prop);
    this._keysCache.set(prop, k);
    return k;
  };

  // ===== ngFor trackBy =====
  trackByOrderKey = (_: number, item: any) => item && item['orderKey'];
  trackByDate = (_: number, item: any) => item && item['date'];
  trackByItemKey = (_: number, item: any) => item && item['itemKey'];
  trackByClassName = (_: number, item: any) => item && item['className'];

  checkSomeKey(orderKey) {
    return this.openDetail.some(item => item == orderKey);
  }
  orderbyClass(prop) {
    var item = Object.values(prop).sort(function (one, two) {
      // console.log(one, two, one < two);
      return one > two ? 1 : -1;
    });
    return item;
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
    console.log(prop);
    var item = Object.keys(prop).sort(function (one, two) {
      //console.log(one, two, one < two);
      return one > two ? 1 : -1;
    });
    return item;
  }
  orderByTime(prop) {
    if (!prop || typeof prop !== 'object') return [];
    this._ensureCacheFresh();
    const cached = this._sortByTimeCache.get(prop);
    if (cached) return cached;
    var spec = Object.values(prop).sort(function (one, two) {
      if (one['date'] == two['date']) {
        if (one['time'] == two['time']) {
          return one['numberPlate'] > two['numberPlate'] ? 1 : -1;
        }
        return one['time'] > two['time'] ? 1 : -1;
      }
      return one['date'] > two['date'] ? 1 : -1;
    });
    this._sortByTimeCache.set(prop, spec);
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
    // console.log(orderItem);
    if (this.status == 'prepare') {
      return orderItem.reduce((pre, item, i, array) => {
        return pre + item['quan'];
      }, 0);
    } else {
      var itemList = orderItem;
      return Object.values(itemList)
        .filter(item => item['className'] != '價格調整')
        .filter(item => item['selling'] == 1)
        .reduce((pre, item, i, array) => {
          return pre + item['quan'];
        }, 0);
    }
  }
  //==================================lala===========================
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
      //, "item": { "categories": ["FOOD_DELIVERY"] }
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
          "remarks": this.orderItem['custRemark']
        }
      ];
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
          this.patchlalaOrder(this.orderItem, 'deliver');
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
                  'lalaShareLink': '',
                  'arrivalNotice': 1
                }
                this.fetchURL('patch', path, body)
                  .then(res => {
                    this.getOrder().then(() => {
                      this.changeRef.detectChanges();
                    });                    // console.log()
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
            })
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

  //=-------------------deliverCard--------------------=
  presentDeliver(orderItem) {
    this.orderItem = orderItem; console.log(orderItem);
    if (orderItem) {
      if (this.deliverCard) {
        console.log('關掉card');
        this.deliverCard = false;
        this.carType = undefined;
        this.specialRequests = [];
        this.deliverTime = '即刻';
      } else {
        this.deliverCard = true;
        console.log('打開card');
      }
    } else {
      console.log('關掉card');
      this.deliverCard = false;
      this.carType = undefined;
      this.specialRequests = [];
      this.deliverTime = '即刻';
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
    var startTime = 6; var endTime = 23;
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
    var nowMon = moment();
    var nextMon = now.add(1, 'months');//.format('MM');
    let weekdays = ['日', '一', '二', '三', '四', '五', '六'];
    // console.log(moment().format('MM-DD(e) HH:ss'));
    let mon_day = [];
    // console.log(now.format('MM'),nowMon.format('MM'));
    for (var i = parseInt(nowMon.format('DD')) - 1; i < moment().daysInMonth(); i++) {
      if (i < 9) { var d = '0' + (i + 1).toString(); } else { var d = (i + 1).toString(); }
      let dayItem = moment(moment().format('YYYY-MM-') + d + moment().format('THH:mm:ss'));
      // console.log(dayItem.format('YYYY-MM-DD'))
      mon_day.push({ text: parseInt(nowMon.format('MM')) + '/' + d + '(' + weekdays[dayItem.format('e')] + ')', value: nowMon.format('MM') + '-' + d });
    }
    for (var i = 0; i < nextMon.daysInMonth(); i++) {
      if (i < 9) { var d = '0' + (i + 1).toString(); } else { var d = (i + 1).toString(); }
      let year = moment().format('YYYY');
      if (nextMon.format('MM') == '01') { year = (parseInt(year) + 1).toString() } else { }
      let dayItem = moment(year + '-' + nextMon.format('MM') + '-' + d + moment().format('THH:mm:ss'));
      mon_day.push({ text: parseInt(nextMon.format('MM')) + '/' + d + '(' + weekdays[dayItem.format('e')] + ')', value: nextMon.format('MM') + '-' + d });
    }
    // console.log(moment('2022-12-30T15:21:00').format('MM-DD e'))
    console.log(mon_day)
    // console.log(now.format('HH'))
    var hour = [{ text: '時', value: (now.format('HH')) }];
    var startTime = 6; var endTime = 23;
    for (var i = 0; i < (endTime - startTime + 1); i++) {
      // hour[0]='時';
      if ((i + startTime) < 10) { var h = '0' + (i + startTime).toString(); } else { var h = (i + startTime).toString(); }
      hour.push({ text: h, value: h });
    } //console.log(hour);
    var min = [];
    min = [{ text: '分', value: '00' }, { text: '00', value: '00' }, { text: '15', value: '15' }, { text: '30', value: '30' }, { text: '45', value: '45' }];
    const picker = await this.picker.create({
      columns: [//name: 'year',prefix: 'Year',options: [  { text: '2020', value: 1 },{ text: '2019', value: 2 }]
        // { name: 'space', options: [{ text: ' ', value: '' }] },
        { name: 'mons', options: mon_day },
        // { name: 'days', options: day, selectedIndex: parseInt(now.format('DD')) - 1 },
        { name: 'hours', options: hour, selectedIndex: parseInt(now.format('HH')) - 4 },//6-4},//parseInt(now.format('HH')) - 4 },
        // { name: 'space', options: [{ text: ':', value: '' }] },
        { name: 'mins', options: min, selectedIndex: 1 },
        // { name: 'space', options: [{ text: ' ', value: '' }] }
      ], buttons: [{
        text: '取消', handler: () => {
          //this.showDate = '選擇出餐時間';
          var nowDate = moment().format('YYYY-MM-DDTHH:mm:ss');
          //this.setDateTime(nowDate);
        }
      }, {
        text: '確定', handler: data => {
          let nowTime = moment().format('YYYYMMDDHHmmss');// console.log(parseInt(nowDate.substring(0, 4) + data.mons.value + data.days.value + data.hours.value + data.mins.value));
          let mon = moment(moment().format('YYYY-') + data.mons.value + 'T23:00:00').format('MM');
          let day = moment(moment().format('YYYY-') + data.mons.value + 'T23:00:00').format('DD');
          let year = moment().format('YYYY');
          if (mon == '01') { if (moment().format('MM') == mon) { } else { year = (parseInt(year) + 1).toString(); } }
          if (parseInt(year + mon + day + data.hours.value + data.mins.value) < parseInt(nowTime.substring(0, 12))) {
            this.presentToast('出貨時間已過，更改為「儘快出餐」');
            //this.showDate = '儘快出餐'; this.timeButton = '儘快出餐';
            this.deliverTime = '即刻';
            this.setDateTime(this.orderItem, this.formatDate(nowTime));
            this.changeRef.detectChanges();
          } else {
            let show = moment(year + '-' + data.mons.value + 'T23:00:00').format('MM月DD日 ,');
            this.showDate = show + data.hours.value + ':' + data.mins.value;//data.mons.value + '月' + data.days.value + '日 ,' + data.hours.value + ':' + data.mins.value;
            this.deliverTime = '預約';
            this.setDateTime(this.orderItem, this.formatDate(year + mon + day + data.hours.value + data.mins.value + '00'));
            this.presentToast('出貨時間' + mon + '月' + day + '日 ,' + data.hours.value + ':' + data.mins.value + '取餐');
            this.changeRef.detectChanges();
          }
        }
      }]
    });
    await picker.present();
  }
  setDateTime(orderItem, nowTime) {
    this.loading.create().then((response) => {
      response.present();
      // console.log(orderItem, this.orderList[orderItem['status']][orderItem['orderKey']]);
      var date = moment(nowTime).format('YYYY-MM-DD');
      console.log(date, orderItem['date'], Boolean(moment(nowTime).format('YYYY-MM-DD') == orderItem['date']))
      if (date == orderItem['date']) {
        var body: object = {
          'time': moment(nowTime).format('HH:mm'),
          'arrivalNotice': 1
        };
        orderItem['time'] = moment(nowTime).format('HH:mm');
        this.fetchURL('patch', this.url + '/orderList/' + this.storeId + '/' + orderItem['orderKey'], body)
          .then(() => {
            this.orderList[orderItem['status']][orderItem['date']][orderItem['orderKey']] = orderItem;
            // delete this.orderList[orderItem['status']][orderItem['date']][orderItem['orderKey']]
            this.loading.dismiss().then(() => { });
            this.saveOrderListDebounced();
            this.updateOrder();
            this.changeRef.detectChanges();
          }).catch(e => { console.log(e); this.loading.dismiss().then(() => { }); })
      } else {
        let oldDay = orderItem['date'];
        this.setNumberPlate(moment(nowTime).format('YYYY-MM-DD')).then(numberPlate => {
          var body: object = {
            'mon': moment(nowTime).format('YYYY-MM'),
            'day': moment(nowTime).format('YYYY-MM-DD'),
            'date': moment(nowTime).format('YYYY-MM-DD'),
            'date_': moment(nowTime).format('YYYY-MM-DD'),
            'time': moment(nowTime).format('HH:mm'),
            'numberPlate': numberPlate,
            'arrivalNotice': 1
          };
          orderItem['numberPlate'] = numberPlate;
          orderItem['mon'] = moment(nowTime).format('YYYY-MM');
          orderItem['day'] = moment(nowTime).format('YYYY-MM-DD');
          orderItem['date'] = moment(nowTime).format('YYYY-MM-DD');
          orderItem['date_'] = moment(nowTime).format('YYYY-MM-DD');
          orderItem['time'] = moment(nowTime).format('HH:mm');
          this.fetchURL('patch', this.url + '/orderList/' + this.storeId + '/' + orderItem['orderKey'], body)
            .then(() => {
              console.log(orderItem['status'], date, orderItem['orderKey'])
              console.log(this.orderList[orderItem['status']])
              if (this.orderList[orderItem['status']]) { } else { this.orderList[orderItem['status']] = {}; }
              if (this.orderList[orderItem['status']][date]) { } else { this.orderList[orderItem['status']][date] = {}; }
              this.orderList[orderItem['status']][date][orderItem['orderKey']] = orderItem;
              delete this.orderList[orderItem['status']][oldDay][orderItem['orderKey']];
              if (Object.values(this.orderList[orderItem['status']][oldDay]).length) { } else { delete this.orderList[orderItem['status']][oldDay]; }
              if (Object.values(this.orderList[orderItem['status']]).length) { } else { delete this.orderList[orderItem['status']]; }
              console.log("delete")
              this.saveOrderListDebounced();
              this.loading.dismiss().then(() => { });
              this.updateOrder();
              this.changeRef.detectChanges();
            }).catch(e => { console.log(e); this.loading.dismiss().then(() => { }); })
        }).catch(e => {
          console.log(e);
        })
      }
    });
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
  setNumberPlate(date_) {
    return new Promise<string>((resolve, reject) => {//2022-08-12
      var path = this.url + '/orderList/num/' + this.storeId + '/' + date_;
      this.fetchURL('get', path, {})
        .then(data => {
          var numberPlate: string = this.formatNumberPlate(data[0]['count(*)'] + 1);//005+1=006
          this.checkNum(numberPlate, date_).then(num => {
            resolve(num);
          }).catch(e => {
            var numberPlate: string = this.formatNumberPlate(data[0]['count(*)'] + 7)
            this.checkNum(numberPlate, date_).then(num => {
              resolve(num);
            }).catch(e => {
              var numberPlate: string = this.formatNumberPlate(data[0]['count(*)'] + 7)
              this.checkNum(numberPlate, date_).then(num => {
                resolve(num);
              }).catch(newNum => {
                resolve('A' + newNum);
              })
            });
          });
        }).catch(e => { });
    });
  }
  checkNum(numberPlate, date_) {
    return new Promise<string>((resolve, reject) => {
      var path = this.url + '/orderList/checkNum';
      this.fetchURL('post', path, {
        storeId: this.storeId,
        numberPlate: numberPlate,
        date: date_
      }).then(checkNum => {
        if (checkNum[0]['count(*)']) {//重複
          reject(numberPlate);
        } else {//不重複
          resolve(numberPlate);
        }
        console.log('numberPlate', numberPlate);
      });
    });
  }

  formatNumberPlate(numberPlate) {
    var plate: string;
    console.log('numberPlate', numberPlate);
    if (numberPlate.toString().length == 1) {
      plate = '00' + numberPlate.toString();
    } else if (numberPlate.toString().length == 2) {
      plate = '0' + numberPlate.toString();
    } else if (numberPlate.toString().length == 3) {
      plate = numberPlate.toString();
    } else if (numberPlate.toString().length == 4) {
      var n1 = (numberPlate - Math.floor(numberPlate * 0.001) * 1000).toString();
      if (n1.length == 1) { plate = '00' + n1; }
      else if (n1.length == 2) { plate = '0' + n1; }
      else if (n1.length == 3) { plate = n1; }
      else { }
    } else { console.log('other'); }
    return plate;
  }
  //====================================fetchURL====================================================
  fetchURL(method: string, path: string, body: Object) {
    return new Promise<Object>((resolve, reject) => {
      this.fetch.fetchURL(method, path, body)
        .then(res => resolve(res)).catch(error => reject(error));
    });
    // var headers = { 'Content-Type': 'application/x-www-form-urlencoded', 'charset': 'utf-8' };
    // var option = { headers: new HttpHeaders({ 'Content-Type': 'application/json' }) };
    // var proxy = '';//'https://cors-anywhere.herokuapp.com/';
    // if (method == 'get') {
    //   return new Promise<Object>((resolve, reject) => {
    //     this.httpClient.get(proxy + path)//.subscribe(res => { resolve(res); }, error => { console.log('httpClient_error', error); reject(error); });
    //       .subscribe(res => { resolve(res); }, error => { reject(error); console.log('httpClient_error', JSON.stringify(error)); });
    //     // this.http.get(path, {}, headers).then(res => { resolve(res.data); })
    //   });
    // } else if (method == 'post') {
    //   return new Promise<Object>((resolve, reject) => {
    //     this.httpClient.post(proxy + path, body, option)//.subscribe(res => { resolve(res); }, error => { console.log('httpClient_error', error); reject(error); });
    //       .subscribe(res => { resolve(res); }, error => { reject(error); console.log('httpClient_error', JSON.stringify(error)); });
    //     // this.http.post(path, body, headers).then(res => { resolve(res.data); })
    //   });
    // } else if (method == 'patch') {
    //   return new Promise<Object>((resolve, reject) => {
    //     this.httpClient.patch(proxy + path, body, option)//.subscribe(res => { resolve(res); }, error => { console.log('httpClient_error', error); reject(error); });
    //       .subscribe(res => { resolve(res); }, error => { reject(error); console.log('httpClient_error', JSON.stringify(error)); });
    //     // this.http.patch(path, body, headers).then(res => { resolve(res.data); })
    //   });
    // } else if (method == 'delete') {
    //   return new Promise<Object>((resolve, reject) => {
    //     this.httpClient.delete(proxy + path, option)//.subscribe(res => { resolve(res); }, error => { console.log('httpClient_error', error); reject(error); });
    //       .subscribe(res => { resolve(res); }, error => { reject(error); console.log('httpClient_error', JSON.stringify(error)); });
    //     // this.http.delete(path, {}, headers).then(res => { resolve(res.data); })
    //   });
    // } else { alert('method不屬於其中'); }
    // // if (method == 'get') {
    // //   return new Promise<Object>((resolve, reject) => {
    // //     this.http.get(path, {}, headers).then(res => { resolve(res.data); })
    // //   });
    // // } else if (method == 'post') {
    // //   return new Promise<Object>((resolve, reject) => {
    // //     // this.httpClient.post(proxy + path, body, option)//.subscribe(res => { resolve(res); }, error => { console.log('httpClient_error', error); reject(error); });
    // //     //   .subscribe(res => { resolve(res); }, error => { reject(error); console.log('httpClient_error', JSON.stringify(error)); });
    // //     this.http.post(path, body, headers).then(res => { resolve(res.data); })
    // //   });
    // // } else if (method == 'patch') {
    // //   return new Promise<Object>((resolve, reject) => {
    // //     // this.httpClient.patch(proxy + path, body, option)//.subscribe(res => { resolve(res); }, error => { console.log('httpClient_error', error); reject(error); });
    // //     //   .subscribe(res => { resolve(res); }, error => { reject(error); console.log('httpClient_error', JSON.stringify(error)); });
    // //     this.http.patch(path, body, headers).then(res => { resolve(res.data); })
    // //   });
    // // } else if (method == 'delete') {
    // //   return new Promise<Object>((resolve, reject) => {
    // //     // this.httpClient.delete(proxy + path, option)//.subscribe(res => { resolve(res); }, error => { console.log('httpClient_error', error); reject(error); });
    // //     //   .subscribe(res => { resolve(res); }, error => { reject(error); console.log('httpClient_error', JSON.stringify(error)); });
    // //     this.http.delete(path, {}, headers).then(res => { resolve(res.data); })
    // //   });
    // // } else { alert('method不屬於其中'); }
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
          text: '取消', role: 'cancel', handler: () => { console.log('Confirm Cancel'); }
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


}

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
//       const SECRET = '';
//       let time = new Date().getTime().toString();//console.log("nowtime", time);
//       const method = "GET";
//       //const path = "/v3/quotations";
//       //const rawSignature = `${time}\r\n${method}\r\n${path}\r\n\r\n${body}`;
//       const rawSignature = `${time}\r\n${method}\r\n${path}\r\n\r\n`;
//       const SIGNATURE = CryptoJS.HmacSHA256(rawSignature, SECRET).toString();
//       const API_KEY = '';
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
// }