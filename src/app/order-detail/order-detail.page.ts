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
  selector: 'app-order-detail',
  templateUrl: './order-detail.page.html',
  styleUrls: ['./order-detail.page.scss'],
})
export class OrderDetailPage implements OnInit {

  constructor(public navCtrl: NavController,
    public toastController: ToastController, public alertController: AlertController,
    private afDB: AngularFireDatabase, public afAuth: AngularFireAuth,
    private route: ActivatedRoute, private router: Router,
    public actionSheetController: ActionSheetController
  ) { }

  objectValues = Object.values;
  objectKeys = Object.keys;

  orderBy(key: string, prop) {
    var item = Object.values(prop).sort(function (one, two) {
      return one[key] > two[key] ? 1 : -1;
    });
    return item;
  }

  userId;
  storeId;
  orderItem;
  key;
  days;


  payCard = false;
  accounType;
  payment;
  total;
  invote;

  electronicNumber;

  money = "定額";
  income;
  change;
  //openInvote: Boolean = true;
  today = moment().format('YYYY/MM/DD');

  ngOnInit() {
    this.afAuth.authState.subscribe((data) => {
      if (!data) { this.router.navigateByUrl('/login'); console.log('goToLogin'); }
      var addressNumber = data['email'].indexOf('@');
      this.userId = data['email'].substring(0, addressNumber);//console.log(this.userId);
      this.storeId = this.userId;
      this.key = this.route.snapshot.paramMap.get('key');
      var date = this.route.snapshot.paramMap.get('date');
      this.days = this.dateFormat(date);
      var item;
      var DBorderList = this.userId + '/orderList/' + this.days['year'] + '/' + this.days['mon'] + '/' + this.days['day'] + '/' + this.days['year'] + '-' + this.days['mon'] + '-' + this.days['day'] + '/已完成/' + this.key;
      this.afDB.database.ref(DBorderList).once('value', function (snapshot) {
        item = snapshot.val(); console.log(item, Boolean(item));
      }).then(e => {
        console.log('then');
        if (item) {
          this.orderItem = item; console.log(this.orderItem);
          this.total = item['other']['subtotal'];
          this.income = item['other']['subtotal'];
          this.invote = item['other']['invote'];
          if (item['other']['electronicNumber']) { this.electronicNumber = item['other']['electronicNumber']; }
        } else {
          var DBorderList = this.userId + '/orderList/' + this.days['year'] + '/' + this.days['mon'] + '/' + this.days['day'] + '/' + this.days['year'] + '-' + this.days['mon'] + '-' + this.days['day'] + '/已取消/' + this.key;
          this.afDB.database.ref(DBorderList).once('value', function (snapshot) {
            item = snapshot.val(); console.log(item);
          }).then(e => {
            if (item) {
              this.orderItem = item; console.log(this.orderItem);
              this.total = item['other']['subtotal'];
              this.income = item['other']['subtotal'];
              this.invote = item['other']['invote'];
              if (item['other']['electronicNumber']) { this.electronicNumber = item['other']['electronicNumber']; }
            } else {
              var DBorderList = this.userId + '/orderList/' + this.days['year'] + '/' + this.days['mon'] + '/' + this.days['day'] + '/' + this.days['year'] + '-' + this.days['mon'] + '-' + this.days['day'] + '/新訂單/' + this.key;
              this.afDB.database.ref(DBorderList).once('value', function (snapshot) {
                item = snapshot.val(); console.log(item);
              }).then(e => {
                if (item) {
                  this.orderItem = item; console.log(this.orderItem);
                  this.total = item['other']['subtotal'];
                  this.income = item['other']['subtotal'];
                  this.invote = item['other']['invote'];
                  if (item['other']['electronicNumber']) { this.electronicNumber = item['other']['electronicNumber']; }
                } else { }
              });
            }
          });
        }
      });
    });
  }


  presentPayment() {
    if (this.payCard) {
      this.payCard = false;
      console.log('關掉card');
    } else {
      this.payCard = true;
      this.accounType = this.afDB.list(this.userId + '/setting/accounType', ref => ref.orderByChild('createTime')).valueChanges();
      console.log('打開card');
    }
  }

  Rmoney(m) {
    if (m == '清空' || (m == 0 && this.income == 0) || (this.income > 9999)) {
      this.money = '定額';
      this.income = 0;
    } else if (m == 'back') {
      this.income = Math.floor(parseInt(this.income) * 0.1);
      if (this.income == 0) { this.money = '定額'; }
    } else {
      if (m == '100' || m == '500' || m == '1000') {
        this.money = '定額';
        this.income = m;
      } else {
        if (this.money == '定額') {
          this.income = '';
          this.money = '';
        }
        this.income += m;
      }
    }
    //console.log(m,this.income,this.money);
    this.change = parseInt(this.income) - this.total;
  }

  changePay(payment) {
    this.payment = payment;
    if (payment == '現金') {
      this.change = 0;
    }
  }

  changeInvote(invote) {
    this.invote = invote;
  }

  checkOut() {
    var DBorderList = this.userId + '/orderList/' + this.days['year'] + '/' + this.days['mon'] + '/' + this.days['day'] + '/' + this.days['year'] + '-' + this.days['mon'] + '-' + this.days['day'] + '/已完成/' + this.key;
    if (this.invote == 'electronic') {
      if (this.electronicNumber) {
        this.afDB.list(DBorderList).update('other', {
          payment: this.payment,
          invote: this.invote,
          electronicNumber: this.electronicNumber
        }).then(e => {
          this.presentPayment();
          this.goBack();
        });
      } else {
        this.presentToast('請輸入載具號碼');
      }
    } else {
      this.afDB.list(DBorderList).update('other', {
        payment: this.payment,
        invote: this.invote,
      }).then(e => {
        this.afDB.list(DBorderList + '/other/electronicNumber').remove();
        this.presentPayment();
        this.goBack();
      });
    }
  }

  async deleteOrder() {
    var orderItem = this.orderItem;
    const alert = await this.alertController.create({
      header: '永久刪除此訂單？',
      buttons: [
        {
          text: '取消', role: 'cancel', cssClass: 'secondary', handler: () => { console.log('Confirm Cancel'); }
        }, {
          text: '確定', handler: data => {
            var DBorderList = this.userId + '/orderList/' + this.days['year'] + '/' + this.days['mon'] + '/' + this.days['day'] + '/' + this.days['year'] + '-' + this.days['mon'] + '-' + this.days['day'] + '/已取消/' + this.key;
            this.afDB.list(DBorderList).remove()
              .then(e => {
                this.presentToast('成功刪除，返回訂單管理');
                this.goBack();
              }).catch(e => {
                this.presentToast('刪除失敗，返回訂單管理');
                this.goBack();
              });
          }
        }
      ]
    });
    await alert.present();
  }

  checkPayment() {
    if (this.payment) { } else {
      this.presentToast('請選擇付款方式');
    }
    console.log('checkPayment');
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

  goBack() {
    this.navCtrl.goBack();
    this.payCard = false;
    //  this.router.navigateByUrl('/tabs/(orderList:orderList)');
  }
  goToOrderList() {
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
