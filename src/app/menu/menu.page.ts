import { Component, OnInit } from '@angular/core';
import { Observable } from 'rxjs/Observable';
import { NavController } from '@ionic/angular';

import { AngularFireDatabase } from '@angular/fire/database';
import { AngularFireAuth } from 'angularfire2/auth';

import { Router } from '@angular/router';
import { ActivatedRoute } from '@angular/router';

import { AlertController } from '@ionic/angular';
import { ToastController } from '@ionic/angular';
import { ActionSheetController } from '@ionic/angular';



//import { NativeStorage } from '@ionic-native/native-storage/ngx';


@Component({
  selector: 'app-menu',
  templateUrl: './menu.page.html',
  styleUrls: ['./menu.page.scss'],
})


export class MenuPage implements OnInit {

  className: string;
  itemName: string;
  price: number;
  userId: string;
  storeId;
  bag = [];

  cart;
  cart_length = 0;

  menuClass: Observable<any[]>;
  menuList: Observable<any[]>;
  dbItemSpecNameList: Observable<any[]>;
  itemSpecNameList: Observable<any[]>;
  cart_itemId: Observable<any[]>;
  cart_itemId_name_spec: Observable<any[]>;

  DBcart_store;
  cartTotal = 0;



  constructor(public navCtrl: NavController,
    public alertController: AlertController, public toastController: ToastController,
    private afDB: AngularFireDatabase, public afAuth: AngularFireAuth,
    private router: Router, private route: ActivatedRoute,
    public actionSheetController: ActionSheetController
  ) { }

  ngOnInit() {
    //this.router.navigateByUrl('/menu/asd456680');
    this.afAuth.authState.subscribe((data) => {
      if (!data) {
        this.router.navigateByUrl('/login');
        console.log('goToLogin');
      } else {
        var addressNumber = data['email'].indexOf('@');
        this.userId = data['email'].substring(0, addressNumber);
        this.storeId = this.userId;
        this.menuClass = this.afDB.list(this.userId + '/menuClass',ref => ref.orderByChild('createTime')).valueChanges();
        this.menuClass.forEach(className => {
          this.showList(className[0]);
        });
        this.DBcart_store = this.userId + '/cart/' + this.storeId;
        this.cart_itemId = this.afDB.list(this.DBcart_store + '/itemId').valueChanges();
        this.cart_itemId.forEach(item => {
          this.cart_length = item.length;
        });
        this.sumUpTotal();
      }
    });
  }

  checkCartList() {
    if (this.cart_length == 0) {
      alert('購物車沒有商品');
    } else {
      this.presentCart();
    }
  }

  presentCart() {
    if (this.cart) {
      this.cart = false;
      console.log('關掉cart');
    } else {
      this.cart = true;
      console.log('打開cart');
    }
  }
  ionBackdropTap(e) {
    this.cart = false;
    //e.target.style.background='#222428';
    //console.log(e, e.target.style.background);
  }

  showList(className) {
    this.className = className['className'];
    this.menuList = this.afDB.list(this.userId + '/menuList/' + this.className, ref => ref.orderByChild('createTime')).valueChanges();
  }

  addToCart(itemName, specify, price, amount) {
    console.log('addToCart', itemName, amount);
    var spec = Object.values(specify);
    var specQuan = spec.length;
    console.log(spec,specQuan);
    // this.checkAmount(itemName);
    if (specQuan == 1) {
      if (amount == undefined) { amount = 0; }
      this.bagConfirm(itemName, spec, price, amount);
    } else {
      //page   addProd  /className  addToCart  /className/itemName    edit   /4  
      this.navCtrl.navigateForward('/addNewSpec/' + this.className + '/' + itemName);
    }
  }

  bagConfirm(itemName, spec, price, amount) {
    var specName = Object.values(spec)[0]['specName'];
    var cart_itemId = this.DBcart_store + '/itemId';
    var name_spec = itemName + '_' + specName;
    this.afDB.list(cart_itemId + '/' + name_spec).set('itemName', itemName);
    this.afDB.list(cart_itemId + '/' + name_spec).set('specName', specName);
    this.afDB.list(cart_itemId + '/' + name_spec).set('className', this.className);
    this.afDB.list(cart_itemId + '/' + name_spec).set('price', parseInt(price));
    amount = amount + 1;
    this.afDB.list(cart_itemId + '/' + name_spec).set('amount', amount);
    this.afDB.list(this.userId + '/menuList/' + this.className + '/' + itemName).set('amount', amount);
  }

  addAmount(item, amount) {
    var spec = item['specName'];
    amount++;
    var itemId = '/itemId/' + item['itemName'] + '_' + spec;
    this.afDB.list(this.DBcart_store + itemId).set('amount', amount);
    this.afDB.list(this.userId + '/menuList/' + this.className + '/' + item['itemName']).set('amount', amount);
    var total = item['price'] * item['amount'];
    this.cartTotal = this.cartTotal + total;
  }

  rmAmount(item, amount) {
    var spec = item['specName'];
    var itemId = '/itemId/' + item['itemName'] + '_' + spec;
    if (amount > 1) {
      amount--;
      this.afDB.list(this.DBcart_store + itemId).set('amount', amount);
      this.afDB.list(this.userId + '/menuList/' + item['className'] + '/' + item['itemName']).set('amount', amount);
    } else {
      this.afDB.list(this.DBcart_store + itemId).remove();
      this.afDB.list(this.userId + '/menuList/' + item['className'] + '/' + item['itemName'] + '/amount').remove();
    }
    var total = item['price'] * item['amount'];
    this.cartTotal = this.cartTotal - total;
  }

  sumUpTotal() {
    this.cart_itemId.forEach(itemId => {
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

  async presentToast() {
    const toast = await this.toastController.create({
      //position: 'middle',      
      message: '可至購物車「編輯、刪除」',
      duration: 1500
    });
    toast.present();
  }


  async chooseProductAction(item) {
    const actionSheet = await this.actionSheetController.create({
      header: '編輯  ' + item['name'],
      buttons: [{
        text: '編輯商品',
        icon: 'md-create',
        handler: () => {
          //page   addProd  /className  addToCart  /className/itemName    edit   /4  
          this.router.navigateByUrl('/addNewSpec/' + this.className + '/' + item['name'] + '/4');
        }
      }, {
        text: '刪除商品',
        icon: 'ios-trash',
        handler: () => {
          this.deleteItem(item);
          console.log('刪除');
        }
      }, {
        text: '取消',
        icon: 'close',
        role: 'cancel',
        handler: () => {
          console.log('Cancel clicked', item);
        }
      }]
    });
    await actionSheet.present();
  }

  async deleteClass(item) {
    console.log(item['className']);
    const alert = await this.alertController.create({
      header: '刪除「 ' + item['className'] + ' 」分類',
      buttons: [
        {
          text: '取消',
          role: 'cancel',
          cssClass: 'secondary',
          handler: () => {
            console.log('取消刪除', item);
          }
        }, {
          text: '確定',
          handler: data => {
            this.afDB.list(this.userId + '/menuList/' + item['className']).remove();
            this.afDB.list(this.userId + '/menuClass/' + item['className']).remove();
          }
        }
      ]
    });
    await alert.present();
  }

  async deleteItem(item) {
    const alert = await this.alertController.create({
      header: '確定刪除「 ' + item['name'] + ' 」？',
      buttons: [
        {
          text: '取消',
          role: 'cancel',
          cssClass: 'secondary',
          handler: () => {
            console.log('取消刪除', item['name']);
          }
        }, {
          text: '確定',
          handler: data => {
            this.afDB.list(this.userId + '/menuList/' + this.className + '/' + item['name']).remove();
          }
        }
      ]
    });
    await alert.present();
  }

  addNewProd(className) {
    if (className) {
      //page   addProd  /className  addToCart  /className/itemName    edit   /4  
      this.router.navigateByUrl('/addNewSpec/' + this.className);
    } else {
      alert('請先選擇左方類別');
    }
  }

  async clear() {
    const alert = await this.alertController.create({
      header: '確定清空購物車？',
      buttons: [
        {
          text: '取消',
          role: 'cancel',
          cssClass: 'secondary',
          handler: () => {
            console.log('取消');
          }
        }, {
          text: '清空',
          cssClass: 'secondary',
          handler: () => {
            var ready = 0;
            this.cart_itemId.forEach(itemId => {
              ready++;
              if (ready == 1) {
                itemId.forEach(itemId => {
                  this.afDB.list(this.userId + '/menuList/' + itemId['className'] + '/' + itemId['itemName'] + '/amount').remove();
                });
              }
            });
            this.afDB.list(this.DBcart_store + '/itemId').remove();
            this.presentCart();
            console.log('刪除,關掉cart');
          }
        }
      ]
    });
    await alert.present();
  }

  /*
  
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