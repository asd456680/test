import { Component, OnInit } from '@angular/core';
import { Observable } from 'rxjs/Observable';
import { NavController } from '@ionic/angular';

import { AngularFireDatabase } from '@angular/fire/database';
import { AngularFireAuth } from 'angularfire2/auth';

import { Router } from '@angular/router';
import { ActivatedRoute } from '@angular/router';

import { AlertController } from '@ionic/angular';
import { ToastController } from '@ionic/angular';

import { ActionSheetController } from '@ionic/angular';
import { PickerController } from '@ionic/angular';

import * as moment from 'moment';

@Component({
  selector: 'app-product-analysis',
  templateUrl: './product-analysis.page.html',
  styleUrls: ['./product-analysis.page.scss'],
})
export class ProductAnalysisPage implements OnInit {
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

  //==========================
  userId: string;
  storeId: string;

  menuClass;
  className: string;
  menuList;
  //==========================

  start = moment().format('YYYY/MM/DD');
  end;
  period = 'today';

  quan: number = 0;
  quanPercent = 100;
  amount: number = 0;
  amountPercent = 100;
  //==========================

  constructor(public navCtrl: NavController,
    public alertController: AlertController, public toastController: ToastController,
    private afDB: AngularFireDatabase, public afAuth: AngularFireAuth,
    private router: Router, private route: ActivatedRoute,
    public actionSheetController: ActionSheetController, private picker: PickerController
  ) { }

  ngOnInit() {
    //this.router.navigateByUrl('/menu/asd456680');
    this.afAuth.authState.subscribe((data) => {
      if (!data) {
        this.router.navigateByUrl('/login'); console.log('goToLogin');
      } else {
        var addressNumber = data['email'].indexOf('@');
        this.userId = data['email'].substring(0, addressNumber);
        this.storeId = this.userId;
        /////////////////////////////////////////////////////////////////////
        this.resetMenuClass();
      }
    });
    console.log('ngOnInit');
  }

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
      this.changeDuringTime(this.period);
    });
  }


  changeDuringTime(period) {
    console.log('resetTotal');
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
    });
  }

  duringTime(date) {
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
  }

  calcOrderTotal(date) {
    Object.values(date).forEach(id => {//console.log('orderList_itemId', id['itemId']);
      if (id['other']['status'] == 'complete') {//console.log(Object.values(itemId));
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

  goBack() {
    this.navCtrl.goBack();
    //  this.router.navigateByUrl('/tabs/(orderList:orderList)');
  }

}
