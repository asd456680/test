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
  selector: 'app-cart',
  templateUrl: './cart.page.html',
  styleUrls: ['./cart.page.scss'],
})

export class CartPage implements OnInit {
  userId: string;
  nowDate = moment().format('YYYY-MM-DDTHH:mm:ss');
  //nowDate=new Date().toISOString();

  cartTotal: number = 0;
  storeId;

  cart: Observable<any[]>;
  cartId: Observable<any[]>;
  custDetail: Observable<any[]>;


  DBcart_store;


  phone;
  name;
  mealStyle;
  ShowGoToPay = '下一步';
  table;

  adults;
  kids;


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
      this.DBcart_store = this.userId + '/cart/' + this.storeId;
      this.cart = this.afDB.list(this.DBcart_store).valueChanges();
      this.cartId = this.afDB.list(this.DBcart_store + '/itemId').valueChanges();

      this.cart.forEach(cart => {
        cart.forEach(other => {
          if (other.hasOwnProperty('phone')) {
            this.phone = other.phone;
            this.name = other.name;
          }
        });
      });
      this.setDateTime(this.nowDate);
      this.sumUpTotal();
    });
    console.log('ngOnInit');
  }

  sumUpTotal() {
    this.cartId.forEach(itemId => {
      var cartTotal = 0;
      this.cartTotal = 0;
      itemId.forEach(itemId => {
        if (itemId['price'] > 0) {
          cartTotal = itemId['price'] * itemId['amount'];
        }
        this.cartTotal += cartTotal;
      });
      //console.log(this.cartTotal);
    });
  }

  addAmount(itemId, amount, total) {
    console.log('addAmount');
    amount++;
    this.afDB.list(this.DBcart_store + '/itemId/' + itemId).set('amount', amount);
    this.cartTotal = this.cartTotal + total;
  }

  rmAmount(itemId, amount, total) {
    console.log('rmAmount');
    if (amount > 1) {
      amount--;
      this.afDB.list(this.DBcart_store + '/itemId/' + itemId).set('amount', amount);
    } else {
      this.afDB.list(this.DBcart_store + '/itemId/' + itemId).remove();
    }
    this.cartTotal = this.cartTotal - total;
  }

  clear() {
    console.log('clear');
    this.afDB.list(this.DBcart_store + '/itemId').remove();
  }

  goToAddressList() {
    console.log('goTo AddressList');
    this.router.navigateByUrl('/addressList');
  }

  changeMeal(mealStyle) {
    if (mealStyle == '排隊') {
      this.ShowGoToPay = '保存菜單';
    } else {
      this.ShowGoToPay = '結帳';
    }
    this.mealStyle = mealStyle;
    this.ngOnInit();
  }

  setDateTime(nowDate) {
    //nowDate = moment().format('YYYY-MM-DDTHH:mm:ss');
    var t = nowDate.indexOf('T');
    var year = nowDate.substring(0, 4);
    var mon = nowDate.substring(5, 7);
    var date = nowDate.substring(8, t);
    var time = nowDate.substring(t + 1, t + 9);

    console.log(year, mon, date, time);
    this.afDB.list(this.DBcart_store + '/other').set('date', year + '/' + mon + '/' + date);
    this.afDB.list(this.DBcart_store + '/other').set('time', time);
  }

  goToPay() {
    if (this.mealStyle) {
      if (this.phone) {
        this.cartId.forEach(itemId => {
          if (itemId.length > 0) {
            this.setDateTime(this.nowDate);
            if (this.mealStyle == '外帶' || this.mealStyle == '外送') {
              this.goCheckOut(this.mealStyle);
            } else if (this.mealStyle == '內用') {
              if (this.table) {
                this.afDB.list(this.DBcart_store + '/other').set('table', this.table);
                this.goCheckOut(this.mealStyle);
              } else {
                alert('請輸入桌號');
              }
            }
          } else {
            if (this.mealStyle == '排隊') {
              if (this.adults) {
                this.goCheckOut(this.mealStyle);
              } else {
                alert('請輸入訂位人數');
              }
            } else {
              alert('請至菜單頁選購商品');
            }
          }
        });
      } else {
        alert('請選擇客戶資訊');
      }
    } else {
      alert('選擇用餐方式');
    }
  }
  goCheckOut(mealStyle) {
    this.afDB.list(this.DBcart_store + '/other').set('mealStyle', this.mealStyle);
    this.router.navigateByUrl('/checkOut');
  }

  async chooseMember() {
    const alert = await this.alertController.create({
      header: '輸入訂位人數',
      inputs: [
        {
          name: 'adults',
          type: 'tel',
          placeholder: '大人'
        },
        {
          name: 'kids',
          type: 'tel',
          placeholder: '小孩'
        },
      ],
      buttons: [
        {
          text: '取消',
          role: 'cancel',
          cssClass: 'secondary',
          handler: () => {
            console.log('Confirm Cancel');
          }
        }, {
          text: '確定',
          handler: data => {
            this.afDB.list(this.DBcart_store + '/other/member').set('adults', data['adults']);
            if (!data['kids']) {
              data['kids'] = 0;
            }
            this.afDB.list(this.DBcart_store + '/other/member').set('kids', data['kids']);
            this.adults = data['adults'];
            this.kids = data['kids'];
          }
        }
      ]
    });
    await alert.present();
  }


  doRefresh(event) {
    console.log('Begin async operation');
    setTimeout(() => {
      console.log('Async operation has ended');
      event.target.complete();
    }, 2000);
  }

}
