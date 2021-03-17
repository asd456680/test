import { Component, OnInit } from '@angular/core';
import { Observable } from 'rxjs/Observable';
import { NavController } from '@ionic/angular';
import { LoadingController } from '@ionic/angular';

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

  secondDecimalPlace(one, two) {
    var percent = Math.round((one / two) * 100) / 100;
    return percent;
  }

  userId;
  storeId;
  analysisType = 'sale';

  start = moment().format('YYYY/MM/DD');
  end;
  period = 'thisMon';
  //==========================
  income = 0;
  expense = 0;
  transfer = 0;
  accountExpense;
  accountIncome;
  accountTransfer;
  surplus = 0;
  cash_surplus = 0;
  surplusName;
  //==========================
  delivery = 0;
  takeOut = 0;
  stayIn = 0;
  accountDelivery;
  accountTakeOut;
  accountStayIn;
  //==========================
  menuList;
  menuClass;
  className: string;

  quan: number = 0;
  quanPercent = 100;
  amount: number = 0;
  amountPercent = 100;
  orderQuan: number = 0;
  //==========================
  payDetail = {};
  categoryList = {};


  constructor(public navCtrl: NavController, public loadingController: LoadingController,
    public toastController: ToastController, public alertController: AlertController,
    private afDB: AngularFireDatabase, public afAuth: AngularFireAuth,
    private route: ActivatedRoute, private router: Router,
    public actionSheetController: ActionSheetController, private picker: PickerController
  ) { }

  ngOnInit() { console.log('ngOnInit'); }
  ionViewWillLeave() { console.log('ionViewWillLeave'); }
  ionViewDidLeave() { console.log('ionViewDidLeave'); }
  ngOnDestroy() { console.log('ngOnDestroy'); }
  ionViewDidEnter() { console.log('ionViewDidEnter'); }

  ionViewWillEnter() {
    console.log('ionViewWillEnter');
    this.afAuth.authState.subscribe((data) => {
      if (!data) { this.router.navigateByUrl('/login'); console.log('goToLogin'); }
      var addressNumber = data['email'].indexOf('@');
      this.userId = data['email'].substring(0, addressNumber);
      this.storeId = this.userId;
      this.checkPageEncrypt();
      this.setReportAccount();

    });
  }

  report = {};
  setReportAccount() {
    var that = this;
    this.afDB.database.ref(this.userId + '/setting/accountList').once('value', function (snapshot) {
      var item = snapshot.val();// console.log('calcReportTotal', item);
      if (item) {
        Object.values(item).forEach(item => {
          Object.values(item).forEach(item => {
            if (item['accounType'] == '支付方式' || item['accounType'] == '收款方式' || item['accounType'] == '員工代付') {
              that.report[item['account']] = item['account'];
            } else {
              that.report[item['account']] = item['accounType'];
            }
          });
        });
      }
    });
  }
  //=====================================================================================================
  showCategory() {
    if (this.analysisType == 'expense') {
      var that = this;
      this.afDB.database.ref(this.userId + '/report/category/expense').once('value', function (snapshot) {
        var category = snapshot.val();
        Object.keys(category).forEach(cate => {
          that.categoryList[cate] = {};
          that.categoryList[cate]['name'] = cate;
          that.categoryList[cate]['total'] = 0;
        });
      }).then(e => {
        this.resetTotal(this.period);
      });
    } else {
      this.resetIncomeAccount();
    }
  }

  resetIncomeAccount() {
    console.log('resetIncomeAccount');
    var that = this;
    var DBaccountList;
    this.afDB.database.ref(this.userId + '/setting/accountList').once('value', function (snapshot) {
      DBaccountList = snapshot.val();
      that.delivery = 0;
      that.takeOut = 0;
      that.stayIn = 0;
      that.accountDelivery = {};
      that.accountTakeOut = {};
      that.accountStayIn = {};
      Object.values(DBaccountList['收款方式']).forEach(pay => {
        that.accountDelivery[pay['account']] = {};
        that.accountDelivery[pay['account']]['account'] = pay['account'];
        that.accountDelivery[pay['account']]['total'] = 0;
        that.accountTakeOut[pay['account']] = {};
        that.accountTakeOut[pay['account']]['account'] = pay['account'];
        that.accountTakeOut[pay['account']]['total'] = 0;
        that.accountStayIn[pay['account']] = {};
        that.accountStayIn[pay['account']]['account'] = pay['account'];
        that.accountStayIn[pay['account']]['total'] = 0;
      });
      that.accountDelivery['現金'] = {};
      that.accountDelivery['現金']['account'] = '現金';
      that.accountDelivery['現金']['total'] = 0;
      that.accountTakeOut['現金'] = {};
      that.accountTakeOut['現金']['account'] = '現金';
      that.accountTakeOut['現金']['total'] = 0;
      that.accountStayIn['現金'] = {};
      that.accountStayIn['現金']['account'] = '現金';
      that.accountStayIn['現金']['total'] = 0;

      that.accountDelivery['線上'] = {};
      that.accountDelivery['線上']['account'] = '線上';
      that.accountDelivery['線上']['total'] = 0;
      that.accountTakeOut['線上'] = {};
      that.accountTakeOut['線上']['account'] = '線上';
      that.accountTakeOut['線上']['total'] = 0;
      that.accountStayIn['線上'] = {};
      that.accountStayIn['線上']['account'] = '線上';
      that.accountStayIn['線上']['total'] = 0;
    }).then(e => {
      console.log(that.accountDelivery, that.accountTakeOut, that.accountStayIn);
      this.resetTotal(this.period);
    });
  }

  //=====================================================================================================
  resetAccount() {
    console.log('resetAccount');
    var that = this;
    var DBaccountList;
    this.afDB.database.ref(this.userId + '/setting/accountList').once('value', function (snapshot) {
      DBaccountList = snapshot.val();
      that.cash_surplus = 0;
      that.income = 0;
      that.expense = 0;
      that.transfer = 0;
      that.accountIncome = {};
      that.accountExpense = {};
      that.accountTransfer = {};
      that.accountExpense['員工代付'] = {};
      that.accountExpense['員工代付']['account'] = '員工代付';
      that.accountExpense['員工代付']['total'] = 0;
      Object.values(DBaccountList['支付方式']).forEach(pay => {
        //{accounType: "支付方式", account: "收銀台A", categoryType: "expense", createTime: 20201007162659}
        that.accountExpense[pay['account']] = {};
        that.accountExpense[pay['account']]['account'] = pay['account'];
        that.accountExpense[pay['account']]['total'] = 0;
      });
      Object.values(DBaccountList['收款方式']).forEach(pay => {
        that.accountIncome[pay['account']] = {};
        that.accountIncome[pay['account']]['account'] = pay['account'];
        that.accountIncome[pay['account']]['total'] = 0;
      });
      Object.values(DBaccountList['員工代付']).forEach(pay => {
        that.accountTransfer[pay['account']] = {};
        that.accountTransfer[pay['account']]['account'] = pay['account'];
        that.accountTransfer[pay['account']]['total'] = 0;
      });
    }).then(e => {
      var DBaccounType;
      that.afDB.database.ref(that.userId + '/setting/accounType').once('value', function (snapshot) {
        DBaccounType = snapshot.val();
        Object.values(DBaccounType).forEach(pay => {//          console.log(pay);
          if (pay['accounType'] == '現金') { that.surplusName = pay['showAccounTypeName'] + '結餘'; }
          that.accountIncome[pay['accounType']] = {};
          that.accountIncome[pay['accounType']]['account'] = pay['showAccounTypeName'];
          that.accountIncome[pay['accounType']]['total'] = 0;
          that.accountExpense[pay['accounType']] = {};
          that.accountExpense[pay['accounType']]['account'] = pay['showAccounTypeName'];
          that.accountExpense[pay['accounType']]['total'] = 0;
        });
      }).then(e => {//console.log(that.accountIncome, that.accountExpense, that.accountTransfer);
        this.resetTotal(this.period);
      });
    });
  }
  //-----------------------------------------------------------------------------------------------------
  resetMenuClass() {//console.log('resetMenuClass');
    var that = this; var classList = []; var orderItem;
    var DBMenuClass = this.afDB.database.ref(this.userId + '/menuClass');
    DBMenuClass.once('value', function (snapshot) {
      var item = snapshot.val(); //console.log('menuClass', item);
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

  showList(className) {//console.log('showList');
    this.className = className; //console.log(this.className);
    var that = this;
    var DBMenuList = this.afDB.database.ref(this.userId + '/menuList/' + this.className);
    DBMenuList.once('value', function (snapshot) {
      var item = snapshot.val(); //console.log('menuList', item);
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
    console.log('resetTotal');
    this.period = period;
    if (this.analysisType == 'sale') {
      var that = this;
      var DBaccountList;
      this.afDB.database.ref(this.userId + '/setting/accountList').once('value', function (snapshot) {
        DBaccountList = snapshot.val();
        that.cash_surplus = 0;
        that.income = 0;
        that.expense = 0;
        that.transfer = 0;
        that.accountExpense['員工代付']['total'] = 0;
        Object.values(DBaccountList['支付方式']).forEach(pay => {
          //{accounType: "支付方式", account: "收銀台A", categoryType: "expense", createTime: 20201007162659}
          that.accountExpense[pay['account']]['total'] = 0;
        });
        Object.values(DBaccountList['收款方式']).forEach(pay => {
          that.accountIncome[pay['account']]['total'] = 0;
        });
        Object.values(DBaccountList['員工代付']).forEach(pay => {
          that.accountTransfer[pay['account']]['total'] = 0;
        });
      }).then(e => {
        var DBaccounType;
        that.afDB.database.ref(that.userId + '/setting/accounType').once('value', function (snapshot) {
          DBaccounType = snapshot.val();
          Object.keys(DBaccounType).forEach(pay => {
            that.accountIncome[pay]['total'] = 0;
            that.accountExpense[pay]['total'] = 0;
          });
        }).then(e => {
          this.changeDuringTime();
        });
      });
    } else if (this.analysisType == 'expense') {
      this.expense = 0; var category
      var that = this;
      this.afDB.database.ref(this.userId + '/report/category/expense').once('value', function (snapshot) {
        category = snapshot.val();
        Object.keys(category).forEach(cate => {
          that.categoryList[cate]['total'] = 0;
        });
      }).then(e => {
        this.changeDuringTime();
      });
    } else if (this.analysisType == 'income') {
      this.quan = 0;
      this.amount = 0;
      this.orderQuan = 0;
      var that = this;
      var DBaccountList;
      this.afDB.database.ref(this.userId + '/setting/accountList').once('value', function (snapshot) {
        DBaccountList = snapshot.val();
        that.delivery = 0;
        that.takeOut = 0;
        that.stayIn = 0;
        Object.values(DBaccountList['收款方式']).forEach(pay => {
          that.accountDelivery[pay['account']]['total'] = 0;
          that.accountTakeOut[pay['account']]['total'] = 0;
          that.accountStayIn[pay['account']]['total'] = 0;
        });
        that.accountDelivery['現金']['total'] = 0;
        that.accountTakeOut['現金']['total'] = 0;
        that.accountStayIn['現金']['total'] = 0;
        that.accountDelivery['線上']['total'] = 0;
        that.accountTakeOut['線上']['total'] = 0;
        that.accountStayIn['線上']['total'] = 0;
      }).then(e => {
        this.changeDuringTime();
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
      this.presentLoading(500);
    } else if (this.period == 'thisMon') {
      var daysInMonth = today.daysInMonth();
      this.start = today.format('YYYY/MM/') + '01';
      this.end = today.format('YYYY/MM/') + daysInMonth;
      this.duringTime(today.format('YYYY/MM'));
      this.presentLoading(500);
    } else if (this.period == 'thisYear') {
      this.start = today.format('YYYY') + '/01/01';
      this.end = today.format('YYYY') + '/12/31'
      this.duringTime(today.format('YYYY'));
      this.presentLoading(500);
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
    console.log('duringTime', date, this.analysisType);
    this.payDetail = {};
    var orderList;
    if (this.analysisType == 'product' || this.analysisType == 'sale' || this.analysisType == 'income') {
      this.afDB.database.ref(this.userId + '/orderList/' + date)
        .once('value', function (snapshot) { orderList = snapshot.val(); /*console.log(orderList); */ })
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
    }
    if (this.analysisType == 'expense' || this.analysisType == 'sale') {
      var report_record;
      this.afDB.database.ref(this.userId + '/report/record/' + date)
        .once('value', function (snapshot) { report_record = snapshot.val(); })
        .then(e => {
          if (report_record) {
            if (this.period == 'thisYear') {
              Object.values(report_record).forEach(item => {
                Object.values(item).forEach(item => {
                  this.calcReportTotal(item);
                });
              });
            } else if (this.period == 'thisMon') {
              Object.values(report_record).forEach(item => {
                this.calcReportTotal(item);
              });
            } else if (this.period == 'today') {
              this.calcReportTotal(report_record);
            } else if (this.period == 'thisWeek') {
              this.calcReportTotal(report_record);
            } else {
              this.calcReportTotal(report_record);
            }
          } else { }
        });
    }
  }

  calcOrderTotal(keyList) {//console.log('calcOrderTotal', keyList);
    if (this.analysisType == 'sale') {
      var report = {};
      this.afDB.database.ref(this.userId + '/setting/accountList').once('value', function (snapshot) {
        var item = snapshot.val();// console.log('calcReportTotal', item);
        if (item) {
          Object.values(item).forEach(item => {
            Object.values(item).forEach(item => {
              if (item['accounType'] == '支付方式' || item['accounType'] == '收款方式' || item['accounType'] == '員工代付') {
                report[item['account']] = item['account'];
              } else {
                report[item['account']] = item['accounType'];
              }
            });
          });
        }
      }).then(e => {//console.log('report', report);
        Object.values(keyList).forEach(id => {//console.log('keyList', id);
          var other = id['other']; //console.log('calcOrderTotal', other);
          if (other['status'] == '已完成') {
            this.income += other['subtotal']; //console.log(this.income);
            this.accountIncome[report[other['payment']]]['total'] += other['subtotal'];//console.log(this.accountIncome);
            if (report[other['payment']] == '現金') { this.cash_surplus += other['subtotal']; }// console.log('cash_surplus', this.cash_surplus); 
            this.setPayDetail('order', 'income', report[other['payment']], id);
          }
        });
      });
    } else if (this.analysisType == 'income') {
      var report = {};
      this.afDB.database.ref(this.userId + '/setting/accountList').once('value', function (snapshot) {
        var item = snapshot.val();
        if (item) {
          Object.values(item).forEach(item => {
            Object.values(item).forEach(item => {
              if (item['accounType'] == '收款方式') {
                report[item['account']] = item['account'];
              } else {
                report[item['account']] = item['accounType'];
              }
            });
          });
        }
      }).then(e => {
        //console.log('report', report);
        Object.values(keyList).forEach(id => {//console.log('calcOrderTotal_keyList', id);
          var other = id['other'];
          if (other['status'] == '已完成') {
            //console.log('status_已完成', other);
            if (other['mealStyle'] == '外送') {
              this.delivery += other['subtotal'];
              this.accountDelivery[report[other['payment']]]['total'] += other['subtotal'];
            } else if (other['mealStyle'] == '自取') {
              this.takeOut += other['subtotal'];
              this.accountTakeOut[report[other['payment']]]['total'] += other['subtotal'];
            } else {
              this.stayIn += other['subtotal'];
              this.accountStayIn[report[other['payment']]]['total'] += other['subtotal'];
            }
            Object.values(id['itemId']).forEach(key => {
              //console.log(key);
              this.quan += key['quan'];
              this.amount += key['quan'] * key['price'];
              this.orderQuan++;
              //console.log(this.quan / this.orderQuan);
            });
          }
        });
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




  calcReportTotal(keyList) {
    //console.log('calcReportTotal', keyList);     console.log(this.analysisType, this.categoryList);
    if (this.analysisType == 'expense') {
      Object.values(keyList).forEach(id => {
        var amount = parseInt(id['amount']);
        if (id['categoryType'] == 'expense') {
          this.expense += amount;
        }
        //console.log('true', id, this.categoryList, amount);
        if (this.categoryList[id['category']]) {
          this.categoryList[id['category']]['total'] += amount;
        }
        this.setPayDetail('report', 'category', id['category'], id);

      });
    } else {
      var report = {};
      this.afDB.database.ref(this.userId + '/setting/accountList').once('value', function (snapshot) {
        var item = snapshot.val();// console.log('calcReportTotal', item);
        if (item) {
          Object.values(item).forEach(item => {
            Object.values(item).forEach(item => {
              if (item['accounType'] == '支付方式' || item['accounType'] == '收款方式' || item['accounType'] == '員工代付') {
                report[item['account']] = item['account'];
              } else {
                report[item['account']] = item['accounType'];
              }
            });
          });
        }
      }).then(e => {
        //console.log('report', report);
        //console.log(this.accountExpense, this.accountTransfer, this.accountIncome);
        Object.values(keyList).forEach(id => {
          //console.log('id', id);
          var amount = parseInt(id['amount']);
          var account = id['account'];
          if (id['categoryType'] == 'expense') {
            if (this.accountExpense[report[account]]) {
              this.expense += amount; //console.log('expense', report[account], account, this.accountExpense);
              this.accountExpense[report[account]]['total'] += amount;
              if (report[account] == '現金') { this.cash_surplus -= amount; }// console.log('report_expense', this.cash_surplus);
              this.setPayDetail('report', 'expense', report[account], id);
              //console.log('expense', this.accountExpense);
            } else {
              this.expense += amount; //console.log('expense', '員工代付', account, this.accountExpense);
              this.accountExpense['員工代付']['total'] += amount;
              this.setPayDetail('report', 'expense', '員工代付', id);
              //console.log('expense', this.accountExpense);

              this.transfer -= amount; //console.log('transfer', report[account], account, this.accountTransfer);
              this.accountTransfer[report[account]]['total'] -= amount;
              this.setPayDetail('report', 'transfer', report[account], id);
              //console.log('transfer', this.accountTransfer);
            }
          } else if (id['categoryType'] == 'income') {
            this.income += amount; //console.log('income', report[account], account, this.accountIncome);
            this.accountIncome[report[account]]['total'] += amount;
            if (report[account] == '現金') { this.cash_surplus += amount; } //console.log('report_income', this.cash_surplus);
            this.setPayDetail('report', 'income', report[account], id);
            //console.log('income', this.accountIncome);
          } else if (id['categoryType'] == 'income') {
            this.income += amount; //console.log('income', report[account], account, this.accountIncome);
            this.accountIncome[report[account]]['total'] += amount;
            if (report[account] == '現金') { this.cash_surplus += amount; } //console.log('report_income', this.cash_surplus);
            this.setPayDetail('report', 'income', report[account], id);
            //console.log('income', this.accountIncome);
          } else {
            var employee = id['employee'];
            //console.log('transfer', report[employee], id, this.accountTransfer);
            if (id['category'] == '取出零用金') {
              if (report[account] == '現金') { this.cash_surplus -= amount; } //console.log('report_transfer', this.cash_surplus); 
              this.transfer -= amount;
              this.accountTransfer[report[employee]]['total'] -= amount;
            } else {
              if (report[account] == '現金') { this.cash_surplus += amount; } //console.log('report_transfer', this.cash_surplus); 
              this.transfer += amount;
              this.accountTransfer[report[employee]]['total'] += amount;
            }
            this.setPayDetail('report', 'transfer', report[employee], id);
            //console.log('transfer', this.accountTransfer);
          }
        });
      });
    }
  }


  setPayDetail(type, categoryType, payType, id) {
    //console.log('setPayDetail', type, categoryType, payType, id);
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
    if (!this.payDetail[categoryType][payType][date['year']][date['mon']][date['date']][date['year'] + '-' + date['mon'] + '-' + date['date']]) { this.payDetail[categoryType][payType][date['year']][date['mon']][date['date']][date['year'] + '-' + date['mon'] + '-' + date['date']] = {}; }
    if (type == 'order') {
      this.payDetail[categoryType][payType][date['year']][date['mon']][date['date']][date['year'] + '-' + date['mon'] + '-' + date['date']][id['key']] = {
        showName: other['numberPlate'] + other['mealStyle'],
        account: other['payment'],
        amount: other['subtotal'],
        remark: other['status'],
        date: other['date'],
        key: id['key'],
        source: 'order'
      }
    } else {
      this.payDetail[categoryType][payType][date['year']][date['mon']][date['date']][date['year'] + '-' + date['mon'] + '-' + date['date']][id['key']] = {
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
    //console.log(this.payDetail, categoryType, pay);
    if (this.payDetail[categoryType][pay]) {
      this.afDB.list(this.userId + '/payDetail/' + categoryType).set(pay, this.payDetail[categoryType][pay]);
      this.afDB.list(this.userId + '/payDetail').set('startDate', this.start);
      this.afDB.list(this.userId + '/payDetail').set('endDate', this.end);
      //console.log(this.payDetail[categoryType][pay]);
      //console.log(this.start, this.end);
      this.router.navigateByUrl('/payDetail/' + categoryType + '/' + pay);
    } else { this.presentToast('無資料'); }
  }

  calcDuringTime() {
    this.presentLoading(1500);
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
        } //console.log(startMon, endMon);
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
      //  startMon[i] = { text: parseInt(d) + '月', value: d };//console.log(day[i]);
      //  endMon[i] = { text: parseInt(d) + '月', value: d };//console.log(day[i]);
      startMon[i] = { text: parseInt(d), value: d };//console.log(day[i]);
      endMon[i] = { text: parseInt(d), value: d };//console.log(day[i]);

    }
    var endDay = [];
    var startDay = [];
    for (var i = 0; i < 31; i++) {
      if (i < 9) { var d = '0' + (i + 1).toString(); } else { var d = (i + 1).toString(); }
      startDay[i] = { text: d, value: d };//console.log(day[i]);
      endDay[i] = { text: d, value: d };//console.log(day[i]);
    }
    var startYear = [];
    var endYear = [];
    var thisYear = parseInt(moment().format('YYYY'));
    var years = 2020;
    console.log('years', years);
    for (let i = 0; i < 6; i++) {
      startYear[i] = { text: years + i, value: years + i };//console.log(day[i]);
      endYear[i] = { text: years + i, value: years + i };//console.log(day[i]);
    }


    const picker = await this.picker.create({
      columns: [
        { name: 'startYear', options: startYear },
        { name: 'startMons', options: startMon }, { name: 'startDays', options: startDay },
        //  { name: 'space2', options: [{ text: '-', value: '-' }] }, 
        { name: 'endYear', options: endYear },
        { name: 'endMons', options: endMon }, { name: 'endDays', options: endDay },
        // { name: 'space3', options: [{ text: '', value: '' }] }
      ],
      buttons: [{
        text: '取消', handler: () => { }
      }, {
        text: '確定', handler: data => {
          this.period = '';
          if (data.startMons.value <= data.endMons.value) {
            this.start = data.startYear.value + '/' + data.startMons.value + '/' + data.startDays.value;
            this.end = data.endYear.value + '/' + data.endMons.value + '/' + data.endDays.value;
          } else {
            this.start = data.endYear.value + '/' + data.endMons.value + '/' + data.endDays.value;
            this.end = data.startYear.value + '/' + data.startMons.value + '/' + data.startDays.value;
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

  swipe(e) {//2 右往左 mon+1   4 左往右 mon-1
    if (e.direction == 4) {
      this.goBack();
    } else {
      console.log(e.direction);
    }
  }


  goBack() {
    if (this.analysisType == 'expense' || this.analysisType == 'income') {
      this.changeType('sale');
    } else {
      this.navCtrl.goBack();
    }

    //  this.router.navigateByUrl('/tabs/(orderList:orderList)');
  }
  changeType(type) {
    this.quan = 0;
    this.amount = 0;
    this.analysisType = type;
    console.log(type);
    if (type == 'sale') {
      this.resetAccount();
    } else if (type == 'expense') {
      this.showCategory();
    } else if (type == 'income') {
      this.showCategory();
    } else {
      this.resetMenuClass();
    }

  }
  //this.presentLoading();
  async presentLoading(sec) {
    const loading = await this.loadingController.create({
      cssClass: 'my-custom-class',
      translucent: true,
      message: '計算中.....',
      duration: sec
    });
    await loading.present();
    const { role, data } = await loading.onDidDismiss();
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
          } else if (this.analysisType == 'expense') {
            this.showCategory();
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
                } else if (this.analysisType == 'expense') {
                  this.showCategory();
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
    } else if (this.analysisType == 'expense') {
      this.showCategory();
    } else {
      this.resetMenuClass();
    }
    setTimeout(() => {
      console.log('Async operation has ended');
      event.target.complete();
    }, 2000);
  }

}