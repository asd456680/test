import { Component, OnInit, ViewChild } from '@angular/core';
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
import { Chart } from 'chart.js';
import { NativeStorage } from '@ionic-native/native-storage/ngx';


@Component({
  selector: 'app-schedule-order',
  templateUrl: './schedule-order.page.html',
  styleUrls: ['./schedule-order.page.scss'],
})
export class ScheduleOrderPage implements OnInit {

  constructor(public navCtrl: NavController,
    public toastController: ToastController, public alertController: AlertController,
    private afDB: AngularFireDatabase, public afAuth: AngularFireAuth,
    private route: ActivatedRoute, private router: Router,
    public actionSheetController: ActionSheetController
    , private navStorage: NativeStorage
    ) { moment.locale('zh-tw'); }


  objectValues = Object.values;
  objectKeys = Object.keys;


  orderBy(key: string, prop) {
    var item = Object.values(prop).sort(function (one, two) {
      return one[key] > two[key] ? 1 : -1;
    });
    return item;
  }

  dateToMonDate(prop) {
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

  canlen = {};

  weekdays = ['週日', '週一', '週二', '週三', '週四', '週五', '週六'];
  showMoment = moment();
  showDay = moment(this.showMoment).format('DD');
  showMon = moment(this.showMoment).format('MM');
  showYear = moment(this.showMoment).format('YYYY');;

  startSwipe = false;

  userId;
  storeId;
  status;
  identity;
  showOrder;

  openDetail;
  today = moment().format('YYYY-MM-DD');



  ngOnInit() {
    this.navStorage.getItem('shopInfo').then(
      data => {
        console.log(data);
        this.storeId = data['nowUser'];
        this.status = data['status'];
        this.identity = data['identity']
        //============================================
        this.showCanlen(this.showMoment);
        this.userId =  this.storeId;
          //============================================
      }, error => {
        console.log(error);
        this.router.navigateByUrl('/login'); console.log('goToLogin');
      });
    this.afAuth.authState.subscribe((data) => {
      if (!data) { this.router.navigateByUrl('/login'); console.log('goToLogin'); }
      var addressNumber = data['email'].indexOf('@');
      this.userId = data['email'].substring(0, addressNumber); this.storeId = this.userId;
      this.showCanlen(this.showMoment);
    });
    console.log('ngOnInit');
  }
  ionViewWillEnter() { console.log('ionViewWillEnter'); }
  ionViewDidEnter() { console.log('ionViewDidEnter'); }

  ionViewWillLeave() { console.log('ionViewWillLeave'); }
  ionViewDidLeave() { console.log('ionViewDidLeave'); }
  ngOnDestroy() { console.log('ngOnDestroy'); }

  openItemDetail(id) {//console.log(id);
    if (this.openDetail) {
      if (this.openDetail == id['key']) {
        this.openDetail = false;
      } else {
        this.openDetail = id['key'];
      }
    } else {
      this.openDetail = id['key'];
    }//console.log('openDetail', this.openDetail);
  }

  changeReserve(id) {
    var DBorderDay = this.userId + '/orderList/' + id['date'] + '/' + id['date_'];
    this.afDB.list(DBorderDay + '/新訂單/' + id['key'] + '/other').set('reserve', '已預約');
  }

  updateDetail() {
    var recordDate = this.showYear + '/' + this.showMon + '/' + this.showDay;
    var orderDate = recordDate + '/' + this.showYear + '-' + this.showMon + '-' + this.showDay + '/新訂單';
    this.showOrder = this.afDB.list(this.userId + '/orderList/' + orderDate).valueChanges();
    // this.calcRevenue();
  }
  calcRevenue() {
    var recordDate = this.showYear + '/' + this.showMon + '/' + this.showDay;
    var orderDate = recordDate + '/' + this.showYear + '-' + this.showMon + '-' + this.showDay + '/新訂單';
    var record;
    var income = 0, expense = 0;

    //this.showExpense = expense;
    var order;
    var showOrder = this.afDB.database.ref(this.userId + '/orderList/' + orderDate);
    showOrder.once('value', function (snapshot) {
      order = snapshot.val(); //console.log('showOrder', order);
      if (order) {
        Object.values(order).forEach(item => {
          if (item['other']['status'] == '新訂單') {
            var amount = item['other']['subtotal'];
            income += amount;
          }
        });
      } else { }
    }).then(e => {
      this.showOrder = order;
      //this.showIncome = income;
      //this.showRevenue = income - expense;
    });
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

  swipe(e) {//2 右往左 mon+1   4 左往右 mon-1
    this.startSwipe = true;
    var monthRange = 0;
    if (e.direction == 2) {
      monthRange = 1;
    } else if (e.direction == 4) {
      monthRange = -1;
    } else {
      console.log(e.direction, monthRange);
    }
    this.mon(monthRange);
  }

  mon(monthRange) {
    if (monthRange > 0) {
      this.showMoment = moment(this.showMoment).add(1, 'months');
    } else if (monthRange < 0) {
      this.showMoment = moment(this.showMoment).subtract(1, 'months');
    } else {
      console.log(monthRange);
    }
    this.showMon = moment(this.showMoment).format('MM');
    if (this.showYear != moment(this.showMoment).format('YYYY')) {
      this.showYear = moment(this.showMoment).format('YYYY');
    }
    this.showCanlen(this.showMoment);
  }

  showCanlen(date) {
    console.log(date.format('YYYY/MM'));
    var mon = parseInt(this.showMon);
    this.updateDetail();
    this.canlen = {};
    const currentWeekday = moment(date).date(1).weekday(); // 获取当月1日为星期几 value(0-6)
    const lastMonthDays = moment(date).subtract(1, 'months').daysInMonth(); // 获取上月天数
    const currentMonthDays = moment(date).daysInMonth(); // 获取当月天数
    for (var lastmon = (lastMonthDays - currentWeekday + 1); lastmon <= lastMonthDays; lastmon++) {
      if (lastmon < 10) { var nowDay = '0' + lastmon; } else { var nowDay = lastmon.toString(); }
      this.canlen[(mon - 1) + '/' + nowDay] = { 'day': lastmon, 'thismon': false };
    }
    for (var thismon = 1; thismon <= currentMonthDays; thismon++) {
      if (thismon < 10) { var nowDay = '0' + thismon; } else { var nowDay = thismon.toString(); }
      this.canlen[mon + '/' + nowDay] = { 'day': thismon, 'thismon': true };
    }
    for (var nextmon = 1; nextmon <= (42 - currentMonthDays - currentWeekday); nextmon++) {
      if (nextmon < 10) { var nowDay = '0' + nextmon; } else { var nowDay = nextmon.toString(); }
      this.canlen[(mon + 1) + '/' + nowDay] = { 'day': nextmon, 'thismon': false };
    }
    //===========================================================================
    var hasRecordData, hasOrderData;
    var recordDate = this.showYear + '/' + this.showMon + '/' + this.showDay;
    var orderDate = recordDate + '/' + this.showYear + '-' + this.showMon + '-' + this.showDay + '/已完成';

    this.afDB.database.ref(this.userId + '/orderList/' + date.format('YYYY/MM'))
      .once('value', function (snapshot) {
        hasOrderData = snapshot.val(); console.log('hasOrderData', hasOrderData);
      }).then(e => {
        if (hasOrderData) {
          Object.values(hasOrderData).forEach(day => {
            var date = Object.keys(day).toString().substring(8);
            Object.values(day).forEach(item => {
              if (item['新訂單']) { this.canlen[mon + '/' + date]['hasData'] = true; }
            });
          });
        } else { }
      });
  }

  tapDay(days) {
    if (days.thismon) {
      var dateRange = days.day - parseInt(this.showDay);
      if (dateRange > 0) {
        this.showMoment = moment(this.showMoment).add(dateRange, 'days');
      } else if (dateRange < 0) {
        dateRange = Math.abs(dateRange);
        this.showMoment = moment(this.showMoment).subtract(dateRange, 'days');
      } else { console.log(dateRange); }
      this.showDay = moment(this.showMoment).format('DD');
      this.updateDetail();
    } else { }
  }

  goToOrderDetail(id) {
    var date = this.showYear + this.showMon + this.showDay;
    console.log(date + '/' + id.key);
    this.router.navigateByUrl('/orderDetail/' + date + '/' + id.key);
  }

  goBack() {
    this.navCtrl.goBack();
    //  this.router.navigateByUrl('/tabs/(orderList:orderList)');
  }
}
