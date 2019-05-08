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
  cartDBAddress;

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



      this.cartDBAddress = this.userId + '/cart/' + this.storeId;
      this.cart = this.afDB.list(this.cartDBAddress).valueChanges();
      this.cartId = this.afDB.list(this.cartDBAddress + '/itemId').valueChanges();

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


  pay() {
    var custAddress, itemId, detail;
    this.cart.forEach(element => {
      console.log(element);
      for (var i = 0; i < element.length; i++) {
        if (element[i].hasOwnProperty('phone')) {
          custAddress = element[i];
        } else if (element[i].hasOwnProperty('mealStyle')) {
          detail = element[i];
        } else {
          itemId = element[i];
        }
        console.log(custAddress, itemId, detail);
      }
      var key = this.afDB.list(this.userId + '/saveOrder').push({
        custAddress: custAddress,
        itemId: itemId,
        detail: detail
      }).key;
      console.log(key);
      // this.afDB.list(this.userId + '/cart/' + this.storeId).set('payment', payment);
      this.afDB.list(this.userId + '/saveOrder/' + key).set('key', key);
      this.afDB.list(this.userId + '/saveOrder/' + key).set('storeId', this.storeId);
      this.afDB.list(this.userId + '/cart/' + this.storeId).remove();

      this.router.navigateByUrl('/tabs/(order:order)');
    });



  }

}
