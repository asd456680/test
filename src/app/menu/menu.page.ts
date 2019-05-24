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

  menuClass: Observable<any[]>;
  menuList: Observable<any[]>;
  dbItemSpecNameList: Observable<any[]>;
  itemSpecNameList: Observable<any[]>;
  cartId: Observable<any[]>;

  DBcart_store;
  DBmenu_className;
  cartTotal;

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
        this.menuClass = this.afDB.list(this.userId + '/menuClass').valueChanges();
        this.menuClass.forEach(className => {
          this.className = className[0];
          console.log('預設', this.className);
          this.DBmenu_className = this.userId + '/menuList/' + this.className;
          this.showList(this.className);
          this.DBcart_store = this.userId + '/cart/' + this.storeId;
          this.cartId = this.afDB.list(this.DBcart_store + '/itemId').valueChanges();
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
  }
  presentCart() {
    this.navCtrl.navigateForward('/cart/' + this.storeId);
  }

  showList(className) {
    this.className = className;
    this.menuList = this.afDB.list(this.DBmenu_className).valueChanges();
  }

  addToCart(itemName, specify, price, amount) {
    var spec = Object.values(specify);
    var specQuan = spec.length;
    if (specQuan == 1) {
      this.itemName = itemName;
      this.bagConfirm(spec, price, amount);
    } else {
      this.navCtrl.navigateForward('/addNewSpec/' + this.className + '/' + itemName);
    }
  }

  bagConfirm(spec, price, amount) {
    var specName = Object.values(spec)[0]['specName'];
    var cart_itemId = this.DBcart_store + '/itemId';
    var name_spec = this.itemName + '_' + specName;
    this.afDB.list(cart_itemId + '/' + name_spec).set('itemName', this.itemName);
    this.afDB.list(cart_itemId + '/' + name_spec).set('specName', specName);
    this.afDB.list(cart_itemId + '/' + name_spec).set('price', parseInt(price));
    this.afDB.list(cart_itemId + '/' + name_spec).set('amount', 1);
    this.afDB.list(this.DBmenu_className + '/' + this.itemName).set('amount', 1);
    this.presentToast();
  }

  addAmount(item, amount) {
    var spec = Object.values(item['specify']);
    console.log('addAmount', item, spec);
    amount++;
    var itemId = '/itemId/' + item['name'] + '_' + spec[0]['specName'];
    this.afDB.list(this.DBcart_store + itemId).set('amount', amount);
    this.afDB.list(this.DBmenu_className + '/' + item['name']).set('amount', amount);

    // this.cartTotal = this.cartTotal + total;
  }

  rmAmount(item, amount) {
    var spec = Object.values(item['specify']);
    console.log('rmAmount', item, spec);
    var itemId = '/itemId/' + item['name'] + '_' + spec[0]['specName'];
    if (amount > 1) {
      amount--;
      this.afDB.list(this.DBcart_store + itemId).set('amount', amount);
      this.afDB.list(this.DBmenu_className + '/' + item['name']).set('amount', amount);
    } else {
      this.afDB.list(this.DBcart_store + itemId).remove();
      this.afDB.list(this.DBmenu_className + '/' + item['name'] + '/amount').remove();
    }
    // this.cartTotal = this.cartTotal - total;
  }

  /*
    bagConfirm(spec, price) {
      var specName = Object.values(spec)[0]['specName'];
      var cartDBAddress = this.userId + '/cart/' + this.storeId + '/itemId';
      var key = this.afDB.list(cartDBAddress).push({
        itemName: this.itemName,
        specName: specName,
        price: parseInt(price),
        amount: 1
      }).key;
      console.log(key);
      this.afDB.list(cartDBAddress + '/' + key).set('key', key);
      this.presentToast();
    }
  */
  async presentToast() {
    const toast = await this.toastController.create({
      //position: 'middle',      
      message: '可至購物車「修改、刪除」',
      duration: 1500
    });
    toast.present();
  }

  async editProduct(item) {
    var oldItem = item;

    const alert = await this.alertController.create({
      header: '修改商品名稱',
      inputs: [
        {
          name: 'itemName',
          type: 'text',
          placeholder: '修改商品名稱',
          value: item['name']
        },
      ],
      buttons: [
        {
          text: '取消',
          role: 'cancel',
          cssClass: 'secondary',
          handler: () => {
            console.log(item);
          }
        }, {
          text: '確定',
          handler: data => {
            this.afDB.list(this.DBmenu_className + '/' + oldItem['name']).remove();
            this.afDB.list(this.DBmenu_className).set(data.itemName, item);
            this.afDB.list(this.DBmenu_className + '/' + data.itemName).set('name', data.itemName);
          }
        }, {
          text: '刪除',
          cssClass: 'secondary',
          handler: () => {
            this.afDB.list(this.DBmenu_className + '/' + oldItem['name']).remove();
            console.log('刪除');
          }
        }
      ]
    });
    await alert.present();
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