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

import { format, resolve } from 'url';
import { rejects } from 'assert';
import { ChangeDetectorRef } from '@angular/core'



@Component({
  selector: 'app-order-detail',
  templateUrl: './order-detail.page.html',
  styleUrls: ['./order-detail.page.scss'],
})
export class OrderDetailPage implements OnInit {

  constructor(private localNotifications: LocalNotifications,
    public alertController: AlertController, public toastController: ToastController,
    public navCtrl: NavController, private router: Router, private route: ActivatedRoute,
    public actionSheetController: ActionSheetController, private picker: PickerController,
    private navStorage: NativeStorage,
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
    return Object.values(orderItem).reduce((count, item) => {
      return count + item['quan'];
    });
  }
  nowUser = {};
  url = 'http://www.freeshops.co:3000';
  orderKey;
  days;
  userId;
  storeId;
  status;
  identity;
  //==========================

  orderItem = {};
  itemList;
  shopPhone;

  //===========payCard========
  payCard = false;

  accounType;
  accountList;

  payment;
  paymenType;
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



  formatDate(date: string) {
    //2021 04 27 14 11 28 //moment("2014-02-27T10:00:00");
    var newDate = date.substring(0, 4) + '-' + date.substring(4, 6) + '-' + date.substring(6, 8);// + 'T' + date.substring(8, 10) + ':' + date.substring(10, 12) + ':' + date.substring(12);
    console.log(newDate);
    return newDate;
  }

  refresh() {
    this.initData().then(() => {
      this.getItemList(this.orderKey);
      this.changeRef.detectChanges();
    });
  }

  checkLogin() {
    return new Promise<string>((resolve, reject) => {
      this.navStorage.getItem('shopInfo')
        .then(nowUser => {
          //alert(JSON.stringify(nowUser));
          this.nowUser = nowUser;
          if (nowUser['nowUser']) {
            this.fetchURL('get', this.url + '/checkId/' + nowUser['nowUser'], {}).then(owerId => {//alert('已註冊' + nowUser['nowUser'] + JSON.stringify(owerId));
              if (owerId[0]['identity'] == 'store') {
                resolve(nowUser);
              } else {
                this.status = 'logged_in';
                reject();
              }
            }).catch(e => {
              this.status = 'logout';
              reject();//alert('http checkId/logins _false');
            });
          } else {//alert('未註冊' + data[0]['count(*)']);
            this.status = 'logout';//alert('false data[count0]');
            reject();
          }
        }, error => { //無資料//alert('checkLogin > nowUser> error無資料');
          this.status = 'logout';
          reject();
        });
    });
  }

  ngOnInit() {
    this.checkLogin().then(data => {
      this.nowUser = data;
      this.identity = data['identity'];
      this.userId = data['nowUser'];
      this.storeId = data['storeId'];
      this.status = data['status'];
      this.orderKey = this.route.snapshot.paramMap.get('key');
      var date = this.route.snapshot.paramMap.get('date');
      this.days = this.formatDate(date);
      this.initData().then(data => {
        //alert('initData' + JSON.stringify(data));
        this.getShopInfo();
        this.getItemList(this.orderKey);
      }).catch(e => {//無資料
        this.router.navigateByUrl('/showMenu/store111');
        alert('請關閉視窗，重新下單');
      });
    }).catch(e => {//無資料
      alert('無資料，請重新下單');
      //this.router.navigateByUrl('/showMenu/store111');
      this.orderKey = this.route.snapshot.paramMap.get('key');
      var date = this.route.snapshot.paramMap.get('date');
      this.days = this.formatDate(date);

      this.identity = 'store';
      this.userId = 'store111';
      this.storeId = 'store111';
      this.initData().then(data => {
        this.getShopInfo();
        this.getItemList(this.orderKey);
      });
    });

  }

  initData() {
    /*
    return new Promise<Object>((resolve, reject) => {
      var path = this.url + '/orderList/client/' + this.userId;
      this.fetchURL('get', path, {})
        .then(data => {
          for (const key in data) {
            const item = data[key];
            alert(this.orderKey == item['orderKey']);

            if (this.orderKey == item['orderKey']) {
              this.orderItem = item;          
              alert('orderItem' + JSON.stringify(data));
              resolve(item);
            }
          }
          alert(JSON.stringify(this.orderItem));
        }).catch(e => { reject(); });
    });*/
    return new Promise<Object>((resolve, reject) => {
      var path = this.url + '/orderList/day/' + this.storeId + '/' + this.days;
      //alert(JSON.stringify(e));
      this.fetchURL('get', path, {})
        .then(data => {
          //alert('data_' + JSON.stringify(data));
          for (const key in data) {
            const orderItem = data[key];
            //alert(this.orderKey + this.orderKey == orderItem['orderKey'] + orderItem['orderKey'] + '-' + JSON.stringify(orderItem));
            if (orderItem['orderKey'] == this.orderKey) {
              this.orderItem = orderItem;
              this.total = orderItem['subtotal'];
              this.income = orderItem['subtotal'];
              this.invote = orderItem['invote'];
              this.userId = orderItem['storeId'];
              if (orderItem['electronicNumber']) { this.electronicNumber = orderItem['electronicNumber']; }
              resolve(orderItem);
            } else { }
          }
        }).catch(e => { reject(); console.log('httpClient_error', e); });
    });
  }

  getItemList(orderKey) {
    console.log(this.itemList, orderKey)
    var path = this.url + '/itemList/order/' + this.storeId + '/' + orderKey;
    //alert('getItemList__path' + path);
    this.fetchURL('get', path, {})
      .then(data => {
        //alert('itemList' + JSON.stringify(data));
        this.itemList = data;
        //this.presentToast('getItemList'+ this.itemList);
        //alert('itemList' + JSON.stringify(this.itemList));
        //alert('this.orderItem__' + this.orderItem['identity'] + '___' + JSON.stringify(this.orderItem));
        this.changeRef.detectChanges();
      }).catch(e => {
        // this.changeRef.detectChanges();
      });

  }

  presentPayment() {
    if (this.payCard) {
      this.payCard = false;
      console.log('關掉card');
    } else {
      this.payCard = true;
      this.getAccount();
      console.log('打開card');
    }
  }


  getShopInfo() {// return new Promise<object>((resolve, reject) => {
    var path = this.url + '/shopInfo/2/' + this.storeId;
    this.fetchURL('get', path, {})
      .then(res => {
        var data = res[0];
        this.shopPhone = data['shopPhone'];
        //resolve(data);
      }).catch(e => {
        alert('get' + path);
      });//});
    this.fetchURL('get', this.url + '/fee/' + this.storeId, {})
      .then(data => {
        Object.values(data).forEach(item => {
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
      }).catch(e => {
        alert('get' + path);
      });
  }


  getAccount() {
    if (this.accountList) {

    } else {
      this.accountList = [];
      var path = this.url + '/accountList/' + this.storeId;
      this.http.get(path, {}, {})
        .then(res => {
          var data = Object.values(JSON.parse(res.data));
          for (const key in data) {
            var account = res[key];
            if (account['categoryType'] != 'expense') { this.accountList.push(account); }
          }
        }).catch(e => {
          this.http_client('get', path, {})
            .then(res => {
              for (const key in res) {
                var account = res[key];
                if (account['categoryType'] != 'expense') { this.accountList.push(account); }
              }
            }).catch(e => { console.log('httpClient_error', e); });
        });
    }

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


  changePay(acc) {

    this.payment = acc['account'];
    this.paymenType = acc['accounType'];
    console.log(acc, this.paymenType);
    if (this.paymenType == '現金') {
      this.change = 0;
    }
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

      var headers = { 'Content-Type': 'application/x-www-form-urlencoded', 'charset': 'utf-8' };
      this.http.patch(path, body, headers)
        .then(res => {
          var data = Object.values(JSON.parse(res.data));
        }).catch(e => {
          this.http_client('patch', path, body)
            .then(res => {
              this.presentPayment();
              this.goBack();
            }).catch(e => { console.log('httpClient_error', e); });
        });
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

            var headers = { 'Content-Type': 'application/x-www-form-urlencoded', 'charset': 'utf-8' };
            this.http.delete(path, {}, {})
              .then(res => {
                var data = Object.values(JSON.parse(res.data));
                this.presentToast('成功刪除，返回訂單管理');
                this.goBack();
              }).catch(e => {
                this.http_client('delete', path, {})
                  .then(res => {
                    this.presentToast('成功刪除，返回訂單管理');
                    this.goBack();
                  }).catch(e => {
                    this.presentToast('刪除失敗，返回訂單管理');
                    this.goBack();
                    console.log('httpClient_error', e);
                  });

              });
          }
        }
      ]
    });
    await alert.present();
  }

  checkPayment() {
    if (this.payment) { } else {
      this.presentToast('請選擇付款方式');
    }
    console.log('checkPayment');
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

  goBack() {
    this.navCtrl.goBack();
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
              }).catch(e => { alert('get' + path); reject(); console.log('httpClient_error', e); });
          });
      } else if (method == 'post') {
        this.http.post(path, body, headers)
          .then(res => {
            resolve(res.data);
          }).catch(e => {
            this.http_client('post', path, body)
              .then(res => {
                resolve(res);
              }).catch(e => { alert('post' + path); reject(); console.log('httpClient_error', e); });
          });
      } else if (method == 'patch') {
        this.http.patch(path, body, headers)
          .then(res => {
            resolve(res.data);
          }).catch(e => {
            this.http_client('patch', path, body)
              .then(res => {
                resolve(res);
              }).catch(e => { alert('patch' + path); reject(); console.log('httpClient_error', e); });
          });
      } else if (method == 'delete') {
        this.http.delete(path, {}, headers)
          .then(res => {
            resolve(res.data);
          }).catch(e => {
            this.http_client('delete', path, {})
              .then(res => {
                resolve(res);
              }).catch(e => { alert('delete' + path); reject(); console.log('httpClient_error', e); });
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
