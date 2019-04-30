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
import { ToastController } from '@ionic/angular';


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
  itemSpecNameList: Observable<any[]>;
  constructor(public navCtrl: NavController, public toastController: ToastController,
    private storage: Storage, private navStorage: NativeStorage,
    private afDB: AngularFireDatabase, public afAuth: AngularFireAuth,
    private router: Router, private route: ActivatedRoute) { }

  doRefresh(event) {
    this.list = [];
    console.log('Begin async operation');
    setTimeout(() => {
      this.ngOnInit();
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
        this.menuClass.forEach(className => {
          this.className = className[0];
          console.log(this.className);
          this.showList(this.className);
        });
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
    console.log(className);
    this.list = [];
    this.className = className;
    this.menuList = this.afDB.list(this.userId + '/menuList/' + this.className).valueChanges();
    this.menuList.forEach(itemClass => {
      itemClass.forEach(item => {
        var minPrice = this.checkMinPrice(className, item, minPrice);
        console.log(item['name'], 'minPrice', minPrice);
      });
    });
  }

  checkMinPrice(className, item, minPrice) {
    var spec = Object.values(item['specify']).filter(spec => spec['speClass'] == '規格');
    var itemDBAddress = this.userId + '/menuList/' + className + '/' + item['name'];
    for (var i = 0; i < spec.length; i++) {
      var now = spec[i]['price'];
      if (i == 0) {
        minPrice = spec[0]['price'];
      } else {
        if (now < minPrice) {
          minPrice = now;
        }
      }
      this.afDB.list(itemDBAddress).set('specQuan', spec.length);
      console.log(spec.length);
    }
    if (item['price'] != minPrice) {
      this.afDB.list(itemDBAddress).set('price', minPrice);
    }
    return minPrice;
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
    var specName = Object.values(spec)[0]['specName'];
    var cartDBAddress = this.userId + '/cart/' + this.storeId + '/itemId';
    var key = this.afDB.list(cartDBAddress).push({
      itemName: this.itemName,
      spec: specName,
      price: parseInt(price),
      amount: 1
    }).key;
    console.log(key);
    this.afDB.list(cartDBAddress + '/' + key).set('key', key);
    this.presentToast();
  }

  async presentToast() {
    const toast = await this.toastController.create({
      //position: 'middle',      
      message: '可至購物車「修改、刪除」',
      duration: 2000
    });
    toast.present();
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