import { environment } from '../../environments/environment';

import { Component, OnInit } from '@angular/core';
import { Observable } from 'rxjs/Observable';

import { NavController } from '@ionic/angular';
import { Router } from '@angular/router';
import { ActivatedRoute } from '@angular/router';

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
import { Clipboard } from '@ionic-native/clipboard/ngx';

import * as ClipboardJS from 'clipboard/dist/clipboard.min.js';
import { Platform } from '@ionic/angular';
import * as CryptoJS from 'crypto-js';
import { L } from '@angular/core/src/render3';


@Component({
  selector: 'app-order-details',
  templateUrl: './order-details.page.html',
  styleUrls: ['./order-details.page.scss'],
})
export class OrderDetailsPage implements OnInit {

  constructor(private localNotifications: LocalNotifications,
    public alertController: AlertController, public toastController: ToastController,
    public navCtrl: NavController, private router: Router, private route: ActivatedRoute,
    public actionSheetController: ActionSheetController, private picker: PickerController,
    private platform: Platform, private navStorage: NativeStorage,
    private http: HTTP, private httpClient: HttpClient, public loading: LoadingController,
    private changeRef: ChangeDetectorRef// this.changeRef.detectChanges();
  ) { }

  objectValues = Object.values;
  objectKeys = Object.keys;

  orderBy(key: string, prop) {
    var item = Object.values(prop).sort(function (one, two) {
      return one[key] > two[key] ? 1 : -1;
    });
    return item;
  }
  Boolean(prop) {
    return Boolean(prop);
  }

  orderByTime(prop: object) {
    var spec: any[] = Object.values(prop).sort(function (one, two) {//return one['createTime'] - two['createTime'];
      return parseInt(moment(one['createTime']).format('YYYYMMDDHHmmss')) - parseInt(moment(two['createTime']).format('YYYYMMDDHHmmss'));
    });
    return spec;
  }


  countDrink(orderItem) {
    return Object.values(orderItem)
      .filter(item => item['selling'] == 1)
      .reduce((pre, item, i, array) => {
        return pre + item['quan'];
      }, 0);
    // return Object.values(orderItem).reduce((count, item) => {
    //   return count + item['quan'];
    // }, 0);
  }

  nowUser = {};
  url = environment.apiUrl;
  orderKey;
  days;
  userId;
  storeId;
  status;
  identity;
  //==========================

  orderItem;
  itemList;
  shopPhone;
  lineURL;
  //===========payCard========
  payCard = false;

  accounType;
  accountList;

  payment;
  paymenType;
  cartTotal;
  total;
  invote;

  electronicNumber;

  money = "定額";
  income;
  change;
  //openInvote: Boolean = true;
  today = moment().format('YYYY-MM-DD');
  //==========================
  statusCN = {
    new: '新訂單',
    prepare: '準備中',
    success: '已完成',
    cancel: '已取消'
  }
  fee = {};
  ship = {};

  //==========================
  substrFee(str: string) {
    let feeName = str.substring(0, str.indexOf('_&$'));
    let fee = parseInt(str.substring(str.indexOf('_&$') + 3));
    return { 'feeName': feeName, 'fee': fee };
  }
  indexOf(str: string, search) {
    return str.indexOf(search);
  }
  minusDiscount(price: number) {
    return `-$${price - price * 2}`;
  }

  formatDate(date: string) {
    //2021 04 27 14 11 28 //moment("2014-02-27T10:00:00");
    var newDate = date.substring(0, 4) + '-' + date.substring(4, 6) + '-' + date.substring(6, 8);// + 'T' + date.substring(8, 10) + ':' + date.substring(10, 12) + ':' + date.substring(12);
    console.log(newDate);
    return newDate;
  }

  refresh() {
    this.initData().then(() => {
      this.getItemList(this.orderItem);
    });
  }


  checkLogin() {
    return new Promise<string>((resolve, reject) => {
      this.navStorage.getItem('nowUser')
        .then(nowUser => {
          this.nowUser = nowUser;
          if (nowUser['nowUser']) {//alert(JSON.stringify(nowUser));
            var path = this.url + '/checkId/logins/' + nowUser['nowUser'];
            this.fetchURL('get', path, {}).then(data => {
              if (data[0]['count(*)'] == 1) { //alert('已註冊' + nowUser['nowUser'] + data[0]['count(*)']);
                if (data['identity'] == 'store') {
                  this.navStorage.remove('nowUser');
                  this.router.navigateByUrl('/showMenu/' + this.storeId);
                  alert('已切換至顧客模式');
                } else {
                  this.status = 'logged_in';
                  resolve(nowUser);
                }
              } else {//alert('未註冊' + data[0]['count(*)']);
                this.status = 'logout';//alert('false data[count0]');
                reject();
              }
            }).catch(e => {
              this.status = 'logout';
              reject();//alert('http checkId/logins _false');
            });
          } else {//alert('false nowUser[nowUser]');
            this.status = 'logout';
            reject();
          }
        }, error => { //無資料//alert('checkLogin > nowUser> error無資料');
          this.status = 'logout';
          reject();
        });
    });
  }
  ngOnInit() {
    this.platform.ready().then(() => {
      this.navStorage.getItem('nowUser').then(data => {//this.checkLogin().then(data => {
        console.log(data);
        this.nowUser = data;
        this.identity = data['identity'];
        this.userId = data['nowUser'];
        // this.storeId = data['storeId'];
        this.status = data['status'];
        this.orderKey = this.route.snapshot.paramMap.get('orderkey');
        this.initData().then(orderItem => {
          this.storeId = orderItem['storeId'];
          console.log('ngOnInit_initData', data);
          this.getShopInfo();
          this.getItemList(orderItem);
          this.getAccount().then(data => {
            if (this.accountList[this.payment]['accountNo']) { this.accountNo = this.accountList[this.payment]['accountNo']; }
            if (this.accountList[this.payment]['bankURL']) { this.bankURL = this.accountList[this.payment]['bankURL']; }
            if (this.accountList[this.payment]['bankQR']) { this.bankQR = this.accountList[this.payment]['bankQR']; }
            if (this.accountList[this.payment]['bankCode']) { this.bankCode = this.accountList[this.payment]['bankCode']; }
            if (this.accountList[this.payment]['remark']) { this.remark = this.accountList[this.payment]['remark']; }
            // if(this.payment=='linePay'){} else{
              console.log(this.accountList);
            this.presentPayCard();
            // }

          });
        }).catch(e => {//無資料
          this.router.navigateByUrl('/showMenu/' + this.storeId); alert('請關閉視窗，重新下單');
        });
      }).catch(e => {//無資料
       /*  https://localhost:8080/orderDetails/
      this.storeId = 'v7l12jab';//'store111';
        this.userId = 'i2cv6ofaopka';//"dvblgdpx";
        this.orderKey = 'y-s2v0bmtmshwckq';//'0zw3vl+gp4oxn-o3';//'m7m1opmtnm';//'kxppda5y';//this.route.snapshot.paramMap.get('orderkey');
        // this.storeId = 'xinyitogo';
        // this.userId = "aghyu6y6";
        // this.orderKey = '5b0dzjqj';//this.route.snapshot.paramMap.get('orderkey');

        this.initData().then(orderItem => {//alert(data);
          this.getShopInfo();
          this.getItemList(orderItem);//this.orderKey);
          this.getAccount().then(data => {
            // if (this.payment == '台新') {
            //   console.log(this.accountList);
            // } else {
            //   console.log(this.accountList);
            if (this.accountList[this.payment]['accountNo']) { this.accountNo = this.accountList[this.payment]['accountNo']; }
            if (this.accountList[this.payment]['bankURL']) { this.bankURL = this.accountList[this.payment]['bankURL']; }
            if (this.accountList[this.payment]['bankQR']) { this.bankQR = this.accountList[this.payment]['bankQR']; }
            if (this.accountList[this.payment]['bankCode']) { this.bankCode = this.accountList[this.payment]['bankCode']; }
            if (this.accountList[this.payment]['remark']) { this.remark = this.accountList[this.payment]['remark']; }
            // this.presentPayCard();
            //this.router.navigateByUrl('/showMenu/store111');
            // }
          });
        });
        //         */this.router.navigateByUrl('/showMenu/' + this.storeId); alert('請關閉視窗，重新下單');
      });
      //============================================
    });
  }
  uuid() {
    function _uuid() {
      var d = Date.now();
      if (typeof performance !== 'undefined' && typeof performance.now === 'function') {
        d += performance.now(); //use high-precision timer if available
      }
      return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
        var r = (d + Math.random() * 16) % 16 | 0;
        d = Math.floor(d / 16);
        return (c === 'x' ? r : (r & 0x3 | 0x8)).toString(16);
      });
    }
    var uuid: string = _uuid(); //5fc84f46-5743-4ed3-a94d-1ba63b8022a5
    return uuid;// console.log(uuid);
  }
  sendconfirm() {
    this.route.queryParams.subscribe(params => {
      console.log(params);
      let transactionId = params.transactionId;
      if (transactionId) {
        this.fetchURL('post', `${this.url}/linepay/confirm/${transactionId}`,
          { "amount": this.cartTotal, "currency": "TWD" })
          .then(res => {
            console.log(res);
            // res = Boolean(res['returnCode'] == '0000');
            if (res['returnCode'] == '0000') {
              var body: Object = {
                'payStatus': 1
              }
              this.fetchURL('patch', this.url + '/orderList/' + this.storeId + '/' + this.orderItem['orderKey'], body)
                .then(res => {
                  console.log('已付款');
                  this.orderItem['orderKey']['payStatus'] = 1;
                  this.changeRef.detectChanges();
                });
            }

          });
      }
    });
  }
  res

  initData() {
    return new Promise<Object>((resolve, reject) => {
      /* this.navStorage.getItem('orderDetail')
         .then(orderItem => {
           //console.log(orderItem);
           // for (const key in data) {
           //   const item = data[key];
           //   if (this.orderKey == item['orderKey']) {
           this.orderItem = orderItem;
           this.payment = orderItem['payment'];
           this.cartTotal = orderItem['subtotal'];
           //console.log(this.payment);
           resolve(orderItem);
           // }
           // }
           //console.log(this.orderItem);
         }).catch(e => {*/
      // var path = this.url + '/orderList/' + this.storeId + '/' + this.orderKey;
      var path = this.url + '/orderList/trade/client/' + this.userId;
      this.fetchURL('get', path, {})
        .then(data => {
          console.log(data);
          for (const key in data) {
            const item = data[key];
            if (this.orderKey == item['orderKey']) {
              this.orderItem = item;
              this.payment = item['payment'];
              this.cartTotal = item['subtotal'];
              // this.sendconfirm();
              //console.log(this.payment);
              resolve(item);
            }
          }
          //console.log(this.orderItem);
        }).catch(e => { reject(); });
      // });
    });
  }

  itemClass = {};
  getItemList(orderItem) {
    // console.log(this.itemList, orderKey)
    var path = this.url + '/itemList/order/' + this.storeId + '/' + orderItem['orderKey'];
    //alert('getItemList__path' + path);
    this.fetchURL('get', path, {})
      .then(data => {
        //alert('itemList' + JSON.stringify(JSON.parse(res.data)));
        this.itemList = data;
        this.itemClass = {};
        Object.values(data).forEach(item => {
          if (this.itemClass[item['className']]) { } else { this.itemClass[item['className']] = {}; }
          if (this.itemClass[item['className']][item['itemKey']]) { } else { this.itemClass[item['className']][item['itemKey']] = {}; }
          this.itemClass[item['className']][item['itemKey']] = item;
        });
        console.log(this.itemClass);
        //this.presentToast('getItemList'+ this.itemList);
        //alert('itemList' + JSON.stringify(this.itemList));
        //alert('this.orderItem__' + this.orderItem['identity'] + '___' + JSON.stringify(this.orderItem));
        //  this.changeRef.detectChanges();
      }).catch(e => {
        // this.changeRef.detectChanges();
      });

  }

  report = {};
  getAccount() {
    return new Promise<void>((resolve, reject) => {
      if (this.storeId == 'store111' && (this.orderItem['deliveryFee'] == '水果松山大安南港運費_&$150' || this.orderItem['deliveryFee'] == '水果信義運費_&$85') && (this.payment == '台新' || this.payment == 'linePayMoney')) {
        var path = this.url + '/accountList/x01f5l4t';
      } else {
        var path = this.url + '/accountList/' + this.storeId;
      }
      this.fetchURL('get', path, {})
        .then(data => {
          this.accountList = {};
          for (const key in data) {
            var account = data[key];
            if (account['accounType'] != '員工代付') { this.accountList[account['account']] = account; }
            this.report[account['account']] = account['accounType'];
          } resolve();
          console.log('account', this.accountList)
          // console.log('report', this.report);
        }).catch(e => { });
    });
  }


  checkPayment() {
    if (this.payment) { } else {
      this.presentToast('請選擇付款方式');
    }
    console.log('checkPayment');
  }

  bankCode
  accountNo
  bankURL
  bankQR
  remark
  presentPayCard() {
    if (this.payCard) {
      this.payCard = false;
      console.log('關掉card');
    } else {
      this.payCard = true;
      this.paymenType = this.report[this.payment]
      //console.log(this.payment, this.paymenType, this.report, '打開card');
    }
  }
  copy() {
    var clipboard = new ClipboardJS('.btn');
    this.presentToast('複製成功');
  }
  copyNclose() {
    var clipboard = new ClipboardJS('.btn');
    this.presentToast('複製成功').then(() => {
      this.presentPayCard();
    });
  }
  copy1() {
    var clipboard = new ClipboardJS('.btn1');
    this.presentToast('複製成功');
  }


  Rmoney(m) {
    if (m == '清空' || (m == 0 && this.income == 0) || (this.income > 9999)) {
      this.money = '定額';
      this.income = 0;
    } else if (m == 'back') {
      this.income = Math.floor(parseInt(this.income) * 0.1);
      if (this.income == 0) { this.money = '定額'; }
    } else {
      if (m == '100' || m == '500' || m == '1000') {
        this.money = '定額';
        this.income = m;
      } else {
        if (this.money == '定額') {
          this.income = '';
          this.money = '';
        }
        this.income += m;
      }
    }
    //console.log(m,this.income,this.money);
    this.change = parseInt(this.income) - this.total;
  }


  changeInvote(invote) {
    this.invote = invote;
  }

  checkField() {
    return new Promise<object>((resolve, rejects) => {
      if (this.invote == 'electronic') {
        if (this.electronicNumber) {
          var body: Object = {
            payment: this.payment,
            invote: this.invote,
            electronicNumber: this.electronicNumber
          };
          resolve(body);
        } else {
          this.presentToast('請輸入載具號碼');
        }
      } else {
        var body: Object = {
          payment: this.payment,
          invote: this.invote
        };
        resolve(body);
      }
    });
  }
  checkOut() {
    this.checkField().then(body => {
      console.log(body);
      var path = this.url + '/orderList/' + this.storeId + '/' + this.orderKey;
      this.fetchURL('patch', path, body)
        .then(data => { }).catch(e => { });
    });

  }


  async deleteOrder() {
    var orderItem = this.orderItem;
    const alert = await this.alertController.create({
      header: '永久刪除此訂單？',
      buttons: [
        {
          text: '取消', role: 'cancel', cssClass: 'secondary', handler: () => { console.log('Confirm Cancel'); }
        }, {
          text: '確定', handler: data => {

            var path = this.url + '/orderList/' + this.storeId + '/' + this.orderKey;
            this.fetchURL('delete', path, {})
              .then(data => {
                this.presentToast('成功刪除，返回訂單管理');
                this.goBack();
              }).catch(e => {
                this.presentToast('刪除失敗，返回訂單管理');
                this.goBack();
              });
          }
        }
      ]
    });
    await alert.present();
  }

  changePay(acc) {
    this.payment = acc['account'];
    this.paymenType = acc['accounType'];
    console.log(acc, this.paymenType);
    if (this.paymenType == '現金') {
      this.change = 0;
    }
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
  goline() {
    window.open(this.lineURL);
  }
  goToURL() {
    // console.log(this.lineURL)
    // console.log(this.bankURL)
    if (this.bankURL) {
      window.open(this.bankURL, '_blank');
    } else {
      if (this.lineURL) {
        window.open(this.lineURL, '_blank');
      } else {
      }
    }
    this.presentPayCard();
    
       /* */
  }

  goToShowMenu() {
    console.log('goToShowMenu');
    this.router.navigateByUrl('/cs/' + this.storeId);
  }

  goToTrade() {
    console.log('goToTrade');
    this.router.navigateByUrl('/trade');// + this.storeId);
  }
  goBack() {
    this.navCtrl.back();
    this.payCard = false;
    //  this.router.navigateByUrl('/tabs/(orderList:orderList)');
  }
  goToOrderList() {
    this.router.navigateByUrl('/tabs/(orderList:orderList)');
  }

  addBank() {
    this.payCard = false;
    this.router.navigateByUrl('/addBank/income/checkOut');
  }

  dateFormat(orderDate) {
    //20190812
    var year = orderDate.substring(0, 4);
    var mon = orderDate.substring(4, 6);
    var day = orderDate.substring(6);
    //    console.log(year, mon, date);
    var date = {};
    date['year'] = year;
    date['mon'] = mon;
    date['day'] = day;
    //  console.log(format['year'], format['mon'], format['date']);
    return date;
  }

  getShopInfo() {// return new Promise<object>((resolve, reject) => {
    var path = this.url + '/shopInfo/2/' + this.storeId;
    this.fetchURL('get', path, {})
      .then(res => {
        var data = res[0];
        if (data['homePhone']) { this.shopPhone = data['homePhone']; } else { this.shopPhone = data['shopPhone']; }
        this.lineURL = data['lineURL'];
        console.log(this.lineURL);
        //resolve(data);
      }).catch(e => {
        alert('get' + path);
      });//});
    this.fetchURL('get', this.url + '/fee/' + this.storeId, {})
      .then(res => {//console.log(res);
        for (const key in res) {
          const item = res[key];
          if (item['feeKey'].includes(this.storeId)) {
            this.ship[item['feeKey']] = item; //console.log(this.ship)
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




  //====================================fetchURL====================================================
  fetchURL(method: string, path: string, body: Object) {
    var option = { headers: new HttpHeaders({ 'Content-Type': 'application/json' }) };
    var proxy = '';//'https://cors-anywhere.herokuapp.com/';
    if (method == 'get') {
      return new Promise<Object>((resolve, reject) => {
        this.httpClient.get(proxy + path)//.subscribe(res => { resolve(res); }, error => { console.log('httpClient_error', error); reject(error); });
          .subscribe(res => { resolve(res); }, error => { reject(error); console.log('httpClient_error', JSON.stringify(error)); });
      });
    } else if (method == 'post') {
      return new Promise<Object>((resolve, reject) => {
        this.httpClient.post(proxy + path, body, option)//.subscribe(res => { resolve(res); }, error => { console.log('httpClient_error', error); reject(error); });
          .subscribe(res => { resolve(res); }, error => { reject(error); console.log('httpClient_error', JSON.stringify(error)); });
      });
    } else if (method == 'patch') {
      return new Promise<Object>((resolve, reject) => {
        this.httpClient.patch(proxy + path, body, option)//.subscribe(res => { resolve(res); }, error => { console.log('httpClient_error', error); reject(error); });
          .subscribe(res => { resolve(res); }, error => { reject(error); console.log('httpClient_error', JSON.stringify(error)); });
      });
    } else if (method == 'delete') {
      return new Promise<Object>((resolve, reject) => {
        this.httpClient.delete(proxy + path, option)//.subscribe(res => { resolve(res); }, error => { console.log('httpClient_error', error); reject(error); });
          .subscribe(res => { resolve(res); }, error => { reject(error); console.log('httpClient_error', JSON.stringify(error)); });
      });
    } else { alert('method不屬於其中'); }
  }


}
