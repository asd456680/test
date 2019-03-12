import { Component, OnInit } from '@angular/core';
import { AngularFireDatabase } from '@angular/fire/database';
import { Observable } from 'rxjs/Observable';
import { Router } from '@angular/router';
import { ActivatedRoute } from '@angular/router';
import { NavController } from '@ionic/angular';

import { AlertController } from '@ionic/angular';


@Component({
  selector: 'app-cart',
  templateUrl: './cart.page.html',
  styleUrls: ['./cart.page.scss'],
})
export class CartPage implements OnInit {
  userId: string;


  cart: Observable<any[]>;
  cartList: Observable<any[]>;

  itemId;
  amount;

  constructor(public navCtrl: NavController, public alertController: AlertController, private afDB: AngularFireDatabase
    , private route: ActivatedRoute, private router: Router) { }

  ngOnInit() {
    this.userId = this.route.snapshot.paramMap.get('userId');
    this.cart = this.afDB.list('cart').valueChanges();
    this.cartList = this.afDB.list('cartList').valueChanges();
  }


  addAmount(itemId, amount) {
    console.log('addAmount');
    amount++;
    this.afDB.list('cart/' + itemId).set('amount', amount);
  }

  rmAmount(itemId, amount) {
    console.log('rmAmount');
    if (amount > 1) {
      amount--;
    } else {
      this.afDB.list('cart/' + itemId).remove();
    }
  }

  clear() {
    console.log('clear');
    this.afDB.list('cart').remove();
  }

  async addAddress() {
    const alert = await this.alertController.create({
      header: '取餐資料',
      inputs: [
        {
          name: '電話',
          type: 'text',
          placeholder: '0909-000-000'
        },
        {
          name: '姓名',
          type: 'text',
          placeholder: '王大明'
        },
        {
          name: '地址',
          type: 'text',
          placeholder: '台北市信義區ＯＯＯ路'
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

          }
        }
      ]
    });
    await alert.present();
  }


}
