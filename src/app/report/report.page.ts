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
  selector: 'app-report',
  templateUrl: './report.page.html',
  styleUrls: ['./report.page.scss'],
})
export class ReportPage implements OnInit {


  constructor(public navCtrl: NavController,
    public toastController: ToastController, public alertController: AlertController,
    private afDB: AngularFireDatabase, public afAuth: AngularFireAuth,
    private route: ActivatedRoute, private router: Router,
    public actionSheetController: ActionSheetController
  ) { moment.locale('zh-tw'); }

  canlen = [];

  weekdays = ['週日', '週一', '週二', '週三', '週四', '週五', '週六'];
  showMoment = moment();
  showDay = this.showMoment.format('DD');
  showMon = this.showMoment.format('MM');
  showYear = this.showMoment.format('YYYY');;


  startSwipe = false;

  ngOnInit() {
    this.showCanlen(this.showMoment);
  }

  showCanlen(date) {
    this.canlen = [];
    const currentWeekday = date.date(1).weekday(); // 获取当月1日为星期几 value(0-6)
    const lastMonthDays = date.subtract(1, 'month').daysInMonth(); // 获取上月天数
    const currentMonthDays = date.daysInMonth(); // 获取当月天数
    if (currentWeekday == 0) {
      for (var thismon = 1; thismon <= currentMonthDays; thismon++) {
        this.canlen.push({ 'day': thismon, 'thismon': true });
      }
      for (var nextmon = 1; nextmon <= (42 - currentMonthDays); nextmon++) {
        this.canlen.push({ 'day': nextmon, 'thismon': false });
      }
    } else {
      for (var lastmon = (lastMonthDays - currentWeekday + 1); lastmon <= lastMonthDays; lastmon++) {
        this.canlen.push({ 'day': lastmon, 'thismon': false });
      }
      for (var thismon = 1; thismon <= currentMonthDays; thismon++) {
        this.canlen.push({ 'day': thismon, 'thismon': true });
      }
      for (var nextmon = 1; nextmon <= (42 - currentMonthDays - currentWeekday); nextmon++) {
        this.canlen.push({ 'day': nextmon, 'thismon': false });
      }
    }
  }

  tapDay(days) {
    if (days.thismon) {
      var dateRange = parseInt(this.showDay) - days.day;
      this.showMoment = this.showMoment.subtract(dateRange, 'day');
      this.showDay = this.showMoment.format('DD');
    }
  }

  swipe(e) {//2 右往左   4 左往右
    this.startSwipe = true;
    var monthRange = 0;
    if (e.direction == 2) {
      monthRange--;
    } else if (e.direction == 4) {
      monthRange++;
    } else {
      console.log(e.direction, monthRange);
    }
    this.mon(monthRange);
  }

  mon(monthRange) {
    this.showMoment = this.showMoment.subtract(monthRange, 'month');
    this.showMon = this.showMoment.format('MM');
    if (this.showYear != this.showMoment.format('YYYY')) {
      this.showYear = this.showMoment.format('YYYY');
    }
    this.showCanlen(this.showMoment);
  }
}
