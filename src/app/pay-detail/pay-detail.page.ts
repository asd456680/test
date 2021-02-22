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
import { PickerController } from '@ionic/angular';

import * as moment from 'moment';


@Component({
  selector: 'app-pay-detail',
  templateUrl: './pay-detail.page.html',
  styleUrls: ['./pay-detail.page.scss'],
})
export class PayDetailPage implements OnInit {
  objectValues = Object.values;
  objectKeys = Object.keys;
  orderBy(prop) {
    var item = Object.values(prop).sort(function (one, two) {
      if (one['time'] == two['time']) {
        return one['other']['numberPlate'] > two['other']['numberPlate'] ? 1 : -1;
      }
      return one['time'] > two['time'] ? 1 : -1;
    });
    return item;
  }
  orderByDay(prop) {
    //console.log(prop);
    var item = Object.values(prop).sort(function (one, two) {
      //console.log(Boolean(Object.keys(one)< Object.keys(two)));
      return Object.keys(one) < Object.keys(two) ? 1 : -1;
    });
    return item;
  }

  percent(one, two) {
    var percent = Math.round((one / two) * 1000) / 10;
    return percent;
  }

  currenTime = moment().format('YYYYMMDDHHmmss');

  userId;
  storeId;

  start;
  end;
  pay;

  categoryType;
  payDetail;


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
      this.categoryType = this.route.snapshot.paramMap.get('categoryType');
      this.pay = this.route.snapshot.paramMap.get('pay');
      var item;
      var DBpayDetail = this.afDB.database.ref(this.userId + '/payDetail');
      DBpayDetail.once('value', function (snapshot) {
        item = snapshot.val();
      }).then(e => {
        this.start = item['startDate'];
        this.end = item['endDate'];
        this.payDetail = item[this.categoryType][this.pay];
        console.log(item);
      });
    });
  }

  goToDetail(key) {
    console.log(key);
    var date = moment(key['date']).format('YYYYMMDD');
    if (key['source'] == 'order') {//orderDetail/20201105/-MLM-q2LSr3YAAhtSB_3
      this.router.navigateByUrl('/orderDetail/' + date + '/' + key['key']);
      /*
      account: "未收"
      amount: 30
      date: "2020/11/05"
      key: "-ML0nA5cNF7JujHHZGKj"
      remark: "已完成"
      showName: "001自取"
      source: "order"
      */
    } else {    //addNewExpense/20201128/-MNCEKg4YyeCY0ewEQg7
      /*
      account: "收銀台A"
      amount: "1500"
      date: "2020/11/03"
      key: "-MLBAShq7r4pyr6GdcsQ"
      remark: ""
      showName: "柳丁"
      source: "report"
      */
      this.router.navigateByUrl('/addNewExpense/' + date + '/' + key['key']);
    }
  }



  goBack() {
    this.afDB.list(this.userId + '/payDetail').remove();
    this.navCtrl.goBack();
    //  this.router.navigateByUrl('/tabs/(orderList:orderList)');
  }


}
