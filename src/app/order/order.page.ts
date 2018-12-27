import { Component, OnInit } from '@angular/core';

import { NavController } from '@ionic/angular';
import { Storage } from '@ionic/storage';
import { NativeStorage } from '@ionic-native/native-storage/ngx';
let that;

import { AngularFireDatabase } from '@angular/fire/database';
import { Observable } from 'rxjs/Observable';
import { Router } from '@angular/router';


@Component({
  selector: 'app-order',
  templateUrl: './order.page.html',
  styleUrls: ['./order.page.scss'],
})


export class OrderPage implements OnInit {
  //public menuClass;
  //public menuList;
  public product = [
    { name: 'a11111111', price: '55', class: 'AAA', picture: 'a1' },
    { name: 'b11111111', price: '33', class: 'BBB', picture: 'b1' },
    { name: 'a22222222', price: '11', class: 'AAA', picture: 'a2' }
  ];

  className: string;
  list;
  menuClass: Observable<any[]>;
  menuList: Observable<any[]>;
  bag=[];

  constructor(public navCtrl: NavController, private storage: Storage,
    private navStorage: NativeStorage, private router: Router,
    private afDB: AngularFireDatabase) {

    this.menuClass = afDB.list('menuClass').valueChanges();
    this.menuList = afDB.list('menuList').valueChanges();
  }


  doRefresh(event) {
    console.log('Begin async operation');
    //alert('doRefresh ');
    this.menuClass = this.afDB.list('menuClass').valueChanges();
    this.menuList = this.afDB.list('menuList').valueChanges();
    //this.getClass();
    //this.getList();

    setTimeout(() => {
      console.log('Async operation has ended');
      event.target.complete();
    }, 2000);
  }

  ngOnInit() {
    //alert('ngOnInit ');

  }

  ionViewDidLoad() {
    //alert('DidLoad');
    /*頁面加載後運行。此事件僅在每個頁面創建時發生一次。
      如果頁面已離開但已緩存，則此事件將不會在後續查看時再次觸發。
      該ionViewDidLoad活動是放置頁面設置代碼的好地方。
    */
    //setItem

  }
  ionViewDidEnter() {
    //alert('DidEnter ');
  }

  ionViewWillEnter() {
    //頁面即將進入並成為活動頁面時運行。

    //==========================================================
    /*
    this.navStorage.setItem('menus', {
      menuClass: ['AAA', 'BBB', 'CCC', 'DDD'],
      menuList:
      {
        AAA: ['a11111111', 'a2222222222', 'a3333333333', 'a3333333333', 'a3333333333', 'a3333333333'],
        BBB: ['b11111111', 'b2222222222', 'b3333333333', 'b3333333333', 'b3333333333', 'b3333333333'],
        CCC: ['c11111111', 'c2222222222', 'c3333333333', 'c3333333333', 'c3333333333', 'c3333333333'],
        DDD: ['d11111111', 'd2222222222', 'd3333333333', 'd3333333333', 'd3333333333', 'd3333333333']
      }

    }).then(
      () => console.log('Stored menus'),
      error => console.error('Error storing item', error)
      );
    */
    //============================================================*/
    //this.getClass();
    //this.getList();
  }
  showList(className) {
    this.className = className;
    var menuList = this.afDB.list('menuList/' + className).valueChanges();
    menuList.forEach(allClass => {
      console.log("allClass: ", allClass);//milkTea
      var products = [];
      allClass.forEach(aClass => {
        console.log("aClass: ", aClass);//blackTea or greenTea
        products.push(aClass["name"]);
      });
      console.log("products: ", products);
      this.list = products;
    });
  }

  addToCart(productName) {
    var menuList = this.afDB.list('menuList/' + this.className).valueChanges();
    menuList.forEach(allClass => {
      console.log("allClass: ", allClass);
      allClass.forEach(aClass => {
        if (productName == aClass["name"]) {
          this.bag.push(aClass["name"]);
          console.log("bag: ", this.bag);
        }
      });
    });
  }

  addClass(i) {
    //this.navCtrl.navigateForward('/addNewClass');
    console.log('Open AddNewClassPage');
  }

  addItem() {
    console.log('Open AddNewProductPage');
    this.router.navigateByUrl('/addNewProduct/' + this.className);
  }

  getClass() {
    this.navStorage.getItem('menus')
      .then(
      data => this.menuClass = data.menuClass,
      error => console.error(error)
      );
  }
  getList() {
    this.navStorage.getItem('menus')
      .then(
      data => this.menuList = data.menuList,
      error => console.error(error)
      );
  }
}