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


@Component({
  selector: 'app-report',
  templateUrl: './report.page.html',
  styleUrls: ['./report.page.scss'],
})
export class ReportPage implements OnInit {

  @ViewChild('myCanvas') myCanvas;
  myChart: any;

  constructor(public navCtrl: NavController,
    public toastController: ToastController, public alertController: AlertController,
    private afDB: AngularFireDatabase, public afAuth: AngularFireAuth,
    private route: ActivatedRoute, private router: Router,
    public actionSheetController: ActionSheetController
  ) { moment.locale('zh-tw'); }

  canlen = {};

  weekdays = ['週日', '週一', '週二', '週三', '週四', '週五', '週六'];
  showMoment = moment();
  showDay = moment(this.showMoment).format('DD');
  showMon = moment(this.showMoment).format('MM');
  showYear = moment(this.showMoment).format('YYYY');;

  startSwipe = false;


  objectValues = Object.values;
  objectKeys = Object.keys;

  orderBy(key: string, prop) {
    var item = Object.values(prop).sort(function (one, two) {
      return one[key] > two[key] ? 1 : -1;
    });
    return item;
  }
  userId;
  storeId;


  showOrder;
  showRecord;
  showWorkShift;

  showIncome = 0;
  showExpense = 0;
  showRevenue = 0;

  //daysHasData;


  ngOnInit() {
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

  updateDetail() {
    var recordDate = this.showYear + '/' + this.showMon + '/' + this.showDay;
    var orderDate = recordDate + '/' + this.showYear + '-' + this.showMon + '-' + this.showDay + '/已完成';
    this.showOrder = this.afDB.list(this.userId + '/orderList/' + orderDate).valueChanges();
    this.showRecord = this.afDB.list(this.userId + '/report/record/' + recordDate).valueChanges();
    this.showRecord.forEach(id => { this.calcRevenue(); });
    this.showWorkShift = this.afDB.list(this.userId + '/workShift/record/' + recordDate).valueChanges();
    // this.calcRevenue();
  }
  calcRevenue() {
    var recordDate = this.showYear + '/' + this.showMon + '/' + this.showDay;
    var orderDate = recordDate + '/' + this.showYear + '-' + this.showMon + '-' + this.showDay + '/已完成';
    var record;
    var income = 0, expense = 0;
    var showRecord = this.afDB.database.ref(this.userId + '/report/record/' + recordDate);
    showRecord.once('value', function (snapshot) {
      record = snapshot.val(); //console.log('showRecord', record);
      if (record) {
        Object.values(record).forEach(item => {
          var amount = parseInt(item['amount']);
          if (item['categoryType'] == 'income') {
            income += amount;
          } else {
            expense += amount;
          }
        });
      } else { }
    }).then(e => {
      // this.showRecord = record;
      this.showExpense = expense;
      var order;
      var showOrder = this.afDB.database.ref(this.userId + '/orderList/' + orderDate);
      showOrder.once('value', function (snapshot) {
        order = snapshot.val(); //console.log('showOrder', order);
        if (order) {
          Object.values(order).forEach(item => {
            if (item['other']['status'] == '已完成') {
              var amount = item['other']['subtotal'];
              income += amount;
            }
          });
        } else { }
      }).then(e => {
        //this.showOrder = order;
        this.showIncome = income;
        this.showRevenue = income - expense;
      });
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
              if (item['已完成']) { this.canlen[mon + '/' + date]['hasData'] = true; }
            });
          });
        } else { }
        this.afDB.database.ref(this.userId + '/report/record/' + date.format('YYYY/MM'))
          .once('value', function (snapshot) {
            hasRecordData = snapshot.val(); console.log('hasRecordData', hasRecordData);
          }).then(e => {
            if (hasRecordData) {
              Object.keys(hasRecordData).forEach(item => {
                this.canlen[mon + '/' + item]['hasData'] = true;
              });
            } else { }
          });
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

  goToAddNewExpense() {
    var date = this.showYear + this.showMon + this.showDay;
    this.router.navigateByUrl('/addNewExpense/' + date);
  }
  goToEditExpense(id) {
    var date = this.showYear + this.showMon + this.showDay;
    this.router.navigateByUrl('/addNewExpense/' + date + '/' + id.key);
  }
  goToOrderDetail(id) {
    //var DB = this.userId + '/orderList/' + id.other.date + '/' + id.key + '/other';
    //this.afDB.list(DB).set('page', 'report');
    var date = this.showYear + this.showMon + this.showDay;
    this.router.navigateByUrl('/orderDetail/' + date + '/' + id.key);
  }
  goToWorkShift() {
    this.router.navigateByUrl('/workShift');
  }
  goToEditWorkShift(id) {
    var date = this.showYear + this.showMon + this.showDay;
    this.router.navigateByUrl('/workShift/' + date + '/' + id.key);
  }
  goToAnalysis() {
    this.router.navigateByUrl('/analysis');
  }

  /*  
==============================async====================================
  calcRevenue() {
    var income = 0, expense = 0;
    this.showRecord.forEach(id => {
      console.log(id, 'expense', expense, 'income', income);
      Object.values(id).forEach(item => {
        var amount = parseInt(item['amount']);
        if (item['categoryType'] == 'income') {
          income += amount;
        } else {
          expense += amount;
        }
      });
      this.showRevenue = income - expense;
      this.showExpense = expense;
      this.showIncome = income;
    });
    this.showOrder.forEach(key => {
      key.forEach(item => {
        if (item['other']['status'] == '已完成') {
          var amount = item['other']['subtotal'];
          income += amount;
        }
      });
      this.showRevenue = income - expense;
      this.showExpense = expense;
      this.showIncome = income;
      console.log(this.showRevenue, this.showExpense, this.showIncome);
    });
  }
==============================需要重整report====================================
 updateDetail() {
   var date = this.showYear + '/' + this.showMon + '/' + this.showDay;
   var record;
   var income = 0, expense = 0;
   var showRecord = this.afDB.database.ref(this.userId + '/report/record/' + date);
   showRecord.once('value', function (snapshot) {
     record = snapshot.val(); //console.log('showRecord', record);
     if (record) {
       Object.values(record).forEach(item => {
         var amount = parseInt(item['amount']);
         if (item['categoryType'] == 'income') {
           income += amount;
         } else {
           expense += amount;
         }
       });
     } else { }
   }).then(e => {
     this.showRecord = record;
     this.showExpense = expense;
     var order;
     var showOrder = this.afDB.database.ref(this.userId + '/orderList/' + date);
     showOrder.once('value', function (snapshot) {
       order = snapshot.val(); //console.log('showOrder', order);
       if (order) {
         Object.values(order).forEach(item => {
           if (item['other']['status'] == '已完成') {
             var amount = item['other']['subtotal'];
             income += amount;
           }
         });
       } else { }
     }).then(e => {
       this.showOrder = order;
       this.showIncome = income;
       this.showRevenue = income - expense;
     });
   });

 }
 */


  /*

  chiTOEng(original) {
    var account;
    switch (original) {
      case 'cash': account = '現金'; break;
      case 'unpaid': account = '未收'; break;
      case 'card': account = '刷卡'; break;
      case 'trans': account = '轉帳'; break;
      case 'online': account = '線上'; break;
      default: account = '未知'; break;
    }
    return account;
  }


  goToProductAnalysis() {
    this.router.navigateByUrl('/productAnalysis');
  }

  ionViewDidLoad() {
    this.myChart = new Chart(this.myCanvas.nativeElement, {
      type: 'bar',
      data: {
        labels: ["幼年", "青壯年", "老年"],
        datasets: [{
          label: '分佈百分比(%)',
          data: [13.8, 75.98, 10.21],
          backgroundColor: [
            'rgba(54, 162, 235, 0.2)',
            'rgba(54, 162, 235, 0.2)',
            'rgba(54, 162, 235, 0.2)'
          ],
          borderColor: [
            'rgba(54, 162, 235, 1)',
            'rgba(54, 162, 235, 1)',
            'rgba(54, 162, 235, 1)'
          ],
          borderWidth: 1
        }]
      },
      options: {
        scales: {
          yAxes: [{
            ticks: {
              beginAtZero: true
            }
          }]
        }
      }
    });
  }
*/
}
