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
  nowDate: String = new Date().toISOString();
  cartTotal: number = 0;

  cart: Observable<any[]>;
  cartId: Observable<any[]>;
  custDetail: Observable<any[]>;

  payment;
  showPayment;
  custPhone;
  storeId;
  cartDBAddress;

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
      this.cartId = this.afDB.list(this.cartDBAddress + '/itemId').valueChanges();
      this.sumUpTotal();
      //this.custDetail = this.afDB.list(this.cartDBAddress + '/custDetail').valueChanges();
    });
    console.log('ngOnInit');
    this.payment = this.showPayment;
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
      console.log(this.cartTotal);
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
    console.log('goToAddressList');
    this.router.navigateByUrl('/addressList');
  }

  async choosePayment() {
    var cash = '現金';
    var card = '信用卡';
    const picker = await this.pickerCtrl.create({
      columns: [
        {
          name: 'payment',
          options: [
            {
              text: cash,
              value: cash,
            },
            {
              text: card,
              value: card
            },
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
