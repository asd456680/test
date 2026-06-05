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
import 'rxjs/add/operator/map'
import { ChangeDetectorRef } from '@angular/core'
import { format, resolve } from 'url';
import { rejects } from 'assert';
import { Platform } from '@ionic/angular';


import * as ClipboardJS from 'clipboard/dist/clipboard.min.js';
import { InAppBrowser } from '@ionic-native/in-app-browser/ngx';
import * as CryptoJS from 'crypto-js';



@Component({
  selector: 'app-check-out-store',
  templateUrl: './check-out-store.page.html',
  styleUrls: ['./check-out-store.page.scss'],
})
export class CheckOutStorePage implements OnInit {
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
  showDate = '選擇出餐時間';
  timeButton = '儘快出餐';

  nowUser = {};
  url = environment.apiUrl;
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
  //============mealStyle==============
  mealStyle = '自取';
  dateTime;

  delivery = true;
  stayIn = true;
  takeOut = true;
  serviceFeeChecked = false;
  deliveryFeeChecked = false;
  freeShippingChecked = false;
  serviceFee;
  deliveryFee;
  freeShipping;

  deliCustSetting: boolean;

  //============address==============
  cust;
  custKey;
  phone;
  name = '現場顧客';
  city;
  dist;
  road = '';

  Rd;
  Ln;
  Aly;
  No;
  No2;
  Floor;
  Floor2;
  custRemark;
  //===============================

  //============invote==============

  invote = "none";
  electronicNumber = '';
  openInvote: Boolean = true;
  orderRemarks = '';

  //============table==============

  tableCard = false;
  table = '選擇桌號';
  chooseItem;
  tableClassList = {};
  nameList = [];
  tableUpdate = false;
  adults = 0;
  kids = 0;
  //===============================
  payCard = false;


  constructor(private localNotifications: LocalNotifications,
    public alertController: AlertController, public toastController: ToastController,
    public navCtrl: NavController, private router: Router, private route: ActivatedRoute,
    public actionSheetController: ActionSheetController, private picker: PickerController,
    private navStorage: NativeStorage,
    private http: HTTP, private httpClient: HttpClient, public loading: LoadingController,
    private platform: Platform, private changeRef: ChangeDetectorRef// this.changeRef.detectChanges();
    , private iab: InAppBrowser) { }

  ngOnInit() { console.log('ngOnInit'); }
  ionViewDidEnter() { console.log('ionViewDidEnter'); }
  ionViewWillLeave() {
    this.tableCard = false;
    this.nowUser['lastPage'] = 'checkOut';
    this.identity = 'client';
    this.navStorage.setItem('nowUser', this.nowUser);
    if (this.phone) {
      this.saveAddress();
    }

    console.log('ionViewWillLeave' + this.nowUser);
  }
  ionViewDidLeave() { console.log('ionViewDidLeave'); }
  ngOnDestroy() { console.log('ngOnDestroy'); }


  checkLogin() {
    return new Promise<object>((resolve, reject) => {
      this.platform.ready().then(() => {
        //alert('checkLogin > itemList> error');
        //   resolve();
        this.navStorage.getItem('shopInfo')
          .then(data => {//已登入
            //alert('checkLogin_nowUser' + JSON.stringify(data));
            this.nowUser['status'] = 'logged_in';
            resolve(data);
          }, error => { //無資料
            //alert('checkLogin > nowUser> error無資料');
            this.nowUser['status'] = 'noData';
            reject(); //  this.goToLogin(); 
          });
      });
    });
  }
  ionViewWillEnter() {
    console.log('ionViewWillEnter');
    this.checkLogin()
      .then(data => {//alert('ionViewWillEnter__nowUser' > JSON.stringify(data));
        this.nowUser = data;
        this.identity = 'client';
        this.userId = data['nowUser'];
        this.storeId = data['storeId'];
        this.status = data['status'];
        this.shopName = data['shopName'];
        //============================================
        this.initData();
        //============================================
      }).catch(error => {


        /* 
        this.storeId = 'x01f5l4t';//'gua1jccp';//x01f5l4t
        this.orderkey = 'm52c1yl+zxm88apb';//kx+p44ss';//1693819971379';//1eo5gec3';
        this.userId = 'x01f5l4t';//myz055ur';
        // this.phone='0000';this.city='台北市';this.dist='信義區';this.Rd='2345678654321'
        // this.mealStyle='外送';this.No2='23456789098765432345678987654234565432345654321'
        this.initData();

        // this.userId = 'x01f5l4t';
        // this.storeId = 'x01f5l4t';
        // this.orderkey = 'v0xocimc';
        // this.initData();
        //       */ alert('請關閉視窗，重新下單'); this.router.navigateByUrl('/login')

        //this.goToMenu();
      });
  }
  writeName(name) {
    if (this.name) { this.name += name; } else { this.presentToast('請先輸入姓氏'); }
  }
  uuid() {
    // function _uuid() {
    //   return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) { var r = Math.random() * 16 | 0, v = c == 'x' ? r : r & 0x3 | 0x8; return v.toString(16); });
    // }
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
  linepay() {
    // TODO: LINE Pay 金鑰已暫時移除，前端不應持有 channelSecret，請改由後端 /linepay/request 代為簽章
    let channelId = ''
    let key = '';
    let nonce = this.uuid();
    let request = '/v3/payments/request'

    let body = {
      amount: 500,
      currency: 'TWD',
      orderId: moment().unix().toString(),
      packages: [
        {
          id: "20210921003",
          amount: 500,
          products: [
            {
              name: "買不起的iphone13pro",
              quantity: 1,
              price: 500
            }
          ]
        }
      ],
      redirectUrls: {
        confirmUrl: `http://localhost:8080/checkOut_store?nonce=${nonce}`,
        cancelUrl: "http://localhost:8080/cs/xinyitogo"
      },
      options: {
        payment: {
          capture: true
        }
      }
    }

    let encrypt = CryptoJS.HmacSHA256(key + request + JSON.stringify(body) + nonce, key)
    let hmacBase64 = CryptoJS.enc.Base64.stringify(encrypt)
    var option = {
      headers: new HttpHeaders({
        'Content-Type': 'application/json',
        'X-LINE-ChannelId': channelId,
        'X-LINE-Authorization-Nonce': nonce,
        'X-LINE-Authorization': hmacBase64
      })
    };
    this.navStorage.setItem("nonce", option);
    var proxy = 'https://cors-anywhere.herokuapp.com/';
    let production = "https://api-pay.line.me";
    let sandbox = 'https://sandbox-api-pay.line.me';

    this.httpClient.post(`${proxy}${sandbox}${request}`, body, option)
      .subscribe(res => {
        //resolve(res);
        console.log(res);
        // this.iab.create(res['info']['paymentUrl']['web'])

        window.open(res['info']['paymentUrl']['web'])

      });
  }
  confirm() {

    let transactionId = '';
    let nonce = '';
    this.route.queryParams.subscribe(params => {
      console.log(params); // { brand: "bmw" }
      transactionId = params.transactionId;
      let nonce = this.uuid();
      // nonce = params.nonce;
      let proxy = 'https://cors-anywhere.herokuapp.com/';
      let production = "https://api-pay.line.me";
      let sandbox = 'https://sandbox-api-pay.line.me';
      // TODO: LINE Pay 金鑰已暫時移除，confirm 流程改用後端 /linepay/confirm/:transactionId
      let channelId = ''
      let key = '';

      let confirm = `/v3/payments/${transactionId}/confirm`;
      let confirmbody = { "amount": 500, "currency": "TWD" };
      console.log(confirmbody, option)

      let encrypt = CryptoJS.HmacSHA256(key + confirm + JSON.stringify(confirmbody) + nonce, key)
      let hmacBase64 = CryptoJS.enc.Base64.stringify(encrypt)
      var option = {
        headers: new HttpHeaders({
          'Content-Type': 'application/json',
          'X-LINE-ChannelId': channelId,
          'X-LINE-Authorization-Nonce': nonce,
          'X-LINE-Authorization': hmacBase64
        })
      };
      this.httpClient.post(`${proxy}${sandbox}${confirm}`, confirmbody, option)
        .subscribe(res => {
          console.log(res);
        }, error => {
          // reject(error);
          console.log('httpClient_error', error);
        });
    });

  }

  initData() {
    this.getCart().then(v => {
      this.changeRef.detectChanges();
      this.getShopInfo();
      this.getAccount();
      this.getFee();
    }).catch(e => {//alert(''initData>getCart_catch');
      this.presentToast('無資料');
      //this.goToMenu();
      //this.router.navigateByUrl('/cs/store111'); //+ this.storeId); console.log('goToLogin');
    });
  }
  async patchItem(item, i) {
    const alert = await this.alertController.create({
      header: '修改「' + item['prodName'] + '」單價',
      inputs: [
        { name: 'newPrice', type: 'tel', placeholder: item['price'], value: item['price'] }
      ],
      buttons: [
        {
          text: '取消', role: 'cancel', cssClass: 'secondary', handler: () => {
            console.log('Confirm Cancel');
            console.log(this.cart_itemId, i);
            console.log(this.cart_itemId[i]);

          }
        }, {
          text: '確定', handler: data => {
            this.fetchURL('patch', this.url + '/itemList/' + this.storeId + '/' + item['itemKey'], { price: data.newPrice })
              .then(res => {
                let oldPrice = this.cart_itemId[i]['price'];
                this.cart_itemId[i]['price'] = data.newPrice;
                // this.sumUpTotal();
                let diff = oldPrice - data.newPrice;
                let cartTotal = this.cartTotal;
                this.cartTotal = cartTotal - (diff * item['quan']);
                // console.log(oldPrice, (data.newPrice * item['quan']))
                // console.log(cartTotal, diff)
                this.changeRef.detectChanges();
                // var data = res[0];
              }).catch(e => { });//});
          }
        }
      ]
    });
    await alert.present();
  }

  async patchOrder() {
    const alert = await this.alertController.create({
      header: '修改小計',
      inputs: [
        { name: 'newPrice', type: 'tel', placeholder: (this.cartTotal).toString(), value: (this.cartTotal).toString() }
      ],
      buttons: [
        {
          text: '取消', role: 'cancel', cssClass: 'secondary', handler: () => {
            console.log('Confirm Cancel');
          }
        }, {
          text: '確定', handler: data => {
            this.cartTotal = data['newPrice'];
            this.changeRef.detectChanges();
          }
        }
      ]
    });
    await alert.present();
  }

  getShopInfo() {// return new Promise<object>((resolve, reject) => {
    this.fetchURL('get', this.url + '/shopInfo/3/' + this.storeId, {})
      .then(res => {
        var data = res[0];
        this.delivery = data['openDelivery'];
        this.stayIn = data['openStayIn'];
        this.takeOut = data['openTakeOut'];
        this.deliCustSetting = data['deliCustSetting'];
        //resolve(data);
      }).catch(e => { });//});
  }

  getCart() {
    return new Promise<void>((resolve, reject) => {
      console.log('getCart_', this.storeId, this.userId, this.orderkey);//alert('/cart/count/' + this.userId);
      var path = this.url + '/cart/count/' + this.userId;
      this.fetchURL('get', path, {})
        .then(res => {
          var data = res[0];
          if (data['count(*)'] == 0) {
            reject();
          } else {
            this.fetchURL('get', this.url + '/cart/' + this.userId, {})
              .then(res => {//alert(JSON.stringify(res));
                var data = res[0];
                this.orderkey = data['orderkey'];
                //this.mealStyle = data['mealStyle'];
                //this.table = data['tableNo'];
                this.cart = data; console.log('cart', this.cart);
                if (data['date']) { this.updateDatetime(); }
                this.getCustAddress(data['custKey']);
                this.getItemList();
                resolve();
              }).catch(e => { reject(); });
          }
        }).catch(e => { this.presentToast('請更換網路連線後，重新下單') });
    });
  }

  getItemList() {
    var path = this.url + '/itemList/order/' + this.storeId + '/' + this.orderkey;
    this.fetchURL('get', path, {})
      .then(data => {
        this.cart_itemId = data;
        console.log(this.cart_itemId);
        this.cartTotal = 0; this.DB_cartTotal = 0;// var cartTotal = 0;
        for (const key in this.cart_itemId) {
          const itemId = this.cart_itemId[key];
          if (itemId['price'] > 0) {
            this.cartTotal += itemId['price'] * itemId['quan'];
            this.DB_cartTotal += itemId['price'] * itemId['quan'];
          } else {
            this.cartTotal += itemId['price'] * itemId['quan'];
            this.DB_cartTotal += itemId['price'] * itemId['quan'];
          }
        }
        //this.DB_cartTotal = this.cartTotal;
        this.sumUpTotal();
      }).catch(e => {
        this.cart_itemId = undefined;
        this.cartTotal = 0;
        this.DB_cartTotal = 0;
      });
  }

  getCustAddress(custKey) {
    this.phone = this.cart['phone'] || '';
    this.name = this.cart['name'] || '';
    this.city = this.cart['city'] || '';
    this.dist = this.cart['dist'] || '';
    this.Rd = this.cart['Rd'] || '';
    this.Ln = this.cart['Ln'] || '';
    this.Aly = this.cart['Aly'] || '';
    this.No = this.cart['No'] || '';
    this.No2 = this.cart['No2'] || '';
    this.Floor = this.cart['Floor'] || '';
    this.custRemark = this.cart['custRemark'] || '';

    if (this.mealStyle === '外送') {
      if (this.Rd) {
        let addressParts = [];
        if (this.Ln && this.Ln !== '0') { addressParts.push(this.Ln + '巷'); }
        if (this.Aly && this.Aly !== '0') { addressParts.push(this.Aly + '弄'); }
        addressParts.push(this.No + '號');
        if (this.No2 && this.No2 !== '0') { addressParts.push('之' + this.No2); }

        this.road = this.Rd + addressParts.join('');
      } else {
        this.road = '';
        this.presentToast('輸入外送地址');
      }
    } else {
      this.road = '';
    }

    if (this.road && this.road === 'NaN號') {
      this.road = '';
    }
    console.log('road', this.road, Boolean(this.road));
  }


  report = {};
  getAccount() {
    var path = this.url + '/accountList/' + this.storeId;
    this.fetchURL('get', path, {})
      .then(data => {
        this.accountList = {};
        for (const key in data) {
          var account = data[key];
          if (account['accounType'] != '員工代付') { this.accountList[account['account']] = account; }
          this.report[account['account']] = account['accounType'];
        }
        // console.log(this.payment)
        console.log('accountList', this.accountList, 'report', this.report);
        //this.payment = Object.values(this.accountList)[0]['account'];
        for (const key in this.orderByTime(this.accountList)) {
          var account = this.orderByTime(this.accountList)[key];
          // console.log(Boolean(this.payment), this.payment, Boolean(account['showInCheckOut']))
          if (this.payment) { } else { if (account['showInCheckOut']) { this.payment = account['account'] } }
        }
        //  console.log(this.payment)
        //  console.log('accountList', this.accountList, 'report', this.report);
      }).catch(e => { console.log(e) });
  }

  writeCustRemark(newRemark) {
    this.custRemark = newRemark;
  }
  //============================ship===============================
  shipCard = false;
  shipping = '';
  presentShip() {
    if (this.shipCard) {
      if (this.deliCustSetting) {
        if (Object.values(this.feeBag).length) {
          this.shipCard = false;
          console.log('關掉card');
        } else {
          this.presentToast('請選擇運費')
        }
      } else {
        this.shipCard = false;
        console.log('關掉card');
      }
    } else {
      this.shipCard = true;
      console.log('打開card');
    }
    // console.log(this.fee, Object.values(this.fee).length)
  }
  feeBag = {};
  selectFee(feeItem) {
    this.feeBag = feeItem;
    this.deliveryFee = feeItem['fee'];
    this.freeShippingChecked = false;
    console.log(this.feeBag, this.deliveryFee, feeItem['fee']);
    this.sumUpTotal();
  }

  setDeli;
  showDeli;
  fee = {};
  ship = {};
  getFee() {
    var path = this.url + '/fee/' + this.storeId;
    this.fetchURL('get', path, {})
      .then(res => {
        console.log(res);
        for (const key in res) {
          const item = res[key];
          if (item['feeKey'].includes(this.storeId)) {
            this.ship[item['feeKey']] = item;
          } else {
            this.fee[item['feeKey']] = item;
            if (item['feeKey'] == 'deliveryFee') {
              if (Object.values(this.feeBag).length) {
                this.deliveryFee = parseInt(this.feeBag['fee']);
              } else {
                this.deliveryFee = item['fee'];
              }
            }
            if (item['feeKey'] == 'serviceFee') {
              this.serviceFee = item['fee'];
            }
            if (item['feeKey'] == 'freeShipping') {
              this.setDeli = item['freeShippingConditions'];
              this.freeShipping = item['fee'];
            }
          }
        } this.showDeli = this.setDeli.split('\n');
      }).catch(e => { /*console.log('httpClient_error', e);*/ });
  }

  async sumUpTotal() {
    var feeTotal = 0;
    if (this.serviceFeeChecked) {
      // feeTotal += parseInt(this.serviceFee);
      if (this.serviceFee) {
        feeTotal = Math.round(this.DB_cartTotal * parseInt(this.serviceFee) / 100);
        // console.log(feeTotal, 'DB_cartTotal', this.DB_cartTotal,'serviceFee', parseInt(this.serviceFee))
      }
    } else {
      //  feeTotal -= parseInt(this.serviceFee);    
    }
    // console.log(this.DB_cartTotal, this.freeShipping, parseInt(this.freeShipping))
    if (this.mealStyle == '外送') {
      if (Object.values(this.feeBag).length) {
        if (this.deliveryFeeChecked) {
          if (this.freeShippingChecked) {
          } else {
            feeTotal += parseInt(this.deliveryFee);
          }
          // console.log(feeTotal, parseInt(this.deliveryFee))
        } else {
          this.freeShippingChecked = false;
        }
      } else {
        if (this.deliveryFeeChecked) {
          feeTotal += parseInt(this.deliveryFee);
          if (this.defaultship) {
            if (this.DB_cartTotal >= parseInt(this.freeShipping)) {
              this.freeShippingChecked = true;
            }
          } else {
          }
        } else {
          this.freeShippingChecked = false;
          // feeTotal -= parseInt(this.deliveryFee);
        }
        if (this.freeShippingChecked) {
          feeTotal -= parseInt(this.deliveryFee);
        } else {
        }
      }
    }
    this.cartTotal = this.DB_cartTotal + feeTotal;
    this.income = this.cartTotal;
  }
  defaultship = true;
  changefreeship() {
      this.defaultship = false;
    this.sumUpTotal();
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
  saveAddress() {
    if (this.mealStyle == '外送') {
      if (this.Rd.includes('號')) {
        this.road = this.Rd;
      } else {
        if (this.Rd) {
          if (this.No2 && this.No2 != '0') {
            if (this.Aly && this.Aly != '0') {
              this.road = this.Rd + this.Ln + '巷' + this.Aly + '弄' + this.No + '號之' + this.No2;
            } else {
              if (this.Ln && this.Ln != '0') {
                this.road = this.Rd + this.Ln + '巷' + this.No + '號之' + this.No2;
              } else {
                this.road = this.Rd + this.No + '號之' + this.No2;
              }
            }
          } else {
            if (this.Aly && this.Aly != '0') {
              this.road = this.Rd + this.Ln + '巷' + this.Aly + '弄' + this.No + '號';
            } else {
              if (this.Ln && this.Ln != '0') {
                this.road = this.Rd + this.Ln + '巷' + this.No + '號';
              } else {
                this.road = this.Rd + this.No + '號';
              }
            }
          }
          console.log(this.road);
        } else {
          this.road = '';
          this.presentToast('輸入外送地址');
        }
      }
    } else {
      if (this.road) { } else { this.road = ''; }
    }

    this.navStorage.setItem('custAddress', {
      'userId': this.userId,
      'storeId': this.storeId,
      'name': this.name,
      'phone': this.phone,
      'city': this.city,
      'dist': this.dist,
      'road': this.road,
      'Rd': this.Rd,
      'Ln': this.Ln,
      'Aly': this.Aly,
      'No': this.No,
      'No2': this.No2,
      'Floor': this.Floor,
      'custRemark': this.custRemark
    });
    if (this.Floor) {
      if (this.custRemark) {
        var fl_remark = this.Floor + '樓 ' + this.custRemark;
      } else {
        var fl_remark = this.Floor + '樓 ';
      }
    } else {
      if (this.custRemark) {
        var fl_remark: string = this.custRemark;
      } else {
        var fl_remark: string = '';
      }
    }
    var path = this.url + '/cart/' + this.userId + '/' + this.orderkey;
    this.fetchURL('patch', path, {
      'name': this.name,
      'phone': this.phone,
      'city': this.city,
      'dist': this.dist,
      'road': this.road,
      'Rd': this.Rd,
      'Ln': this.Ln,
      'Aly': this.Aly,
      'No': this.No,
      'No2': this.No2,
      'Floor': this.Floor,
      'custRemark': fl_remark
    }).then(res => { }).catch(e => { console.log('httpClient_error', e); });

    let custKey = moment().toString();
    this.saveToCustDetail({
      'storeId': this.storeId,
      'custKey': custKey,
      'name': this.name,
      'phone': this.phone,
      'city': this.city,
      'dist': this.dist,
      'road': this.road,
      'Rd': this.Rd,
      'Ln': this.Ln,
      'Aly': this.Aly,
      'No': this.No,
      'No2': this.No2,
      'Floor': this.Floor,
      'custRemark': this.custRemark
    });
  }
  saveToCustDetail(body) {
    return new Promise<void>((resolve, rejects) => {
      if (body['phone']) {
        this.fetchURL('get', this.url + '/custDetail/phone/' + this.storeId + '/' + body['phone'], {}).then(res => {
          if (res[0]['count(*)']) {
            this.fetchURL('patch', this.url + '/custDetail/phone/' + this.storeId + '/' + body['phone'], body)
              .then(res => {
                resolve();
              }).catch(e => { });
          } else {
            this.fetchURL('post', this.url + '/custDetail', body)
              .then(res => {
                resolve();
              }).catch(e => { });
          }
        });
      } else {
        resolve();
      }
    });
  }

  changeMeal(mealStyle) {
    this.sumUpTotal();
    this.mealStyle = mealStyle; console.log(this.cart)
    this.cart['mealStyle'] = mealStyle;
    var feeTotal = 0;
    if (this.mealStyle == '內用') {
      this.deliveryFeeChecked = false;
      this.serviceFeeChecked = true;
      this.presentTable();
    } else if (this.mealStyle == '外送') {
      this.deliveryFeeChecked = true;
      this.serviceFeeChecked = false;
      if (this.DB_cartTotal >= parseInt(this.freeShipping)) {
        this.freeShippingChecked = true;
      }
      this.presentShip();
    } else {
      this.deliveryFeeChecked = false;
      this.serviceFeeChecked = false;
      this.feeBag = {};
    }
    this.sumUpTotal();
  }

  checkMeal() {
    this.updateDatetime();
    console.log(this.table);
    if (this.mealStyle) {
      console.log(this.cart['date'], Boolean(this.cart['date']));
      this.saveAddress();
      if (this.payment) {
        this.checkmealStyle();
      } else {
        this.presentToast('付款方式');
      }
    } else {
      this.presentToast('選擇取餐');
    }
  }
  checkmealStyle() {
    if (this.mealStyle == '內用') {
      if (this.table && this.table != '選擇桌號') {// / 排位取號') {
        this.checktotal();
      } else {
        this.presentToast('選擇桌號');// / 排位取號');
      }
      // if (this.phone) {} else {  this.presentToast('電話必填');}
    } else if (this.mealStyle == '自取') {
      this.checktotal();
    } else {
      if (this.showDate != '選擇出餐時間') {
        if (this.phone) {
          if (this.dist) {
            if (this.road && this.road != 'NaN號' && this.road != '') {
              this.checktotal();
            } else {
              this.presentToast('輸入外送地址');
            }
          } else {
            this.presentToast('選擇縣市');
          }

        } else {
          this.presentToast('電話必填');
        }
      } else {
        this.presentToast('選擇時間');
      }
    }
  }
  checktotal() {
    this.sumUpTotal();
    if (this.cartTotal) {
      this.checkOrderkey().then(orderkey => {
        this.orderkey = orderkey;
        this.sendOutAnOrder();
      }).catch(newkey => {
        this.orderkey = newkey;
        this.sendOutAnOrder();
      })
    } else {
      this.presentToast('總金額不能為0，請回上頁重新送單。');
      // setTimeout(()=>this.goBack(),5000)
    }
  }
  checkOrderkey() {
    return new Promise<string>((resolve, reject) => {
      var path = this.url + '/orderList/checkKey/' + this.storeId + '/' + this.orderkey;
      this.http.get(path, {}, {})
        .then(async res => {
          var data = Object.values(JSON.parse(res.data));
          if (data[0]['count(*)'] == 0) {
            resolve(this.orderkey);
          } else {
            this.patchItemListKey().then(neworderKey => {
              reject(neworderKey);//console.log('1 resolve(neworderKey)')//
            }).catch(e => { console.log(e) });

            // let newOrderKey = moment().unix().toString();
            // this.cart_itemId.map(item => { return { ...item, orderKey: newOrderKey }; });
            // var path = this.url + '/cart/' + this.userId + '/' + this.orderkey;
            // let body = { 'orderkey': moment().unix().toString() }
            // this.fetchURL('patch', path, body)
            //   .then(data => { console.log('patchCart'); }).catch(e => { });
            // reject(moment().unix().toString());
          }
        }).catch(e => {
          this.patchItemListKey().then(neworderKey => {
            reject(neworderKey);//console.log('1 resolve(neworderKey)')//
          }).catch(e => { console.log(e) });

          // let newOrderKey = moment().unix().toString();
          // this.cart_itemId.map(item => { return { ...item, orderKey: newOrderKey }; });

          // var path = this.url + '/cart/' + this.userId + '/' + this.orderkey;
          // let body = { 'orderkey': newOrderKey }
          // this.fetchURL('patch', path, body)
          //   .then(data => { console.log('patchCart'); }).catch(e => { });
          // reject(newOrderKey);
        });
    });
  }
  oldOrderKey
  patchItemListKey() {
    let neworderKey = this.storeId + '-_-' + moment().unix().toString();
    return new Promise<string>((resolve, reject) => {
      this.fetchURL('patch', this.url + '/cart/' + this.storeId + '/' + this.orderkey, { 'orderkey': neworderKey })
        .then(res => {
          // this.cart_itemId.map(item => { return { ...item, orderKey: newOrderKey }; });
          // for (let i = 0; i < this.cart_itemId.length; i++) {
          //   const path = this.url + '/itemList/' + this.storeId + '/' + this.cart_itemId[i]['itemKey'];
          //   this.fetchURL('patch', path, { 'orderKey': neworderKey })
          //     .then(res => {
          //       console.log(res);
          this.oldOrderKey = this.orderkey;
          resolve(neworderKey);
          //         console.log('success_neworderKey', neworderKey);
          //       }).catch(e => { console.log(e) })
          //   }
        });
    });
  }
  async sendOutAnOrder() {
    let payStatus = 0;
    const alert = await this.alertController.create({
      header: this.sentHeader,
      buttons: [
        {
          text: '取消送出', role: 'cancel', cssClass: 'secondary', handler: () => {
            this.setNumberPlate().then(numberPlate => { });
            console.log('Confirm Cancel');
          }
        }, {
          text: '未付款', cssClass: 'secondary', handler: () => {
            payStatus = 0;
            this.sentOrder(payStatus);

          }
        }, {
          text: '已付款', handler: data => {
            payStatus = 1;
            this.sentOrder(payStatus);
          }
        }
      ]
    });
    await alert.present();
  }
  sentOrder(payStatus) {
    this.presentLoading(1500);
    var year = this.cart['date'].substring(0, 4);
    var mon = this.cart['date'].substring(5, 7);
    var day = this.cart['date'].substring(8, 10);
    var delivery = 'false';
    var freeShipping = 0;
    var serviceFee = 0;
    this.formatDate(this.cart['date']);
    if (this.mealStyle == '內用' && this.table == '選擇桌號') {
      this.table = '未入座';
    }
    if (Object.values(this.feeBag).length) {
      delivery = `${this.feeBag['feeName']}_&$${this.feeBag['fee']}`;//feeKey'];
    } else {
      if (this.mealStyle == '外送' && this.deliveryFeeChecked) {
        delivery = 'deliveryFee';
        if (this.freeShippingChecked) { freeShipping = 1; }
      } else if (this.mealStyle == '內用' && this.serviceFeeChecked) {
        serviceFee = 1;
      } else { console.log(delivery, freeShipping, serviceFee); }
    }
    if (this.invote == 'electronic') { this.cart['other']['electronicNumber'] = this.electronicNumber; }
    this.setNumberPlate().then(numberPlate => {
      var body: Object = {
        'payStatus': payStatus,
        'storeId': this.storeId,
        'orderkey': this.orderkey,
        'year': year,
        'mon': year + '-' + mon,
        'day': this.cart['date'],
        'date': this.cart['date'],
        'date_': moment(this.cart['date_']).format('YYYY-MM-DD'),
        'time': this.cart['time'],
        'arrivalNotice': this.arrivalNotice,
        'mealStyle': this.mealStyle,
        'numberPlate': numberPlate,
        'status': 'new',
        'payment': this.payment,
        'identity': this.storeId,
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
        'custKey': this.custKey,
        'name': this.name,
        'phone': this.phone,
        'city': this.city,
        'dist': this.dist,
        'road': this.road,
        'Rd': this.Rd,
        'Ln': this.Ln,
        'Aly': this.Aly,
        'No': this.No,
        'No2': this.No2,
        'Floor': this.Floor,
        'custRemark': this.custRemark
      };
      console.log(body);
      var path = this.url + '/orderList';
      this.fetchURL('post', path, body)
        .then(data => {
          this.presentToast('成功送出訂單');
          //======================================================
          let nowtime = moment().format('YYYY-MM-DD HH:mm:ss')
          this.fetchURL('patch', this.url + '/shopInfo/' + this.storeId, { updateOrder: nowtime })
            .then(data => {
              console.log(nowtime)
            });
          //======================================================
          var path = this.url + '/cart/' + this.userId + '/' + this.orderkey;
          this.fetchURL('delete', path, {})
            .then(data => {
              //this.presentPayCard();
              console.log('removeCart');
              // this.router.navigateByUrl('/tabs/(menu:menu)');
              // if (this.payment == 'linePay' || this.payment == 'linepay') {
              //   this.sendrequest().then(url => {
              //     this.iab.create(url['web']);//app
              //   })
              // } else {
              this.router.navigateByUrl('/tabs/(menu:menu)');
              // }
            }).catch(e => {
              this.router.navigateByUrl('/tabs/(menu:menu)');
              // this.presentToast('deleteError' + JSON.stringify(e));
            });
        }).catch(async e => {
          console.log(e);
          var sMsg = '1. 請勿使用表情符號 \n';
          sMsg += '2. 請確認地址可能有誤\n';

          const toast = await this.toastController.create({
            position: 'middle',  //default:"bottom" | "middle" | "top"
            message: sMsg,
            duration: 5000,
            cssClass: 'toastBlack_i'
          });
          toast.present();
        });
    });
  }
  sendrequest() {
    return new Promise<string>((resolve, reject) => {
      console.log(this.cartTotal);
      let body = {
        amount: this.cartTotal,
        currency: 'TWD',
        orderId: this.orderkey.toString(),
        packages: [
          {
            id: "20210921003",
            amount: this.cartTotal,
            products: [
              {
                name: "買不起的iphone13pro",
                quantity: 1,
                price: this.cartTotal
              }
            ]
          }
        ],
        redirectUrls: {
          confirmUrl: `http://www.freeshops.co/orderDetail/${this.orderkey}`,
          cancelUrl: `http://www.freeshops.co/cs/xinyitogo`
        },
        options: {
          payment: {
            capture: true
          }
        }
      }
      console.log(body);
      this.fetchURL('post', this.url + '/linepay/request', body).then(res => {
        console.log(res);
        resolve(res['info']['paymentUrl']);
      })
    })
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
    return new Promise<void>((resolve, rejects) => {
      var headers = { 'Content-Type': 'application/x-www-form-urlencoded', 'charset': 'utf-8' };
      this.fetchURL('post', path, body)
        .then(res => {
          resolve();
        }).catch(e => { });
    });
  }
  setNumberPlate() {
    return new Promise<string>((resolve, reject) => {
      // const num:string = this.orderkey.toString();
      // const numberPlate = num.substring(num.length - 8,num.length - 3);
      // console.log(num, numberPlate);
      // resolve(numberPlate);
      var path = this.url + '/orderList/num/' + this.storeId + '/' + this.cart['date_'];
      this.fetchURL('get', path, {})
        .then(data => {
          this.checkNum(this.formatNumberPlate(data[0]['count(*)'] + 1), this.cart['date_'])
            .then(oldNum => {
              // var numberPlate: string = this.formatNumberPlate(data[0]['count(*)'] + 1);
              resolve(oldNum); //console.log('numberPlate', numberPlate);
            }).catch(newNum => {
              this.checkNum(this.formatNumberPlate(data[0]['count(*)'] + 8), this.cart['date_'])
                .then(oldNum => {
                  resolve(oldNum);
                }).catch(newNum => {
                  resolve('A' + newNum);
                });
            })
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


  //============================table===============================

  presentTable() {
    if (this.tableCard) {
      if (this.chooseItem) {
        this.tableCard = false;
        console.log('關掉card');
      } else {
        this.presentToast('選擇桌號');
      }
    } else {
      // if (!this.chooseItem) { this.chooseItem = '排位取號'; }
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

  chooseTable(item) {
    this.chooseItem = item;
    //console.log(item);
  }

  selectTable() {
    if (this.chooseItem) {
      this.table = this.chooseItem;
      this.cart['tableNo'] = this.table;
      var path = this.url + '/cart/' + this.userId + '/' + this.orderkey;
      var body: Object = {
        'tableNo': this.table
      };
      this.fetchURL('patch', path, body)
        .then(res => { }).catch(e => { console.log('httpClient_error', e); });
      this.presentTable();
    } else {
      this.presentToast('選擇桌號')
    }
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
      subHeader: '輸入起始編號 及 結束編號',
      message: '(請勿使用「/ . % #」，可能造成未知的錯誤)',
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

                    this.tableUpdate = true;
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
  //================================================================



  arrivalNotice = 0;
  //============================datetime====================================
  selectTimeButton(time: string) {
    this.timeButton = time;
    if (time == '儘快出餐') {
    } else {
      if (time == '到貨通知') {
        this.arrivalNotice = 1;
      }
      this.datetimePicker();
    }
  }
  async datetimePicker() {
    var now = moment();//.add(9, 'months');
    var nowMon = moment();
    var nextMon = now.add(1, 'months');//.format('MM');
    // console.log('nextMon',nextMon)
    //console.log(mon);
    //console.log(day);      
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
          this.showDate = '選擇出餐時間';
          var nowDate = moment().format('YYYY-MM-DDTHH:mm:ss');
          this.setDateTime(nowDate);
        }
      }, {
        text: '確定', handler: data => {
          let nowTime = moment().format('YYYYMMDDHHmmss');// console.log(parseInt(nowDate.substring(0, 4) + data.mons.value + data.days.value + data.hours.value + data.mins.value));
          let mon = moment(moment().format('YYYY-') + data.mons.value + 'T23:00:00').format('MM');
          let day = moment(moment().format('YYYY-') + data.mons.value + 'T23:00:00').format('DD');
          let year = moment().format('YYYY');
          if (mon == '01') { if (moment().format('MM') == mon) { } else { year = (parseInt(year) + 1).toString(); } }
          if (parseInt(year + mon + day + data.hours.value + data.mins.value) < parseInt(nowTime.substring(0, 12))) {
            this.presentToast('預定時間已過，更改為「儘快出餐」');
            this.showDate = '儘快出餐';
            this.timeButton = '儘快出餐';
            this.setDateTime(this.formatDate(nowTime));
            this.changeRef.detectChanges();
          } else {
            let show = moment(year + '-' + data.mons.value + 'T23:00:00').format('MM月DD日 ,');
            this.showDate = show + data.hours.value + ':' + data.mins.value;//data.mons.value + '月' + data.days.value + '日 ,' + data.hours.value + ':' + data.mins.value;
            this.setDateTime(this.formatDate(year + mon + day + data.hours.value + data.mins.value + '00'));
            this.presentToast('預訂' + mon + '月' + day + '日 ,' + data.hours.value + ':' + data.mins.value + '取餐');
            this.changeRef.detectChanges();
          }
        }
      }]
    });
    await picker.present();
  }
  sentHeader = '送出訂單？';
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
      if (this.showDate == '儘快出餐' || this.showDate == '選擇出餐時間') {
        this.timeButton = '儘快出餐';
      } else {
        //this.presentToast('預訂時間已過，更改為「儘快出餐」');
      }
      this.showDate = '儘快出餐';
      this.timeButton = '儘快出餐';
      this.setDateTime(this.formatDate(nowTime));
    } else {
      var updateDay = moment(day + 'T' + time);
      if (this.timeButton == '預訂') {
        this.timeButton = '預訂';
      } else {
        this.timeButton = '到貨通知';
      }
      this.showDate = updateDay.format('MM') + '月' + updateDay.format('DD') + '日 ,' + updateDay.format('HH') + ':' + updateDay.format('mm');
      this.setDateTime(this.formatDate(updateDay.format('YYYYMMDDHHmmss')));
      this.sentHeader = '送出「' + updateDay.format('MM/DD HH:mm') + '」訂單？';
      //this.presentToast('預訂' + updateDay.format('MM/DD HH:mm') + '取餐');
    }
  }
  formatDate(date: string) {
    //2021 04 27 14 11 28 //moment("2014-02-27T10:00:00");
    console.log('formatDate', date);
    var newDate = date.substring(0, 4) + '-' + date.substring(4, 6) + '-' + date.substring(6, 8) + 'T' + date.substring(8, 10) + ':' + date.substring(10, 12) + ':' + date.substring(12);
    return newDate;
  }


  setDateTime(nowDate) {
    var dateTime = nowDate;
    console.log('setDateTime_cart', this.cart);
    console.log('formatDate', dateTime);

    this.cart['date'] = moment(dateTime).format('YYYY-MM-DD');
    this.cart['date_'] = moment(dateTime).format('YYYY-MM-DD');
    this.cart['time'] = moment(dateTime).format('HH:mm:ss');
    console.log('setDateTime_cart', this.cart);

  }
  async chooseCity() {
    var citys = [{ text: '台北市', value: '台北市' }, { text: '新北市', value: '新北市' }, { text: '基隆市', value: '基隆市' }, { text: '桃園市', value: '桃園市' }, { text: '新竹縣', value: '新竹縣' }, { text: '新竹市', value: '新竹市' }, { text: '苗栗縣', value: '苗栗縣' }, { text: '彰化縣', value: '彰化縣' }, { text: '臺中市', value: '臺中市' }, { text: '南投縣', value: '南投縣' }, { text: '雲林縣', value: '雲林縣' }, { text: '嘉義縣', value: '嘉義縣' }, { text: '嘉義市', value: '嘉義市' }, { text: '台南市', value: '台南市' }, { text: '高雄市', value: '高雄市' }, { text: '屏東縣', value: '屏東縣' }, { text: '宜蘭縣', value: '宜蘭縣' }, { text: '花蓮縣', value: '花蓮縣' }, { text: '臺東縣', value: '臺東縣' }, { text: '澎湖縣', value: '澎湖縣' }, { text: '金門縣', value: '金門縣' }, { text: '連江縣', value: '連江縣' }]
    //var citys = [{ text: '台北市', value: '台北市' }, { text: '新北市', value: '新北市' }, { text: '基隆市', value: '基隆市' }, { text: '桃園市', value: '桃園市' }, { text: '新竹縣', value: '新竹縣' }, { text: '新竹市', value: '新竹市' }, { text: '苗栗縣', value: '苗栗縣' }, { text: '彰化縣', value: '彰化縣' }, { text: '臺中市', value: '臺中市' }, { text: '南投縣', value: '南投縣' }, { text: '雲林縣', value: '雲林縣' }, { text: '嘉義縣', value: '嘉義縣' }, { text: '嘉義市', value: '嘉義市' }, { text: '台南市', value: '台南市' }, { text: '高雄市', value: '高雄市' }, { text: '屏東縣', value: '屏東縣' }, { text: '宜蘭縣', value: '宜蘭縣' }, { text: '花蓮縣', value: '花蓮縣' }, { text: '臺東縣', value: '臺東縣' }, { text: '澎湖縣', value: '澎湖縣' }, { text: '金門縣', value: '金門縣' }, { text: '連江縣', value: '連江縣' }]
    const picker = await this.picker.create({
      columns: [{ name: 'city', options: citys }],
      buttons: [
        {
          text: '取消', role: 'cancel', cssClass: 'secondary', handler: () => { console.log('Confirm Cancel'); }
        }, {
          text: '確定', handler: data => {
            this.city = data['city'].value;
            this.changeRef.detectChanges();
          }
        }]
    });
    await picker.present();
  }

  async chooseDist() {
    var dists;
    switch (this.city) {
      case '台北市': { //dists=['中正區','大同區','中山區','松山區','大安區','萬華區','信義區','士林區','北投區','內湖區','南港區','文山區'];
        dists = [{ text: '信義區', value: '信義區' }, { text: '文山區', value: '文山區' }, { text: '大安區', value: '大安區' }, { text: '中正區', value: '中正區' }, { text: '大同區', value: '大同區' }, { text: '中山區', value: '中山區' }, { text: '松山區', value: '松山區' }, { text: '萬華區', value: '萬華區' }, { text: '士林區', value: '士林區' }, { text: '北投區', value: '北投區' }, { text: '內湖區', value: '內湖區' }, { text: '南港區', value: '南港區' }]; break;
      } case '新北市': { //dists=['板橋區','新莊區','中和區','永和區','土城區','樹林區','三峽區','鶯歌區','三重區','蘆洲區','五股區','泰山區','林口區','八里區','淡水區','三芝區','石門區','金山區','萬里區','汐止區','瑞芳區','貢寮區','平溪區','雙溪區','新店區','深坑區','石碇區','坪林區','烏來區'];
        dists = [{ text: '新店區', value: '新店區' }, { text: '中和區', value: '中和區' }, { text: '永和區', value: '永和區' }, { text: '板橋區', value: '板橋區' }, { text: '三重區', value: '三重區' }, { text: '蘆洲區', value: '蘆洲區' }, { text: '新莊區', value: '新莊區' }, { text: '土城區', value: '土城區' }, { text: '樹林區', value: '樹林區' }, { text: '三峽區', value: '三峽區' }, { text: '鶯歌區', value: '鶯歌區' }, { text: '五股區', value: '五股區' }, { text: '泰山區', value: '泰山區' }, { text: '林口區', value: '林口區' }, { text: '八里區', value: '八里區' }, { text: '淡水區', value: '淡水區' }, { text: '三芝區', value: '三芝區' }, { text: '石門區', value: '石門區' }, { text: '金山區', value: '金山區' }, { text: '萬里區', value: '萬里區' }, { text: '汐止區', value: '汐止區' }, { text: '瑞芳區', value: '瑞芳區' }, { text: '貢寮區', value: '貢寮區' }, { text: '平溪區', value: '平溪區' }, { text: '雙溪區', value: '雙溪區' }, { text: '深坑區', value: '深坑區' }, { text: '石碇區', value: '石碇區' }, { text: '坪林區', value: '坪林區' }, { text: '烏來區', value: '烏來區' }]; break;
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
            this.deliveryCard = true;
            this.changeRef.detectChanges();
          }
        }]
    });
    await picker.present();
  }
  deliveryCard = false;

  presentDeliveryCard() {
    console.log(this.deliveryCard);
    if (this.deliveryCard) {
      this.deliveryCard = false;
      this.changeRef.detectChanges();
      console.log('關掉card');
    } else {
      this.deliveryCard = true;
      console.log('打開card');
    }
  }
  /*
  presentPayCard() {
    if (this.payCard) {
      this.payCard = false;
      console.log('關掉card');
    } else {
      this.payCard = true;
      //this.getAccount();
      console.log('打開card');
    }
  }*/
  async discountItem() {
    const alert = await this.alertController.create({
      header: `新增價格調整`,
      inputs: [
        { name: 'name', type: 'text', placeholder: '自訂價格調整名稱' },
        { name: 'price', type: 'number', placeholder: '折扣:「-40」或 費用:「50」' }],
      buttons: [
        {
          text: '取消', role: 'cancel', cssClass: 'secondary', handler: () => {
          }
        }, {
          text: '確定', handler: data => {
            if (typeof (parseInt(data.price)) == 'number' && !Number.isNaN(parseInt(data.price))) {
              // console.log(data.name, data.price);
              // this.fetchURL('patch', this.url + '/itemList/' + orderItem['storeId'] + '/' + item['itemKey'], { 'selling': 1 }).then(res => {

              var itemKey = moment().valueOf();
              var body: Object = {
                'prodName': data.name,
                'className': '價格調整',
                'specName': '價格調整',
                'quan': 1,
                'price': data.price,
                'itemRemark': '',
                'storeId': this.storeId,
                'identity': this.storeId,
                'orderkey': this.orderkey,
                'itemKey': itemKey,
              };
              console.log(body);//alert(JSON.stringify(body));
              this.fetchURL('post', this.url + '/itemList', body)
                .then(itemId => {//console.log(itemId);
                  // if (this.itemClass[orderItem['orderKey']]['價格調整']) { } else { this.itemClass[orderItem['orderKey']]['價格調整'] = {}; }
                  // this.itemClass[orderItem['orderKey']]['價格調整'][itemKey] = body;
                  // let i = Object.values(this.itemList[orderItem['orderKey']]).length;
                  // this.itemList[orderItem['orderKey']][i] = body;
                  this.cart_itemId.push(body);
                  let newPrice = this.cartTotal + parseInt(data.price);
                  this.fetchURL('patch', this.url + '/cart/' + this.storeId + '/' + this.orderkey, {
                    'subtotal': newPrice
                  }).then(res => {
                    this.cartTotal = newPrice;
                    this.income = this.cartTotal;
                    this.DB_cartTotal = this.cartTotal;
                    this.changeRef.detectChanges();
                  });
                  console.log(this.cart_itemId);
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
              //   this.navStorage.setItem(this.storeId, this.orderList);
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
  //================================================================
  copy() {
    var clipboard = new ClipboardJS('.btn');
    this.presentToast('複製成功');
    /* clipboard.on('success', function (e) {
     this.presentToast('已複製到剪貼簿');
     });*/

    /*   this.clipboard.copy(this.accountNo).then(() => {
        this.presentToast('已複製到剪貼簿');
      });
   
      this.clipboard.paste().then(
        (resolve: string) => {
          alert(resolve);
          this.show_clipboard = resolve;
        },
        (reject: string) => {
          alert('Error: ' + reject);
        }
      ); */
  }
  copy1() {
    var clipboard = new ClipboardJS('.btn1');
    this.presentToast('複製成功');
  }

  ionBackdropTap(e) {
    this.payCard = false;
  }
  addBank() {
    // this.payCard = false;
    this.router.navigateByUrl('/addBank/income/checkOut');
  }
  goToBank() {
    if (this.bankURL) {
      this.iab.create(this.bankURL, '_blank');
    } else { }
  }

  goToAddressList() {
    if (this.mealStyle) {
      var path = this.url + '/cart/' + this.userId + '/' + this.orderkey;
      this.fetchURL('patch', path, {
        mealStyle: this.mealStyle,
        'custKey': this.custKey,
        'name': this.name,
        'phone': this.phone,
        'city': this.city,
        'dist': this.dist,
        'road': this.road,
        'custRemark': this.custRemark
      }).then(data => { }).catch(e => { });
      this.navStorage.setItem('lastPage', 'checkOutStore');
      this.router.navigateByUrl('/addressList');
    } else {
      this.presentToast('選擇取餐方式');
    }
  }
  goToStoreDetail() {
    console.log('goTo storeDetail');
    this.router.navigateByUrl('/storeDetail/QRcode');// + this.storeId);
  }
  goToMenu() {
    console.log('goTo Menu');
    this.navCtrl.back();
  }
  goBack() {
    this.navCtrl.back();
  }

  async presentToast(message) {
    const toast = await this.toastController.create({
      position: 'middle',  //default:"bottom" | "middle" | "top"
      message: message,
      duration: 3000,
      cssClass: 'toastBlack'
    });
    toast.present();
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



  //========================================================================================
  /*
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
    }*/
  /*
 
  async deleteCartItem(slidingItem, item, i) {
    delete this.cart_itemId[i];
    this.navStorage.setItem('itemList', this.cart_itemId).then(() => {
      slidingItem.close();
    });
  }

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
