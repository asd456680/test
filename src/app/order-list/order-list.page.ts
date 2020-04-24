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
  objectValues = Object.values;
  objectKeys = Object.keys;

  orderBy(key: string, prop) {
    var item = Object.values(prop).sort(function (one, two) {
      return one[key] > two[key] ? 1 : -1;
    });
    return item;
  }

  userId: string;
  storeId;
  orderList: Observable<any[]>;
  status = 'newOrder';

  today = moment().format('YYYY-MM-DD');
  lists = [];
  itemId = [];

  constructor(public navCtrl: NavController, public alertController: AlertController,
    private afDB: AngularFireDatabase, public afAuth: AngularFireAuth,
    private route: ActivatedRoute, private router: Router,
    public pickerCtrl: PickerController
  ) { }

  ngOnInit() {
    this.afAuth.authState.subscribe((data) => {
      if (!data) { this.router.navigateByUrl('/login'); console.log('goToLogin'); }
      var addressNumber = data['email'].indexOf('@');
      this.userId = data['email'].substring(0, addressNumber);//console.log(this.userId);
      this.storeId = this.userId;
      var DBorderList = this.userId + '/orderList';
      this.orderList = this.afDB.list(DBorderList).valueChanges();
    });
  }

  showStatus(status) {
    console.log(status);
    this.status = status;
    // this.ngOnInit();
  }

  async changeStatus(id, newStatus) {
    const alert = await this.alertController.create({
      header: '開始製作',
      buttons: [
        {
          text: '取消', role: 'cancel', cssClass: 'secondary', handler: () => { console.log('取消'); }
        }, {
          text: '確定', handler: data => {
            var nowStatus = id['other']['status'];
            console.log(id, nowStatus, newStatus);
            var format = this.dateFormat(id['other']['date']);
            var DBorderDay = this.userId + '/orderList/' + format['year'] + '/' + format['mon'] + '/' + format['day'];
            this.afDB.list(DBorderDay + '/' + id['key'] + '/other').set('status', newStatus);

          }
        }
      ]
    });
    await alert.present();
  }

  async TransitToComplete(id, nowStatus) {
    const alert = await this.alertController.create({
      header: '已送達？',
      buttons: [
        {
          text: '取消', role: 'cancel', cssClass: 'secondary', handler: () => { console.log('取消'); }
        }, {
          text: '確定', handler: data => {
            console.log(id, nowStatus);
            var format = this.dateFormat(id['other']['date']);
            var DBorderDay = this.userId + '/orderList/' + format['year'] + '/' + format['mon'] + '/' + format['day'];
            this.afDB.list(DBorderDay + '/' + id['key'] + '/other').set('status', 'complete');
          }
        }
      ]
    });
    await alert.present();
  }
  async statusToComplete(id, nowStatus) {
    const alert = await this.alertController.create({
      header: '全部完成？',
      buttons: [
        {
          text: '取消', role: 'cancel', cssClass: 'secondary', handler: () => { console.log('取消'); }
        }, {
          text: '確定', handler: data => {
            console.log(id, nowStatus);
            var format = this.dateFormat(id['other']['date']);
            var DBorderDay = this.userId + '/orderList/' + format['year'] + '/' + format['mon'] + '/' + format['day'];
            if (id['other']['mealStyle'] == '外送' && nowStatus == 'prepare') {
              this.afDB.list(DBorderDay + '/' + id['key'] + '/other').set('status', 'transit');
            } else {
              this.afDB.list(DBorderDay + '/' + id['key'] + '/other').set('status', 'complete');
            }
          }
        }
      ]
    });
    await alert.present();
  }
  dateFormat(orderDate) {
    //format('YYYY-MM-DDTHH:mm:ss');
    var year = orderDate.substring(0, 4);
    var mon = orderDate.substring(5, 7);
    var day = orderDate.substring(8);
    //    console.log(year, mon, date);
    var date = {};
    date['year'] = year;
    date['mon'] = mon;
    date['day'] = day;
    //  console.log(format['year'], format['mon'], format['date']);
    return date;
  }
  goToDetail(id) {
    console.log(id);
    var key = id.key;
    //var DB = this.userId + '/orderList/' + id.other.date + '/' + key + '/other';
    //this.afDB.list(DB).set('page', 'orderList');
    var format = this.dateFormat(id.other.date);
    this.router.navigateByUrl('/orderDetail/' + format['year'] + format['mon'] + format['day'] + '/' + key);
  }

}

