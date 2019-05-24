import { Component, OnInit } from '@angular/core';
import { Observable } from 'rxjs/Observable';
import { AlertController } from '@ionic/angular';

import { NavController } from '@ionic/angular';
import { Router } from '@angular/router';
import { ActivatedRoute } from '@angular/router';

import { AngularFireDatabase } from '@angular/fire/database';
import { AngularFireAuth } from 'angularfire2/auth';
import { PickerController } from '@ionic/angular';
import * as moment from 'moment';



@Component({
  selector: 'app-order-list',
  templateUrl: './order-list.page.html',
  styleUrls: ['./order-list.page.scss'],
})
export class OrderListPage implements OnInit {

  userId: string;
  storeId;
  orderList: Observable<any[]>;
  DBorderList;
  status = 'newOrder';

  today = moment().format('YYYY-MM-DD');
  lists = [];


  constructor(public navCtrl: NavController, public alertController: AlertController,
    private afDB: AngularFireDatabase, public afAuth: AngularFireAuth,
    private route: ActivatedRoute, private router: Router,
    public pickerCtrl: PickerController
  ) { }

  ngOnInit() {
    this.afAuth.authState.subscribe((data) => {
      if (!data) {
        this.router.navigateByUrl('/login');
        console.log('goToLogin');
      }
      var addressNumber = data['email'].indexOf('@');
      this.userId = data['email'].substring(0, addressNumber);
      console.log(this.userId);
      this.storeId = this.userId;
      this.DBorderList = this.userId + '/orderList';
      //this.orderList = this.afDB.list(this.DBorderList + '/' + this.todayYear + '/' + this.todayMon + this.todayDate).valueChanges();
      this.orderList = this.afDB.list(this.DBorderList).valueChanges();
      this.showOrderList();
    });
  }

  showOrderList() {
    this.orderList.forEach(year => {
      this.lists = [];
      for (var i = 0; i < year.length; i++) {
        var date = Object.values(year[i]);
        for (var j = 0; j < date.length; j++) {
          var list = Object.values(date[j]);
          this.lists.push(list);
        }
      }
    });
  }

  showStatus(e) {
    console.log(e['detail']['value']);
    this.status = e['detail']['value'];
    this.ngOnInit();
  }

  changeStatus(id, nowStatus) {
 //   console.log(id, nowStatus);
    var format = this.dateFormat(id['other']['date']);
    var DBorderList = this.userId + '/orderList/' + format['year'] + '/' + format['mon'] + format['date'];
    if (nowStatus == 'newOrder') {
      this.afDB.list(DBorderList + '/' + id['key']).set('status', 'prepare');
    } else if (nowStatus == 'prepare') {
      this.afDB.list(DBorderList + '/' + id['key']).set('status', 'complete');
    } else if (nowStatus == 'complete') {
      this.afDB.list(DBorderList + '/' + id['key']).set('status', 'newOrder');
    } else {
      console.log(nowStatus);
    }
    this.showOrderList();
  }


  dateFormat(orderDate) {
    //format('YYYY-MM-DDTHH:mm:ss');
    var year = orderDate.substring(0, 4);
    var mon = orderDate.substring(5, 7);
    var date = orderDate.substring(8);
    //    console.log(year, mon, date);
    var format = {};
    format['year'] = year;
    format['mon'] = mon;
    format['date'] = date;
    //  console.log(format['year'], format['mon'], format['date']);
    return format;
  }
}
