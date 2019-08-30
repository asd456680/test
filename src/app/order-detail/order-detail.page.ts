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
  selector: 'app-order-detail',
  templateUrl: './order-detail.page.html',
  styleUrls: ['./order-detail.page.scss'],
})
export class OrderDetailPage implements OnInit {

  constructor(public navCtrl: NavController, public alertController: AlertController,
    private afDB: AngularFireDatabase, public afAuth: AngularFireAuth,
    private route: ActivatedRoute, private router: Router,
    public pickerCtrl: PickerController
  ) { }


  objectValues = Object.values;

  userId;
  storeId;
  orderItem;
  id = '';
  DBorderList = '';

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
      var date = this.route.snapshot.paramMap.get('date');
      this.id = this.route.snapshot.paramMap.get('id');
      var days = this.dateFormat(date);
      this.DBorderList = this.userId + '/orderList/' + days['year'] + '/' + days['mon'] + '/' + days['day'] + '/' + this.id;
      console.log(this.DBorderList);
      this.orderItem = this.afDB.list(this.DBorderList).valueChanges();
    });
  }

  async changeStatus() {
    const alert = await this.alertController.create({
      header: '全部完成',
      buttons: [
        {
          text: '取消',
          role: 'cancel',
          cssClass: 'secondary',
          handler: () => {
            console.log('取消');
          }
        }, {
          text: '確定',
          handler: data => {
            this.afDB.list(this.DBorderList + '/other').set('status', 'complete');//complete
          }
        }
      ]
    });
    await alert.present();
  }

  goToOrderList() {
    console.log('goToOrderList');
    this.router.navigateByUrl('/tabs/(orderList:orderList)');
  }


  dateFormat(orderDate) {
    //20190812
    var year = orderDate.substring(0, 4);
    var mon = orderDate.substring(4, 6);
    var day = orderDate.substring(6);
    //    console.log(year, mon, date);
    var date = {};
    date['year'] = year;
    date['mon'] = mon;
    date['day'] = day;
    //  console.log(format['year'], format['mon'], format['date']);
    return date;
  }

}
