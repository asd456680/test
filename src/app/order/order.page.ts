import { Component, OnInit } from '@angular/core';

let that;
import { NavController } from '@ionic/angular';
import { Storage } from '@ionic/storage';

import { NativeStorage } from '@ionic-native/native-storage/ngx';
import { AddNewClassPage } from '../add-new-class/add-new-class.page';

/*
import { Firebase } from '@ionic-native/firebase';
*/


@Component({
  selector: 'app-order',
  templateUrl: './order.page.html',
  styleUrls: ['./order.page.scss'],
})
export class OrderPage implements OnInit {
  public menuClass;
  public menuList;
  public product = [
    { name: 'a11111111', price: '55', class: 'AAA', picture: 'a1' },
    { name: 'b11111111', price: '33', class: 'BBB', picture: 'b1' },
    { name: 'a22222222', price: '11', class: 'AAA', picture: 'a2' }
  ];
  constructor(public navCtrl: NavController/*,private firebase: Firebase*/,
    private storage: Storage, private navStorage: NativeStorage) {
    that = this;

    alert('const 的 setItem ');
  }


  doRefresh(event) {
    console.log('Begin async operation');
    alert('doRefresh ');

    this.navStorage.getItem('menus')
      .then(
      data => this.menuClass = data.menuClass,//console.log(data),
      error => console.error(error)
      );
    //alert('menuClass is ' + this.menuClass);
    this.navStorage.getItem('menus')
      .then(
      data => this.menuList = data.menuList,
      error => console.error(error)
      );
    setTimeout(() => {
      console.log('Async operation has ended');
      event.target.complete();
    }, 2000);
  }

  ngOnInit() {
    alert('ngOnInit ');
    /*
    this.firebase.getToken()
      .then(token => console.log(`The token is ${token}`)) // save the token server-side and use it to push notifications to this device
      .catch(error => console.error('Error getting token', error));
    
    this.firebase.onTokenRefresh()
      .subscribe((token: string) => console.log(`Got a new token ${token}`));
    */
  }

  ionViewDidLoad() {
    alert('DidLoad ');
    this.navStorage.setItem('menus', {
      menuClass: ['AAA', 'BBB', 'CCC', 'DDD', 'EEE', 'FFF'],
      menuList: [
        ['AAA', 'a11111111', 'a2222222222', 'a3333333333', 'a3333333333', 'a3333333333', 'a3333333333'],
        ['BBB', 'b11111111', 'b2222222222', 'b3333333333', 'b3333333333', 'b3333333333', 'b3333333333'],
        ['CCC', 'c11111111', 'c2222222222', 'c3333333333', 'c3333333333', 'c3333333333', 'c3333333333']
      ]
    }).then(
      () => console.log('Stored menus'),
      error => console.error('Error storing item', error)
      );

  }
  ionViewDidEnter() {
    alert('DidEnter ');

  }

  ionViewWillEnter() {
    alert('WillEnter 的 getItem');

    this.navStorage.getItem('menus')
      .then(
      data => this.menuClass = data.menuClass,//console.log(data),
      error => console.error(error)
      );
    //alert('menuClass is ' + this.menuClass);
    this.navStorage.getItem('menus')
      .then(
      data => this.menuList = data.menuList,
      error => console.error(error)
      );
    //alert('menuList is ' + this.menuList);

  }
  changeItems(classList, i) {
    console.log(classList);
    console.log(i);

    if (classList == this.menuList[i][0]) {
      console.log(that.menuList[i]);
      that.items = that.menuList[i];
    }

  }
  addClass(i) {
    this.navCtrl.navigateForward('/addNewClass');
    console.log('Open AddNewClassPage');
  }
  addItem(i) { }
}
