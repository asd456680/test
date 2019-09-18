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
  ) {
    moment.locale('zh-tw');
  }

  weekdays = ['日', '一', '二', '三', '四', '五', '六'];
  date = moment();
  month = moment().format('M月');
  canlen = [];
  monthRange = 0;


  ngOnInit() {
    this.monthDay(this.date);
  }

  monthDay(date) {
    const currentWeekday = moment(date).date(1).weekday(); // 获取当月1日为星期几 value(0-6)
    const lastMonthDays = moment(date).subtract(1, 'month').daysInMonth(); // 获取上月天数
    const currentMonthDays = moment(date).daysInMonth(); // 获取当月天数
    /*    
    console.log(currentWeekday, lastMonthDays, currentMonthDays);
        if (currentWeekday == 0) { //週日開始
          for (var thisMon = 1; thisMon <= currentMonthDays; thisMon++) {
            this.days.push(thisMon);
          }
          var nextMonthDays = 42 - currentMonthDays;
          console.log(nextMonthDays);
          for (var nextMon = 1; nextMon <= nextMonthDays; nextMon++) {
            this.days.push(nextMon);
          }
        }
    */
    this.canlen = [[], [], [], [], [], []]; // 6*7的日历数组
    const getDay = day => (day <= lastMonthDays ? day : (day <= (lastMonthDays + currentMonthDays)) ? day - lastMonthDays : day - (lastMonthDays + currentMonthDays)); // 日期处理
    for (let i = 0; i < 7; i++) {
      let virtualDay = (lastMonthDays - currentWeekday) + i + 1;
      for (let j = 0; j < 6; j++) { //週
        this.canlen[j][i] = getDay(virtualDay + (j * 7));
      }
    }
    //console.log(this.canlen);
  }

  tapDay(day) {
    console.log(day);
  }

  swipe(e) {
    var monthRange = this.monthRange;
    console.log(e);     //2 右往左   4 左往右
    if (e.direction == 2) { //mon+1
      monthRange--;
    } else if (e.direction == 4) { //mon-1
      monthRange++;
    } else {
      console.log(e.direction);
    }
    this.monthRange = monthRange;
    this.date = moment().subtract(monthRange, 'month');
    this.month = moment().subtract(monthRange, 'month').format('M月');
    this.monthDay(moment().subtract(monthRange, 'month').format());
  }
}
