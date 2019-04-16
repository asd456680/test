import { Component, OnInit } from '@angular/core';

import { NavController } from '@ionic/angular';
import { Storage } from '@ionic/storage';
import { NativeStorage } from '@ionic-native/native-storage/ngx';
let that;

import { AngularFireDatabase } from '@angular/fire/database';
import { AngularFireAuth } from 'angularfire2/auth';


import { Observable } from 'rxjs/Observable';
import { Router } from '@angular/router';
import { ActivatedRoute } from '@angular/router';


@Component({
  selector: 'app-order',
  templateUrl: './order.page.html',
  styleUrls: ['./order.page.scss'],
})


export class OrderPage implements OnInit {

  className: string;
  itemName: string;
  price: number;
  userId: string;
  storeId;
  list = [];
  bag = [];

  menuClass: Observable<any[]>;
  menuList: Observable<any[]>;
  dbItemSpecNameList: Observable<any[]>;

  constructor(public navCtrl: NavController,
    private storage: Storage, private navStorage: NativeStorage,
    private afDB: AngularFireDatabase, public afAuth: AngularFireAuth,
    private router: Router, private route: ActivatedRoute) { }

  doRefresh(event) {
    this.list = [];
    console.log('Begin async operation');
    setTimeout(() => {
      console.log('Async operation has ended');
      event.target.complete();
    }, 2000);
  }

  ngOnInit() {
    //this.router.navigateByUrl('/order/asd456680');

    this.afAuth.authState.subscribe((data) => {
      if (!data) {
        this.router.navigateByUrl('/login');
        console.log('goToLogin');
      } else {
        var addressNumber = data['email'].indexOf('@');
        this.userId = data['email'].substring(0, addressNumber);
        this.storeId = this.userId;
        this.menuClass = this.afDB.list(this.userId + '/menuClass').valueChanges();
        console.log(this.userId);
      }
    });
    /*
    this.userId = this.route.snapshot.paramMap.get('userId');
    console.log('userId', this.userId);
        this.menuClass = this.afDB.list(this.userId + '/menuClass').valueChanges();
    this.storeId = this.userId;

    */
    this.list = [];
  }

  showList(className) {
    this.list = [];
    this.className = className;
    this.menuList = this.afDB.list(this.userId + '/menuList/' + this.className).valueChanges();

  }


  addToCart(itemName, specQuan, spec, price) {
    if (specQuan == 1) {
      this.itemName = itemName;
      this.bagConfirm(spec, price);
    } else {
      this.navCtrl.navigateForward('/addNewSpec/' + this.className + '/' + itemName);
    }
  }

  bagConfirm(spec, price) {
    var cartDBAddress = this.userId + '/cart/' + this.storeId + '/itemId';
    var key = this.afDB.list(cartDBAddress).push({
      itemName: this.itemName,
      spec: spec,
      price: parseInt(price),
      amount: 1
    }).key;
    console.log(key);
    this.afDB.list(cartDBAddress + '/' + key).set('key', key);
  }

  logout() {
    this.afAuth.auth.signOut();
  }


  addClass() {
    this.navCtrl.navigateForward('/addNewClass');
    console.log('Open AddNewClassPage');
  }

  addItem(className) {
    if (className) {
      console.log('Open AddNewProductPage');
      this.router.navigateByUrl('/addNewProduct/' + this.className);
    } else {
      alert('請先選擇左方類別');
    }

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



  /*
   showPrice(itemName) {
    this.dbItemSpecNameList = this.afDB.list('menuList/' + this.className + '/' + itemName + '/specify').valueChanges();
    this.dbItemSpecNameList.forEach(itemSpecNameList => {
      for (var i in itemSpecNameList) {
        var count = 0;
        for (var j in itemSpecNameList[i]) {
          count++;
          this.price = itemSpecNameList[i][j]['price'];
        }
      }
    });
  }
  

    ionViewDidEnter() {
    console.log('DidEnter');
  }
  ionViewWillEnter() {
    console.log('WillEnter');
    this.list = [];
    //頁面即將進入並成為活動頁面時運行。
    //==========================================================
    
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
    
    //============================================================
    //this.getClass();
    //this.getList();
  } */
}