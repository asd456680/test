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

import { Tabs, Tab } from '@ionic/angular';

import { LoadingController } from '@ionic/angular';
import { NativeStorage } from '@ionic-native/native-storage/ngx';
import { HTTP } from '@ionic-native/http/ngx';
import { HttpClient, HttpHeaders, HttpErrorResponse } from '@angular/common/http';
import 'rxjs/add/operator/map'
import { ChangeDetectorRef } from '@angular/core'
import { format, resolve } from 'url';
import { rejects } from 'assert';
import { Platform } from '@ionic/angular';

import { AngularFireAuth } from 'angularfire2/auth';
import { JsonPipe } from '@angular/common';



@Component({
  selector: 'app-check-out',
  templateUrl: './check-out.page.html',
  styleUrls: ['./check-out.page.scss'],
})

export class CheckOutPage implements OnInit {

  objectValues = Object.values;
  objectKeys = Object.keys;

  orderByTime(prop: object) {
    var spec: any[] = Object.values(prop).sort(function (one, two) {//return one['createTime'] - two['createTime'];
      return parseInt(moment(one['createTime']).format('YYYYMMDDHHmmss')) - parseInt(moment(two['createTime']).format('YYYYMMDDHHmmss'));
    });
    return spec;
  }

  //nowDate = moment().format('YYYY-MM-DDTHH:mm:ss');
  //showDate = moment().format('MM月DD日 , HH:mm');
  showDate = '立即出餐';

  nowUser = {};
  url = 'http://www.freeshops.co:3000';
  userId;
  storeId;
  status;
  identity;
  shopName;
  lastPage;

  cart;
  cart_itemId;
  orderkey;
  cartTotal: number = 0;
  DB_cartTotal: number = 0;
  cartAddress: Observable<any[]>;

  accountList = {};

  payment;
  paymenType = '現金';
  income;
  money = "定額";
  change;
  //============table==============

  mealStyle;
  dateTime;
  custAddress;

  delivery = true;
  stayIn = true;
  takeOut = true;
  serviceFeeChecked = false;
  deliveryFeeChecked = false;
  freeShippingChecked = false;
  serviceFee;
  deliveryFee;
  freeShipping;

  //============table==============

  invote = "paper";
  electronicNumber = '';
  openInvote: Boolean = true;
  orderRemarks = '';

  //============table==============

  tableCard = false;
  table = '選擇桌號';
  chooseItem;
  tableClassList;
  nameList;
  tableUpdate = false;
  adults = 0;
  kids = 0;
  //===============================

  constructor(private localNotifications: LocalNotifications,
    public alertController: AlertController, public toastController: ToastController,
    public navCtrl: NavController, private router: Router, private route: ActivatedRoute,
    public actionSheetController: ActionSheetController, private picker: PickerController,
    private navStorage: NativeStorage,
    private http: HTTP, private httpClient: HttpClient, public loading: LoadingController,
    private platform: Platform, private changeRef: ChangeDetectorRef// this.changeRef.detectChanges();
    , public afAuth: AngularFireAuth
  ) { }

  ngOnInit() { console.log('ngOnInit'); }
  ionViewDidEnter() { console.log('ionViewDidEnter'); }
  ionViewWillLeave() {
    this.tableCard = false;
    this.checkLogin().then(setDB => {//已登入
      this.nowUser['lastPage'] = 'checkOut';
      this.identity = 'client';
      this.navStorage.setItem('nowUser', this.nowUser);
    }).catch(setNav => {
      this.nowUser['lastPage'] = 'checkOut';
      this.identity = 'client';
      this.nowUser['status'] = 'logout';
      this.navStorage.setItem('nowUser', this.nowUser);
    });
    console.log('ionViewWillLeave' + this.nowUser);
  }
  ionViewDidLeave() { console.log('ionViewDidLeave'); }
  ngOnDestroy() { console.log('ngOnDestroy'); }


  async presentLoading(sec) {
    const loading = await this.loading.create({
      cssClass: 'my-custom-class',
      translucent: true,
      message: '更新中......',
      duration: sec
    });
    await loading.present();
    const { role, data } = await loading.onDidDismiss();
  }

  checkLogin() {
    return new Promise<object>((resolve, reject) => {
      this.navStorage.getItem('nowUser')
        .then(nowUser => {
          var path = this.url + '/checkId/logins/' + nowUser['nowUser'];
          console.log(path);
          this.http.get(path, {}, {})
            .then(res => {
              var data = Object.values(JSON.parse(res.data));
              if (data[0]['count(*)'] == 1) {
                //alert('已登入' + nowUser['nowUser'] + data[0]['count(*)']);
                this.status = 'logged_in';
                resolve(nowUser);//已登入
              } else {
                //alert('未登入' + data[0]['count(*)']);
                this.status = 'logout';
                reject();//未登入
              }
            }).catch(e => {
              //alert(this.url + '/checkId/logins/' + nowUser['nowUser'] + "__" + JSON.stringify(e));
            });
        }, error => { //無資料//alert('checkLogin > nowUser> error無資料');
          //alert('請關閉視窗，重新下單');
          //this.goBack();  //reject(); 
        });
      /*  
      return new Promise<object>((resolve, reject) => {
        this.navStorage.getItem('cart')
          .then(data => { //未登入 //alert('checkLogin > itemList>'+JSON.stringify(data));
            this.identity = 'client';
            this.navStorage.getItem('nowUser').then(data => { this.nowUser = data; });
            this.nowUser['status'] = 'logout';
            reject();
          }, error => {//alert('checkLogin > itemList> error');//resolve();
            this.navStorage.getItem('nowUser')
              .then(data => {//已登入//alert('checkLogin_nowUser' + JSON.stringify(data));
                if (data['identity'] == 'client') {
                  this.nowUser['status'] = 'logged_in';
                  resolve(data);
                } else {
                  this.nowUser['status'] = 'logged_in';
                  this.goBack();  //reject(); 
                  alert('登入身份錯誤，請重新再試');
                }
              }, error => { //無資料
                //alert('checkLogin > nowUser> error無資料');
                /*   this.nowUser['status'] = 'noData';
                this.userId = '1624349031'; this.storeId = 'store111';this.orderkey = "1624348308687";this.identity = 'client';reject();
          alert('請關閉視窗，重新下單');
          this.goBack();//reject(); 
        });
      );*/
    });
  }

  ionViewWillEnter() {
    console.log('ionViewWillEnter');
    this.checkLogin().then(
      data => {
        this.nowUser = data;
        //alert('ionViewWillEnter__nowUser' > JSON.stringify(data));
        this.identity = 'client';
        this.userId = data['nowUser'];
        this.storeId = data['storeId'];
        this.status = data['status'];
        this.shopName = data['shopName'];
        //============================================
        this.initData();
        //============================================
      }, error => {//未登入
        /*  console.log(error);
          this.userId = 'client111';
          this.storeId = 'store111';
          this.identity = 'client';*/
        //alert('無資料，請重新再試');
        //this.router.navigateByUrl('/showMenu/store111');
        this.navStorage.getItem('nowUser').then(
          data => {
            this.nowUser = data;
            //alert('ionViewWillEnter__nowUser' > JSON.stringify(data));
            this.identity = 'client';
            this.userId = data['nowUser'];
            this.storeId = data['storeId'];
            this.status = data['status'];
            this.shopName = data['shopName'];
            this.initData();
          });

      });
  }
  initData() {
    this.getCart().then(v => {
      this.changeRef.detectChanges();
      this.getShopInfo();
      this.getAccount();
      this.getFee();
      this.updateDatetime();
    }).catch(e => {
      //alert(''initData>getCart_catch');
      this.getShopInfo();
      this.getAccount();
      this.getFee();
      this.updateDatetime();
      //    this.router.navigateByUrl('/showMenu/store111'); //+ this.storeId); console.log('goToLogin');
    });
  }

  getShopInfo() {
    // return new Promise<object>((resolve, reject) => {
    var path = this.url + '/shopInfo/3/' + this.storeId;
    this.http.get(path, {}, {})
      .then(res => {
        var data = Object.values(JSON.parse(res.data))[0];
        this.delivery = data['openDelivery'];
        this.stayIn = data['openStayIn'];
        this.takeOut = data['openTakeOut'];
        //   resolve(data);
      }).catch(e => {
        this.http_client('get', path, {})
          .then(res => {
            console.log(res);
            var data = res[0];
            this.delivery = data['openDelivery'];
            this.stayIn = data['openStayIn'];
            this.takeOut = data['openTakeOut'];
            //       resolve(res);
          }).catch(e => { });
      });
    //  });
  }


  getCart() {
    return new Promise<Object>((resolve, reject) => {
      this.checkLogin()
        .then(setDB => {//已登入
          console.log('getCart_', this.storeId, this.userId, this.orderkey, this.custAddress);
          var path = this.url + '/cart/count/' + this.userId;
          this.http.get(path, {}, {})
            .then(res => {
              var data = Object.values(JSON.parse(res.data))[0];
              if (data['count(*)'] == 0) {
                reject();
                this.presentToast('無資料');
              } else {
                this.http.get(this.url + '/cart/' + this.userId, {}, {})
                  .then(res => {
                    var data = Object.values(JSON.parse(res.data))[0];
                    this.orderkey = data['orderkey'];
                    this.mealStyle = data['mealStyle'];
                    this.table = data['tableNo'];
                    this.cart = data;
                    this.http.get(this.url + '/custDetail/' + this.userId + '/' + data['custKey'], {}, {})
                      .then(res => {
                        var data = Object.values(JSON.parse(res.data))[0];
                        this.custAddress = {
                          custKey: data['custKey'],
                          name: data['name'],
                          phone: data['phone'],
                          city: data['city'],
                          dist: data['dist'],
                          road: data['road'],
                          remark: data['remark']
                        };
                      }).catch(e => { console.log('httpClient_error', e); });
                    console.log('cart', this.cart);
                    this.getItemList();
                    resolve();
                  }).catch(e => { });
              }
            }).catch(e => {
              this.http_client('get', path, {})
                .then(res => {
                  var data = res[0];
                  console.log(res);
                  if (data['count(*)'] == 0) {
                    reject();
                    this.presentToast('無資料');
                  } else {
                    this.http_client('get', this.url + '/cart/' + this.userId, {})
                      .then(res => {
                        console.log(res);
                        var data = res[0];
                        this.orderkey = data['orderkey'];
                        this.mealStyle = data['mealStyle'];
                        this.table = data['tableNo'];
                        this.cart = data;
                        this.http_client('get', this.url + '/custDetail/' + this.userId + '/' + data['custKey'], {})
                          .then(res => {
                            var data = res[0];
                            console.log(data);
                            this.custAddress = {
                              custKey: data['custKey'],
                              name: data['name'],
                              phone: data['phone'],
                              city: data['city'],
                              dist: data['dist'],
                              road: data['road']
                            };
                            console.log('custAddress', this.custAddress);
                          }).catch(e => { console.log('httpClient_error', e); });
                        console.log('cart', this.cart);
                        this.getItemList();
                        resolve();
                      }).catch(e => { console.log('httpClient_error', e); });
                  }
                }).catch(e => { console.log('httpClient_error', e); });
            });
        }).catch(setNav => {//未登入
          //===================================
          //===================================
          /*this.http_client('get', this.url + '/cart/count/' + this.userId, {})
            .then(res => {
              var data = res[0];
              console.log(res);
              if (data['count(*)'] == 0) {
                reject();
                this.presentToast('無資料');
              } else {
                this.http_client('get', this.url + '/cart/' + this.userId, {})
                  .then(res => {
                    console.log(res);
                    var data = res[0];
                    this.orderkey = data['orderkey'];
                    this.mealStyle = data['mealStyle'];
                    this.table = data['tableNo'];
                    this.cart = data;
                    this.http_client('get', this.url + '/custDetail/' + this.userId + '/' + data['custKey'], {})
                      .then(res => {
                        var data = res[0];
                        console.log(data);
                        this.custAddress = {
                          custKey: data['custKey'],
                          name: data['name'],
                          phone: data['phone'],
                          city: data['city'],
                          dist: data['dist'],
                          road: data['road']
                        };
                        console.log('custAddress', this.custAddress);
                      }).catch(e => { console.log('httpClient_error', e); });
                    console.log('cart', this.cart);
                    this.getItemList();
                    resolve();
                  }).catch(e => { console.log('httpClient_error', e); });
              }
            }).catch(e => { console.log('httpClient_error', e); });
  */
          //===================================
          //===================================
          this.navStorage.getItem('cart').then(data => {
            //alert('getCart' + JSON.stringify(data));
            this.cart = data;
            this.storeId = data['storeId'];
            this.userId = data['identity'];
            if (data['orderkey']) { this.orderkey = data['orderkey']; } else { this.orderkey = moment().unix().toString() }
            this.mealStyle = data['mealStyle'];
            this.shopName = data['shopName'];
            this.table = data['tableNo'];
            this.getItemList();
            resolve();
          }, error => {
            alert('發生錯誤，請重新再試');
            reject();
          });
          this.navStorage.getItem('custAddress').then(data => {
            //alert('custAddress' + JSON.stringify(data));
            //alert(''getItem>custAddress' + JSON.stringify(data));
            this.custAddress = {
              custKey: data['custKey'],
              name: data['name'],
              phone: data['phone'],
              city: data['city'],
              dist: data['dist'],
              road: data['road'],
              remark: data['remark']
            };
          }, error => {
            this.custAddress = undefined;
            alert('請輸入客戶資料');
          });
        });
    });
  }

  getItemList() {
    this.checkLogin()
      .then(setDB => {
        var path = this.url + '/itemList/order/' + this.storeId + '/' + this.orderkey;
        this.http.get(path, {}, {})
          .then(res => {
            var data = Object.values(JSON.parse(res.data));
            this.cart_itemId = data;
            this.cartTotal = 0; this.DB_cartTotal = 0;// var cartTotal = 0;
            for (const key in this.cart_itemId) {
              const itemId = this.cart_itemId[key];
              if (itemId['price'] > 0) {
                this.cartTotal += itemId['price'] * itemId['quan'];
                this.DB_cartTotal += itemId['price'] * itemId['quan'];
              }
            }
            //this.DB_cartTotal = this.cartTotal;
            this.sumUpTotal();
          }).catch(e => {

          });
      }).catch(setNav => {

        //===================================
        //===================================
        /*  this.http_client('get', this.url + '/itemList/order/' + this.storeId + '/' + this.orderkey, {})
          .then(res => {
            console.log(res);
            this.cart_itemId = Object.values(res);
            this.cartTotal = 0; this.DB_cartTotal = 0;// var cartTotal = 0;
            for (const key in this.cart_itemId) {
              const itemId = this.cart_itemId[key];
              if (itemId['price'] > 0) {
                this.cartTotal += itemId['price'] * itemId['quan'];
                this.DB_cartTotal += itemId['price'] * itemId['quan'];
              }
              console.log(this.cartTotal, itemId['price'], itemId['quan']);
            }
            this.sumUpTotal();
          }).catch(e => { console.log('httpClient_error', e); });        */
        //===================================
        //===================================

        this.navStorage.getItem('itemList').then(data => {
          this.cart_itemId = data;
          this.cartTotal = 0; this.DB_cartTotal = 0;// var cartTotal = 0;
          for (const key in this.cart_itemId) {
            const itemId = this.cart_itemId[key];
            if (itemId['price'] > 0) {
              this.cartTotal += itemId['price'] * itemId['quan'];
              this.DB_cartTotal += itemId['price'] * itemId['quan'];
            }
          }
          //this.DB_cartTotal = this.cartTotal;
          this.sumUpTotal();
        }, error => {
          this.cart_itemId = undefined;
          this.cartTotal = 0;
          //alert(''getItemList undefined');
        }).then(() => { });
      });
  }

  changeMeal(mealStyle) {
    this.mealStyle = mealStyle;
    this.cart['mealStyle'] = mealStyle;
    var feeTotal = 0;
    if (this.mealStyle == '內用') {
      this.deliveryFeeChecked = false;
      this.serviceFeeChecked = true;
    } else if (this.mealStyle == '外送') {
      this.deliveryFeeChecked = true;
      this.serviceFeeChecked = false;
      if (this.DB_cartTotal >= parseInt(this.freeShipping)) {
        this.freeShippingChecked = true;
      }
    } else {
      this.deliveryFeeChecked = false;
      this.serviceFeeChecked = false;
    }
    this.sumUpTotal();
  }

  sumUpTotal() {
    var feeTotal = 0;
    if (this.serviceFeeChecked) {
      feeTotal += parseInt(this.serviceFee);
    } else {
      //  feeTotal -= parseInt(this.serviceFee);    
    }
    console.log(this.DB_cartTotal, parseInt(this.freeShipping))
    if (this.deliveryFeeChecked) {
      feeTotal += parseInt(this.deliveryFee);
      if (this.DB_cartTotal >= parseInt(this.freeShipping)) {
        this.freeShippingChecked = true;
        feeTotal -= parseInt(this.deliveryFee);
      }
    } else {
      this.freeShippingChecked = false;
      //feeTotal -= parseInt(this.deliveryFee);
    }
    this.cartTotal = this.DB_cartTotal + feeTotal;
    this.income = this.cartTotal;
  }

  report = {};
  getAccount() {
    var path = this.url + '/accountList/' + this.storeId;
    this.http.get(path, {}, {})
      .then(res => {
        this.accountList = {};
        var data = Object.values(JSON.parse(res.data));
        for (const key in data) {
          var account = data[key];
          if (account['categoryType'] != 'expense') { this.accountList[account['account']] = account; }
          if (account['accounType'] == '支付方式' || account['accounType'] == '收款方式' || account['accounType'] == '員工代付') {
            if (account['account'] == '未收帳款') {
              this.report[account['account']] = '貨到付款';
            } else { this.report[account['account']] = account['account']; }
          } else {
            this.report[account['account']] = account['accounType'];
          }
        } console.log('report', this.report);
      }).catch(e => {
        this.http_client('get', path, {})
          .then(res => {
            this.accountList = {};//console.log(res);
            for (const key in res) {
              var account = res[key];
              if (account['categoryType'] != 'expense') { this.accountList[account['account']] = account; }
              if (account['accounType'] == '支付方式' || account['accounType'] == '收款方式' || account['accounType'] == '員工代付') {
                if (account['account'] == '未收帳款') {
                  this.report[account['account']] = '貨到付款';
                } else { this.report[account['account']] = account['account']; }
              } else {
                this.report[account['account']] = account['accounType'];
              }
            } console.log('report', this.report); //console.log(this.accountList);
          }).catch(e => { console.log('httpClient_error', e); });
      });
  }

  getFee() {
    var path = this.url + '/fee/' + this.storeId;

    this.http.get(path, {}, {})
      .then(res => {
        var data = Object.values(JSON.parse(res.data));
        data.forEach(item => {
          if (item['feeKey'] == 'deliveryFee') {
            this.deliveryFee = item['fee'];
          }
          if (item['feeKey'] == 'serviceFee') {
            this.serviceFee = item['fee'];
          }
          if (item['feeKey'] == 'freeShipping') {
            this.freeShipping = item['fee'];
          }
        });
      }).catch(e => {
        this.http_client('get', path, {})
          .then(res => {//console.log(res);
            Object.values(res).forEach(item => {
              if (item['feeKey'] == 'deliveryFee') {
                this.deliveryFee = item['fee'];
              }
              if (item['feeKey'] == 'serviceFee') {
                this.serviceFee = item['fee'];
              }
              if (item['feeKey'] == 'freeShipping') {
                this.freeShipping = item['fee'];
              }
            });
          }).catch(e => { console.log('httpClient_error', e); });
      });
  }

  Rmoney(m) {
    if (m == '清空' || (m == 0 && this.income == 0) || (this.income > 9999)) {
      this.money = '定額';
      this.income = 0;
    } else if (m == 'back') {
      this.income = Math.floor(parseInt(this.income) * 0.1);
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
    this.change = parseInt(this.income) - this.cartTotal;
  }


  bankCode
  accountNo
  bankURL
  bankQR
  remark
  changePay(acc) {
    this.payment = acc['account'];
    this.paymenType = acc['accounType'];
    if (this.paymenType == '現金') {
      this.change = 0;
    }
    this.accountNo = this.accountList[acc['account']]['accountNo'];
    this.bankURL = this.accountList[acc['account']]['bankURL'];
    this.bankQR = this.accountList[acc['account']]['bankQR'];
    this.bankCode = this.accountList[acc['account']]['bankCode'];
  }
  changeInvote(invote) {
    this.invote = invote;
  }



  async deleteCartItem(slidingItem, item, i) {
    delete this.cart_itemId[i];
    this.navStorage.setItem('itemList', this.cart_itemId).then(() => {
      slidingItem.close();
    });
  }


  checkMeal() {
    console.log(this.table);
    if (this.custAddress) {
      if (this.mealStyle == '內用') {
        if (this.table && this.table != '選擇桌號 / 排位取號') {
          this.checkPayment();
        } else {
          this.presentToast('選擇桌號 / 排位取號');
        }
      } else {
        if (this.table && this.table != '選擇桌號 / 排位取號') {
          //this.afDB.list(this.storeId + '/cart/' + this.storeId + '/other/table').remove();
        }
        this.checkPayment();
      }
    } else {
      this.presentToast('選擇客戶資料');
    }

  }

  checkPayment() {
    if (this.mealStyle) {
      if (this.payment) {
        this.sendOutAnOrder();

        /*if (this.invote == 'electronic') {
          if (this.electronicNumber) {
            this.sendOutAnOrder();
            this.updateDatetime();
          } else {
            this.presentToast('請輸入載具號碼');
          }
        } else {*/
        /*
                this.checkOrderkey().then(orderkey => {
                  this.orderkey = orderkey;
                  this.updateDatetime();
                  //=========================
                  var year = this.cart['date'].substring(0, 4);
                  var mon = this.cart['date'].substring(5, 7);
                  var day = this.cart['date'].substring(8, 10);
                  var delivery = 0;
                  var freeShipping = 0;
                  var serviceFee = 0;
                  this.formatDate(this.cart['date']);
                  if (this.mealStyle == '內用' && this.table == '選擇桌號') {
                    this.table = '未入座';
                  } else {
                    this.table = '';
                  }
                  if (this.mealStyle == '外送' && this.deliveryFeeChecked) {
                    delivery = 1;
                    if (this.freeShippingChecked) { freeShipping = 1; }
                  } else if (this.mealStyle == '內用' && this.serviceFeeChecked) {
                    serviceFee = 1;
                  } else { console.log(delivery, freeShipping, serviceFee); }
                  if (Object.values(this.custAddress).length) { } else { this.custAddress = '現場顧客'; }
                  this.setNumberPlate().then(numberPlate => {
                    var body: Object = {
                      'storeId': this.storeId,
                      'orderkey': this.orderkey,
                      'year': year,
                      'mon': year + '-' + mon,
                      'day': this.cart['date'],
                      'date': this.cart['date'],
                      'date_': moment(this.cart['date_']).format('YYYY-MM-DD'),
                      'time': this.cart['time'],
                      'mealStyle': this.mealStyle,
                      'numberPlate': numberPlate,
                      'status': 'new',
                      'payment': this.payment,
                      'identity': this.userId,
                      'invote': this.invote,
                      'electronicNumber': this.electronicNumber,
                      'orderRemarks': this.orderRemarks,
                      'tableNo': this.table,
                      'adults': this.adults,
                      'kids': this.kids,
                      'deliveryFee': delivery,
                      'freeShipping': freeShipping,
                      'serviceFee': serviceFee,
                      'subtotal': this.cartTotal,
                      'shopName': this.cart['shopName'],
                      'custKey': this.custAddress['custKey'],
                      'name': this.custAddress['name'],
                      'phone': this.custAddress['phone'],
                      'city': this.custAddress['city'],
                      'dist': this.custAddress['dist'],
                      'road': this.custAddress['road'],
                      'custRemark': this.custAddress['remark']
                    }; alert(JSON.stringify(body));
                  });
                  //=========================
                });*/
        //  }
      } else {
        this.presentToast('付款方式');
      }
    } else {
      this.presentToast('選擇用餐');
    }
  }

  checkOrderkey() {
    return new Promise<string>((resolve, reject) => {
      var path = this.url + '/orderList/checkKey/' + this.storeId + '/' + this.orderkey;
      this.http.get(path, {}, {})
        .then(res => {
          var data = Object.values(JSON.parse(res.data));
          if (data[0]['count(*)'] == 0) {
            resolve(this.orderkey);
          } else {
            resolve(moment().unix().toString());
          }
        }).catch(e => {
          resolve(moment().unix().toString());
        });
    });
  }

  async sendOutAnOrder() {
    var stores = this.cart;
    const alert = await this.alertController.create({
      header: '送出訂單？',
      buttons: [
        {
          text: '取消', role: 'cancel', cssClass: 'secondary', handler: () => { console.log('Confirm Cancel'); }
        }, {
          text: '確定', handler: data => {
            var year = this.cart['date'].substring(0, 4);
            var mon = this.cart['date'].substring(5, 7);
            var day = this.cart['date'].substring(8, 10);
            var delivery = 0;
            var freeShipping = 0;
            var serviceFee = 0;
            this.formatDate(this.cart['date']);
            if (this.mealStyle == '內用' && this.table == '選擇桌號') {
              this.table = '未入座';
            } else {
              this.table = '';
            }
            if (this.mealStyle == '外送' && this.deliveryFeeChecked) {
              delivery = 1;
              if (this.freeShippingChecked) { freeShipping = 1; }
            } else if (this.mealStyle == '內用' && this.serviceFeeChecked) {
              serviceFee = 1;
            } else { console.log(delivery, freeShipping, serviceFee); }
            if (this.invote == 'electronic') { stores['other']['electronicNumber'] = this.electronicNumber; }
            if (Object.values(this.custAddress).length) { } else { this.custAddress = '現場顧客'; }
            this.setNumberPlate().then(numberPlate => {
              var body: Object = {
                'storeId': this.storeId,
                'orderkey': this.orderkey,
                'year': year,
                'mon': year + '-' + mon,
                'day': this.cart['date'],
                'date': this.cart['date'],
                'date_': moment(this.cart['date_']).format('YYYY-MM-DD'),
                'time': this.cart['time'],
                'mealStyle': this.mealStyle,
                'numberPlate': numberPlate,
                'status': 'new',
                'payment': this.payment,
                'identity': this.userId,
                'invote': this.invote,
                'electronicNumber': this.electronicNumber,
                'orderRemarks': this.orderRemarks,
                'tableNo': this.table,
                'adults': this.adults,
                'kids': this.kids,
                'deliveryFee': delivery,
                'freeShipping': freeShipping,
                'serviceFee': serviceFee,
                'subtotal': this.cartTotal,
                'shopName': this.cart['shopName'],
                'custKey': this.custAddress['custKey'],
                'name': this.custAddress['name'],
                'phone': this.custAddress['phone'],
                'city': this.custAddress['city'],
                'dist': this.custAddress['dist'],
                'road': this.custAddress['road'],
                'custRemark': this.custAddress['remark']
              };
              var path = this.url + '/orderList';

              var headers = { 'Content-Type': 'application/x-www-form-urlencoded', 'charset': 'utf-8' };
              this.http.post(path, body, headers)
                .then(res => {
                  this.presentToast('成功送出訂單');
                  //======================================================
                  this.checkLogin().then(setDB => {//已登入
                    var data = Object.values(JSON.parse(res.data));
                    var path = this.url + '/cart/' + this.userId + '/' + this.orderkey;
                    this.http.delete(path, {}, headers)
                      .then(res => {
                        var data = Object.values(JSON.parse(res.data));
                        console.log('removeCart');
                        this.router.navigateByUrl('/tabs/(orderList:orderList)');
                      }).catch(e => {
                        //this.presentToast('已登入，http_post_error' + JSON.stringify(e));
                      });
                  }).catch(setNav => {//未登入
                    //===================itemList post store > DB===================================
                    this.navStorage.getItem('itemList').then(itemList => {
                      for (let i = 0; i < Object.values(itemList).length; i++) {
                        const item = Object.values(itemList)[i];
                        var path = this.url + '/itemList';
                        console.log(item);
                        var body: Object = item;
                        this.setToDB(path, body).then(() => {
                          i++;
                          if (i == Object.values(itemList).length) { this.presentToast('itemList成功') }
                        });
                      }
                    }).then(res => {
                      console.log('removeCart');
                      var date = moment(this.cart['date'] + 'T' + this.cart['time']).format('YYYYMMDD');
                      //  this.presentToast('getItem_orderDetail_' + JSON.stringify(data));
                      this.navStorage.remove('cart');
                      //this.navStorage.remove('nowUser');
                      //this.navStorage.remove('itemList');
                      // this.navStorage.remove('custAddress');
                      // this.nowUser['status'] = 'logout';
                      // this.navStorage.setItem('nowUser', this.nowUser);
                      this.router.navigateByUrl('/orderDetails/' + this.orderkey);
                    });
                  });
                }).catch(e => {
                  this.http_client('post', path, body)
                    .then(res => {
                      this.presentToast('成功送出訂單');
                      this.navStorage.getItem('itemList').then(itemList => {
                        for (let i = 0; i < Object.values(itemList).length; i++) {
                          const item = Object.values(itemList)[i];
                          var path = this.url + '/itemList';
                          console.log(item);
                          var body: Object = item;
                          this.setToDB(path, body).then(() => {
                            i++;
                            if (i == Object.values(itemList).length) { this.presentToast('itemList成功') }
                          });
                        }
                      }).then(res => {
                        console.log('removeCart');
                        var date = moment(this.cart['date'] + 'T' + this.cart['time']).format('YYYYMMDD');
                        //this.presentToast('成功送出訂單_checkOrderDetail');
                        //  this.presentToast('getItem_orderDetail_' + JSON.stringify(data));
                        this.navStorage.remove('cart');
                        //this.navStorage.remove('nowUser');
                        //this.navStorage.remove('itemList');
                        // this.navStorage.remove('custAddress');
                        // this.nowUser['status'] = 'logout';
                        // this.navStorage.setItem('nowUser', this.nowUser);
                        this.router.navigateByUrl('/orderDetails/' + this.orderkey);
                      });
                      this.presentToast('orderList_post_error' + JSON.stringify(e));
                    });
                });
            });
          }
        }
      ]
    });
    await alert.present();
  }

  checkOrderDetail() {
    return new Promise<object>((resolve, reject) => {
      this.navStorage.getItem('orderDetails').then(data => {
        resolve(data);
      }, error => {
        reject(error);
      })
    });
  }


  setToDB(path, body) {
    return new Promise<any>((resolve, rejects) => {
      var headers = { 'Content-Type': 'application/x-www-form-urlencoded', 'charset': 'utf-8' };
      this.http.post(path, body, headers)
        .then(res => {
          resolve();
          var data = Object.values(JSON.parse(res.data));
        }).catch(e => {
          this.http_client('post', path, body)
            .then(res => {
              resolve();
            }).catch(e => { console.log('httpClient_error', e); });
        });
    });
  }

  setNumberPlate() {
    return new Promise<string>((resolve, reject) => {
      var path = this.url + '/orderList/num/' + this.storeId + '/' + this.cart['date_'];
      this.http.get(path, {}, {})
        .then(res => {
          var data = Object.values(JSON.parse(res.data));
          var numberPlate: string = this.formatNumberPlate(data[0]['count(*)'] + 1);
          console.log('numberPlate', numberPlate);
          resolve(numberPlate);
        }).catch(e => {
          this.http_client('get', path, {})
            .then(res => {
              var numberPlate: string = this.formatNumberPlate(res[0]['count(*)'] + 1);
              console.log('numberPlate', numberPlate);
              resolve(numberPlate);
            }).catch(e => {
              console.log('httpClient_error', e);
            });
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


  //============================table===============================

  presentTable() {
    if (this.tableCard) {
      this.tableCard = false;
      console.log('關掉card');
    } else {
      if (!this.chooseItem) { this.chooseItem = '排位取號'; }
      this.tableCard = true;
      this.getTable();
      console.log('打開card');
    }
  }

  getTable() {
    var item;
    var table //= this.afDB.database.ref(this.storeId + '/setting/table');
    table.once('value', function (snapshot) {
      item = snapshot.val();// console.log('/setting/table', item);
    }).then(e => {
      if (item) {
        this.tableClassList = item['tableClass']; //console.log('tableClass', item['tableClass']);
        this.nameList = Object.keys(item['tableClass']); //console.log('nameList', this.nameList);
      } else {
        this.tableClassList = false;
        this.nameList = [];
      }
    });
  }

  chooseTable(item) {
    this.chooseItem = item;
    console.log(item);
  }
  selectTable() {
    this.table = this.chooseItem;
    var DBcart_store = this.storeId + '/cart/' + this.userId + '/other';
    //   this.afDB.list(DBcart_store).set('table', this.table);
    this.presentTable();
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
            //   this.afDB.list(this.storeId + '/setting/table/tableClass/' + oldTableClass).remove();
            //      this.afDB.list(this.storeId + '/setting/table/tableItem/' + oldTableClass).remove();
            this.tableUpdate = true;
            this.getTable();
            this.ionViewWillEnter(); console.log('deleteTable', this.tableUpdate);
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
      //inputs: [{ name: 'tableClass', type: 'text', placeholder: '座位區命名', value: 'a' }, { name: 'startNumber', type: 'tel', placeholder: '起始編號', value: '1' }, { name: 'endNumber', type: 'tel', placeholder: '結束編號', value: '3' }],
      buttons: [
        {
          text: '取消', role: 'cancel', cssClass: 'secondary', handler: () => { console.log('Confirm Cancel'); }
        }, {
          text: '確定', handler: data => {
            this.getTable();
            if (!data.tableClass || !data.endNumber || !data.startNumber) {
              if (!data.tableClass) { this.presentToast('區域未命名'); }
              if (!data.startNumber) { this.presentToast('未輸入起始值'); }
              if (!data.endNumber) { this.presentToast('未輸入結束值'); }
              //    this.afDB.list('').set(data.tableClass, undefined);
            } else {
              var validaTable = this.nameList.some(item => { return item == data.tableClass; });
              console.log('validaTable', validaTable, 'nameList', this.nameList);
              if (validaTable) {
                this.presentToast('區域名稱已存在');
                //   this.afDB.list('').set(data.tableClass, undefined);
              } else {
                var startNumber = parseInt(data.startNumber);
                var endNumber = parseInt(data.endNumber);
                if (startNumber > endNumber) {
                  var tmp = startNumber; startNumber = endNumber; endNumber = tmp;
                } else {
                  var tableList = {};
                  var createTime = moment().format('YYYYMMDDHHmmss');
                  for (var i = startNumber; i <= endNumber; i++) {
                    var time = parseInt(createTime) + i;
                    var tableNumber = data.tableClass + i; console.log(tableNumber);
                    tableList[tableNumber] = {
                      'tableClass': data.tableClass,
                      'table': tableNumber,
                      'createTime': time
                    };
                  }
                  /*     this.afDB.list(this.storeId + '/setting/table/tableClass').update(data.tableClass, {
                         'tableList': tableList,
                         'className': data.tableClass,
                         'createTime': parseInt(createTime)
                       });*/
                  this.tableUpdate = true;
                  this.ionViewWillEnter(); console.log('addTable');
                }
              }
            }
          }
        }
      ]
    });
    await alert.present();
  }
  //================================================================



  //============================datetime====================================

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
      columns: [
        { name: 'space', options: [{ text: '', value: '' }] }, { name: 'mons', options: mon }, { name: 'days', options: day, selectedIndex: parseInt(now.format('DD')) - 1 }, { name: 'hours', options: hour, selectedIndex: parseInt(now.format('HH')) - 8 },
        { name: 'space', options: [{ text: ':', value: '' }] }, { name: 'mins', options: min }, { name: 'space', options: [{ text: '', value: '' }] }
      ], buttons: [{
        text: '取消', handler: () => {
          this.showDate = '立即出餐';
          var nowDate = moment().format('YYYY-MM-DDTHH:mm:ss');
          this.setDateTime(nowDate);
        }
      }, {
        text: '確定', handler: data => {
          var nowTime = moment().format('YYYYMMDDHHmmss');// console.log(parseInt(nowDate.substring(0, 4) + data.mons.value + data.days.value + data.hours.value + data.mins.value));

          if (parseInt(nowTime.substring(0, 4) + data.mons.value + data.days.value + data.hours.value + data.mins.value) < parseInt(nowTime.substring(0, 12))) {
            this.presentToast('時間已過，更改為「立即出餐」');
            this.showDate = '立即出餐';
            this.setDateTime(nowTime);
          } else {
            this.showDate = data.mons.value + '月' + data.days.value + '日 , ' + data.hours.value + ':' + data.mins.value;
            this.setDateTime(nowTime.substring(0, 4) + data.mons.value + data.days.value + data.hours.value + data.mins.value);
            console.log('預訂取餐');
            this.presentToast('預訂取餐');
          }
          this.ngOnInit();
        }
      }]
    });
    await picker.present();
  }

  updateDatetime() {
    //alert('updateDatetime' + '＿cart＿' + JSON.stringify(this.cart));
    var cart = this.cart;

    //alert('this.cart' + Boolean(this.cart['date']));

    if (this.cart['date']) {
      var day: string = cart['date'];
      var time: string = cart['time'];
    } else {
      var day = moment().format('YYYYMMDD');
      var time = moment().format('HHmmss');
    }
    var nowTime = moment().format('YYYYMMDDHHmmss');
    //alert(moment(day + 'T' + time).format('YYYYMMDDHHmmss') + (parseInt(moment(day + 'T' + time).format('YYYYMMDDHHmmss')) <= parseInt(nowTime)) + nowTime);
    if (parseInt(moment(day + 'T' + time).format('YYYYMMDDHHmmss')) <= parseInt(nowTime)) {
      if (this.showDate != '立即出餐') {
        this.presentToast('updateDatetime,時間已過，更改為「立即出餐」');
      }
      this.showDate = '立即出餐';
      this.setDateTime(nowTime);
    } else {
      var updateDay = moment(day + 'T' + time);
      this.showDate = updateDay.format('MM') + '月' + updateDay.format('DD') + '日 ,' + updateDay.format('HH') + ':' + updateDay.format('mm');
      //alert('updateDatetime,預訂取餐' + updateDay.format('YYYY/MM/DD'));
    }
  }
  formatDate(date: string) {
    //2021 04 27 14 11 28 //moment("2014-02-27T10:00:00");
    var newDate = date.substring(0, 4) + '-' + date.substring(4, 6) + '-' + date.substring(6, 8) + 'T' + date.substring(8, 10) + ':' + date.substring(10, 12) + ':' + date.substring(12);
    return newDate;
  }


  setDateTime(nowDate) {
    var dateTime = this.formatDate(nowDate);
    console.log('setDateTime_cart', this.cart);

    this.cart['date'] = moment(dateTime).format('YYYY-MM-DD');
    this.cart['date_'] = moment(dateTime).format('YYYY-MM-DD');
    this.cart['time'] = moment(dateTime).format('HH:mm:ss');
    console.log('setDateTime_cart', this.cart);

  }


  //================================================================

  async presentToast(message) {
    const toast = await this.toastController.create({
      position: 'middle',  //default:"bottom" | "middle" | "top"
      message: message,
      duration: 10000,
      cssClass: 'toastBlack'
    });
    toast.present();
  }

  /*
    ionBackdropTap(e) {
      this.payCard = false;
    }
  */
  addBank() {
    // this.payCard = false;
    this.router.navigateByUrl('/addBank/income/checkOut');
  }

  goToAddressList() {
    this.checkLogin().then(setDB => {//已登入
      //alert(''goToAddressList已登入');

      var path = this.url + '/cart/' + this.userId + '/' + this.orderkey;
      var headers = { 'Content-Type': 'application/x-www-form-urlencoded', 'charset': 'utf-8' };
      this.http.patch(path, { mealStyle: this.mealStyle }, headers)
        .then(res => {
          var data = Object.values(JSON.parse(res.data));
          this.router.navigateByUrl('/addressList');
        }).catch(e => {
          this.http_client('patch', path, { mealStyle: this.mealStyle })
            .then(res => {
              this.router.navigateByUrl('/addressList');
            }).catch(e => { console.log('httpClient_error', e); });
        });
    }).catch(setNav => {//未登入
      //alert(''goToAddressList未登入');
      this.navStorage.getItem('cart').then(data => {
        //alert(''getItem_cart' + JSON.stringify(data));
        this.navStorage.setItem('cart', {
          'storeId': data['storeId'],
          'orderkey': data['orderkey'],
          'identity': data['identity'],
          'shopName': data['shopName'],
          'mealStyle': this.mealStyle,
          'date': data['date'],
          'date_': data['date_'],
          'time': data['time']
        }).then(() => {
          this.router.navigateByUrl('/addressList');
        });
      });
    });
  }
  goToMenu() {
    console.log('goTo Menu');
    this.router.navigateByUrl('/showMenu/' + this.storeId);

  }
  goBack() {
    this.navCtrl.goBack();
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


  //========================================================================================

  printOrder(numberPlate, id) {
    console.log('printOrder', id);
    var http = require('http');
    var qs = require('querystring');
    var crypto = require('crypto');

    var USER = "asd456680@gmail.com";//必填，飞鹅云 www.feieyun.cn后台注册的账号名
    var UKEY = "qa5xND2j3afQJ45X";//必填，飞鹅云后台注册账号后生成的UKEY
    var HOST = "api.feieyun.cn";     //域名
    var PORT = "80";		         //端口
    var PATH = "/Api/Open/";         //接口路径
    var sn1 = '930553237';
    var key1 = 'hnjnsx9w';
    var remark1 = 'new';
    var carnum1 = '';


    if (id['address']) {
      var custDetail = id['address']['name'] + " " + id['address']['phone'] + "<BR>";
      var custAddress = id['address']['address']['city'] + id['address']['address']['dist'] + id['address']['address']['road'] + "<BR>";
    } else {
      var custDetail = " " + "<BR>";
      var custAddress = id['other']['status'] + "<BR>";
    }
    var itemDetail = "";
    Object.values(id['itemId']).forEach(item => {
      itemDetail += " " + item['itemName'] + " x" + item['quan'] + " $" + item['price'] + "(" + item['specName'] + ")<BR>";
    });
    if (id['other']['serviceFee']) { var serviceFee: string = id['other']['serviceFee']; } else { var serviceFee = "0"; }
    if (id['other']['deliveryFee']) { var deliveryFee: string = id['other']['deliveryFee']; } else { var deliveryFee = "0"; }

    if (id['other']['invote'] == 'paper') {
      var invote = "已開立紙本電子發票" + "<BR>";
    } else {
      var invote = "載具 /" + id['other']['electronicNumber'] + "<BR>";
    }


    var snlist = sn1 + '#' + key1 + '#' + remark1 + '#' + carnum1;
    var sn = sn1;
    var orderInfo;
    orderInfo = "<CB>" + numberPlate + id['other']['mealStyle'] + "</CB><BR>";
    orderInfo += "-------------------------------<BR>";
    orderInfo += "訂單狀態：" + id['other']['status'] + "<BR>";
    orderInfo += "出餐時間：" + id['date_'] + " " + id['time'] + "<BR>";
    orderInfo += "客戶資訊：" + custDetail;
    orderInfo += "收餐地址：" + custAddress;
    orderInfo += "訂單明細：<BR>";
    orderInfo += itemDetail;
    orderInfo += "服務費  $" + serviceFee + "<BR>";
    orderInfo += "外送費  $" + deliveryFee + "<BR>";
    orderInfo += "小計    $" + id['other']['subtotal'] + "<BR>";
    orderInfo += "________________________________<BR>";
    orderInfo += "訂單訊息：" + id['other']['orderRemarks'] + "<BR>";
    orderInfo += "付款方式：" + id['other']['payment'] + "<BR>";
    orderInfo += "發票開立：" + invote;
    orderInfo += "<QR>http://www.freeshops.co/tabs/(shopList:shopList)</QR>";//把二维码字符串用标签套上即可自动生成二维码
    var STIME = Math.floor(new Date().getTime() / 1000);//请求时间,当前时间的秒数
    var post_data = {
      user: USER,//账号
      stime: STIME,//当前时间的秒数，请求时间
      sig: signature(STIME),//签名
      apiname: "Open_printMsg",//不需要修改
      sn: sn,//打印机编号
      content: orderInfo,//打印内容
      times: "1",//打印联数,默认为1
      debug: 1
    };
    console.log(STIME, signature(STIME));

    var content = qs.stringify(post_data);
    var options = {
      hostname: HOST,
      port: 80,
      path: PATH,
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8'
      }
    };
    var req = http.request(options, function (res) {
      res.setEncoding('utf-8');
      res.on('data', function (response) { alert(response); })
    });
    req.on('error', function (e) { alert(e); });
    req.write(content);
    req.end();

    function signature(STIME) {
      return crypto.createHash('sha1').update(USER + UKEY + STIME).digest('hex');//获取签名
    }
  }
  /*
 
  ionViewWillLeave() {
    console.log('ionViewWillLeave');
  }
  ionViewDidLeave() {
    console.log('ionViewDidLeave');
  }
  ionViewWillUnload() {
    console.log('ionViewWillUnload');
  }*/
  /*
    async chooseMember() {
      const alert = await this.alertController.create({
        header: '輸入訂位人數',
        inputs: [
          { name: 'adults', type: 'tel', placeholder: '大人' },
          { name: 'kids', type: 'tel', placeholder: '小孩' },
        ],
        buttons: [
          {
            text: '取消', role: 'cancel', cssClass: 'secondary',
            handler: () => { console.log('Confirm Cancel'); }
          }, {
            text: '確定',
            handler: data => {
              var DBcart_store = this.storeId + '/cart/' + this.storeId;
              this.afDB.list(DBcart_store + '/other/member').set('adults', data['adults']);
              if (!data['kids']) {
                data['kids'] = 0;
              }
              this.afDB.list(DBcart_store + '/other/member').set('kids', data['kids']);
              this.adults = data['adults'];
              this.kids = data['kids'];
            }
          }
        ]
      });
      await alert.present();
    }
    */


}
