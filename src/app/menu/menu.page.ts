import { Component, OnInit } from '@angular/core';
import { Observable } from 'rxjs/Observable';
import { NavController } from '@ionic/angular';

import { AngularFireAuth } from 'angularfire2/auth';
import { AngularFireDatabase } from '@angular/fire/database';

import { Router } from '@angular/router';
import { ActivatedRoute } from '@angular/router';

import { ActionSheetController } from '@ionic/angular';
import { AlertController } from '@ionic/angular';
import { ToastController } from '@ionic/angular';

import * as moment from 'moment';
import { Tabs } from '@ionic/angular';

//import { NativeStorage } from '@ionic-native/native-storage/ngx';


@Component({
  selector: 'app-menu',
  templateUrl: './menu.page.html',
  styleUrls: ['./menu.page.scss'],
})


export class MenuPage implements OnInit {
  objectValues = Object.values;
  objectKeys = Object.keys;

  orderByTime(prop: string) {
    var spec = Object.values(prop).sort(function (one, two) {
      return one['createTime'] - two['createTime'];
    });
    return spec;
  }



  //==========================
  userId: string;
  storeId: string;

  menuClass: Observable<any[]>;
  menuList;

  className: string;
  itemName: string;

  //===========card===========
  cart;
  cart_itemId: Observable<any[]>;
  cart_length = 0;
  cartTotal = 0;


  //addToCart=true;
  addToCart;
  itemSpecNameList;
  itemSpeClassList;
  quan = 1;
  bag = [];

  //==========================


  tabName: Tabs;
  online;

  constructor(public navCtrl: NavController, private tab: Tabs,
    public alertController: AlertController, public toastController: ToastController,
    private afDB: AngularFireDatabase, public afAuth: AngularFireAuth,
    private router: Router, private route: ActivatedRoute,
    public actionSheetController: ActionSheetController
  ) {  }

  ngOnInit() {
    //this.router.navigateByUrl('/menu/asd456680');
    this.afAuth.authState.subscribe((data) => {
      if (!data) {
        this.router.navigateByUrl('/login'); console.log('goToLogin');
      } else {
        var addressNumber = data['email'].indexOf('@');
        this.userId = data['email'].substring(0, addressNumber);
        this.storeId = this.userId;
        this.menuClass = this.afDB.list(this.userId + '/menuClass', ref => ref.orderByChild('createTime')).valueChanges();
        this.menuClass.forEach(className => { this.showList(className[0]['className']); });
        this.cart_itemId = this.afDB.list(this.userId + '/cart/' + this.storeId + '/itemId').valueChanges();
        this.cart_itemId.forEach(item => { this.cart_length = item.length; });
        this.sumUpTotal();
      }
    });
    console.log('ngOnInit');
  }
  
  ionViewWillEnter() { console.log('ionViewWillEnter'); }
  ionViewDidEnter() { console.log('ionViewDidEnter'); }

  ionViewWillLeave() { console.log('ionViewWillLeave'); }
  ionViewDidLeave() { console.log('ionViewDidLeave'); }
  ngOnDestroy() { console.log('ngOnDestroy'); }

  showList(className) {
    this.className = className; console.log(this.className);
    this.menuList = this.afDB.list(this.userId + '/menuList/' + this.className, ref => ref.orderByChild('createTime')).valueChanges();
    /*  var that = this;
    var menuList = this.afDB.database.ref(this.userId + '/menuList/' + this.className);
    menuList.once('value', function (snapshot) {
      var item = snapshot.val(); that.menuList = item; //console.log('showList', item);
    }).then(v => { });*/
  }

  ionBackdropTap(e) {
    this.cart = false;
    this.addToCart = false;
    e.target.style.background = '#000';
    console.log(e, e.target.style.background);
  }
  presentCart() {
    if (this.addToCart) {//這個開著就先關掉
      this.addToCart = false;
    } else {
      if (this.cart) {
        this.cart = false;
        this.quan = 1;
        console.log('關掉cart');
      } else {
        if (this.cart_length == 0) {
          this.presentToast('購物車沒有商品');
        } else {
          this.cart = true;
          console.log('打開cart');
        }
      }
    }
  }

  presentAddToCart(itemName) {
    if (itemName) {
      if (this.addToCart) {
        this.itemName = '';
        this.quan = 1;
        this.addToCart = false;
        console.log('關掉addTo');
      } else {
        this.addToCart = true;
        this.itemName = itemName;
        this.getOnce();
        console.log('打開addTo');
      }
    } else {
      this.addToCart = false;
      this.quan = 1;
    }
  }

  getOnce() {
    //this.className='newwww';this.itemName='fdfdfsd';
    var that = this;
    var cartId, cartDetail;
    var itemSpeClassList = this.afDB.database.ref(this.userId + '/menuList/' + this.className + '/' + this.itemName + '/speClass');
    itemSpeClassList.once('value', function (snapshot) {
      var item = snapshot.val(); //console.log('itemSpeClassList', item);
      that.itemSpeClassList = item;
    }).then(v => { });
    var itemSpecNameList = this.afDB.database.ref(this.userId + '/menuList/' + this.className + '/' + this.itemName + '/specify');
    itemSpecNameList.once('value', function (snapshot) {
      var item = snapshot.val(); console.log('itemSpecNameList', item);
      that.itemSpecNameList = item;
    }).then(v => { });
  }

  addToBag(itemSpec) {
    var bagClass = Object.keys(this.bag);
    if (this.bag[itemSpec.speClass] == itemSpec) {
      delete this.bag[itemSpec.speClass];
      delete bagClass[itemSpec.speClass];
    } else {
      this.bag[itemSpec.speClass] = itemSpec;
      bagClass[itemSpec.speClass] = itemSpec.speClass;
    }
    //console.log('bag', this.bag, bagClass);
  }

  bagConfirm() {
    var bagClass = Object.keys(this.bag);
    var required = Object.values(bagClass).some(function (speClass, index, bagClass) { return speClass == '規格'; });
    if (required) {
      var cartSpec = "", cartPrice: number = 0;
      Object.values(bagClass).forEach(bagItem => {
        if (cartSpec == "") {
          cartSpec += this.bag[bagItem].specName;
        } else {
          cartSpec += '_' + this.bag[bagItem].specName;
        }
        cartPrice += parseInt(this.bag[bagItem].price);
      });//console.log(cartSpec);
      var name_spec = this.itemName + '_' + cartSpec;
      var cartQuan = 0;
      var getCartQuan = this.afDB.database.ref(this.userId + '/cart/' + this.storeId + '/itemId/' + name_spec);
      getCartQuan.once('value', function (snapshot) {
        var item = snapshot.val(); console.log(item, Boolean(item));
        if (item) { cartQuan = item['quan']; } else { cartQuan = 0; }//console.log('cartQuan', item);
      }).then(v => { });
      this.sentToCart(name_spec, cartSpec, cartPrice, cartQuan);
    } else {
      this.presentToast('請選擇規格');
    }
    //console.log(name_spec, cartSpec, cartPrice, cartQuan);
  }

  sentToCart(name_spec, cartSpec, cartPrice, cartQuan) {
    var quan: number = parseInt(cartQuan) + this.quan;
    var cartDetail = {
      'itemName': this.itemName,
      'className': this.className,
      'specName': cartSpec,
      'price': parseInt(cartPrice),
      'quan': quan,
    };
    this.afDB.list(this.userId + '/cart/' + this.storeId + '/itemId').set(name_spec, cartDetail)
      .then(v => {
        this.bag = [];
        this.addToCart = false;
        this.quan = 1;
      });
  }

  addQuan() {
    var quan = this.quan;
    quan++;
    this.quan = quan;
  }
  rmQuan() {
    var quan = this.quan;
    if (quan > 1) {
      quan--;
    } else {
      this.presentToast('只剩一個了！！！');
    }
    this.quan = quan;
  }
  cartAddQuan(item, quan) {
    var DBcart_store = this.userId + '/cart/' + this.storeId;
    var spec = item['specName'];
    quan++;
    var itemId = '/itemId/' + item['itemName'] + '_' + spec;
    this.afDB.list(DBcart_store + itemId).set('quan', quan);
    var total = item['price'] * item['quan'];
    this.cartTotal = this.cartTotal + total;
    console.log(item, quan);
  }
  cartRmQuan(item, quan) {
    var DBcart_store = this.userId + '/cart/' + this.storeId;
    var spec = item['specName'];
    var itemId = '/itemId/' + item['itemName'] + '_' + spec;
    if (quan > 1) {
      quan--;
      this.afDB.list(DBcart_store + itemId).set('quan', quan);
    } else {
      this.afDB.list(DBcart_store + itemId).remove();
    }
    var total = item['price'] * item['quan'];
    this.cartTotal = this.cartTotal - total;
    console.log(item, quan);
  }

  sumUpTotal() {
    this.cart_itemId.forEach(itemId => {
      var cartTotal = 0;
      this.cartTotal = 0;
      itemId.forEach(itemId => {
        if (itemId['price'] > 0) {
          cartTotal = itemId['price'] * itemId['quan'];
        }
        this.cartTotal += cartTotal;
      });
      //console.log(this.cartTotal);
    });
  }

  async presentToast(message) {
    const toast = await this.toastController.create({
      position: 'middle',  //default:"bottom" | "middle" | "top"
      message: message,
      duration: 1500
    });
    toast.present();
  }

  async chooseProductAction(item) {
    var prodStatus = item['stopSelling'];
    var prodStatusIcon;
    if (item['stopSelling']) {
      var prodStatusHeader = '開賣商品';
      prodStatusIcon = 'ios-checkmark-circle-outline';
      prodStatus = false;
    } else {
      var prodStatusHeader = '停賣商品';
      prodStatusIcon = 'ios-remove-circle-outline';
      prodStatus = true;
    }
    //stopSelling
    const actionSheet = await this.actionSheetController.create({
      header: '編輯  ' + item['name'],
      buttons: [{
        text: prodStatusHeader,
        icon: prodStatusIcon,
        handler: () => {
          this.afDB.list(this.userId + '/menuList/' + this.className + '/' + item['name']).set('stopSelling', prodStatus);
        }
      }, {
        text: '編輯商品',
        icon: 'md-create',
        handler: () => {
          this.router.navigateByUrl('/addNewSpec/' + this.className + '/' + item['name']);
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
        role: 'cancel',
        handler: () => { console.log('Cancel clicked', item); }
      }]
    });
    await actionSheet.present();
  }

  async addClass() {
    const alert = await this.alertController.create({
      header: '分類名稱',
      inputs: [
        { name: 'className', type: 'text', placeholder: '分類名稱' },
      ],
      buttons: [
        {
          text: '取消', cssClass: 'secondary', handler: () => { }
        }, {
          text: '確定', handler: data => {
            var DBHasThisName: boolean = false;
            var className: string = data.className;
            this.afDB.database.ref(this.userId + '/menuClass').once('value', snapshot => {
              var item = snapshot.val();
              if (item) {//Object.keys(item)=(5) ["3", "9", "aaa", "newwww", "yyy"]
                DBHasThisName = Object.keys(item).some(name => {
                  console.log(name, className);
                  return name == className;
                });
              } else { DBHasThisName = false; }
            }).then(e => {
              if (DBHasThisName) {
                this.presentToast("已存在此分類");
              } else {
                var currenTime = moment().format('YYYYMMDDHHmmss');
                this.afDB.list(this.userId + '/menuClass')
                  .set(className, {
                    'className': className,
                    'createTime': parseInt(currenTime)
                  });
                this.presentToast("已成功新增");
                this.ngOnInit();
              }
            });
          }
        }
      ]
    });
    await alert.present();
  }


  async editClass(classItem) {
    var oldClassName = classItem['className'];
    const alert = await this.alertController.create({
      header: '編輯分類',
      inputs: [
        { name: 'className', value: oldClassName, type: 'text', placeholder: '分類名稱' },
      ],
      buttons: [
        {
          text: '刪除分類', cssClass: 'secondary',
          handler: () => {
            this.deleteClass(classItem);
          }
        }, {
          text: '確定', handler: data => {
            if (data.className == oldClassName) { } else {
              var DBHasThisName: boolean = false;
              var className: string = data.className;
              this.afDB.database.ref(this.userId + '/menuClass').once('value', snapshot => {
                var item = snapshot.val();
                if (item) {//Object.keys(item)=(5) ["3", "9", "aaa", "newwww", "yyy"]
                  DBHasThisName = Object.keys(item).some(name => {
                    console.log(name, className);
                    return name == className;
                  });
                } else { DBHasThisName = false; }
              }).then(e => {
                if (DBHasThisName) {
                  this.presentToast("已存在此分類");
                } else {
                  var menuList;
                  this.afDB.database.ref(this.userId + '/menuList/' + oldClassName).once('value', snapshot => {
                    menuList = snapshot.val();
                  }).then(e => {
                    this.afDB.list(this.userId + '/menuList/' + oldClassName).remove();
                    this.afDB.list(this.userId + '/menuClass/' + oldClassName).remove();
                    this.afDB.list(this.userId + '/menuList').set(className, menuList);
                    var currenTime = moment().format('YYYYMMDDHHmmss');
                    this.afDB.list(this.userId + '/menuClass')
                      .set(className, {
                        'className': className,
                        'createTime': parseInt(currenTime)
                      });
                  });
                  this.presentToast("已成功新增");
                }
              });
            }
          }
        }
      ]
    });
    await alert.present();
  }
  async deleteClass(item) {
    console.log(item['className']);
    const alert = await this.alertController.create({
      header: '確定刪除「 ' + item['className'] + ' 」？',
      buttons: [
        {
          text: '取消',
          role: 'cancel',
          cssClass: 'secondary',
          handler: () => { console.log('取消刪除', item); }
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
          handler: () => { console.log('取消刪除', item['name']); }
        }, {
          text: '確定',
          handler: data => {
            this.afDB.list(this.userId + '/menuList/' + this.className + '/' + item['name']).remove();
            this.showList(this.className);
          }
        }
      ]
    });
    await alert.present();
  }

  addNewProd(className) {
    if (className) {
      //page   addProd  /className  edit  /className/itemName
      this.router.navigateByUrl('/addNewSpec/' + this.className);
    } else {
      this.presentToast('請先選擇左方類別');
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
          handler: () => { console.log('取消'); }
        }, {
          text: '清空',
          cssClass: 'secondary',
          handler: () => {
            var DBcart_store = this.userId + '/cart/' + this.storeId;
            this.afDB.list(DBcart_store + '/itemId').remove();
            this.presentCart();
            console.log('刪除,關掉cart');
          }
        }
      ]
    });
    await alert.present();
  }
  goToCheckOut() {
    this.router.navigateByUrl('/checkOut/' + this.userId);
  }


  /*
  
  async chooseClassAction(item) {
    const actionSheet = await this.actionSheetController.create({
      header: '編輯  ' + item['className'],
      buttons: [{
        text: '編輯分類',
        icon: 'md-create',
        handler: () => {
          //this.router.navigateByUrl('/addNewClass/' + item['className']);
        }
      }, {
        text: '刪除分類',
        icon: 'ios-trash',
        handler: () => {
          this.deleteClass(item);
          console.log('刪除');
        }
      }, {
        text: '取消',
        icon: 'close',
        role: 'cancel',
        handler: () => { console.log('Cancel clicked', item); }
      }]
    });
    await actionSheet.present();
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