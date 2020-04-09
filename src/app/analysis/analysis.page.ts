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
  selector: 'app-analysis',
  templateUrl: './analysis.page.html',
  styleUrls: ['./analysis.page.scss'],
})

export class AnalysisPage implements OnInit {
  objectValues = Object.values;
  objectKeys = Object.keys;

  orderByTime(prop: string) {
    var spec = Object.values(prop).sort(function (one, two) {
      return one['createTime'] - two['createTime'];
    });
    return spec;
  }
  userId;
  storeId;


  // accounType;
  income = 0;
  expense = 0;

  accountExpense;
  accountIncome;


  start = moment().format('YYYY/MM/DD');
  end;
  period = 'today';


  percent(one, two) {
    var percent = Math.round((one / two) * 1000) / 10;
    return percent;
  }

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
      this.resetAccount();
      console.log('ngOnInit');
    });
  }

  resetAccount() {
    console.log('resetAccount');
    var that = this;
    var DBaccounType = this.afDB.database.ref(this.userId + '/setting/accounType');
    DBaccounType.once('value', function (snapshot) {
      var item = snapshot.val();
      that.income = 0;
      that.expense = 0;
      that.accountIncome = {};
      that.accountExpense = {};
      Object.keys(item).forEach(pay => {
        that.accountIncome[pay] = {};
        that.accountIncome[pay]['account'] = pay;
        that.accountIncome[pay]['total'] = 0;
        that.accountExpense[pay] = {};
        that.accountExpense[pay]['account'] = pay;
        that.accountExpense[pay]['total'] = 0;
      });//console.log(that.accountIncome, that.accountExpense);
    }).then(e => {
      this.changeDuringTime(this.period);
    });
  }

  changeDuringTime(period) {
    console.log('resetTotal');
    var that = this;
    var DBaccounType = this.afDB.database.ref(this.userId + '/setting/accounType');
    DBaccounType.once('value', function (snapshot) {
      var item = snapshot.val();
      that.income = 0;
      that.expense = 0;
      Object.keys(item).forEach(pay => {
        that.accountIncome[pay]['total'] = 0;
        that.accountExpense[pay]['total'] = 0;
      });//console.log(that.accountIncome, that.accountExpense);
    }).then(e => {
      console.log('changeDuringTime');
      this.period = period;
      var today = moment();//.format('YYYY/MM/DD');
      if (period == 'today') {
        this.start = today.format('YYYY/MM/DD');
        this.end = this.start;
        this.duringTime(this.start);
      } else if (period == 'thisMon') {
        var daysInMonth = today.daysInMonth();
        this.start = today.format('YYYY/MM/') + '01';
        this.end = today.format('YYYY/MM/') + daysInMonth;
        this.duringTime(today.format('YYYY/MM'));
      } else if (period == 'thisYear') {
        this.start = today.format('YYYY') + '/01/01';
        this.end = today.format('YYYY') + '/12/31'
        this.duringTime(today.format('YYYY'));
      } else if (period == 'thisWeek') {
        var startDayWeekday = today.weekday();
        var startDay = moment().subtract(startDayWeekday, 'day');
        this.start = startDay.format('YYYY/MM/DD');
        this.end = startDay.add(6, 'day').format('YYYY/MM/DD');
        this.calcDuringTime();
      } else if (period == 'custom') {
        this.datetimePicker();
      }
      console.log(period, this.start, this.end);
    });
  }

  calcDuringTime() {
    //this.start = '2020/12/20'; this.end = '2021/01/04';
    //this.start = '2020/03/30'; this.end = '2020/03/30';
    //this.start = '2020/03/21'; this.end = '2020/03/27';
    //this.start = '2020/03/28'; this.end = '2020/04/03';
    //this.start = '2020/03/20'; this.end = '2020/05/28';
    //this.start = '2020/11/20'; this.end = '2021/03/04';
    var startYear = this.start.substring(0, 4);
    var startMon = this.start.substring(5, 7);
    var startDay = this.start.substring(8);

    var endYear = this.end.substring(0, 4);
    var endMon = this.end.substring(5, 7);
    var endDay = this.end.substring(8);
    if (startYear == endYear) {

      if (startMon == endMon) {
        if (startDay == endDay) {
          //2020/03/30-2020/03/30
          this.duringTime(this.end);
        } else {
          //2020/03/22-2020/03/28
          this.calcDay(startDay, endDay, startYear, startMon);
        }
      } else {
        if ((parseInt(endMon) - parseInt(startMon)) > 1) {
          //2020/03/20-2020/05/28
          this.calcMonth(parseInt(startMon) + 1, endMon, startYear);
        } console.log(startMon, endMon);
        //2020/03/29-2020/04/04
        var daysInMonth = moment(startYear + '-' + startMon).daysInMonth();
        this.calcDay(startDay, daysInMonth, startYear, startMon);
        this.calcDay(1, endDay, startYear, endMon);
      }
    } else {
      if ((parseInt(endMon) + 12 - parseInt(startMon)) > 1) {
        //2020/11/20-2021/03/04
        this.calcMonth(parseInt(startMon) + 1, 12, startYear);
        this.calcMonth(1, endMon, endYear);
      }
      //2020/12/20-2021/01/04
      var daysInMonth = moment(startYear + '-' + startMon).daysInMonth();
      this.calcDay(startDay, daysInMonth, startYear, startMon);
      this.calcDay(1, endDay, endYear, endMon);
    }
  }

  duringTime(date) {
    //console.log(date);
    var orderList;
    this.afDB.database.ref(this.userId + '/orderList/' + date)
      .once('value', function (snapshot) {
        orderList = snapshot.val();
      }).then(e => {
        if (orderList) {
          if (this.period == 'thisYear') {
            Object.values(orderList).forEach(item => {
              Object.values(item).forEach(item => {
                this.calcOrderTotal(item);
              });
            });
          } else if (this.period == 'thisMon') {
            Object.values(orderList).forEach(item => {
              this.calcOrderTotal(item);
            });
          } else if (this.period == 'today') {
            this.calcOrderTotal(orderList);
          } else if (this.period == 'thisWeek') {
            this.calcOrderTotal(orderList);
          } else {
            this.calcOrderTotal(orderList);
          }
        } else { }
      });
    var report;
    this.afDB.database.ref(this.userId + '/report/record/' + date)
      .once('value', function (snapshot) {
        report = snapshot.val();
      }).then(e => {
        if (report) {
          if (this.period == 'thisYear') {
            Object.values(report).forEach(item => {
              Object.values(item).forEach(item => {
                this.calcReportTotal(item);
              });
            });
          } else if (this.period == 'thisMon') {
            Object.values(report).forEach(item => {
              this.calcReportTotal(item);
            });
          } else if (this.period == 'today') {
            this.calcReportTotal(report);
          } else if (this.period == 'thisWeek') {
            this.calcReportTotal(report);
          } else {
            this.calcReportTotal(report);
          }
        } else { }
      });
  }

  async datetimePicker() {
    var startMon = [];
    var endMon = [];
    for (var i = 0; i < 12; i++) {
      if (i < 9) { var d = '0' + (i + 1).toString(); } else { var d = (i + 1).toString(); }
      startMon[i] = { text: parseInt(d) + '月', value: d };//console.log(day[i]);
      endMon[i] = { text: parseInt(d) + '月', value: d };//console.log(day[i]);
    }
    var endDay = [];
    var startDay = [];
    for (var i = 0; i < 31; i++) {
      if (i < 9) { var d = '0' + (i + 1).toString(); } else { var d = (i + 1).toString(); }
      startDay[i] = { text: d, value: d };//console.log(day[i]);
      endDay[i] = { text: d, value: d };//console.log(day[i]);
    }

    const picker = await this.picker.create({
      columns: [
        //  { name: 'space1', options: [{ text: '', value: '' }] },
        { name: 'startMons', options: startMon }, { name: 'startDays', options: startDay },
        { name: 'space2', options: [{ text: '-', value: '-' }] },
        { name: 'endMons', options: endMon }, { name: 'endDays', options: endDay },
        //  { name: 'space3', options: [{ text: '', value: '' }] }
      ],
      buttons: [{
        text: '取消', handler: () => { }
      }, {
        text: '確定', handler: data => {
          this.period = '';
          var thisYear = moment().format('YYYY/');
          if (data.startMons.value <= data.endMons.value) {
            this.start = thisYear + data.startMons.value + '/' + data.startDays.value;
            this.end = thisYear + data.endMons.value + '/' + data.endDays.value;
          } else {
            var nextYear = moment().add(1, 'years').format('YYYY/');
            this.start = thisYear + data.endMons.value + '/' + data.endDays.value;
            this.end = nextYear + data.startMons.value + '/' + data.startDays.value;
          }
          //this.ngOnInit();
          //this.changeDuringTime('pickerDate');
          this.calcDuringTime();
        }
      }]
    });
    picker.onDidDismiss();
    await picker.present();

  }

  goToReport() {
    this.router.navigateByUrl('/tabs/(report:report)');
  }

  calcDay(s, e, y, m) {
    for (var i = parseInt(s); i <= e; i++) {
      if (i <= 9) { var d = '0' + i.toString(); } else { var d = i.toString(); }
      this.duringTime(y + '/' + m + '/' + d);
    }
  }

  calcMonth(s, e, y) {
    for (var j = (parseInt(s)); j <= parseInt(e); j++) {
      if (j <= 9) { var jMonth = '0' + j.toString(); } else { var jMonth = j.toString(); }
      var jdaysInMonth = moment(y + '-' + jMonth, "YYYY-MM").daysInMonth();
      for (var i = 1; i <= jdaysInMonth; i++) {
        if (i <= 9) { var d = '0' + i.toString(); } else { var d = i.toString(); }
        this.duringTime(y + '/' + jMonth + '/' + d);
      }
    }
  }

  calcOrderTotal(date) {
    Object.values(date).forEach(id => {
      var other = id['other'];// console.log('orderList', other);
      if (other['status'] == 'complete' || other['status'] == 'prepare') {
        this.income += other['subtotal']; //console.log(this.income);
        this.accountIncome[other['payment']]['total'] += other['subtotal'];
        //console.log(this.accountIncome);
      }
    });
  }

  calcReportTotal(date) {
    //console.log(date);
    var report = {};
    this.afDB.database.ref(this.userId + '/setting/accountList')
      .once('value', function (snapshot) {
        var item = snapshot.val(); if (item) {//console.log(item);
          Object.values(item).forEach(item => {
            Object.values(item).forEach(item => {
              report[item['account']] = item['accounType'];//{信用卡: "刷卡", 未收: "未收", 店長: "現金",收銀台: "現金",linePay: "線上", 街口: "線上", 台新: "轉帳"}
            });
          });
        }
      }).then(e => {
        Object.values(date).forEach(id => {
          //console.log(id);
          var amount = parseInt(id['amount']);
          if (id['categoryType'] == 'expense') {
            this.expense += amount; //console.log(this.expense);
            this.accountExpense[report[id['account']]]['total'] += amount;
            //console.log('expense', this.accountExpense);
          } else {
            this.income += amount; //console.log(this.income);
            this.accountIncome[report[id['account']]]['total'] += amount;
            //console.log('income', this.accountIncome);
          }
        });
      });
  }

}