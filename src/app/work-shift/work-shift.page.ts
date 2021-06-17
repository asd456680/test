import { Component, OnInit } from '@angular/core';
import { Observable } from 'rxjs/Observable';

import { NavController } from '@ionic/angular';
import { Router } from '@angular/router';
import { ActivatedRoute } from '@angular/router';

import { AlertController } from '@ionic/angular';
import { ToastController } from '@ionic/angular';
import { LocalNotifications } from '@ionic-native/local-notifications/ngx';

import { ActionSheetController } from '@ionic/angular';
import { PickerController } from '@ionic/angular';

import * as moment from 'moment';

import { Tabs, Tab } from '@ionic/angular';

import { LoadingController } from '@ionic/angular';
import { NativeStorage } from '@ionic-native/native-storage/ngx';
import { HTTP } from '@ionic-native/http/ngx';
import { HttpClient, HttpHeaders, HttpErrorResponse } from '@angular/common/http';
import 'rxjs/add/operator/map'
import { ChangeDetectorRef } from '@angular/core'
import { format, resolve } from 'url';
import { rejects } from 'assert';



import { AngularFireAuth } from 'angularfire2/auth';
import { AngularFireDatabase } from '@angular/fire/database';



@Component({
  selector: 'app-work-shift',
  templateUrl: './work-shift.page.html',
  styleUrls: ['./work-shift.page.scss'],
})
export class WorkShiftPage implements OnInit {

  constructor(private localNotifications: LocalNotifications,
    public alertController: AlertController, public toastController: ToastController,
    public navCtrl: NavController, private router: Router, private route: ActivatedRoute,
    public actionSheetController: ActionSheetController, private picker: PickerController,
    private navStorage: NativeStorage,
    private http: HTTP, private httpClient: HttpClient, public loading: LoadingController,
    private changeRef: ChangeDetectorRef
    , private afDB: AngularFireDatabase, public afAuth: AngularFireAuth,
  ) { }

  url = 'http://www.freeshops.co:3000';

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


  employeeList = {};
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
  workKey;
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

    this.navStorage.getItem('nowUser').then(
      data => {
        console.log(data);
        this.storeId = data['nowUser'];
        //============================================    this.workKey = this.route.snapshot.paramMap.get('key');
        if (this.workKey) {
          this.pageType = 'edit';
          var date = this.route.snapshot.paramMap.get('date');
          this.days = this.dateFormat(date);
        } else {
          this.pageType = 'add';
        }
        this.getEmployee().then(v => {
          this.getWorkShift();
        });
        //============================================
      }, error => {
        console.log(error);
        this.router.navigateByUrl('/login'); console.log('goToLogin');
      });
  }

  getEmployee() {
    return new Promise<Object>((resolve, rejects) => {
      var path = this.url + '/accountList/' + this.storeId;
      this.http_client('get', path, {})
        .then(res => {
          for (const key in res) {
            var account = res[key];
            if (account['accounType'] == '員工代付') {
              this.employeeList[account['account']] = account;
            }
          }
          console.log('employeeList', this.employeeList);
          resolve();
        }).catch(e => { console.log('httpClient_error', e); });
    });
  }


  getWorkShift() {
    if (this.workKey) {//edit
      this.days['year'] + '/' + this.days['mon'] + '/' + this.days['day'];

      var path = this.url + '/workShiftRecord/' + this.storeId + '/' + this.workKey;
      this.http_client('get', path, {})
        .then(res => {
          var workShift = res[0];
          console.log(workShift);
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
          this.calcRevenue();
        }).catch(e => { console.log('httpClient_error', e); });

      this.http.get(path, {}, {})
        .then(res => {
          var data = Object.values(JSON.parse(res.data));
          var workShift = data[0];
          console.log(workShift);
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
          this.calcRevenue();
        }).catch(e => { });
    } else {//add
      var path = this.url + '/workShift/' + this.storeId;
      this.http_client('get', path, {})
        .then(res => {
          var workShift = res[0];
          console.log(workShift);
          this.lastShift = workShift['lastShift'];
          this.lastDate = workShift['lastDate'];
          this.calcRevenue();
        });
    }
  }
  setReportAccount() {
    return new Promise<object>((resolve, rejects) => {
      var report = {};
      var path = this.url + '/accountList/' + this.storeId;
      this.http_client('get', path, {})
        .then(res => {
          for (const key in res) {
            var account = res[key];
            if (account['accounType'] == '支付方式' || account['accounType'] == '收款方式' || account['accounType'] == '員工代付') {
              report[account['account']] = account['account'];
            } else {
              report[account['account']] = account['accounType'];
            }
          }
          resolve(report);
          console.log('report', report);
        }).catch(e => { console.log('httpClient_error', e); });

      this.http.get(path, {}, {})
        .then(res => {
          var data = Object.values(JSON.parse(res.data));
          for (const key in data) {
            var account = res[key];
            if (account['accounType'] == '支付方式' || account['accounType'] == '收款方式' || account['accounType'] == '員工代付') {
              report[account['account']] = account['account'];
            } else {
              report[account['account']] = account['accounType'];
            }
          }
          resolve(report);
          console.log('report', report);
        }).catch(e => { });
    });
  }

  calcRevenue() {
    this.setReportAccount().then(report => {
      var recordDate = moment(this.lastDate).format('YYYY-MM-DD');
      // var orderDate = recordDate + '/' + lastDate + '/已完成';
      var income = 0, expense = 0;
      var path = this.url + '/reportRecord/day/' + this.storeId + '/' + recordDate;
      this.http_client('get', path, {})
        .then(res => {
          console.log(res);
          for (const key in res) {
            const record = res[key];
            var recordTime = moment(record['createTime']).format('HH:mm');
            if ((this.lastShift < recordTime) && (recordTime < this.nowTime)) {
              var amount = parseInt(record['amount']);
              if (record['categoryType'] == 'income' && report[record['payment']] == '現金') {
                income += amount;
              } else {
                expense += amount;
              }
            }
          }
        }).catch(e => { console.log('httpClient_error', e); });

      this.http.get(path, {}, {})
        .then(res => {
          var data = Object.values(JSON.parse(res.data));
          for (const key in data) {
            const record = res[key];
            var recordTime = moment(record['createTime']).format('HH:mm');
            if ((this.lastShift < recordTime) && (recordTime < this.nowTime)) {
              var amount = parseInt(record['amount']);
              if (record['categoryType'] == 'income' && report[record['payment']] == '現金') {
                income += amount;
              } else {
                expense += amount;
              }
            }
          }
        }).catch(e => { });

      this.showExpense = expense;
      var path = this.url + '/orderList/day/' + this.storeId + '/' + recordDate;
      this.http_client('get', path, {})
        .then(res => {
          console.log(res);
          for (const key in res) {
            const record = res[key];
            if ((this.lastShift < record['time']) && (record['time'] < this.nowTime)) {
              if (report[record['payment']] == '現金' && record['status'] == '已完成') {
                var amount = record['other']['subtotal'];
                income += amount;
              }
            }
          }
          this.showIncome = income;
          console.log('calcRevenue', this.showIncome, this.showExpense, parseInt(this.deposit), parseInt(this.withdraw), this.nowCash, this.shortage);
          if (this.workKey) {
            if (this.shortage != (this.showIncome - this.showExpense + parseInt(this.deposit) - parseInt(this.withdraw) - this.nowCash)) {
              this.shortage = this.showIncome - this.showExpense + parseInt(this.deposit) - parseInt(this.withdraw) - this.nowCash;
              this.afDB.list(this.userId + '/workShift/record/' + recordDate + '/' + this.workKey).set('shortage', this.shortage);
            }
          }
        }).catch(e => { console.log('httpClient_error', e); });
    });
  }

  saveShift() {
    if (this.employee) {
      if (!this.deposit) { this.deposit = 0; }
      if (!this.withdraw) { this.withdraw = 0; }
      this.nowDateTime = moment();
      this.nowTime = this.nowDateTime.format('HH:mm');
      this.nowDate = this.nowDateTime.format('YYYY-MM-DD');
      //var recordDate = this.nowDateTime.format('YYYY/MM/DD');
      this.shortage = this.showIncome - this.showExpense + parseInt(this.deposit) - parseInt(this.withdraw) - this.nowCash;
      console.log('shortage', this.shortage, this.showIncome, this.showExpense, parseInt(this.deposit), parseInt(this.withdraw), this.nowCash);
      var workKey = this.nowDateTime.unix();

      var path = this.url + '/workShiftRecord';
      var body: Object = {
        storeId: this.storeId,
        workKey: workKey,
        lastShift: this.lastShift,
        lastDate: moment(this.lastDate).format('YYYY-MM-DD'),
        employee: this.employee,
        deposit: this.deposit,
        withdraw: this.withdraw,
        nowDate: this.nowDate,
        nowShift: this.nowTime,
        showExpense: this.showExpense,
        showIncome: this.showIncome,
        nowCash: this.nowCash,
        shortage: this.shortage
      };
      console.log(body);
      this.http_client('post', path, body)
        .then(res => {
          var path = this.url + '/workShift';
          var body: Object = {
            storeId: this.storeId,
            lastDate: this.nowDate,
            lastShift: this.nowTime,
            lastKey: workKey
          };
          console.log(body);

        }).catch(e => { console.log('httpClient_error', e); });

      var headers = { 'Content-Type': 'application/x-www-form-urlencoded', 'charset': 'utf-8' };
      this.http.post(path, body, headers)
        .then(res => {
          var path = this.url + '/workShift';
          var body: Object = {
            storeId: this.storeId,
            lastDate: this.nowDate,
            lastShift: this.nowTime,
            lastKey: workKey
          };
          this.http.post(path, body, headers)
            .then(res => {
              var data = Object.values(JSON.parse(res.data));
            }).catch(e => { });
        }).catch(e => { });

      this.employee = false;
      this.deposit = undefined;
      this.withdraw = undefined;
      this.workKey = workKey;
      this.nowTime = moment().format('HH:mm');
      this.showExpense = 0;
      this.nowCash = 0;
      this.presentToast('交班完成');
      var routeDate = this.nowDateTime.format('YYYYMMDD');
      this.router.navigateByUrl('/workShift/' + routeDate + '/' + workKey);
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



}
