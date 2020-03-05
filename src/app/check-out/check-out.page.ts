import { Component, OnInit } from '@angular/core';
import { Observable } from 'rxjs/Observable';
import { NavController } from '@ionic/angular';

import { AngularFireAuth } from 'angularfire2/auth';
import { AngularFireDatabase } from '@angular/fire/database';

import { ToastController } from '@ionic/angular';
import { AlertController } from '@ionic/angular';

import { Router } from '@angular/router';
import { ActivatedRoute } from '@angular/router';

import { ActionSheetController } from '@ionic/angular';

import * as moment from 'moment';


@Component({
  selector: 'app-check-out',
  templateUrl: './check-out.page.html',
  styleUrls: ['./check-out.page.scss'],
})

export class CheckOutPage implements OnInit {
  objectValues = Object.values;
  objectKeys = Object.keys;
  orderByTime(prop: string) {
    var spec = Object.values(prop).sort(function (one, two) {
      return one['createTime'] - two['createTime'];
    });
    return spec;
  }


  userId: string;
  nowDate = moment().format('YYYY-MM-DDTHH:mm:ss');
  cartTotal: number = 0;
  storeId;


  cart;
  cartAddress: Observable<any[]>;


  payCard = false;
  payment = 'cash';
  income;
  money = "定額";
  change;


  invote="paper";
  openInvote: Boolean = true;
  orderRemarks = '';

  mealStyle = '內用';
  tableCard = false;
  table;
  chooseItem;
  tableClassList;
  nameList;
  tableUpdate = false;

  ShowGoToPay = '下一步';
  //adults;
  //kids;



  constructor(public navCtrl: NavController,
    public toastController: ToastController, public alertController: AlertController,
    private afDB: AngularFireDatabase, public afAuth: AngularFireAuth,
    private route: ActivatedRoute, private router: Router,
    public actionSheetController: ActionSheetController
  ) { }

  ngOnInit() {
    this.afAuth.authState.subscribe((data) => {
      if (!data) { this.router.navigateByUrl('/login'); console.log('goToLogin'); }
      var addressNumber = data['email'].indexOf('@');
      this.userId = data['email'].substring(0, addressNumber);
      this.storeId = this.userId;
      this.cartAddress = this.afDB.list(this.userId + '/cart/' + this.storeId).valueChanges();
      this.getCart();
      this.setDateTime(this.nowDate);
      console.log(this.tableUpdate); this.getTable();

      if (this.tableUpdate) { this.getTable(); }
    });
  }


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
    var item;
    var table = this.afDB.database.ref(this.userId + '/setting/table');
    table.once('value', function (snapshot) {
      item = snapshot.val();// console.log('/setting/table', item);
    }).then(e => {
      if (item) {
        this.tableClassList = item['tableClass']; console.log('tableClass', item['tableClass']);
        this.nameList = Object.keys(item['tableClass']); console.log('nameList', this.nameList);
      } else {
        this.tableClassList = false;
      }
    });

  }

  chooseTable(item) {
    this.chooseItem = item['table'];
    // console.log(item);
  }
  selectTable() {
    this.table = this.chooseItem;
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
            this.afDB.list(this.userId + '/setting/table/tableClass/' + oldTableClass).remove();
            this.afDB.list(this.userId + '/setting/table/tableItem/' + oldTableClass).remove();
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
      //inputs: [{ name: 'tableClass', type: 'text', placeholder: '座位區命名' }, { name: 'startNumber', type: 'tel', placeholder: '起始編號' }, { name: 'endNumber', type: 'tel', placeholder: '結束編號' }],
      inputs: [{ name: 'tableClass', type: 'text', placeholder: '座位區命名', value: 'a' }, { name: 'startNumber', type: 'tel', placeholder: '起始編號', value: '1' }, { name: 'endNumber', type: 'tel', placeholder: '結束編號', value: '3' }],
      buttons: [
        {
          text: '取消', role: 'cancel', cssClass: 'secondary', handler: () => { console.log('Confirm Cancel'); }
        }, {
          text: '確定', handler: data => {
            this.getTable();
            if (!data.tableClass || !data.endNumber || !data.startNumber) {
              if (!data.tableClass) { this.presentToast('區域未命名', 'middle'); }
              if (!data.startNumber) { this.presentToast('未輸入起始值', 'middle'); }
              if (!data.endNumber) { this.presentToast('未輸入結束值', 'middle'); }
              this.afDB.list('').set(data.tableClass, undefined);
            } else {
              var validaTable = this.nameList.some(item => { return item == data.tableClass; });
              console.log('validaTable', validaTable, 'nameList', this.nameList);
              if (validaTable) {
                this.presentToast('區域名稱已存在', 'middle');
                this.afDB.list('').set(data.tableClass, undefined);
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
                  this.afDB.list(this.userId + '/setting/table/tableClass').update(data.tableClass, {
                    'tableList': tableList,
                    'className': data.tableClass,
                    'createTime': parseInt(createTime)
                  });
                  this.tableUpdate = true;
                  this.ngOnInit(); console.log('addTable');
                }
              }
            }
          }
        }
      ]
    });
    await alert.present();
  }
  async presentToast(message, position) {
    if (position) { } else { position = 'bottom'; }
    const toast = await this.toastController.create({
      position: position,  //default:"bottom" | "middle" | "top"
      message: message,
      duration: 1500
    });
    toast.present();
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
    var time = nowDate.substring(t + 1, t + 6);
    //console.log(year, mon, date, time);
    var DBcart_store = this.userId + '/cart/' + this.storeId;
    this.afDB.list(DBcart_store + '/other').set('date', year + '/' + mon + '/' + date);
    this.afDB.list(DBcart_store + '/other').set('time', time);
  }

  checkAddress() {
    this.getCart();
    console.log('checkAddress', Boolean(this.cart.hasOwnProperty('address')));
    if (this.cart.hasOwnProperty('address') || this.mealStyle == '內用') {
      this.checkField();
    } else {
      alert('請輸入客戶資訊');
    }
  }

  checkField() {
    this.setDateTime(this.nowDate);
    if (this.mealStyle == '內用') {
      if (this.table) {
        var DBcart_store = this.userId + '/cart/' + this.storeId + '/other';
        this.afDB.list(DBcart_store).set('mealStyle', this.mealStyle);
        this.afDB.list(DBcart_store).set('table', this.table);
        this.presentPayment();
      } else {
        alert('請輸入桌號');
      }
    } else {
      var DBcart_store = this.userId + '/cart/' + this.storeId + '/other';
      this.afDB.list(DBcart_store).set('mealStyle', this.mealStyle);
      this.presentPayment();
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


  async sendOutAnOrder() {
    this.getCart();
    var stores = this.cart;
    const alert = await this.alertController.create({
      header: '送出訂單？',
      buttons: [
        {
          text: '取消', role: 'cancel', cssClass: 'secondary', handler: () => { console.log('Confirm Cancel'); }
        }, {
          text: '確定', handler: data => {
            var format = this.dateFormat(stores['other']['date']);
            var DBorderList = this.userId + '/orderList/' + format['year'] + '/' + format['mon'] + '/' + format['date'];
            stores['other']['subtotal'] = this.cartTotal;
            stores['other']['payment'] = this.payment;
            stores['other']['invote'] = this.invote;
            stores['other']['status'] = 'newOrder';
            if (stores['address']) { } else { stores['address'] = {}; }
            var key = this.afDB.list(DBorderList).push({
              address: stores['address'],
              itemId: stores['itemId'],
              other: stores['other']
            }).key;
            this.afDB.list(DBorderList + '/' + key).set('key', key);
            this.setNumberPlate(DBorderList, format, key);
            this.afDB.list(this.userId + '/cart/' + this.storeId).remove().then(e => {
              console.log(e, 'remove');
              this.payCard = false;
              this.router.navigateByUrl('/tabs/(orderList:orderList)');
              console.log('sendOutAnOrder');
            });
          }
        }
      ]
    });
    await alert.present();
  }

  setNumberPlate(DBorderList, format, key) {
    var numberPlate;
    var cart = this.afDB.database.ref(DBorderList);
    cart.once('value', function (snapshot) {
      var order = snapshot.val(); console.log('order', order);
      numberPlate = Object.keys(order).length;//console.log(Object.keys(order).length);
    }).then(v => {
      var already = this.formatNumberPlate(DBorderList, key, numberPlate);//console.log(already);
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
