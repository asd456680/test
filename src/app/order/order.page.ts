import { Component, OnInit } from '@angular/core';

let that;
import { NavController } from '@ionic/angular';
import { Storage } from '@ionic/storage';

/*

import { Firebase } from '@ionic-native/firebase';
*/


@Component({
  selector: 'app-order',
  templateUrl: './order.page.html',
  styleUrls: ['./order.page.scss'],
})
export class OrderPage implements OnInit {
  public menuClass = ['AAA', 'BBB', 'CCC'];
  public menuList = [
    ['AAA', 'a11111111', 'a2222222222', 'a3333333333'],
    ['BBB', 'b11111111', 'b2222222222', 'b3333333333'],
    ['CCC', 'c11111111', 'c2222222222', 'c3333333333']
  ];


  constructor(public navCtrl: NavController/*,private firebase: Firebase*/, private storage: Storage) {
    that = this;
  }

  ngOnInit() {

    /*
    this.firebase.getToken()
      .then(token => console.log(`The token is ${token}`)) // save the token server-side and use it to push notifications to this device
      .catch(error => console.error('Error getting token', error));
    
    this.firebase.onTokenRefresh()
      .subscribe((token: string) => console.log(`Got a new token ${token}`));
    */

  }

  ionViewDidLoad() {

  }
  changeItems(classList,i) {
console.log(classList);
console.log(i);

    if (classList == this.menuList[i][0]) {
      console.log(that.menuList[i]);
      that.items = that.menuList[i];
    }
    
  }

  goToCart() {
    console.log('Open cartPage');

    that.bb = "Open cartPage";
  }


}
