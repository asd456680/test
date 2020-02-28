import { Component, OnInit } from '@angular/core';
import { Observable } from 'rxjs/Observable';

import { AlertController } from '@ionic/angular';
import { NavController } from '@ionic/angular';

import { Router } from '@angular/router';
import { ActivatedRoute } from '@angular/router';

import { AngularFireDatabase } from '@angular/fire/database';
import { AngularFireAuth } from 'angularfire2/auth';

import { PickerController } from '@ionic/angular';

import * as moment from 'moment';

@Component({
  selector: 'app-check-out',
  templateUrl: './check-out.page.html',
  styleUrls: ['./check-out.page.scss'],
})

export class CheckOutPage implements OnInit {
  objectValues = Object.values;
  objectKeys = Object.keys;

  userId: string;
  nowDate = moment().format('YYYY-MM-DDTHH:mm:ss');
  cartTotal: number = 0;
  storeId;


  cart;
  cartAddress: Observable<any[]>;
  //cartId: Observable<any[]>;
  //cart_store: Observable<any[]>;


  payCard = false;
  payment = 'cash';
  income;
  money = "定額";
  change;

  phone;
  name;

  invote;
  openInvote: Boolean = true;

  mealStyle = '外帶';
  ShowGoToPay = '下一步';
  table;
  //adults;
  //kids;
  orderRemarks = '';



  constructor(public navCtrl: NavController, public alertController: AlertController,
    private afDB: AngularFireDatabase, public afAuth: AngularFireAuth,
    private route: ActivatedRoute, private router: Router,
    public pickerCtrl: PickerController
  ) { }

  ngOnInit() {
    this.afAuth.authState.subscribe((data) => {
      if (!data) {
        this.router.navigateByUrl('/login'); console.log('goToLogin');
      }
      var addressNumber = data['email'].indexOf('@');
      this.userId = data['email'].substring(0, addressNumber);
      this.storeId = this.userId;
      this.cartAddress = this.afDB.list(this.userId + '/cart/' + this.storeId).valueChanges();
      this.getCart();
      this.setDateTime(this.nowDate);
    });
  }

  getCart() {
    var that = this;
    var cartId, cartDetail;
    var cart = this.afDB.database.ref(this.userId + '/cart/' + this.storeId);
    cart.once('value', function (snapshot) {
      var item = snapshot.val(); //console.log('getCart', item);
      that.cart = item;
      cartId = item['itemId'];
      //Object.values(item).forEach(item => { console.log('get>forEach', item); });
    }).then(v => { this.sumUpTotal(cartId); });
  }

  sumUpTotal(cartId) {
    var cartTotal = 0;
    this.cartTotal = 0;
    Object.values(cartId).forEach(itemId => {
      if (itemId['price'] > 0) { cartTotal = itemId['price'] * itemId['amount'] + 60; }
      this.cartTotal += cartTotal;//console.log(cartId, itemId, this.cartTotal);
      this.income = this.cartTotal;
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

  changePay(payment) {
    this.payment = payment;
    if (payment == 'cash') {
      this.change = 0;
    }
  }

  changeInvote(invote) {
    this.invote = invote;
  }

  dateFormat(nowDate) {
    //"2019/05/22";
    var year = nowDate.substring(0, 4);
    var mon = nowDate.substring(5, 7);
    var date = nowDate.substring(8);
    //console.log(year, mon, date);
    var format = {};
    format['year'] = year;
    format['mon'] = mon;
    format['date'] = date;
    //console.log(format['year'], format['mon'], format['date']);
    return format;
  }

  changeMeal(mealStyle) {
    /*  if (mealStyle == '排隊') {
        this.ShowGoToPay = '保存菜單';
      } else {*/
    this.ShowGoToPay = '結帳';
    // }
    this.mealStyle = mealStyle;
  }

  setDateTime(nowDate) {
    //nowDate = moment().format('YYYY-MM-DDTHH:mm:ss');
    var t = nowDate.indexOf('T');
    var year = nowDate.substring(0, 4);
    var mon = nowDate.substring(5, 7);
    var date = nowDate.substring(8, t);
    var time = nowDate.substring(t + 1, t + 9);
    //console.log(year, mon, date, time);
    var DBcart_store = this.userId + '/cart/' + this.storeId;
    this.afDB.list(DBcart_store + '/other').set('date', year + '/' + mon + '/' + date);
    this.afDB.list(DBcart_store + '/other').set('time', time);
  }

  checkAddress() {
    this.getCart();
    console.log('checkAddress', Boolean(this.cart.hasOwnProperty('address')));
    if (this.cart.hasOwnProperty('address')) {
      this.checkField();
    } else {
      alert('請輸入客戶資訊');
    }
  }

  checkField() {
    this.setDateTime(this.nowDate);
    if (this.mealStyle == '內用') {
      if (this.table) {
        this.setMealStyle(this.mealStyle);
        var DBcart_store = this.userId + '/cart/' + this.storeId;
        this.afDB.list(DBcart_store + '/other').set('table', this.table);
      } else {
        alert('請輸入桌號');
      }
    } else {
      this.setMealStyle(this.mealStyle);
      console.log('else', this.mealStyle);
    }
    /*else if (this.mealStyle == '排隊') {
      if (this.adults) {
        this.setMealStyle(this.mealStyle);
        console.log(this.adults, this.kids);
      } else {
        alert('請輸入訂位人數');
      }
    } */
  }

  setMealStyle(mealStyle) {
    var DBcart_store = this.userId + '/cart/' + this.storeId;
    this.afDB.list(DBcart_store + '/other').set('mealStyle', mealStyle);
    this.presentPayment();
  }

  async sendOutAnOrder() {
    this.getCart();
    var stores = this.cart;
    const alert = await this.alertController.create({
      header: '送出訂單？',
      buttons: [
        {
          text: '取消', role: 'cancel', cssClass: 'secondary', handler: () => { console.log('Confirm Cancel'); }
        }, {
          text: '確定',
          handler: data => {
            var format = this.dateFormat(stores['other']['date']);
            var DBorderList = this.userId + '/orderList/' + format['year'] + '/' + format['mon'] + '/' + format['date'];
            stores['other'] = {
              subtotal: this.cartTotal,
              payment: this.payment,
              invote: this.invote,
              status: 'newOrder'
            };
            var key = this.afDB.list(DBorderList).push({
              address: stores['address'],
              itemId: stores['itemId'],
              other: stores['other']
            }).key;
            this.setNumberPlate(DBorderList, format, key);
            Object.values(stores['itemId']).forEach(item => {
              this.afDB.list(this.userId + '/menuList/' + item['className'] + '/' + item['itemName'] + '/amount').remove();
            });
            var DBcart_store = this.userId + '/cart/' + this.storeId;
            this.afDB.list(DBcart_store).remove().then(v => { DBcart_store = ''; });
            this.payCard = false;
            this.router.navigateByUrl('/tabs/(orderList:orderList)');
            console.log('sendOutAnOrder');
          }
        }
      ]
    });
    await alert.present();
  }

  setNumberPlate(DBorderList, format, key) {
    var order = this.afDB.list(DBorderList).valueChanges();
    var already = false;
    var numberPlate;
    var keepGoing = true;
    order.forEach(id => {
      if (keepGoing) {
        console.log('id', id);
        numberPlate = id.length;
        keepGoing = false;
        if (!already) {
          already = this.formatNumberPlate(DBorderList, key, numberPlate);
        } else {
          DBorderList = '';
          key = '';
          numberPlate = undefined;
          order = undefined;
          console.log(DBorderList, key, numberPlate, order);
        }
      }
    });
  }

  formatNumberPlate(DBorderList, key, numberPlate) {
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
    this.afDB.list(DBorderList + '/' + key + '/other').set('numberPlate', plate);
    return true;
  }

  checkPayment() {
    if (this.payment) { } else {
      alert('請選擇付款方式');
    }
    console.log('checkPayment');
  }

  presentPayment() {
    if (this.payCard) {
      this.payCard = false;
      console.log('關掉card');
    } else {
      this.payCard = true;
      console.log('打開card');
    }
  }

  ionBackdropTap(e) {
    this.payCard = false;
  }

  addBank() {
    this.router.navigateByUrl('/reportDetail');
  }

  goToAddressList() {
    console.log('goTo AddressList');
    this.router.navigateByUrl('/addressList');
  }
  goToMenu() {
    console.log('goTo Menu');
    this.router.navigateByUrl('/tabs/(menu:menu)');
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
              var DBcart_store = this.userId + '/cart/' + this.storeId;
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
