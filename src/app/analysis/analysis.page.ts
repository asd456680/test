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
  percent(one, two) {
    var percent = Math.round((one / two) * 1000) / 10;
    return percent;
  }

  userId;
  storeId;
  analysisType = 'sale';

  start = moment().format('YYYY/MM/DD');
  end;
  period = 'today';
  //==========================
  income = 0;
  expense = 0;
  transfer = 0;
  accountExpense;
  accountIncome;
  accountTransfer;
  surplus = 0;
  cash_surplus = 0;
  //==========================
  menuList;
  menuClass;
  className: string;

  quan: number = 0;
  quanPercent = 100;
  amount: number = 0;
  amountPercent = 100;
  //==========================
  payDetail = {};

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
    });
    console.log('ngOnInit');
  }


  ionViewWillLeave() { console.log('ionViewWillLeave'); }
  ionViewDidLeave() { console.log('ionViewDidLeave'); }
  ngOnDestroy() { console.log('ngOnDestroy'); }

  ionViewDidEnter() { console.log('ionViewDidEnter'); }
  ionViewWillEnter() {
    console.log('ionViewWillEnter');
    this.checkPageEncrypt();
  }

  checkPageEncrypt() {
    var encrypt;
    this.afDB.database.ref(this.userId + '/setting/encrypt/reportPage')
      .once('value', function (snapshot) {
        encrypt = snapshot.val(); console.log('encrypt', encrypt);
      }).then(e => {
        if (encrypt) {
          this.checkPage();
        } else {
          if (this.analysisType == 'sale') {
            this.resetAccount();
          } else {
            this.resetMenuClass();
          }
        }
      });
  }

  async checkPage() {
    const alert = await this.alertController.create({
      header: '此頁面已加密，請輸入密碼',
      inputs: [{ name: 'pagePsw', type: 'password' }],
      buttons: [
        {
          text: '取消', role: 'cancel', cssClass: 'secondary', handler: () => {
            console.log('取消');
            this.presentToast('密碼錯誤，返回上頁');
            this.router.navigateByUrl('/tabs/(report:report)');
          }
        }, {
          text: '確定', handler: data => {
            var pass;
            this.afDB.database.ref(this.userId + '/setting/encrypt/pagePassW').once('value', function (snapshot) {
              pass = snapshot.val(); console.log(pass);
            }).then(e => {
              if (data.pagePsw == pass) {
                if (this.analysisType == 'sale') {
                  this.resetAccount();
                } else {
                  this.resetMenuClass();
                }
              } else {
                this.presentToast('密碼錯誤，返回上頁');
                this.router.navigateByUrl('/tabs/(report:report)');
              }
            });
          }
        }
      ]
    });
    await alert.present();
  }
  doRefresh(event) {
    if (this.analysisType == 'sale') {
      this.resetAccount();
    } else {
      this.resetMenuClass();
    }
    setTimeout(() => {
      console.log('Async operation has ended');
      event.target.complete();
    }, 2000);
  }
  //=====================================================================================================
  resetAccount() {
    console.log('resetAccount');
    var that = this;
    var DBaccounType = this.afDB.database.ref(this.userId + '/setting/accounType');
    DBaccounType.once('value', function (snapshot) {
      var item = snapshot.val();
      that.income = 0;
      that.expense = 0;
      that.cash_surplus = 0;
      that.accountIncome = {};
      that.accountExpense = {};
      that.accountExpense['未付'] = {};
      that.accountExpense['未付']['account'] = '未付';
      that.accountExpense['未付']['total'] = 0;
      that.accountIncome['餐後'] = {};
      that.accountIncome['餐後']['account'] = '餐後';
      that.accountIncome['餐後']['total'] = 0;
      Object.keys(item).forEach(pay => {//console.log(pay);
        that.accountIncome[pay] = {};
        that.accountIncome[pay]['account'] = pay;
        that.accountIncome[pay]['total'] = 0;
        that.accountExpense[pay] = {};
        that.accountExpense[pay]['account'] = pay;
        that.accountExpense[pay]['total'] = 0;
      });//console.log(that.accountIncome, that.accountExpense);
    }).then(e => {
      var that = this;
      var DBaccountList = this.afDB.database.ref(this.userId + '/setting/accountList/代付');
      DBaccountList.once('value', function (snapshot) {
        var item = snapshot.val();
        that.transfer = 0;
        that.accountTransfer = {};
        Object.keys(item).forEach(account => {//console.log(account);
          that.accountTransfer[account] = {};
          that.accountTransfer[account]['account'] = account;
          that.accountTransfer[account]['total'] = 0;
        });
      }).then(e => {
        this.resetTotal(this.period);
      });
    });

  }
  //-----------------------------------------------------------------------------------------------------
  resetMenuClass() {
    console.log('resetMenuClass');
    var that = this; var classList = []; var orderItem;
    var DBMenuClass = this.afDB.database.ref(this.userId + '/menuClass');
    DBMenuClass.once('value', function (snapshot) {
      var item = snapshot.val(); console.log('menuClass', item);
      that.menuClass = item;
      Object.values(item).forEach(element => {//{className: "3", createTime: 20200213133333}
        that.menuClass[element['className']]['quan'] = 0;
        that.menuClass[element['className']]['quanPercent'] = 0;
        that.menuClass[element['className']]['amount'] = 0;
        that.menuClass[element['className']]['amountPercent'] = 0;
      });
      orderItem = Object.values(item).sort(function (one, two) {
        return one['createTime'] - two['createTime'];
      });
    }).then(e => {
      this.showList(orderItem[0]['className']);
    });
  }

  showList(className) {
    console.log('showList');
    this.className = className; //console.log(this.className);
    var that = this;
    var DBMenuList = this.afDB.database.ref(this.userId + '/menuList/' + this.className);
    DBMenuList.once('value', function (snapshot) {
      var item = snapshot.val(); console.log('menuList', item);
      if (item) {
        that.menuList = item;
        Object.values(item).forEach(element => {//{createTime: 20200220130451, descript: "", minPrice: 20, name: "dsdasd", speClass: {…}, …}
          that.menuList[element['name']]['quan'] = 0;
          that.menuList[element['name']]['quanPercent'] = 0;
          that.menuList[element['name']]['amount'] = 0;
          that.menuList[element['name']]['amountPercent'] = 0;
        });
      } else {
        that.menuList = false;
      }
    }).then(e => {
      this.resetTotal(this.period);
    });
  }
  //=====================================================================================================

  resetTotal(period) {
    this.period = period;
    console.log('resetTotal');
    if (this.analysisType == 'sale') {
      var that = this;
      var DBaccounType = this.afDB.database.ref(this.userId + '/setting/accounType');
      DBaccounType.once('value', function (snapshot) {
        var item = snapshot.val();
        that.income = 0;
        that.expense = 0;
        that.cash_surplus = 0;
        that.accountIncome['餐後']['total'] = 0;
        that.accountExpense['未付']['total'] = 0;
        Object.keys(item).forEach(pay => {//console.log(pay);
          that.accountIncome[pay]['total'] = 0;
          that.accountExpense[pay]['total'] = 0;
        });//console.log(that.accountIncome, that.accountExpense);
      }).then(e => {
        var that = this;
        var DBaccountList = this.afDB.database.ref(this.userId + '/setting/accountList/代付');
        DBaccountList.once('value', function (snapshot) {
          var item = snapshot.val(); //console.log(item);
          that.transfer = 0;
          Object.keys(item).forEach(account => {//console.log(account);
            that.accountTransfer[account]['total'] = 0;
          });
        }).then(e => {
          this.changeDuringTime();
        });
      });
    } else {
      this.quan = 0;
      this.amount = 0;
      var that = this;
      var DBMenuClass = this.afDB.database.ref(this.userId + '/menuClass');
      DBMenuClass.once('value', function (snapshot) {
        var item = snapshot.val(); //console.log(item);
        Object.values(item).forEach(className => {//{className: "3", createTime: 20200213133333}
          that.menuClass[className['className']]['quan'] = 0;
          that.menuClass[className['className']]['quanPercent'] = 0;
          that.menuClass[className['className']]['amount'] = 0;
          that.menuClass[className['className']]['amountPercent'] = 0;
        });
      }).then(e => {
        var DBMenuList = this.afDB.database.ref(this.userId + '/menuList/' + this.className);
        DBMenuList.once('value', function (snapshot) {
          var item = snapshot.val(); //console.log(item);
          if (item) {
            Object.values(item).forEach(itemName => {//{createTime: 20200220130451, descript: "", minPrice: 20, name: "dsdasd", speClass: {…}, …}
              that.menuList[itemName['name']]['quan'] = 0;
              that.menuList[itemName['name']]['quanPercent'] = 0;
              that.menuList[itemName['name']]['amount'] = 0;
              that.menuList[itemName['name']]['amountPercent'] = 0;
            });
          }
        }).then(e => {
          this.changeDuringTime();
        });
      });
    }
  }

  changeDuringTime() {
    console.log('changeDuringTime');
    var today = moment();//.format('YYYY/MM/DD');
    if (this.period == 'today') {
      this.start = today.format('YYYY/MM/DD');
      this.end = this.start;
      this.duringTime(this.start);
    } else if (this.period == 'thisMon') {
      var daysInMonth = today.daysInMonth();
      this.start = today.format('YYYY/MM/') + '01';
      this.end = today.format('YYYY/MM/') + daysInMonth;
      this.duringTime(today.format('YYYY/MM'));
    } else if (this.period == 'thisYear') {
      this.start = today.format('YYYY') + '/01/01';
      this.end = today.format('YYYY') + '/12/31'
      this.duringTime(today.format('YYYY'));
    } else if (this.period == 'thisWeek') {
      var startDayWeekday = today.weekday();
      var startDay = moment().subtract(startDayWeekday, 'day');
      this.start = startDay.format('YYYY/MM/DD');
      this.end = startDay.add(6, 'day').format('YYYY/MM/DD');
      this.calcDuringTime();
    } else if (this.period == 'custom') {
      this.datetimePicker();
    }
    console.log(this.period, this.start, this.end);
  }

  duringTime(date) {
    console.log(date);
    this.payDetail = {};
    var orderList;
    this.afDB.database.ref(this.userId + '/orderList/' + date)
      .once('value', function (snapshot) { orderList = snapshot.val(); console.log(orderList); })
      .then(e => {
        if (orderList) {
          if (this.period == 'thisYear') {
            Object.values(orderList).forEach(item => {
              Object.values(item).forEach(item => {
                Object.values(item).forEach(item => {
                  if (item['已完成']) { this.calcOrderTotal(item['已完成']); }
                });
              });
            });
          } else if (this.period == 'thisMon') {//{27: {…}, 29: {…}, 30: {…}}
            Object.values(orderList).forEach(item => {
              Object.values(item).forEach(item => {
                if (item['已完成']) { this.calcOrderTotal(item['已完成']); }
              });
            });
          } else if (this.period == 'today') {
            Object.values(orderList).forEach(item => {
              if (item['已完成']) { this.calcOrderTotal(item['已完成']); }
            });
          } else if (this.period == 'thisWeek') {
            Object.values(orderList).forEach(item => {
              if (item['已完成']) { this.calcOrderTotal(item['已完成']); }
            });
          } else {
            Object.values(orderList).forEach(item => {
              if (item['已完成']) { this.calcOrderTotal(item['已完成']); }
            });
          }
        } else { }
      });
    if (this.analysisType == 'sale') {
      var report;
      this.afDB.database.ref(this.userId + '/report/record/' + date)
        .once('value', function (snapshot) { report = snapshot.val(); })
        .then(e => {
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
    } else { }
  }

  calcOrderTotal(keyList) {//console.log('calcOrderTotal', keyList);
    if (this.analysisType == 'sale') {
      Object.values(keyList).forEach(id => {//console.log('keyList', id);
        var other = id['other']; //console.log('orderList', other);
        if (other['status'] == '已完成') {
          this.income += other['subtotal']; //console.log(this.income);
          this.accountIncome[other['payment']]['total'] += other['subtotal'];//console.log(this.accountIncome);
          if (other['payment'] == '現金') { this.cash_surplus += other['subtotal']; console.log('cash_surplus', this.cash_surplus); }
          this.setPayDetail('order', 'income', other['payment'], id);
        }
      });
    } else {
      Object.values(keyList).forEach(id => {//console.log('orderList_itemId', id['itemId']);
        if (id['other']['status'] == '已完成') {//console.log(Object.values(itemId));
          Object.values(id['itemId']).forEach(key => {//console.log(key);
            this.quan += key['quan'];
            this.amount += key['quan'] * key['price'];
            this.menuClass[key['className']]['quan'] += key['quan'];
            this.menuClass[key['className']]['amount'] += key['quan'] * key['price'];
            if (this.className == key['className']) {
              this.menuList[key['itemName']]['quan'] += key['quan'];
              this.menuList[key['itemName']]['amount'] += key['quan'] * key['price'];
            }
          });//console.log(this.amount, this.quan);
        }
      });
    }
  }

  calcReportTotal(keyList) {//console.log('calcReportTotal', keyList);
    var report = {};
    this.afDB.database.ref(this.userId + '/setting/accountList')
      .once('value', function (snapshot) {
        var item = snapshot.val();
        if (item) {
          Object.values(item).forEach(item => {
            Object.values(item).forEach(item => {
              report[item['account']] = item['accounType'];
            });
          });
        }
      }).then(e => {
        console.log('report', report);
        Object.values(keyList).forEach(id => {//console.log('id', id);
          var amount = parseInt(id['amount']);
          var account = id['account'];
          if (id['categoryType'] == 'expense') {
            this.expense += amount; //console.log('expense', this.accountExpense[report[account]]);
            this.accountExpense[report[account]]['total'] += amount;
            if (report[account] == '現金') { this.cash_surplus -= amount; console.log('report_expense', this.cash_surplus); }
            this.setPayDetail('report', 'expense', report[account], id);
            //console.log('expense', this.accountExpense);
          } else if (id['categoryType'] == 'income') {
            this.income += amount; //console.log(this.income);
            this.accountIncome[report[account]]['total'] += amount;
            if (report[account] == '現金') { this.cash_surplus += amount; console.log('report_income', this.cash_surplus); }
            this.setPayDetail('report', 'income', report[account], id);
            //console.log('income', this.accountIncome);
          } else {
            this.transfer += amount; //console.log('transfer', this.transfer);
            this.accountTransfer[account]['total'] += amount;
            this.setPayDetail('report', 'transfer', account, id);
            //console.log('transfer', this.accountTransfer);
          }
        });
      });
  }


  setPayDetail(type, categoryType, payType, id) {
    console.log(this.payDetail);
    if (type == 'order') {
      var other = id['other'];
      var date = this.dateFormat(other['date']);
    } else {
      var date = this.dateFormat(id['date']);
    }
    if (!this.payDetail[categoryType]) { this.payDetail[categoryType] = {}; }
    if (!this.payDetail[categoryType][payType]) { this.payDetail[categoryType][payType] = {}; }
    if (!this.payDetail[categoryType][payType][date['year']]) { this.payDetail[categoryType][payType][date['year']] = {}; }
    if (!this.payDetail[categoryType][payType][date['year']][date['mon']]) { this.payDetail[categoryType][payType][date['year']][date['mon']] = {}; }
    if (!this.payDetail[categoryType][payType][date['year']][date['mon']][date['date']]) { this.payDetail[categoryType][payType][date['year']][date['mon']][date['date']] = {}; }
    if (type == 'order') {
      this.payDetail[categoryType][payType][date['year']][date['mon']][date['date']][id['key']] = {
        showName: other['numberPlate'] + other['mealStyle'],
        account: other['payment'],
        amount: other['subtotal'],
        remark: other['status'],
        date: other['date'],
        key: id['key'],
        source: 'order'
      }
    } else {
      this.payDetail[categoryType][payType][date['year']][date['mon']][date['date']][id['key']] = {
        showName: id['category'],
        account: id['account'],
        amount: id['amount'],
        remark: id['remark'],
        date: id['date'],
        key: id['key'],
        source: 'report'
      }
    }
  }

  goToPayDetail(pay, categoryType) {
    if (this.payDetail[categoryType][pay]) {
      this.afDB.list(this.userId + '/payDetail/' + categoryType).set(pay, this.payDetail[categoryType][pay]);
      this.afDB.list(this.userId + '/payDetail').set('startDate', this.start);
      this.afDB.list(this.userId + '/payDetail').set('endDate', this.end);
      console.log(this.payDetail[categoryType][pay]);
      console.log(this.start, this.end);
      this.router.navigateByUrl('/payDetail/' + categoryType + '/' + pay);
    } else { this.presentToast('無資料'); }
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
  goBack() {
    this.navCtrl.goBack();
    //  this.router.navigateByUrl('/tabs/(orderList:orderList)');
  }
  changeType(type) {
    this.analysisType = type;
    console.log(type);
    if (this.analysisType == 'sale') {
      this.resetAccount();
    } else {
      this.resetMenuClass();
    }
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
}