import { Component, OnInit, ViewChild } from '@angular/core';
import { Observable } from 'rxjs/Observable';

import { NavController } from '@ionic/angular';
import { Router } from '@angular/router';
import { ActivatedRoute } from '@angular/router';
import { NavigationEnd } from '@angular/router';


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
import 'rxjs/add/observable/interval';
import 'rxjs/add/operator/mergeMapTo';
import 'rxjs/add/operator/map';

import { format, resolve } from 'url';
import { rejects } from 'assert';
import { ChangeDetectorRef } from '@angular/core'
import { AngularFireAuth } from 'angularfire2/auth';


@Component({
  selector: 'app-report',
  templateUrl: './report.page.html',
  styleUrls: ['./report.page.scss'],
})
export class ReportPage implements OnInit {

  @ViewChild('myCanvas') myCanvas;
  myChart: any;

  constructor(
    public alertController: AlertController, public toastController: ToastController,
    public navCtrl: NavController, private router: Router, private route: ActivatedRoute,
    public actionSheetController: ActionSheetController,
    private navStorage: NativeStorage,
    private http: HTTP, private httpClient: HttpClient, public loading: LoadingController,
    private changeRef: ChangeDetectorRef// this.changeRef.detectChanges();
    , public afAuth: AngularFireAuth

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
  substringTime(prop: string) {
    return prop.substring(0, 5);
  }

  //userId;
  storeId;
  status;
  identity;


  hasRecordData = {};
  hasOrderData = {};
  hasWorkData = {};

  showOrder = {};
  showRecord = {};
  showWorkShift = {};

  showIncome = 0;
  showExpense = 0;
  showRevenue = 0;

  //daysHasData;
  url = 'http://www.freeshops.co:3000';
  thisDay;
  subscription;


  async ngOnInit() {
    console.log('ngOnInit');
    await this.onEnter();

    this.subscription = this.router.events.subscribe((event) => {
      if (event instanceof NavigationEnd && event.url === '/tabs/(report:report)') {
        this.onEnter();
      }
    });
  }

  async onEnter(): Promise<void> {
    console.log('onEnter');

    this.navStorage.getItem('shopInfo').then(
      data => {
        console.log(data);
        this.storeId = data['nowUser'];
        this.status = data['status'];
        this.identity = data['identity']
        //============================================
        this.initData();
        //============================================
      }, error => {
        console.log(error);
        /*this.storeId = 'store111';
        this.initData();
        //*/this.router.navigateByUrl('/login'); console.log('goToLogin');
      });
  }

  initData() {
    this.showMoment = moment();
    this.thisDay = moment(this.showMoment).format('YYYY-M-DD');
    console.log(this.thisDay);
    this.getWorkShift().then(v => {
      this.showCanlen(this.showMoment);
    }).catch(v => {
      this.showCanlen(this.showMoment);
    });
  }

  ionViewWillEnter() { console.log('ionViewWillEnter'); }
  ionViewDidEnter() { console.log('ionViewDidEnter'); }

  ionViewWillLeave() { console.log('ionViewWillLeave'); }
  ionViewDidLeave() { console.log('ionViewDidLeave'); }
  ngOnDestroy() {
    console.log('ngOnDestroy');
    this.subscription.unsubscribe();
  }
  showCanlen(date) {
    console.log('showCanlen', date.format('YYYY/MM'));
    var mon = parseInt(this.showMon);
    this.canlen = {};
    const currentWeekday = moment(date).date(1).weekday(); // 获取当月1日为星期几 value(0-6)
    const lastMonthDays = moment(date).subtract(1, 'months').daysInMonth(); // 获取上月天数
    const currentMonthDays = moment(date).daysInMonth(); // 获取当月天数
    for (var lastmon = (lastMonthDays - currentWeekday + 1); lastmon <= lastMonthDays; lastmon++) {
      if (lastmon < 10) { var nowDay = '0' + lastmon; } else { var nowDay = lastmon.toString(); }
      this.canlen[this.showYear + '-' + (mon - 1) + '-' + nowDay] = { 'day': lastmon, 'thismon': false };
    }
    for (var thismon = 1; thismon <= currentMonthDays; thismon++) {
      if (thismon < 10) { var nowDay = '0' + thismon; } else { var nowDay = thismon.toString(); }
      this.canlen[this.showYear + '-' + mon + '-' + nowDay] = { 'day': thismon, 'thismon': true };
    }
    for (var nextmon = 1; nextmon <= (42 - currentMonthDays - currentWeekday); nextmon++) {
      if (nextmon < 10) { var nowDay = '0' + nextmon; } else { var nowDay = nextmon.toString(); }
      this.canlen[this.showYear + '-' + (mon + 1) + '-' + nowDay] = { 'day': nextmon, 'thismon': false };
    }
    console.log(this.canlen);
    //================================orderList===========================================
    this.http.get(this.url + '/orderList/mon/' + this.storeId + '/' + this.showYear + '-' + this.showMon, {}, {})
      .then(res => {
        var hasOrderData = Object.values(JSON.parse(res.data));
        hasOrderData.forEach(orderItem => {
          var mon_date = moment(orderItem['date'] + 'T' + orderItem['time']).format('YYYY-M-DD');
          if (orderItem['status'] == 'success') {
            if (this.hasOrderData[mon_date]) { } else { this.hasOrderData[mon_date] = []; }
            this.hasOrderData[mon_date].push(orderItem);
            this.canlen[mon_date]['hasData'] = true;
          }
        });
        this.updateDetail();
      }).catch(e => {
        this.http_client('get', this.url + '/orderList/mon/' + this.storeId + '/' + this.showYear + '-' + this.showMon, {})
          .then(hasOrderData => {
            console.log('hasOrderData', hasOrderData);
            Object.values(hasOrderData).forEach(orderItem => {
              var mon_date = moment(orderItem['date'] + 'T' + orderItem['time']).format('YYYY-M-DD');
              if (orderItem['status'] == 'success') {
                if (this.hasOrderData[mon_date]) { } else { this.hasOrderData[mon_date] = []; }
                this.hasOrderData[mon_date].push(orderItem);
                this.canlen[mon_date]['hasData'] = true;
              }
            });
            this.updateDetail();
          }).catch(e => { console.log('httpClient_error', e); });
      });

    //===============================reportRecord==================================

    var path = this.url + '/reportRecord/mon/' + this.storeId + '/' + this.showYear + '-' + this.showMon;
    this.http.get(path, {}, {})
      .then(res => {
        var hasRecordData = Object.values(JSON.parse(res.data));
        hasRecordData.forEach(record => {
          var mon_date = moment(record['date']).format('YYYY-M-DD');
          if (this.hasRecordData[mon_date]) { } else { this.hasRecordData[mon_date] = []; }
          this.hasRecordData[mon_date].push(record);
          this.canlen[mon_date]['hasData'] = true;
        });
        this.updateDetail();
      }).catch(e => {
        this.http_client('get', path, {})
          .then(hasRecordData => {
            console.log(path,'hasRecordData', hasRecordData);
            Object.values(hasRecordData).forEach(record => {
              var mon_date = moment(record['date']).format('YYYY-M-DD');
              if (this.hasRecordData[mon_date]) { } else { this.hasRecordData[mon_date] = []; }
              this.hasRecordData[mon_date].push(record);
              this.canlen[mon_date]['hasData'] = true;
            });
            this.updateDetail();
          }).catch(e => { console.log('httpClient_error', e); });
      });


  }
  //===============================workShiftRecord==================================
  getWorkShift() {
    return new Promise<object>((resolve, rejects) => {
      console.log(moment(this.showMoment).format('YYYY-MM-DD'));
      var nowDate = moment(this.showMoment).format('YYYY-MM-DD');
      var path = this.url + '/workShiftRecord/count/' + this.storeId + '/' + nowDate;
      this.http.get(path, {}, {})
        .then(res => {
          var countWorkData = Object.values(JSON.parse(res.data));
          if (countWorkData[0]['count(*)'] >= 1) {
            var path = this.url + '/workShiftRecord/date/' + this.storeId + '/' + nowDate;
            this.http.get(path, {}, {})
              .then(res => {
                var hasWorkData = Object.values(JSON.parse(res.data));
                hasWorkData.forEach(workItem => {
                  var mon_date = moment(workItem['nowDate']).format('YYYY-M-DD');
                  if (this.hasWorkData[mon_date]) { } else { this.hasWorkData[mon_date] = {}; }
                  if (this.hasWorkData[mon_date][workItem['workKey']]) { } else { this.hasWorkData[mon_date][workItem['workKey']] = {}; }
                  this.hasWorkData[mon_date][workItem['workKey']] = workItem;
                });
                resolve();
              }).catch(e => { });
          } else {
            rejects();
          }
        }).catch(e => {
          this.http_client('get', path, {})
            .then(countWorkData => {
              console.log(countWorkData);
              if (countWorkData[0]['count(*)'] >= 1) {
                var path = this.url + '/workShiftRecord/date/' + this.storeId + '/' + nowDate;
                this.http_client('get', path, {})
                  .then(hasWorkData => {
                    console.log('hasWorkData', hasWorkData);
                    Object.values(hasWorkData).forEach(workItem => {
                      var mon_date = moment(workItem['nowDate']).format('YYYY-M-DD');
                      console.log('mon_date', mon_date);
                      if (this.hasWorkData[mon_date]) { } else { this.hasWorkData[mon_date] = {}; }
                      if (this.hasWorkData[mon_date][workItem['workKey']]) { } else { this.hasWorkData[mon_date][workItem['workKey']] = {}; }
                      this.hasWorkData[mon_date][workItem['workKey']] = workItem;
                      console.log('this.hasWorkData', this.hasWorkData);
                    });
                    resolve();
                  }).catch(e => { console.log('httpClient_error', e); });
              } else {
                rejects();
              }
            }).catch(e => { console.log('httpClient_error', e); });
        });
    });
  }
  tapDay(days) {
    console.log('tapDay', this.thisDay);
    if (days.thismon) {
      var dateRange = days.day - parseInt(this.showDay);
      if (dateRange > 0) {
        this.showMoment = moment(this.showMoment).add(dateRange, 'days');
      } else if (dateRange < 0) {
        dateRange = Math.abs(dateRange);
        this.showMoment = moment(this.showMoment).subtract(dateRange, 'days');
      } else { console.log(dateRange); }
      this.showDay = moment(this.showMoment).format('DD');
      this.thisDay = moment(this.showMoment).format('YYYY-M-DD');

      this.getWorkShift().then(v => {
        this.updateDetail();
      }).catch(e => {
        this.updateDetail();
      });
    } else { }
  }

  updateDetail() {
    console.log('updateDetail', this.hasOrderData[this.thisDay], this.hasOrderData, this.thisDay);
    this.showOrder = {};
    if (this.hasOrderData[this.thisDay]) {
      Object.values(this.hasOrderData[this.thisDay]).forEach(orderItem => {
        this.showOrder[orderItem['orderKey']] = orderItem;
      });
    }
    this.showRecord = {};
    if (this.hasRecordData[this.thisDay]) {
      Object.values(this.hasRecordData[this.thisDay]).forEach(record => {
        this.showRecord[record['reportKey']] = record;
      });
    }
    this.showWorkShift = {};
    if (this.hasWorkData[this.thisDay]) {
      Object.values(this.hasWorkData[this.thisDay]).forEach(workShift => {
        this.showWorkShift[workShift['workKey']] = workShift;
      });
    }
    this.calcRevenue();
  }
  calcRevenue() {
    var income = 0, expense = 0;
    //console.log('showRecord', this.showRecord);
    if (this.showRecord) {
      Object.values(this.showRecord).forEach(item => {
        var amount = parseInt(item['amount']);
        if (item['categoryType'] == 'income') {
          income += amount;
        } else {
          expense += amount;
        }
      });
    }
    this.showExpense = expense;

    //console.log('showOrder', this.showOrder);
    if (this.showOrder) {
      Object.values(this.showOrder).forEach(item => {
        if (item['status'] == 'success') {
          var amount = item['subtotal'];
          income += amount;
        }
      });
    } else { }

    this.showIncome = income;
    this.showRevenue = income - expense;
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

  goToAddNewExpense() {
    var date = this.showYear + this.showMon + this.showDay;
    this.router.navigateByUrl('/addNewExpense/' + date);
  }
  goToEditExpense(recordItem) {
    var date = this.showYear + this.showMon + this.showDay;
    this.router.navigateByUrl('/addNewExpense/' + date + '/' + recordItem['reportKey']);
  }
  goToOrderDetail(orderItem) {
    var date = this.showYear + this.showMon + this.showDay;
    this.router.navigateByUrl('/orderDetail/' + date + '/' + orderItem['orderKey']);
  }
  goToWorkShift() {
    this.router.navigateByUrl('/workShift');
  }
  goToEditWorkShift(workShift) {
    var date = this.showYear + this.showMon + this.showDay;
    this.router.navigateByUrl('/workShift/' + date + '/' + workShift.workKey);
  }
  goToAnalysis() {
    this.router.navigateByUrl('/analysis');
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
        if (item['other']['status'] == 'success') {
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
           if (item['other']['status'] == 'success') {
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
