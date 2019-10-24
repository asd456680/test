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
  userId: string;
  nowDate = moment().format('YYYY-MM-DDTHH:mm:ss');
  cartTotal: number = 0;
  storeId;

  cart: Observable<any[]>;
  cartId: Observable<any[]>;
  // cart_store: Observable<any[]>;
  custDetail: Observable<any[]>;
  DBcart_store;


  objectValues = Object.values;
  objectKeys = Object.keys;



  payCard = false;
  payment = 'cash';
  change;
  income;
  money = "定額";

  phone;
  name;

  invote;
  openInvote: Boolean = true;

  mealStyle = '外帶';
  ShowGoToPay = '下一步';
  table;
  adults;
  kids;
  orderRemarks = '';

  ready;


  constructor(public navCtrl: NavController, public alertController: AlertController,
    private afDB: AngularFireDatabase, public afAuth: AngularFireAuth,
    private route: ActivatedRoute, private router: Router,
    public pickerCtrl: PickerController
  ) { }

  ngOnInit() {
    this.afAuth.authState.subscribe((data) => {
      if (!data) {
        this.router.navigateByUrl('/login');
        console.log('goToLogin');
      }
      var addressNumber = data['email'].indexOf('@');
      this.userId = data['email'].substring(0, addressNumber);
      //console.log(this.userId);
      this.storeId = this.userId;
      this.cart = this.afDB.list(this.userId + '/cart').valueChanges();
      this.DBcart_store = this.userId + '/cart/' + this.storeId;
      this.cartId = this.afDB.list(this.DBcart_store + '/itemId').valueChanges();
      this.setDateTime(this.nowDate);
      this.sumUpTotal();
    });


  }

  ionViewWillEnter() {
    this.ngOnInit();
    this.ready = 1;
    console.log('ionViewWillEnter');
  }
  sumUpTotal() {
    this.cartId.forEach(itemId => {
      var cartTotal = 0;
      this.cartTotal = 0;
      itemId.forEach(itemId => {
        if (itemId['price'] > 0) {
          cartTotal = itemId['price'] * itemId['amount']+ 60;
        }
        this.cartTotal += cartTotal;
      });
      //console.log(itemId, this.cartTotal);
      this.income = this.cartTotal;
    });
  }

  Rmoney(m) {
    // var nowPay: string = '';
    if (m == '清空') {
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
    if (mealStyle == '排隊') {
      this.ShowGoToPay = '保存菜單';
    } else {
      this.ShowGoToPay = '結帳';
    }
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
    this.afDB.list(this.DBcart_store + '/other').set('date', year + '/' + mon + '/' + date);
    this.afDB.list(this.DBcart_store + '/other').set('time', time);
  }
  /*
  differMealStyle() {
    console.log('differMealStyle');
    if (this.mealStyle == '排隊') {
      if (this.adults) {
        this.setMealStyle(this.mealStyle);
        this.checkAddress();
        console.log(this.adults, this.kids);
      } else {
        alert('請輸入訂位人數');
      }
    } else {
      this.checkAddress();
    }
  }
*/
  checkAddress(type) {
    console.log('checkAddress', type);
    if (type.hasOwnProperty('address')) {
      this.checkField();
    } else {
      alert('請輸入客戶資訊');
    }
  }

  checkField() {
    this.setDateTime(this.nowDate);
    var ready = this.ready;
    if (this.mealStyle == '內用') {
      if (this.table) {
        this.setMealStyle(this.mealStyle);
        this.afDB.list(this.DBcart_store + '/other').set('table', this.table);
      } else {
        alert('請輸入桌號');
      }
    } else if (this.mealStyle == '排隊') {
      if (this.adults) {
        this.setMealStyle(this.mealStyle);
        console.log(this.adults, this.kids);
      } else {
        alert('請輸入訂位人數');
      }
    } else {
      this.setMealStyle(this.mealStyle);
      console.log('else', this.mealStyle);
    }
  }

  setMealStyle(mealStyle) {
    this.afDB.list(this.DBcart_store + '/other').set('mealStyle', mealStyle);
    this.presentPayment();
  }

  async sendOutAnOrder(stores) {
    const alert = await this.alertController.create({
      header: '送出訂單？',
      buttons: [
        {
          text: '取消',
          role: 'cancel',
          cssClass: 'secondary',
          handler: () => {
            console.log('Confirm Cancel');
          }
        }, {
          text: '確定',
          handler: data => {
            var storeId = this.storeId;
            this.afDB.list(this.DBcart_store + '/other').set('payment', this.payment);
            var format = this.dateFormat(stores['other']['date']);
            var DBorderList = this.userId + '/orderList/' + format['year'] + '/' + format['mon'] + '/' + format['date'];
            var key = this.afDB.list(DBorderList).push({
              address: stores['address'],
              itemId: stores['itemId'],
              other: stores['other']
            }).key;
            this.afDB.list(DBorderList + '/' + key).set('key', key);
            this.afDB.list(DBorderList + '/' + key).set('storeId', storeId);
            this.afDB.list(DBorderList + '/' + key + '/other').set('subtotal', this.cartTotal);
            if (stores['other']['mealStyle'] == '排隊') {
              this.afDB.list(DBorderList + '/' + key + '/other').set('status', 'lineUp');
            } else {
              this.afDB.list(DBorderList + '/' + key + '/other').set('status', 'newOrder');
            }
            this.setNumberPlate(DBorderList, format, key);

            var item = Object.values(stores['itemId']);
            item.forEach(item => {
              this.afDB.list(this.userId + '/menuList/' + item['className'] + '/' + item['itemName'] + '/amount').remove();
            });
            this.afDB.list(this.DBcart_store).remove();
            this.payCard = false;
            console.log('sendOutAnOrder');
            this.router.navigateByUrl('/tabs/(orderList:orderList)');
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
    if (this.payment) {

    } else {
      alert('請選擇付款方式');
    }
    console.log('checkPayment');
  }

  async chooseMember() {
    const alert = await this.alertController.create({
      header: '輸入訂位人數',
      inputs: [
        {
          name: 'adults',
          type: 'tel',
          placeholder: '大人'
        },
        {
          name: 'kids',
          type: 'tel',
          placeholder: '小孩'
        },
      ],
      buttons: [
        {
          text: '取消',
          role: 'cancel',
          cssClass: 'secondary',
          handler: () => {
            console.log('Confirm Cancel');
          }
        }, {
          text: '確定',
          handler: data => {
            this.afDB.list(this.DBcart_store + '/other/member').set('adults', data['adults']);
            if (!data['kids']) {
              data['kids'] = 0;
            }
            this.afDB.list(this.DBcart_store + '/other/member').set('kids', data['kids']);
            this.adults = data['adults'];
            this.kids = data['kids'];
          }
        }
      ]
    });
    await alert.present();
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


}
