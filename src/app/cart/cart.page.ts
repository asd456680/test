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
  selector: 'app-cart',
  templateUrl: './cart.page.html',
  styleUrls: ['./cart.page.scss'],
})
export class CartPage implements OnInit {

  userId: string;
  nowDate: string = new Date().toISOString();
  date;
  cartTotal: number = 0;
  storeId;

  cart: Observable<any[]>;
  cartId: Observable<any[]>;
  custDetail: Observable<any[]>;

  payment;
  showPayment;
  cartDBAddress;
  phone;
  name;
  mealStyle = 'stayIn';
  ShowGoToPay = '下一步';
  member;
  table;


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
      this.cartDBAddress = this.userId + '/cart/' + this.storeId;
      this.cart = this.afDB.list(this.cartDBAddress).valueChanges();
      this.cartId = this.afDB.list(this.cartDBAddress + '/itemId').valueChanges();
      this.cart.forEach(cart => {
        cart.forEach(detail => {
          if (detail.hasOwnProperty('phone')) {
            this.phone = detail.phone;
            this.name = detail.name;
          }
        });
      });
      this.sumUpTotal();
      console.log(this.nowDate);
    });
    console.log('ngOnInit');
    this.payment = this.showPayment;

  }

  hasProp(custAddress) {
    return custAddress.hasOwnProperty('phone');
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
    this.afDB.list(this.cartDBAddress + '/itemId/' + itemId).set('amount', amount);
    this.cartTotal = this.cartTotal + total;
  }

  rmAmount(itemId, amount, total) {
    console.log('rmAmount');
    if (amount > 1) {
      amount--;
      this.afDB.list(this.cartDBAddress + '/itemId/' + itemId).set('amount', amount);
    } else {
      this.afDB.list(this.cartDBAddress + '/itemId/' + itemId).remove();
    }
    this.cartTotal = this.cartTotal - total;
  }

  clear() {
    console.log('clear');
    this.afDB.list(this.cartDBAddress + '/itemId').remove();
  }

  goToAddressList() {
    console.log('goTo AddressList');
    this.router.navigateByUrl('/addressList');
  }

  goToPay() {
    console.log('goToPay');
    if (!this.payment) {
      console.log('未選擇付款方式');
    } else {
      var payment = this.payment;
      this.afDB.list(this.cartDBAddress + '/detail').set('mealStyle', this.mealStyle);
      this.afDB.list(this.cartDBAddress + '/detail').set('dateTime', this.nowDate);

      if (this.mealStyle == 'stayIn') {
        this.afDB.list(this.cartDBAddress + '/detail').set('table', this.table);
      }

      if (this.mealStyle == 'reserve') {
        this.afDB.list(this.cartDBAddress + '/detail').set('member', this.member);
      } else {
        this.afDB.list(this.cartDBAddress + '/detail').set('payment', payment);
      }

      this.payment = "";
      console.log(this.payment);
      this.router.navigateByUrl('/checkOut');
    }
  }

  changeMeal(mealStyle) {
    if (mealStyle == 'stayIn') {

    } else if (mealStyle == 'toGo') {

    } else if (mealStyle == 'delivery') {

    } else if (mealStyle == 'reserve') {
      this.ShowGoToPay = '完成訂位';
    } else {
      this.ShowGoToPay = '下一步';
    }
    this.mealStyle = mealStyle;
    this.ngOnInit();
  }


  async choosePayment() {
    var cash = '現金';
    var card = '信用卡';
    var unpaid = '未付款';
    const picker = await this.pickerCtrl.create({
      columns: [
        {
          name: 'payment',
          options: [
            {
              text: cash,
              value: cash,
            }, {
              text: card,
              value: card
            }, {
              text: unpaid,
              value: unpaid
            }
          ]
        },
      ], buttons: [{
        text: 'Done',
        handler: data => {

          this.updatePayment(data['payment'].value);
        }
      }]
    });
    await picker.present();
  }

  updatePayment(value) {
    this.showPayment = value;
    console.log(this.showPayment);
    this.payment = value;
    console.log('choosePayment', this.payment);
    this.ngOnInit();
  }


  doRefresh(event) {
    console.log('Begin async operation');
    setTimeout(() => {
      console.log('Async operation has ended');
      event.target.complete();
    }, 2000);
  }

}
