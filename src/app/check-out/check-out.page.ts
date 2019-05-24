import { Component, OnInit } from '@angular/core';
import { Observable } from 'rxjs/Observable';

import { AlertController } from '@ionic/angular';
import { NavController } from '@ionic/angular';

import { Router } from '@angular/router';
import { ActivatedRoute } from '@angular/router';

import { AngularFireDatabase } from '@angular/fire/database';
import { AngularFireAuth } from 'angularfire2/auth';


import { PickerController } from '@ionic/angular';

@Component({
  selector: 'app-check-out',
  templateUrl: './check-out.page.html',
  styleUrls: ['./check-out.page.scss'],
})

export class CheckOutPage implements OnInit {
  userId: string;
  nowDate: String = new Date().toISOString();
  cartTotal: number = 0;
  storeId;

  cart: Observable<any[]>;
  cartId: Observable<any[]>;
  custDetail: Observable<any[]>;
  DBcart_store;
  cart_store: Observable<any[]>;

  payment;

  change;
  income;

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
      this.cart = this.afDB.list(this.userId + '/cart').valueChanges();

      this.DBcart_store = this.userId + '/cart/' + this.storeId;
      this.cart_store = this.afDB.list(this.DBcart_store).valueChanges();
      this.cartId = this.afDB.list(this.DBcart_store + '/itemId').valueChanges();
      this.sumUpTotal();
    });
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
      console.log(itemId, this.cartTotal);
      this.income = this.cartTotal;
    });
  }

  incomeChange() {
    //console.log(this.income);
    this.change = this.income - this.cartTotal;
  }

  changePay(payment) {
    this.payment = payment;
    console.log(this.payment, payment);
    this.ngOnInit();
  }

  dateFormat(nowDate) {
    //"2019/05/22";
    var year = nowDate.substring(0, 4);
    var mon = nowDate.substring(5, 7);
    var date = nowDate.substring(8);
    console.log(year, mon, date);

    var format = {};
    format['year'] = year;
    format['mon'] = mon;
    format['date'] = date;

    console.log(format['year'], format['mon'], format['date']);
    return format;
  }

  pay() {
    if (this.payment) {
      var storeId = this.storeId;
      this.afDB.list(this.DBcart_store + '/other').set('payment', this.payment);
      this.cart.forEach(element => {
        var detail = Object.values(element)[0];// 0: {address: {…}, itemId: {…}, other: {…}}
        console.log('pay', detail);
        var format = this.dateFormat(detail['other']['date']);
        var DBorderList = this.userId + '/orderList/' + format['year'] + '/' + format['mon'] + format['date'];

        var key = this.afDB.list(DBorderList).push({
          address: detail['address'],
          itemId: detail['itemId'],
          other: detail['other']
        }).key;

        this.afDB.list(DBorderList + '/' + key).set('key', key);
        //this.afDB.list(DBorderList + '/' + key).set('year', format['year']);
        this.afDB.list(DBorderList + '/' + key).set('storeId', this.storeId);
        this.afDB.list(DBorderList + '/' + key).set('status', 'newOrder');

        DBorderList = '';
        this.afDB.list(this.DBcart_store).remove();
        this.router.navigateByUrl('/tabs/(menu:menu)');
      });
    } else {
      alert('請選擇付款方式');
    }
  }


  /*
    
    pay() {
      console.log('pay()');
      var address, itemId, other, key;
      this.cart = this.afDB.list(this.DBcart_store).valueChanges();
      this.cart.forEach(cartDetail => {
        console.log(cartDetail);
        for (var i = 0; i < cartDetail.length; i++) {
          if (cartDetail[i].hasOwnProperty('phone')) {
            address = cartDetail[i];
          } else if (cartDetail[i].hasOwnProperty('mealStyle')) {
            other = cartDetail[i];
          } else {
            itemId = cartDetail[i];
          }
        }
        console.log(address, itemId, other);
        key = this.afDB.list(this.userId + '/orderList/' + this.storeId).push({
          address: address,
          itemId: itemId,
          other: other
        }).key;
        //console.log(key);    
        this.afDB.list(this.DBcart_store).remove();
        this.afDB.list(this.userId + '/orderList/' + this.storeId + '/' + key).set('storeId', this.storeId);
        console.log('set');
      });
      console.log('移除');
    }
  */
}
