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
  public menuList
  public menu = [];


  className: string;

  public product = [
    { name: 'a11111111', price: '55', class: 'AAA', picture: 'a1' },
    { name: 'b11111111', price: '33', class: 'BBB', picture: 'b1' },
    { name: 'a22222222', price: '11', class: 'AAA', picture: 'a2' }
  ];
  constructor(public navCtrl: NavController/*,private firebase: Firebase*/,
    private storage: Storage, private navStorage: NativeStorage) {
    that = this;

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
    //alert('ngOnInit ');
    /*
    this.firebase.getToken()
      .then(token => console.log(`The token is ${token}`)) // save the token server-side and use it to push notifications to this device
      .catch(error => console.error('Error getting token', error));
    
    this.firebase.onTokenRefresh()
      .subscribe((token: string) => console.log(`Got a new token ${token}`));
    */

    this.navStorage.setItem('menus', {
      menuClass: ['AAA', 'BBB', 'CCC', 'DDD', 'EEE', 'FFF'],
      menuList: [
        ['AAA', 'a11111111', 'a2222222222', 'a3333333333', 'a3333333333', 'a3333333333', 'a3333333333'],
        ['BBB', 'b11111111', 'b2222222222', 'b3333333333', 'b3333333333', 'b3333333333', 'b3333333333'],
        ['CCC', 'c11111111', 'c2222222222', 'c3333333333', 'c3333333333', 'c3333333333', 'c3333333333']
      ],
      menu: {
        AAA: ['a11111111', 'a2222222222', 'a3333333333', 'a3333333333', 'a3333333333', 'a3333333333'],
        BBB: ['b11111111', 'b2222222222', 'b3333333333', 'b3333333333', 'b3333333333', 'b3333333333'],
        CCC: ['c11111111', 'c2222222222', 'c3333333333', 'c3333333333', 'c3333333333', 'c3333333333']
      }

    }).then(
      () => console.log('Stored menus'),
      error => console.error('Error storing item', error)
      );
  }

  ionViewDidLoad() {
    /*頁面加載後運行。此事件僅在每個頁面創建時發生一次。
      如果頁面已離開但已緩存，則此事件將不會在後續查看時再次觸發。
      該ionViewDidLoad活動是放置頁面設置代碼的好地方。
    */
    //------------------------------------------------------------------------------------------------------------------
    /*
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
    */
    //------------------------------------------------------------------------------------------------------------------

  }
  ionViewDidEnter() {
    //alert('DidEnter ');
  }

  ionViewWillEnter() {
    //頁面即將進入並成為活動頁面時運行。
    //alert('WillEnter 的 getItem');
    //------------------------------------------------------------------------------------------------------------------
    /*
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
    */
    //------------------------------------------------------------------------------------------------------------------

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
    /*
    for (var classa in this.menu) {
      if (this.menu.hasOwnProperty(classList)) {
        that.items = classa; 
      }
    }
    */
  }
  addClass(i) {
    //this.navCtrl.navigateForward('/addNewClass');
    console.log('Open AddNewClassPage');
  }
  addItem(items) {
    this.storage.set('className', items[0]).then(
      () => console.log('success'),
      error => console.log(error)
    );
    alert('set' + "  " + items[0]);

  }
}
