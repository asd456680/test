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
  selector: 'app-order-list',
  templateUrl: './order-list.page.html',
  styleUrls: ['./order-list.page.scss'],
})
export class OrderListPage implements OnInit {
  objectValues = Object.values;
  objectKeys = Object.keys;

  orderBy(prop) {
    var that = this;
    var item = Object.values(prop).sort(function (one, two) {
      return one['other']['time'] > two['other']['time'] ? 1 : -1;
    });
    return item;
  }

  /*
  {address: {…}, itemId: {…}, key: "-M4Hsd7CR2nDDb7M89r8", other: {…}}
  -address: {key: "-M4HrW5ge2sm4P1lR8K3", name: "陳", phone: "0911222333", taxID: ""}
  -itemId: {fdfds_22: {…}}
  -key: "-M4Hsd7CR2nDDb7M89r8"
  -other:{
    date: "2020/04/07"
    invote: "paper"
    mealStyle: "外送"
    numberPlate: "002"
    payment: "刷卡"
    status: "已完成"
    subtotal: 82
    time: "12:25"
  }
  */
  userId: string;
  storeId;
  orderList: Observable<any[]>;
  status = '新訂單';

  today = moment().format('YYYY/MM/DD');
  lists = [];
  itemId = [];


  constructor(public navCtrl: NavController,
    public toastController: ToastController, public alertController: AlertController,
    private afDB: AngularFireDatabase, public afAuth: AngularFireAuth,
    private route: ActivatedRoute, private router: Router,
    public actionSheetController: ActionSheetController
  ) { }

  ngOnInit() {
    this.afAuth.authState.subscribe((data) => {
      if (!data) { this.router.navigateByUrl('/login'); console.log('goToLogin'); } else {
        var addressNumber = data['email'].indexOf('@');
        this.userId = data['email'].substring(0, addressNumber);
        this.storeId = this.userId;
        var DBorderList = this.userId + '/orderList';
        this.orderList = this.afDB.list(DBorderList, ref => ref.orderByChild('time')).valueChanges();
      }
    });
    console.log('ngOnInit');
  }
  ionViewWillEnter() { console.log('ionViewWillEnter'); }
  ionViewDidEnter() { console.log('ionViewDidEnter'); }

  ionViewWillLeave() { console.log('ionViewWillLeave'); }
  ionViewDidLeave() { console.log('ionViewDidLeave'); }
  ngOnDestroy() { console.log('ngOnDestroy'); }

  async changeStatusTo(id, newStatus) {
    if (newStatus == '已取消') { var headerMsg = '取消訂單？'; }
    else if (newStatus == '製作中') { var headerMsg = '開始製作？'; }
    else if (newStatus == '已完成') { var headerMsg = '全部完成？'; }
    else { var headerMsg = '例外狀況！！！！！！請截圖'; }
    const alert = await this.alertController.create({
      header: headerMsg,
      buttons: [
        {
          text: '取消', role: 'cancel', cssClass: 'secondary', handler: () => { console.log('取消'); }
        }, {
          text: '確定', handler: data => {
            console.log(id, newStatus);
            var format = this.dateFormat(id['other']['date']);
            var DBorderDay = this.userId + '/orderList/' + format['year'] + '/' + format['mon'] + '/' + format['day'];
            this.afDB.list(DBorderDay + '/' + id['key'] + '/other').set('status', newStatus);
          }
        }
      ]
    });
    await alert.present();
  }

  changeReserve(id) {
    var format = this.dateFormat(id['other']['date']);
    var DBorderDay = this.userId + '/orderList/' + format['year'] + '/' + format['mon'] + '/' + format['day'];
    this.afDB.list(DBorderDay + '/' + id['key'] + '/other').set('reserve', '已預約');
  }

  showStatus(status) {
    console.log(status);
    this.status = status;
    // this.ngOnInit();
  }

  /*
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
            if (id['other']['mealStyle'] == '外送' && nowStatus == '製作中') {
              this.afDB.list(DBorderDay + '/' + id['key'] + '/other').set('status', 'transit');
            } else {
              this.afDB.list(DBorderDay + '/' + id['key'] + '/other').set('status', '已完成');
            }
          }
        }
      ]
    });
    await alert.present();
  }*/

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

  async presentToast(message) {
    const toast = await this.toastController.create({
      position: 'middle',
      message: message,
      duration: 1500
    });
    toast.present();
  }
}

