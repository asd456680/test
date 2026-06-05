import { environment } from '../../environments/environment';

import { Component, OnInit, ViewChild } from '@angular/core';
import { Observable } from 'rxjs/Observable';

import { NavController } from '@ionic/angular';
import { Router } from '@angular/router';
import { ActivatedRoute } from '@angular/router';
import { NavigationEnd } from '@angular/router';

import { AlertController } from '@ionic/angular';
import { ToastController } from '@ionic/angular';
import { LoadingController } from '@ionic/angular';
import { ActionSheetController } from '@ionic/angular';
import { PickerController } from '@ionic/angular';

import * as moment from 'moment';

import { HTTP } from '@ionic-native/http/ngx';
import { HttpClient, HttpHeaders, HttpErrorResponse } from '@angular/common/http';
import { LocalNotifications } from '@ionic-native/local-notifications/ngx';
import { NativeStorage } from '@ionic-native/native-storage/ngx';

import { ChangeDetectorRef } from '@angular/core'
import { Platform } from '@ionic/angular';

@Component({
  selector: 'app-deli-report',
  templateUrl: './deli-report.page.html',
  styleUrls: ['./deli-report.page.scss'],
})
export class DeliReportPage implements OnInit {

  constructor(
    public alertController: AlertController, public toastController: ToastController,
    public navCtrl: NavController, private router: Router, private route: ActivatedRoute,
    public actionSheetController: ActionSheetController,
    private navStorage: NativeStorage,
    private http: HTTP, private httpClient: HttpClient, public loading: LoadingController,
    private platform: Platform, private changeRef: ChangeDetectorRef// this.changeRef.detectChanges();
  ) { moment.locale('zh-tw'); }

  canlen = {};

  weekdays = ['日', '一', '二', '三', '四', '五', '六'];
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
  deliverId;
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
  url = environment.apiUrl;
  thisDay;
  subscription;

  lastPage;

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
    this.platform.ready().then(() => {
      this.navStorage.getItem('shopInfo').then(
        data => {
          console.log(data);
          this.deliverId = data['nowUser'];
          this.status = data['status'];
          this.identity = data['identity']
          //============================================
          this.navStorage.getItem('lastPage').then(
            lastPage => {
              console.log('lastPage', lastPage);
              if (lastPage == 'orderDetail') {
                this.lastPage = 'orderDetail';
              } else {
                this.navStorage.setItem('lastPage', 'report');
                this.lastPage = 'report';
                this.initData();
              }
            });
          //============================================
        }, error => {
          console.log(error);
          /*  this.deliverId = 'deliver001'; //x01f5l4t
          this.initData();
          // */ this.presentToast('網路不穩，請嘗試重開或刷新');this.router.navigateByUrl('/login'); console.log('goToLogin');
        });
    });
  }

  doRefresh(event) {
    this.showDay = moment(this.showMoment).format('DD');
    this.thisDay = moment(this.showMoment).format('YYYY-M-DD');
    console.log('doRefresh', this.showDay, this.thisDay);
    this.getWorkShift().then(v => {
      this.showCanlen(this.showMoment);
    }).catch(e => {
      this.showCanlen(this.showMoment);
    });

    setTimeout(() => {
      event.target.complete();
    }, 2000);
  }
  initData() {
    this.navStorage.setItem('lastPage', 'report');
    this.showMoment = moment();
    this.showYear = moment(this.showMoment).format('YYYY');
    this.showMon = moment(this.showMoment).format('MM');
    this.showDay = moment(this.showMoment).format('DD');
    this.thisDay = moment(this.showMoment).format('YYYY-M-DD');
    this.changeRef.detectChanges();
    console.log('initData', this.thisDay);
    this.getWorkShift().then(v => {
      this.showCanlen(this.showMoment);
    }).catch(v => {
      this.showCanlen(this.showMoment);
    });
  }

  ionViewWillEnter() { console.log('ionViewWillEnter'); }
  ionViewDidEnter() {
    this.initData();
    console.log('ionViewDidEnter');
  }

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
    this.hasOrderData = {};
    this.hasRecordData = {};
    this.hasWorkData = {};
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
    //================================orderList===========================================
    this.fetchURL('get', this.url + '/orderList/delivermon/' + this.deliverId + '/' + this.showYear + '-' + this.showMon, {})
      .then(hasOrderData => {
        console.log('hasOrderData', hasOrderData);
        for (const key in hasOrderData) {
          const orderItem = hasOrderData[key];// console.log(orderItem);
          var mon_date = moment(orderItem['date'] + 'T' + orderItem['time']).format('YYYY-M-DD');
          // if (orderItem['status'] == 'success') {
          if (this.hasOrderData[mon_date]) { } else { this.hasOrderData[mon_date] = []; }
          this.hasOrderData[mon_date].push(orderItem);
          this.canlen[mon_date]['hasData'] = true;
          // }
        }
        // console.log(this.canlen);
        this.updateDetail();
      }).catch(e => { });

    //===============================reportRecord==================================
    var path = this.url + '/reportRecord/mon/' + this.deliverId + '/' + this.showYear + '-' + this.showMon;
    this.fetchURL('get', path, {})
      .then(hasRecordData => {
        console.log(path, 'hasRecordData', hasRecordData);
        for (const key in hasRecordData) {
          const record = hasRecordData[key];
          var mon_date = moment(record['date']).format('YYYY-M-DD');
          if (this.hasRecordData[mon_date]) { } else { this.hasRecordData[mon_date] = []; }
          this.hasRecordData[mon_date].push(record);
          this.canlen[mon_date]['hasData'] = true;
        }
        this.updateDetail();
      }).catch(e => { console.log('httpClient_error', e); });
  }
  //===============================workShiftRecord==================================
  getWorkShift() {
    return new Promise<void>((resolve, rejects) => {
      console.log(moment(this.showMoment).format('YYYY-MM-DD'));
      var nowDate = moment(this.showMoment).format('YYYY-MM-DD');
      var path = this.url + '/workShiftRecord/count/' + this.deliverId + '/' + nowDate;
      this.fetchURL('get', path, {})
        .then(countWorkData => {
          console.log(countWorkData);
          if (countWorkData[0]['count(*)'] >= 1) {
            var path = this.url + '/workShiftRecord/date/' + this.deliverId + '/' + nowDate;
            this.fetchURL('get', path, {})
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
              }).catch(e => {  });
          } else {
            rejects();
          }
        }).catch(e => {  });
    });
  }
  tapDay(days) {
    console.log('tapDay', days);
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
    this.changeRef.detectChanges();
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
    this.changeRef.detectChanges();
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
    this.tapDay({ "day": moment(this.showMoment).format('DD'), "thismon": true, "hasData": true })
  }

  goToAddNewExpense() {
    var date = this.showYear + this.showMon + this.showDay;
    this.router.navigateByUrl('/addNewExpense/' + date);
  }
  goToEditExpense(recordItem) {
    var date = this.showYear + this.showMon + this.showDay;
    this.router.navigateByUrl('/addNewExpense/' + date + '/' + recordItem['reportKey']);
  }
  async goToOrderDetail(orderItem) {
    /*console.log(orderItem);
    const actionSheet = await this.actionSheetController.create({
      header: '管理' + orderItem['numberPlate'] + orderItem['mealStyle'],
      buttons: [
        {
          text: '查看訂單', icon: 'ios-eye', handler: () => {
            */
    var date = this.showYear + this.showMon + this.showDay;
    this.router.navigateByUrl('/order/' + orderItem['storeId'] + '/' + orderItem['orderKey']);
   console.log(orderItem)
    this.navStorage.setItem('lastPage', 'orderDetail').then(() => {
      this.navStorage.getItem('lastPage').then(
        data => {
          console.log('lastPage', data)
        });
    });
    /*}
});
    },
    {
      text: '刪除訂單', icon: 'ios-trash', handler: () => {
        this.deleteOrder(orderItem);
      }
    },
    { text: '取消', role: 'cancel', handler: () => { console.log('Cancel clicked'); } }
  ]
});
await actionSheet.present();*/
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

  //====================================fetchURL====================================================
  fetchURL(method: string, path: string, body: Object) {
    var option = { headers: new HttpHeaders({ 'Content-Type': 'application/json' }) };
    var proxy = '';//'https://cors-anywhere.herokuapp.com/';
    const waitConn = setTimeout(() => {
      this.presentToast('請檢查網路連線。Check your connection.');
    }, 5000);
    if (method == 'get') {
      return new Promise<Object>((resolve, reject) => {
        this.httpClient.get(proxy + path)//.subscribe(res => { resolve(res); }, error => { console.log('httpClient_error', error); reject(error); });
          .subscribe(res => {
            clearTimeout(waitConn); resolve(res);
          }, error => { reject(error); clearTimeout(waitConn); });
      });
    } else if (method == 'post') {
      return new Promise<Object>((resolve, reject) => {
        this.loading.create().then((response) => {
          response.present(); this.httpClient.post(proxy + path, body, option)//.subscribe(res => { resolve(res); }, error => { console.log('httpClient_error', error); reject(error); });
            .subscribe(res => {
              this.loading.dismiss(); clearTimeout(waitConn); resolve(res);
            }, error => { this.loading.dismiss(); reject(error); console.log('httpClient_error', JSON.stringify(error)); });
        });
      });
    } else if (method == 'patch') {
      return new Promise<Object>((resolve, reject) => {
        this.loading.create().then((response) => {
          response.present(); this.httpClient.patch(proxy + path, body, option)//.subscribe(res => { resolve(res); }, error => { console.log('httpClient_error', error); reject(error); });
            .subscribe(res => {
              this.loading.dismiss(); /*clearTimeout(waitConn);*/ resolve(res);
            }, error => { this.loading.dismiss(); reject(error); console.log('httpClient_error', JSON.stringify(error)); });
        });
      });
    } else if (method == 'delete') {
      return new Promise<Object>((resolve, reject) => {
        this.loading.create().then((response) => {
          response.present(); this.httpClient.delete(proxy + path, option)//.subscribe(res => { resolve(res); }, error => { console.log('httpClient_error', error); reject(error); });
            .subscribe(res => {
              this.loading.dismiss(); /*clearTimeout(waitConn);*/ resolve(res);
            }, error => { this.loading.dismiss(); reject(error); console.log('httpClient_error', JSON.stringify(error)); });
        });
      });
    } else { alert('method不屬於其中'); }
  }
  //======================================================================================
}
