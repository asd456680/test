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
      this.pay = this.route.snapshot.paramMap.get('pay');
      this.categoryType = this.route.snapshot.paramMap.get('categoryType');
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





  goBack() {
    this.afDB.list(this.userId + '/payDetail').remove();
    this.navCtrl.goBack();
    //  this.router.navigateByUrl('/tabs/(orderList:orderList)');
  }


}
