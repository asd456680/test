import { Component, OnInit } from '@angular/core';
import { Observable } from 'rxjs/Observable';

import { NavController } from '@ionic/angular';
import { Router } from '@angular/router';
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
import { AngularFireAuth } from 'angularfire2/auth';
import { promise } from 'protractor';
import * as ClipboardJS from 'clipboard/dist/clipboard.min.js';
import { FetchService } from '../fetch.service';//1. 增加HeroService並移除HEROES
import { Subject } from 'rxjs/Subject';



@Component({
  selector: 'app-order-list',
  templateUrl: './order-list.page.html',
  styleUrls: ['./order-list.page.scss'],
})
export class OrderListPage implements OnInit {
  objectValues = Object.values;
  objectKeys = Object.keys;

  orderBy(prop) {
    var item = Object.values(prop).sort(function (one, two) {
      if (one['time'] == two['time']) {
        return one['other']['numberPlate'] > two['other']['numberPlate'] ? 1 : -1;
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
        return one['time'] > two['time'] ? 1 : -1;
      }
      return one['date'] < two['date'] ? 1 : -1;
    });
    return spec;
  }

  orderByClientTime(prop: object) {
    var item: any[] = Object.values(prop).sort(function (one, two) {
      if (one['date'] == two['date']) {
        return one['time'] < two['time'] ? 1 : -1;
      }
      return one['date'] < two['date'] ? 1 : -1;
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

  order_sub: Observable<any[]>;

  url = 'http://www.freeshops.co:3000';

  storeId;
  identity;
  userId;
  status = 'new';
  orderList = {};
  orderList_client;

  //custDetail = {};

  openDetail = false;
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


  constructor(private localNotifications: LocalNotifications,
    public alertController: AlertController, public toastController: ToastController,
    public navCtrl: NavController, private router: Router, private route: ActivatedRoute,
    public actionSheetController: ActionSheetController, private picker: PickerController,
    private navStorage: NativeStorage,
    private http: HTTP, private httpClient: HttpClient, public loading: LoadingController,
    private changeRef: ChangeDetectorRef// this.changeRef.detectChanges();
    , public afAuth: AngularFireAuth, private Fetch: FetchService
  ) { }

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

    this.navStorage.getItem('shopInfo').then(
      data => {
        this.identity = data['identity'];
        this.userId = data['nowUser'];
        this.storeId = data['storeId'];
        //============================================
        this.initData();
        //============================================
      }, error => {
        console.log(error);
        this.userId = 'store111';
        this.storeId = 'store111';
        this.identity = 'store';
        this.initData();
        /*this.userId = 'jmoq507h';
         this.storeId = 'store111';
         this.identity = 'client';
         this.initData();*/
        //this.router.navigateByUrl('/login'); console.log('goToLogin');
      });
  }

  initData() {
    this.showStatus('new');
    // this.getOrder();
    //status = 'new';
    //this.getCustDetail();
    this.getFee();
    this.setReportAccount();

  }

  showNotification() {
    this.localNotifications.schedule({
      id: 1,
      text: '新訂單',
      sound: 'file://sound.mp3',
      data: { secret: 'key_data' }
    });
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
        } console.log('report', this.report);
      }).catch(e => { console.log('httpClient_error', e); });
  }
  refresh() {
    this.changeRef.detectChanges();
  }
  getOrder() {
    console.log('getOrder', moment().format('HH:mm:ss'));
    return new Promise<Object>((resovle, reject) => {

      if (this.identity == 'client') {
        var path = this.url + '/orderList/client/' + this.userId;
        this.fetchURL('get', path, {})
          .then(data => {
            console.log(data);
            this.orderList_client = data;
            resovle();
            console.log(this.orderByClientTime(data));
          }).catch(e => { this.orderList_client = false; console.log('httpClient_error', e); });
      } else {
        //this.order_sub = this.Fetch.getNewOrder(this.storeId);
        /*this.order_sub = this.Fetch.getNewOrder(this.storeId);
          this.order_sub.forEach(item => {console.log(item);});
          this.orderList['new'] = this.order_sub;console.log(this.orderList);resovle();                /**/
        this.fetchURL('get', this.url + '/orderList/countStatus/' + this.storeId + '/' + this.status, {})
          .then(data => {//console.log(data[0]['count(*)']);
            if (data[0]['count(*)']) {
              this.fetchURL('get', this.url + '/orderList/new/' + this.storeId + '/' + this.status, {})
                .then(data => {//console.log(data);
                  for (const key in data) {
                    const orderItem = data[key]; //console.log(orderItem);
                    if (orderItem['status'] == 'prepare') { this.getItemList('prepare', orderItem['orderKey']); }
                    if (orderItem['status'] == 'success') {
                      if (orderItem['date'] == this.today) {
                        if (this.orderList[orderItem['status']]) { } else { this.orderList[orderItem['status']] = {}; }
                        if (this.orderList[orderItem['status']][orderItem['date']]) { } else {
                          this.orderList[orderItem['status']][orderItem['date']] = {};
                        }
                        this.orderList[orderItem['status']][orderItem['date']][orderItem['orderKey']] = orderItem;
                      }
                    } else {
                      if (this.orderList[orderItem['status']]) { } else { this.orderList[orderItem['status']] = {}; }
                      if (this.orderList[orderItem['status']][orderItem['date']]) { } else {
                        this.orderList[orderItem['status']][orderItem['date']] = {};
                      }
                      this.orderList[orderItem['status']][orderItem['date']][orderItem['orderKey']] = orderItem;
                    }
                    //console.log(this.orderList);
                    resovle();
                  }
                }).catch(e => { console.log('httpClient_error', e); });
            } else { this.presentToast('目前無訂單'); }
          }).catch(e => { });
        //*/
      }
    });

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

  openItemDetail(orderItem) {
    console.log(orderItem, this.openDetail, orderItem.orderKey, this.status);
    if (this.openDetail) {
      if (this.openDetail == orderItem['orderKey']) {
        this.openDetail = false;
      } else {
        this.openDetail = orderItem['orderKey'];
        this.getItemList('new', orderItem['orderKey']);
      }
    } else {
      this.openDetail = orderItem['orderKey'];
      this.getItemList('new', orderItem['orderKey']);
    } console.log('openDetail', this.openDetail);
  }

  getItemList(status, orderKey) {
    console.log(this.itemList, this.openDetail, orderKey)
    if (status == 'prepare') {
      if (this.itemList_prepare[orderKey]) {
      } else {
        var path = this.url + '/itemList/order/' + this.storeId + '/' + orderKey;
        this.fetchURL('get', path, {})
          .then(res => {
            this.itemList_prepare[orderKey] = res;
            console.log('itemList_prepare', res);
            this.changeRef.detectChanges();
          }).catch(e => { console.log('httpClient_error', e); });
      }
    } else {
      if (this.itemList[orderKey]) {
      } else {
        var path = this.url + '/itemList/order/' + this.storeId + '/' + orderKey;
        this.fetchURL('get', path, {})
          .then(res => {

            this.itemList[orderKey] = res;
            console.log('itemList', res);
            this.changeRef.detectChanges();

          }).catch(e => { console.log('httpClient_error', e); });
      }
    }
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
            console.log(this.orderList);
            console.log('取消');
          }
        }, {
          text: '確定', handler: data => {
            var today = moment().format('YYYY-MM-DD');
            console.log(this.orderList);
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
                console.log(date__);
                if (date__ < today) {
                  Object.values(this.orderList['new'][date__]).forEach(orderKey => {
                    var path = this.url + '/orderList/' + this.storeId + '/' + orderKey['orderKey'];
                    console.log(orderKey, path);
                    var body: Object = {
                      status: 'cancel'
                    };
                    var headers = { 'Content-Type': 'application/x-www-form-urlencoded', 'charset': 'utf-8' };
                    this.http.patch(path, body, headers)
                      .then(res => {
                        var data = Object.values(JSON.parse(res.data));
                        var temp = this.orderList['new'][date__];
                        if (this.orderList['cancel']) { } else { this.orderList['cancel'] = {}; }
                        this.orderList['cancel'][date__] = temp;
                        delete this.orderList['new'][date__];
                      }).catch(e => {
                        this.http_client('patch', path, body)
                          .then(res => {
                            var temp = this.orderList['new'][date__];
                            if (this.orderList['cancel']) { } else { this.orderList['cancel'] = {}; }
                            this.orderList['cancel'][date__] = temp;
                            delete this.orderList['new'][date__];
                          }).catch(e => { console.log('httpClient_error', e); });
                      });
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
      console.log(orderItem, newStatus);
    if (newStatus == 'prepare') {
      var path = this.url + '/orderList/' + this.storeId + '/' + orderItem['orderKey'];
      var body: Object = {
        'status': newStatus
      }
      this.fetchURL('patch', path, body)
        .then(res => {
          console.log(this.orderList);
          var temp = this.orderList[orderItem['status']][orderItem['date']][orderItem['orderKey']];
          if (this.orderList[newStatus]) { } else { this.orderList[newStatus] = {}; }
          if (this.orderList[newStatus][orderItem['date']]) { } else { this.orderList[newStatus][orderItem['date']] = {}; }
          this.orderList[newStatus][orderItem['date']][orderItem['orderKey']] = temp;
          delete this.orderList[orderItem['status']][orderItem['date']][orderItem['orderKey']];
          if (Object.values(this.orderList[orderItem['status']][orderItem['date']]).length) { } else { delete this.orderList[orderItem['status']][orderItem['date']]; }
          if (Object.values(this.orderList[orderItem['status']]).length) { } else { delete this.orderList[orderItem['status']]; }
          console.log(this.orderList);
          this.changeRef.detectChanges();
        }).catch(e => { console.log('httpClient_error', e); });
      
    } else {
      var message = '';
      if (newStatus == 'cancel') { var headerMsg = '取消訂單？'; }
      else if (newStatus == 'deliver') { var headerMsg = '前往配送'; }
      else if (newStatus == 'success') { var headerMsg = '全部完成'; }
      else { var headerMsg = '例外狀況！！！！！！請截圖'; }

      const alert = await this.alertController.create({
        header: headerMsg,
        message: message,
        buttons: [
          {
            text: '取消', role: 'cancel', cssClass: 'secondary', handler: () => { console.log('取消'); }
          }, {
            text: '確定', handler: data => {
              var path = this.url + '/orderList/' + this.storeId + '/' + orderItem['orderKey'];
              var body: Object = {
                'status': newStatus
              }
              this.fetchURL('patch', path, body)
                .then(res => {
                  console.log(this.orderList);
                  var temp = this.orderList[orderItem['status']][orderItem['date']][orderItem['orderKey']];
                  if (this.orderList[newStatus]) { } else { this.orderList[newStatus] = {}; }
                  if (this.orderList[newStatus][orderItem['date']]) { } else { this.orderList[newStatus][orderItem['date']] = {}; }
                  this.orderList[newStatus][orderItem['date']][orderItem['orderKey']] = temp;
                  delete this.orderList[orderItem['status']][orderItem['date']][orderItem['orderKey']];
                  if (Object.values(this.orderList[orderItem['status']][orderItem['date']]).length) { } else { delete this.orderList[orderItem['status']][orderItem['date']]; }
                  if (Object.values(this.orderList[orderItem['status']]).length) { } else { delete this.orderList[orderItem['status']]; }
                  console.log(this.orderList);
                  this.changeRef.detectChanges();
                }).catch(e => { console.log('httpClient_error', e); });
            }
          }
        ]
      });
      await alert.present();
    }
  }

  changeReserve(id) {
    // var DBorderDay = this.userId + '/orderList/' + id['date'] + '/' + id['date_'];
    // this.afDB.list(DBorderDay + '/new/' + id['key'] + '/other').set('reserve', '已預約');
  }

  showStatus(status) {
    //console.log(status);
    this.status = status;
    if (this.openDetail) { this.openDetail = false; }

    this.getOrder().then(() => {
      this.changeRef.detectChanges();
    });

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
        this.goToDetail(orderItem);
      } else { }
    } else {
      this.goToDetail(orderItem);
    }
  }
  address;
  copy() {
    var clipboard = new ClipboardJS('.btn');
    this.presentToast('成功複製');
  }
  copy1() {
    var clipboard = new ClipboardJS('.btn1');
    this.presentToast('成功複製');
  }

  async chooseAddressAction(orderItem) {
    console.log(orderItem);
    this.address = orderItem['city'] + orderItem['dist'] + orderItem['road'];
    const actionSheet = await this.actionSheetController.create({
      buttons: [
        {
          text: "複製地址", icon: "ios-copy", handler: () => {
            this.copy();
          }
        },
        {
          text: '開啟google Map', icon: 'ios-map', handler: () => {
            window.open(
              'https://www.google.com.tw/maps/place/' + orderItem['city'] + orderItem['dist'] + orderItem['road'],
              '_blank' // <- This is what makes it open in a new window.
            );
          }
        },
        { text: '取消', role: 'cancel', handler: () => { console.log('Cancel clicked', orderItem); } }
      ]
    });
    await actionSheet.present();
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

    this.http.get(path, {}, {})
      .then(res => {
        var data = Object.values(JSON.parse(res.data));
        Object.values(data).forEach(item => {
          //  this.tableClassList[item['tableClass']] = {};
          this.tableClassList[item['tableClass']] = item;
        });
        var path = this.url + '/tableList/' + this.storeId;
        this.http.get(path, {}, {})
          .then(res => {
            var data = Object.values(JSON.parse(res.data));
            Object.values(data).forEach(item => {
              this.tableClassList[item['tableClass']]['tableList'] = {};
              this.tableClassList[item['tableClass']]['tableList'][item['tableNo']] = item;
              console.log(item, this.tableClassList);
              this.nameList.push(item['tableNo']);
            });
          }).catch(e => { console.log('httpClient_error', e); });
      }).catch(e => {
        this.http_client('get', path, {})
          .then(res => {
            Object.values(res).forEach(item => {
              //  this.tableClassList[item['tableClass']] = {};
              this.tableClassList[item['tableClass']] = item;
            });
            var path = this.url + '/tableList/' + this.storeId;
            this.http_client('get', path, {})
              .then(res => {
                Object.values(res).forEach(item => {
                  this.tableClassList[item['tableClass']]['tableList'] = {};
                  this.tableClassList[item['tableClass']]['tableList'][item['tableNo']] = item;
                  console.log(item, this.tableClassList);
                  this.nameList.push(item['tableNo']);
                });
              }).catch(e => { console.log('httpClient_error', e); });
          }).catch(e => { console.log('httpClient_error', e); });
      });
  }

  chooseTable(item) {
    this.chooseItem = item;
    console.log(item);
  }
  selectTable() {
    this.table = this.chooseItem;
    var path = this.url + '/cart/' + this.storeId + '/' + this.orderKey;
    var body: Object = {
      'tableNo': this.table
    }
    var headers = { 'Content-Type': 'application/x-www-form-urlencoded', 'charset': 'utf-8' };
    this.http.patch(path, body, headers)
      .then(res => {
        var data = Object.values(JSON.parse(res.data));
      }).catch(e => {
        this.http_client('patch', path, body)
          .then(res => { }).catch(e => { console.log('httpClient_error', e); });
      });
    this.presentTable(false);
  }

  async deleteTable(oldTableClass) {
    console.log(oldTableClass);
    const alert = await this.alertController.create({
      header: '確定刪除「' + oldTableClass + '」區域？',
      buttons: [
        {
          text: '取消', role: 'cancel', cssClass: 'secondary', handler: () => { console.log('Confirm Cancel'); }
        }, {
          text: '確定', handler: data => {
            var path = this.url + '/tableClass/' + this.storeId + '/' + oldTableClass;
            this.http.delete(path, {}, {})
              .then(res => {
                var data = Object.values(JSON.parse(res.data));
              }).catch(e => {
                this.http_client('delete', path, {})
                  .then(res => {
                  }).catch(e => { console.log('httpClient_error', e); });
              });
            var path = this.url + '/tableList/' + this.storeId + '/' + oldTableClass;
            this.http.delete(path, {}, {})
              .then(res => {
                var data = Object.values(JSON.parse(res.data));
              }).catch(e => {
                this.http_client('delete', path, {})
                  .then(res => {
                  }).catch(e => { console.log('httpClient_error', e); });
              });

            // this.afDB.list(this.userId + '/setting/table/tableClass/' + oldTableClass).remove();
            // this.afDB.list(this.userId + '/setting/table/tableItem/' + oldTableClass).remove();
            this.tableUpdate = true;
            this.ngOnInit();
            console.log('deleteTable', this.tableUpdate);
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
                    'storeId': 'store111',
                    'tableClass': data.tableClass,
                  }
                  var headers = { 'Content-Type': 'application/x-www-form-urlencoded', 'charset': 'utf-8' };
                  this.http.post(path, body, headers)
                    .then(res => {
                      var data = Object.values(JSON.parse(res.data));
                    }).catch(e => {
                      this.http_client('post', path, body)
                        .then(res => { }).catch(e => { console.log('httpClient_error', e); });
                    });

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
                    console.log(body);

                    var headers = { 'Content-Type': 'application/x-www-form-urlencoded', 'charset': 'utf-8' };
                    this.http.post(path, body, headers)
                      .then(res => {
                        var data = Object.values(JSON.parse(res.data));
                      }).catch(e => {
                        this.http_client('post', this.url + '/tableList', body)
                          .then(res => { }).catch(e => { console.log('httpClient_error', e); });
                      });
                    console.log(this.tableClassList);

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


  //====================================fetchURL====================================================
  fetchURL(method, path, body) {
    return new Promise<object>((resolve, reject) => {
      var headers = { 'Content-Type': 'application/x-www-form-urlencoded', 'charset': 'utf-8' };
      if (method == 'get') {
        this.http.get(path, {}, headers)
          .then(res => {
            resolve(res.data);
          }).catch(e => {
            this.http_client('get', path, body)
              .then(res => {
                resolve(res);
              }).catch(e => { alert('getURL' + path); reject(); console.log('httpClient_error', e); });
          });
      } else if (method == 'post') {
        this.http.post(path, body, headers)
          .then(res => {
            resolve(res.data);
          }).catch(e => {
            this.http_client('post', path, body)
              .then(res => {
                resolve(res);
              }).catch(e => { alert('postURL' + path); reject(); console.log('httpClient_error', e); });
          });
      } else if (method == 'patch') {
        this.http.patch(path, body, headers)
          .then(res => {
            resolve(res.data);
          }).catch(e => {
            this.http_client('patch', path, body)
              .then(res => {
                resolve(res);
              }).catch(e => { alert('patchURL' + path); reject(); console.log('httpClient_error', e); });
          });
      } else if (method == 'delete') {
        this.http.delete(path, {}, headers)
          .then(res => {
            resolve(res.data);
          }).catch(e => {
            this.http_client('delete', path, {})
              .then(res => {
                resolve(res);
              }).catch(e => { alert('deleteURL' + path); reject(); console.log('httpClient_error', e); });
          });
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
            }).subscribe(res => { /*console.log('path:' + path + '___' + res)*/ });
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
  goToShareOrder(orderItem) {
    var key = orderItem['orderKey'];
    this.router.navigateByUrl('/order/' + orderItem['identity'] + '/' + key);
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

  async presentToast(message) {
    const toast = await this.toastController.create({
      position: 'middle',
      message: message,
      duration: 1500,
      cssClass: 'toastBlack'
    });
    toast.present();
  }
  /*
  getCustDetail() {
    var path = this.url + '/custDetail/' + this.userId;
    this.http.get(path, {}, {})
      .then(res => {
        var data = Object.values(JSON.parse(res.data));
        for (const key in data) {
          const custItem = data[key];
          this.custDetail[custItem['custKey']] = custItem;
        }
      }).catch(e => {
        this.http_client('get', path, {})
          .then(res => {
            for (const key in res) {
              const custItem = res[key];
              this.custDetail[custItem['custKey']] = custItem;
            }
            console.log(this.custDetail);
          }).catch(e => { console.log('httpClient_error', e); });
      });
  } */
}

