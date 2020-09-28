import { Component, OnInit } from '@angular/core';
import { Observable } from 'rxjs/Observable';
import { NavController } from '@ionic/angular';

import { AngularFireAuth } from 'angularfire2/auth';
import { AngularFireDatabase } from '@angular/fire/database';

import { Router } from '@angular/router';
import { ActivatedRoute } from '@angular/router';

import { ToastController } from '@ionic/angular';
import { AlertController } from '@ionic/angular';

import { ActionSheetController } from '@ionic/angular';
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


  orderByTime(prop: string) {
    var spec = Object.values(prop).sort(function (one, two) {
      return one['createTime'] - two['createTime'];
    });
    return spec;
  }


  userId: string;
  //nowDate = moment().format('YYYY-MM-DDTHH:mm:ss');
  //showDate = moment().format('MM月DD日 , HH:mm');
  showDate = '立即出餐';


  cartTotal: number = 0;
  storeId;


  cart;
  cartAddress: Observable<any[]>;


  //payCard = false;
  payment = '現金';
  income;
  money = "定額";
  change;


  serviceFeeChecked = false;
  deliveryFeeChecked = false;
  freeShippingChecked = false;
  serviceFee;
  deliveryFee;
  freeShipping;


  invote = "paper";
  electronicNumber;
  openInvote: Boolean = true;
  orderRemarks = '';

  mealStyle;
  dateTime;
  custAddress;

  //============table==============

  tableCard = false;
  table;
  chooseItem;
  tableClassList;
  nameList;
  tableUpdate = false;
  //===============================

  accounType;

  //adults;
  //kids;

  constructor(public navCtrl: NavController,
    public toastController: ToastController, public alertController: AlertController,
    private afDB: AngularFireDatabase, public afAuth: AngularFireAuth,
    private route: ActivatedRoute, private router: Router,
    public actionSheetController: ActionSheetController, private picker: PickerController
  ) { }

  ngOnInit() {
    this.afAuth.authState.subscribe((data) => {
      if (!data) { this.router.navigateByUrl('/login'); console.log('goToLogin'); }
      var addressNumber = data['email'].indexOf('@');
      this.userId = data['email'].substring(0, addressNumber);
      this.storeId = this.userId;
      this.cartAddress = this.afDB.list(this.userId + '/cart/' + this.storeId).valueChanges();
      this.accounType = this.afDB.list(this.userId + '/setting/accounType', ref => ref.orderByChild('createTime')).valueChanges();
      this.getCart();
      this.getFee();
      //this.showAccounType();
      this.updateDatetime();
    });
    console.log('ngOnInit');
  }

  ionViewWillEnter() {
    console.log('ionViewWillEnter');
    this.ngOnInit();
  }
  ionViewDidEnter() { console.log('ionViewDidEnter'); }

  ionViewWillLeave() {
    console.log('ionViewWillLeave');
  }
  ionViewDidLeave() { console.log('ionViewDidLeave'); }
  ngOnDestroy() { console.log('ngOnDestroy'); }

  getFee() {
    var item;
    this.afDB.database.ref(this.userId + '/setting/fee').once('value', function (snapshot) {
      item = snapshot.val(); //console.log('fee', item);
    }).then(e => {
      if (item) {
        this.deliveryFee = item['deliveryFee']['fee'];
        this.serviceFee = item['serviceFee']['fee'];
        this.freeShipping = item['freeShipping']['fee'];
      } else { }
    });
  }

  getCart() {
    var that = this;
    var cartId;
    var subtotal = 0;
    var cart = this.afDB.database.ref(this.userId + '/cart/' + this.storeId);
    cart.once('value', function (snapshot) {
      var item = snapshot.val();
      that.cart = item;
      that.mealStyle = item['other']['mealStyle'];
      that.dateTime = item['date'];
      that.custAddress = item['address'];
      if (item['other']['table']) { that.table = item['other']['table']; } else { that.table = '選擇桌號或排位'; }
      cartId = item['itemId'];
      Object.values(cartId).forEach(itemId => {//console.log('sumUpTotal', itemId);
        if (itemId['price'] > 0) { subtotal += itemId['price'] * itemId['quan']; }
      });
    }).then(e => {
      this.cartTotal = subtotal;
      this.income = this.cartTotal; console.log(this.cartTotal);
    });
  }

  sumUpTotal(feeName) {
    var feeTotal = 0;
    if (feeName == 'serviceFee') {
      if (this.serviceFeeChecked) {
        feeTotal += parseInt(this.serviceFee);
      } else {
        feeTotal -= parseInt(this.serviceFee);
      }
    }
    if (feeName == 'deliveryFee') {
      if (this.deliveryFeeChecked) {
        feeTotal += parseInt(this.deliveryFee);
      } else {
        this.freeShippingChecked = false;
        feeTotal -= parseInt(this.deliveryFee);
      }
    }
    if (feeName == 'freeShipping') {
      if (this.freeShippingChecked) {
        feeTotal -= parseInt(this.deliveryFee);
        this.deliveryFeeChecked = true;
      } else {
        feeTotal += parseInt(this.deliveryFee);
      }
    }
    this.cartTotal = this.cartTotal + feeTotal;
    this.income = this.cartTotal;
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
    if (payment == '現金') {
      this.change = 0;
    }
  }
  changeInvote(invote) {
    this.invote = invote;
  }

  async deleteCartItem(slidingItem, item) {
    var DBcart_store = this.userId + '/cart/' + this.storeId;
    var spec = item['specName'];
    var itemId = '/itemId/' + item['itemName'] + '_' + spec;
    console.log(DBcart_store + itemId);
    this.afDB.list(DBcart_store + itemId).remove().then(e => {
      this.getCart();
      slidingItem.close(); // <-- this is the important bit!
    });
  }

  changeMeal(mealStyle) {
    this.mealStyle = mealStyle;
  }

  checkMeal() {
    console.log(this.table);
    if (this.mealStyle == '內用') {
      if (this.table && this.table != '選擇桌號或排位') {
        this.checkPayment();
      } else {
        this.presentToast('選擇桌號或排位');
      }
    } else {
      if (this.table && this.table != '選擇桌號或排位') {
        this.afDB.list(this.userId + '/cart/' + this.storeId + '/other/table').remove();
      }
      this.checkPayment();
    }
  }

  checkPayment() {
    if (this.payment) {
      if (this.invote == 'electronic') {
        if (this.electronicNumber) {
          this.sendOutAnOrder();
          this.updateDatetime();
          this.getCart();
        } else {
          this.presentToast('請輸入載具號碼');
        }
      } else {
        this.sendOutAnOrder();
        this.updateDatetime();
        this.getCart();
      }
    } else {
      this.presentToast('付款方式');
    }
  }

  async sendOutAnOrder() {
    this.getCart();
    var stores = this.cart; console.log(stores);
    this.updateDatetime();
    const alert = await this.alertController.create({
      header: '送出訂單？',
      buttons: [
        {
          text: '取消', role: 'cancel', cssClass: 'secondary', handler: () => { console.log('Confirm Cancel'); }
        }, {
          text: '確定', handler: data => {
            var createTime = moment().format('HH:mm');
            var DBorderList = this.userId + '/orderList/' + stores['other']['date'] + '/' + stores['date'];
            stores['other']['subtotal'] = this.cartTotal;
            stores['other']['payment'] = this.payment;
            stores['other']['invote'] = this.invote;
            if (this.invote == 'electronic') { stores['other']['electronicNumber'] = this.electronicNumber; }
            stores['other']['orderRemarks'] = this.orderRemarks;
            stores['other']['status'] = '新訂單';
            stores['other']['createOrderTime'] = createTime;
            if (this.mealStyle == '外送' && this.deliveryFeeChecked) {
              stores['other']['deliveryFee'] = this.deliveryFee;
              if (this.freeShippingChecked) {
                stores['other']['freeShipping'] = this.freeShipping;
              }
            }

            if (this.mealStyle == '內用' && this.serviceFeeChecked) { stores['other']['serviceFee'] = this.serviceFee; }
            if (stores['address']) { } else { stores['address'] = {}; }

            var key = this.afDB.list(DBorderList + '/新訂單').push({
              address: stores['address'],
              itemId: stores['itemId'],
              other: stores['other'],
              date: stores['other']['date'],
              date_: stores['date'],
              time: stores['time'],
              identity: this.storeId
            }).key;
            this.afDB.list(DBorderList + '/新訂單/' + key).set('key', key);
            this.setNumberPlate(DBorderList, key);
            this.afDB.list(this.userId + '/cart/' + this.storeId).remove().then(e => {
              this.router.navigateByUrl('/tabs/(orderList:orderList)');
              console.log('removeCart');
            });
          }
        }
      ]
    });
    await alert.present();
  }

  setNumberPlate(DBorderList, key) {
    var numberPlate: number = 0;
    var cart = this.afDB.database.ref(DBorderList);
    cart.once('value', function (snapshot) {
      var order = snapshot.val(); console.log('order', order);
      if (order) {
        if (order['新訂單']) { numberPlate += Object.keys(order['新訂單']).length; }
        if (order['製作中']) { numberPlate += Object.keys(order['製作中']).length; }
        if (order['已完成']) { numberPlate += Object.keys(order['已完成']).length; }
        if (order['已取消']) { numberPlate += Object.keys(order['已取消']).length; }
      } else { numberPlate = 1; }
      //numberPlate = Object.keys(order).length;//console.log(Object.keys(order).length);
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
    this.afDB.list(DBorderList + '/新訂單/' + key + '/other').set('numberPlate', plate);
    return true;
  }

  //============================table===============================

  presentTable() {
    if (this.tableCard) {
      this.tableCard = false;
      console.log('關掉card');
    } else {
      if (!this.chooseItem) { this.chooseItem = '排位'; }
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
    var DBcart_store = this.userId + '/cart/' + this.storeId + '/other';
    this.afDB.list(DBcart_store).set('table', this.table);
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
              this.afDB.list('').set(data.tableClass, undefined);
            } else {
              var validaTable = this.nameList.some(item => { return item == data.tableClass; });
              console.log('validaTable', validaTable, 'nameList', this.nameList);
              if (validaTable) {
                this.presentToast('區域名稱已存在');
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
        { name: 'space', options: [{ text: '', value: '' }] }, { name: 'mons', options: mon }, { name: 'days', options: day }, { name: 'hours', options: hour },
        { name: 'space', options: [{ text: ':', value: '' }] }, { name: 'mins', options: min }, { name: 'space', options: [{ text: '', value: '' }] }
      ], buttons: [{
        text: '取消', handler: () => {
          this.showDate = '立即出餐';
          var nowDate = moment().format('YYYY-MM-DDTHH:mm:ss');
          var dateTime = this.dateFormat(nowDate);
          this.setDateTime(dateTime);
        }
      }, {
        text: '確定', handler: data => {
          var nowDate = moment().format('YYYY-MM-DDTHH:mm:ss');// console.log(parseInt(nowDate.substring(0, 4) + data.mons.value + data.days.value + data.hours.value + data.mins.value));
          var dateTime = this.dateFormat(nowDate);
          if (parseInt(nowDate.substring(0, 4) + data.mons.value + data.days.value + data.hours.value + data.mins.value) < parseInt(dateTime['nowTime'])) {
            this.presentToast('時間已過，更改為「立即出餐」');
            this.showDate = '立即出餐';
            this.setDateTime(dateTime);
          } else {
            this.showDate = data.mons.value + '月' + data.days.value + '日 , ' + data.hours.value + ':' + data.mins.value;
            var dateTime = {};
            dateTime['year'] = nowDate.substring(0, 4);
            dateTime['mon'] = data.mons.value;
            dateTime['date'] = data.days.value;
            dateTime['time'] = data.hours.value + ':' + data.mins.value;
            this.setDateTime(dateTime);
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
    var day, time;
    var cart = this.afDB.database.ref(this.userId + '/cart/' + this.storeId);
    cart.once('value', function (snapshot) {
      var item = snapshot.val(); //console.log('getCart', item);
      if (item['other']) {
        day = item['date']
        time = item['time'];
      } else {
        day = moment().format('YYYY/MM/DD');
        time = moment().format('HH:mm');
      }
    }).then(v => {
      var year = day.substring(0, 4);
      var mon = day.substring(5, 7);
      var date = day.substring(8);
      var hour = time.substring(0, 2);
      var mins = time.substring(3);//console.log(year, mon, date, hour, mins);
      var nowDate = moment().format('YYYY-MM-DDTHH:mm:ss');
      var dateTime = this.dateFormat(nowDate);
      //console.log(parseInt(year + mon + date + hour + mins), parseInt(dateTime['nowTime']));
      //console.log(this.showDate);
      if (parseInt(year + mon + date + hour + mins) <= parseInt(dateTime['nowTime'])) {
        if (this.showDate != '立即出餐') {
          this.presentToast('updateDatetime,時間已過，更改為「立即出餐」');
        }
        this.showDate = '立即出餐';
        this.setDateTime(dateTime);
      } else {
        this.showDate = mon + '月' + date + '日 ,' + hour + ':' + mins;
        console.log('updateDatetime,預訂取餐');
      }
    });
  }

  dateFormat(nowDate) {
    //console.log(nowDate);
    var t = nowDate.indexOf('T');
    var dateTime = {};
    dateTime['year'] = nowDate.substring(0, 4);
    dateTime['mon'] = nowDate.substring(5, 7);
    dateTime['date'] = nowDate.substring(8, t);
    dateTime['time'] = nowDate.substring(t + 1, t + 6);
    dateTime['hour'] = nowDate.substring(t + 1, t + 3);
    dateTime['mins'] = nowDate.substring(t + 4, t + 6);
    dateTime['nowTime'] = parseInt(dateTime['year'] + dateTime['mon'] + dateTime['date'] + dateTime['hour'] + dateTime['mins']);
    //console.log(dateTime);
    return dateTime;
  }

  setDateTime(dateTime) {
    var year = dateTime['year'];
    var mon = dateTime['mon'];
    var date = dateTime['date'];
    var time = dateTime['time'];
    var DBcart_store = this.userId + '/cart/' + this.storeId;
    this.afDB.list(DBcart_store + '/other').set('date', year + '/' + mon + '/' + date);
    this.afDB.list(DBcart_store).set('date', year + '-' + mon + '-' + date);
    this.afDB.list(DBcart_store).set('time', time);
  }

  //================================================================

  async presentToast(message) {
    const toast = await this.toastController.create({
      position: 'middle',  //default:"bottom" | "middle" | "top"
      message: message,
      duration: 2000,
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
    this.afDB.list(this.userId).set('upperLayer', 'checkOutPage');
    this.router.navigateByUrl('/addressList');
  }
  goToMenu() {
    console.log('goTo Menu');
    this.router.navigateByUrl('/tabs/(menu:menu)');
  }
  goBack() {
    this.navCtrl.goBack();
  }

  /*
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
    }*/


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
