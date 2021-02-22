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
  selector: 'app-work-shift',
  templateUrl: './work-shift.page.html',
  styleUrls: ['./work-shift.page.scss'],
})
export class WorkShiftPage implements OnInit {

  constructor(public navCtrl: NavController,
    public alertController: AlertController, public toastController: ToastController,
    private afDB: AngularFireDatabase, public afAuth: AngularFireAuth,
    private router: Router, private route: ActivatedRoute,
    public actionSheetController: ActionSheetController
  ) { }


  orderByTime(prop: string) {
    var spec = Object.values(prop).sort(function (one, two) {
      return one['createTime'] - two['createTime'];
    });
    return spec;
  }
  percent(one, two) {
    var percent = Math.round((one / two) * 1000) / 10;
    return percent;
  }

  objectValues = Object.values;
  objectKeys = Object.keys;
  userId;
  storeId;


  employeeList;
  employee;

  nowDateTime = moment();
  nowTime = this.nowDateTime.format('HH:mm');
  nowDate = this.nowDateTime.format('YYYY-MM-DD');

  lastDate;
  lastShift = '00:00';
  deposit;
  withdraw;
  showIncome = 0;
  showExpense = 0;
  nowCash = 0;
  shortage = 0;

  thousand;
  fiveHundred;
  twoHundred;
  hundred;
  fifty;
  ten;
  five;
  one;


  pageType = 'add';
  key;
  days;


  ngOnInit() { console.log('ngOnInit'); }
  ionViewDidEnter() { console.log('ionViewDidEnter'); }
  ionViewWillLeave() { console.log('ionViewWillLeave'); }
  ionViewDidLeave() { console.log('ionViewDidLeave'); }
  ngOnDestroy() { console.log('ngOnDestroy'); }

  ionViewWillEnter() {
    console.log('ionViewWillEnter');
    this.nowDateTime = moment();
    this.nowTime = this.nowDateTime.format('HH:mm');
    this.nowDate = this.nowDateTime.format('YYYY-MM-DD');

    this.afAuth.authState.subscribe((data) => {
      if (!data) { this.router.navigateByUrl('/login'); console.log('goToLogin'); }
      var addressNumber = data['email'].indexOf('@');
      this.userId = data['email'].substring(0, addressNumber);
      this.storeId = this.userId;
      this.key = this.route.snapshot.paramMap.get('key');
      if (this.key) {
        this.pageType = 'edit';
        var date = this.route.snapshot.paramMap.get('date');
        this.days = this.dateFormat(date);
      } else {
        this.pageType = 'add';
      }
      this.getEmployee();
      this.getWorkShift();
    });
  }

  getEmployee() {
    var employee;
    this.afDB.database.ref(this.userId + '/setting/accountList/員工代付').once('value', snapshot => {
      employee = snapshot.val();
    }).then(e => {
      this.employeeList = employee;
    });
  }


  getWorkShift() {
    if (this.key) {
      var DBworkShift = this.userId + '/workShift/record/' + this.days['year'] + '/' + this.days['mon'] + '/' + this.days['day'] + '/' + this.key;
      var workShift;
      this.afDB.database.ref(DBworkShift).once('value', snapshot => { workShift = snapshot.val(); })
        .then(e => {
          if (workShift) {
            this.employee = workShift['employee'];
            this.nowDate = workShift['nowDate'];
            this.nowTime = workShift['nowShift'];
            this.lastShift = workShift['lastShift'];
            this.lastDate = workShift['lastDate'];
            this.deposit = workShift['deposit'];
            this.withdraw = workShift['withdraw'];
            this.showExpense = workShift['showExpense'];
            this.nowCash = workShift['nowCash'];
            this.shortage = workShift['shortage'];
          }
          this.calcRevenue();
        });
    } else {
      var workShift;
      this.afDB.database.ref(this.userId + '/workShift').once('value', snapshot => {
        workShift = snapshot.val();
      }).then(e => {
        if (workShift) {
          this.lastShift = workShift['lastShift'];
          this.lastDate = workShift['lastDate'];
        }
        this.calcRevenue();
      });
    }
  }

  calcRevenue() {
    var report = {};
    this.afDB.database.ref(this.userId + '/setting/accountList/現金').once('value', function (snapshot) {
      var item = snapshot.val(); console.log('calcReportTotal', item);
      if (item) {
        Object.keys(item).forEach(item => { report[item] = '現金'; });
      }
    }).then(e => {
      var that = this;
      var lastDate = this.lastDate;
      var recordDate = moment(lastDate).format('YYYY/MM/DD');
      var orderDate = recordDate + '/' + lastDate + '/已完成';
      var record;
      var income = 0, expense = 0;
      var showRecord = this.afDB.database.ref(this.userId + '/report/record/' + recordDate);
      showRecord.once('value', function (snapshot) {
        record = snapshot.val(); //console.log('showRecord', record);
        if (record) {
          Object.values(record).forEach(item => {
            if ((that.lastShift < item['recordTime']) && (item['recordTime'] < that.nowTime)) {
              var amount = parseInt(item['amount']);
              if (item['categoryType'] == 'income' && report[item['account']] == '現金') {
                income += amount;
              } else {
                expense += amount;
              }
            }
          });
        } else { }
      }).then(e => {
        this.showExpense = expense;
        var order;
        var showOrder = this.afDB.database.ref(this.userId + '/orderList/' + orderDate);
        showOrder.once('value', function (snapshot) {
          order = snapshot.val(); //console.log('showOrder', order);
          if (order) {
            Object.values(order).forEach(item => {
              if ((that.lastShift < item['time']) && (item['time'] < that.nowTime)) {
                if (report[item['other']['payment']] == '現金' && item['other']['status'] == '已完成') {
                  var amount = item['other']['subtotal'];
                  income += amount;
                }
              }
            });
          } else { }
        }).then(e => {
          this.showIncome = income;
          console.log('calcRevenue', this.showIncome, this.showExpense, parseInt(this.deposit), parseInt(this.withdraw), this.nowCash, this.shortage);
          if (this.key) {
            if (this.shortage != (this.showIncome - this.showExpense + parseInt(this.deposit) - parseInt(this.withdraw) - this.nowCash)) {
              this.shortage = this.showIncome - this.showExpense + parseInt(this.deposit) - parseInt(this.withdraw) - this.nowCash;
              this.afDB.list(this.userId + '/workShift/record/' + recordDate + '/' + this.key).set('shortage', this.shortage);
            }
          }
        });
      });
    });
  }

  saveShift() {
    if (this.employee) {
      if (!this.deposit) { this.deposit = 0; }
      if (!this.withdraw) { this.withdraw = 0; }
      this.nowDateTime = moment();
      this.nowTime = this.nowDateTime.format('HH:mm');
      this.nowDate = this.nowDateTime.format('YYYY-MM-DD');
      var recordDate = this.nowDateTime.format('YYYY/MM/DD');
      this.shortage = this.showIncome - this.showExpense + parseInt(this.deposit) - parseInt(this.withdraw) - this.nowCash;
      console.log('shortage', this.shortage, this.showIncome, this.showExpense, parseInt(this.deposit), parseInt(this.withdraw), this.nowCash);
      var key = this.afDB.list(this.userId + '/workShift/record/' + recordDate).push({
        lastShift: this.lastShift,
        lastDate: this.lastDate,
        employee: this.employee,
        deposit: this.deposit,
        withdraw: this.withdraw,
        nowDate: this.nowDate,
        nowShift: this.nowTime,
        showExpense: this.showExpense,
        showIncome: this.showIncome,
        nowCash: this.nowCash,
        shortage: this.shortage
      }).key;
      this.afDB.list(this.userId + '/workShift/record/' + recordDate + '/' + key).set('key', key);
      this.afDB.list(this.userId + '/workShift').set('lastShift', this.nowTime);
      this.afDB.list(this.userId + '/workShift').set('lastDate', this.nowDate);
      this.afDB.list(this.userId + '/workShift').set('lastKey', key).then(e => {
        this.employee = false;
        this.deposit = undefined;
        this.withdraw = undefined;
        this.nowTime = moment().format('HH:mm');
        this.showExpense = 0;
        this.nowCash = 0;
        this.presentToast('交班完成');
        var routeDate = this.nowDateTime.format('YYYYMMDD');
        this.router.navigateByUrl('/workShift/' + routeDate + '/' + key);
      });
    } else {
      this.presentToast('選擇交班人員');
    }
  }

  selectEmployee(employee) {
    this.employee = employee;
  }

  countCash() {
    var nowCash = 0;
    if (this.thousand) { nowCash += this.thousand * 1000; }
    if (this.fiveHundred) { nowCash += this.fiveHundred * 500; }
    if (this.twoHundred) { nowCash += this.twoHundred * 200; }
    if (this.hundred) { nowCash += this.hundred * 100; }
    if (this.fifty) { nowCash += this.fifty * 50; }
    if (this.ten) { nowCash += this.ten * 10; }
    if (this.five) { nowCash += this.five * 5; }
    if (this.one) { nowCash += this.one * 1; }
    this.nowCash = nowCash;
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
  goBack() {
    this.router.navigateByUrl('/tabs/(report:report)');
    //this.navCtrl.goBack();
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



}
