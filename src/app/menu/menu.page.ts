import { Component, OnInit } from '@angular/core';
import { Observable } from 'rxjs/Observable';

import { AngularFireDatabase } from '@angular/fire/database';
import { AngularFireAuth } from 'angularfire2/auth';
import { AngularFireStorage } from '@angular/fire/storage';

import { NavController } from '@ionic/angular';
import { Router } from '@angular/router';
import { ActivatedRoute } from '@angular/router';

import { AlertController } from '@ionic/angular';
import { ToastController } from '@ionic/angular';
import { LocalNotifications } from '@ionic-native/local-notifications/ngx';

import { ActionSheetController } from '@ionic/angular';
import { PickerController } from '@ionic/angular';

import * as moment from 'moment';

import { Tabs, Tab } from '@ionic/angular';

//import { NativeStorage } from '@ionic-native/native-storage/ngx';


@Component({
  selector: 'app-menu',
  templateUrl: './menu.page.html',
  styleUrls: ['./menu.page.scss'],
})

export class MenuPage implements OnInit {

  constructor(private localNotifications: LocalNotifications,
    public alertController: AlertController, public toastController: ToastController,
    public navCtrl: NavController, private router: Router, private route: ActivatedRoute,
    private afDB: AngularFireDatabase, public afAuth: AngularFireAuth,
    public actionSheetController: ActionSheetController, private picker: PickerController,
  ) { }

  objectValues = Object.values;
  objectKeys = Object.keys;

  orderByTime(prop: string) {
    var spec = Object.values(prop).sort(function (one, two) {
      return one['createTime'] - two['createTime'];
    });
    return spec;
  }


  showMonDate(prop) {
    /*
     //format('YYYY-MM-DDTHH:mm:ss');
     var year = prop.substring(0, 4);
     var mon = prop.substring(5, 7);
     var day = prop.substring(8);
     //    console.log(year, mon, date);
     var date = {};
     date['year'] = year;
     date['mon'] = mon;
     date['day'] = day;
     //  console.log(format['year'], format['mon'], format['date']);
   */
    return prop.substring(5);
  }

  //==========================
  userId: string;
  storeId: string;

  menuClass: Observable<any[]>;
  menuList;

  className: string;
  itemName: string;

  //==========================
  shopName;
  shopLogo;

  mealStyle;
  showDate = '立即出餐';
  DB;
  today_ = moment().format("YYYY-MM-DD");

  //===========card===========
  cartCard = false;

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
  required = false;
  requiredSpeClass = ['規格'];

  specifyList;
  //============table==============

  tableCard = false;
  table = "選擇桌號 / 排位取號";
  chooseItem;
  tableClassList;
  nameList;
  tableUpdate = false;

  //===========QRCard===============

  QRCard;

  //==========================



  ngOnInit() {
    this.afAuth.authState.subscribe((data) => {
      if (!data) {
        this.router.navigateByUrl('/login'); console.log('goToLogin');
      } else {
        var addressNumber = data['email'].indexOf('@');
        this.userId = data['email'].substring(0, addressNumber);
        this.afDB.list(this.userId).set('version', '002');
        var userVersion, newVersion;
        this.afDB.database.ref(this.userId + '/version').once('value', function (snapshot) {
          userVersion = snapshot.val(); console.log('userVersion', userVersion);
        }).then(e => {
          this.afDB.database.ref(this.userId + '/version').once('value', function (snapshot) {
            newVersion = snapshot.val(); console.log('newVersion', newVersion);
          }).then(e => {
            if (userVersion == newVersion) {
              this.storeId = this.userId; console.log(this.userId);
              this.menuClass = this.afDB.list(this.userId + '/menuClass', ref => ref.orderByChild('createTime')).valueChanges();
              this.menuClass.forEach(className => { this.showList(className[0]['className']); });
              this.cart_itemId = this.afDB.list(this.userId + '/cart/' + this.storeId + '/itemId').valueChanges();
              this.cart_itemId.forEach(item => { this.cart_length = item.length; });
              this.DB = this.afDB.list('/').valueChanges();
              var that = this;
              this.afDB.database.ref(this.userId + '/specifyList').on('value', function (snapshot) {
                that.specifyList = snapshot.val(); console.log(that.specifyList);
              });
              this.afDB.database.ref(this.userId + '/newOrder').on('value', function (snapshot) {
                var newOrder = snapshot.val(); console.log('newOrder', newOrder);
                //that.showNotification();
              });
              this.sumUpTotal();
              this.getShopInfo();
              this.getTable();
              if (this.tableUpdate) { this.getTable(); }
              this.updateDatetime();
              //this.addPrinter();
            } else {
              this.updateApp();
            }
          });
        });
      }
    });
    console.log('ngOnInit');
  }
  /*
  
    showNotification() {
      this.localNotifications.schedule({
        id: 1,
        text: '新訂單',
        sound: 'file://sound.mp3',
        data: { secret: 'key_data' }
      });
    }
  
  */
  async updateApp() {
    const alert = await this.alertController.create({
      header: '有新版本請更新',
      backdropDismiss: false
    });
    await alert.present();
  }


  ionViewWillEnter() {
    this.cartCard = false;
    console.log('ionViewWillEnter');
  }
  ionViewDidEnter() { console.log('ionViewDidEnter'); }

  ionViewWillLeave() { this.cartCard = false; console.log('ionViewWillLeave'); }
  ionViewDidLeave() { console.log('ionViewDidLeave'); }
  ngOnDestroy() { console.log('ngOnDestroy'); }
  getShopInfo() {
    var item;
    this.afDB.database.ref(this.userId + '/shopInfo').once('value', function (snapshot) {
      item = snapshot.val(); console.log('getShopInfo', item);
    }).then(e => {
      this.shopName = item['shopName'];
      this.shopLogo = item['shopLogo'];
    });
  }
  //=======================================


  getCart() {
    var that = this;
    var cartId;
    var cartTotal = 0;
    var cart = this.afDB.database.ref(this.userId + '/cart/' + this.storeId);
    cart.once('value', function (snapshot) {
      var item = snapshot.val();
      that.cart = item; console.log('getCart_cart', that.cart);
      cartId = item['itemId'];
      Object.values(cartId).forEach(itemId => {//console.log('sumUpTotal', itemId);
        if (itemId['price'] > 0) { cartTotal += itemId['price'] * itemId['quan']; }
      });
    }).then(e => { });
  }



  changeMeal(mealStyle) {
    this.mealStyle = mealStyle;
    this.afDB.list(this.userId + '/cart/' + this.storeId + '/other').set('mealStyle', this.mealStyle);
  }

  checkAddress() {
    var cart;
    this.afDB.database.ref(this.userId + '/cart/' + this.storeId).once('value', function (snapshot) {
      var item = snapshot.val();
      cart = item; console.log('checkAddress_cart', cart);
    }).then(e => {
      this.cart = cart;
      console.log('checkAddress', cart, 'this.cart', this.cart, Boolean(this.cart.hasOwnProperty('address')));
      if (cart.hasOwnProperty('address') || this.mealStyle == '內用' || this.mealStyle == '自取') {
        this.updateDatetime();
      } else {
        this.presentToast('輸入客戶資訊');
      }
      this.checkMealStyle();
    });
  }
  checkMealStyle() {
    var DBcart_store = this.userId + '/cart/' + this.storeId + '/other';
    if (this.mealStyle == '內用') {
      if (this.table && this.table != '選擇桌號 / 排位取號') {
        console.log(this.table);
        this.afDB.list(DBcart_store).set('table', this.table);
      } else { this.presentToast('選擇桌號 / 排位取號'); }
    } else {
      console.log('else', this.mealStyle);
    }
    this.afDB.list(DBcart_store).set('mealStyle', this.mealStyle);
    this.goToCheckOut();
  }


  showList(className) {
    this.className = className; console.log(this.className);
    this.menuList = this.afDB.list(this.userId + '/menuList/' + this.className, ref => ref.orderByChild('createTime')).valueChanges();
    /*  var that = this;
    var menuList = this.afDB.database.ref(this.userId + '/menuList/' + this.className);
    menuList.once('value', function (snapshot) {
      var item = snapshot.val(); that.menuList = item; //console.log('showList', item);
    }).then(e => { });*/
  }

  ionBackdropTap(e) {
    this.cartCard = false;
    this.addToCart = false;
    this.tableCard = false;
    this.QRCard = false;
    e.target.style.background = '#000';
    console.log(e, e.target.style.background);
  }


  shopUrl = "";
  inputShopUrl;
  presentQRCard() {
    if (this.QRCard) {
      this.QRCard = false;
    } else {
      this.shopUrl = 'http://www.freeshops.co/menu/' + this.storeId;
      this.inputShopUrl = this.shopUrl;
      this.QRCard = true;
    }
  }
  presentCart() {
    if (this.addToCart) {//這個開著就先關掉
      this.addToCart = false;
    } else {
      if (this.cartCard) {
        this.cartCard = false;
        this.quan = 1;
        console.log('關掉cart');
      } else {
        if (this.cart_length == 0) {
          this.presentToast('購物車沒有商品');
        } else {
          this.cartCard = true;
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
        if (this.tableCard) { this.tableCard = false; }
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
  async deleteCartItem(slidingItem, item) {
    var DBcart_store = this.userId + '/cart/' + this.storeId;
    var spec = item['specName'];
    var itemId = '/itemId/' + item['itemName'] + '_' + spec;
    console.log(DBcart_store + itemId);
    this.afDB.list(DBcart_store + itemId).remove().then(e => {
      this.getCart();
      slidingItem.close(); // <-- this is the important bit!
    });
  }
  getOnce() {
    this.requiredSpeClass = ['規格'];
    this.required = false;
    var that = this;

    var itemSpeClassList;
    this.afDB.database.ref(this.userId + '/menuList/' + this.className + '/' + this.itemName + '/speClass').once('value', function (snapshot) {
      itemSpeClassList = snapshot.val(); console.log('itemSpeClassList', itemSpeClassList);
      if (itemSpeClassList) {
        that.itemSpeClassList = itemSpeClassList;
        Object.values(itemSpeClassList).forEach(speClass => {
          if (speClass['specType'] == '必選') { that.requiredSpeClass.push(speClass['className']); }
        });
      } else { }

    }).then(e => { });
    var itemSpecNameList;

    this.afDB.database.ref(this.userId + '/menuList/' + this.className + '/' + this.itemName + '/specify').once('value', function (snapshot) {
      itemSpecNameList = snapshot.val(); //console.log('itemSpecNameList', item);
      that.itemSpecNameList = itemSpecNameList;
    }).then(e => { });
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
    var required = Object.values(this.requiredSpeClass).every(speClass => {
      console.log(speClass, this.bag[speClass], Boolean(this.bag[speClass]));
      return this.bag[speClass];
    });
    this.required = required;
  }
  bagConfirm() {
    var bagClass = Object.keys(this.bag); console.log('bagClass', bagClass);
    //   var required = true;// = Object.values(bagClass).some(speClass => { return speClass == '規格'; });
    if (this.required) {
      var cartSpec = "", cartPrice: number = 0;
      Object.values(bagClass).forEach(bagItem => {
        console.log(this.bag, bagItem, this.specifyList);
        if (cartSpec == "") {
          cartSpec += this.bag[bagItem].specName;
        } else {
          cartSpec += '_' + this.bag[bagItem].specName;
        }
        if (this.bag[bagItem]['speClass'] == '規格') {
          cartPrice += parseInt(this.bag[bagItem].price);
        } else {
          cartPrice += parseInt(this.specifyList[this.bag[bagItem].specName].price);

        }
      });//console.log(cartSpec);
      var name_spec = this.itemName + '_' + cartSpec;
      var cartQuan = 0;
      var getCartQuan = this.afDB.database.ref(this.userId + '/cart/' + this.storeId + '/itemId/' + name_spec);
      getCartQuan.once('value', function (snapshot) {
        var item = snapshot.val(); console.log(item, Boolean(item));
        if (item) { cartQuan = item['quan']; } else { cartQuan = 0; }//console.log('cartQuan', item);
      }).then(e => { });
      this.sentToCart(name_spec, cartSpec, cartPrice, cartQuan);
    } else {
      this.presentToast('必選');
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
      .then(e => {
        this.bag = [];
        this.addToCart = false;
        this.quan = 1;
      });
    this.checkDBcrt();
  }


  checkDBcrt() {
    var DBcart;
    this.afDB.database.ref(this.userId + '/cart/' + this.storeId).once('value', function (snapshot) {
      DBcart = snapshot.val(); console.log(DBcart, Boolean(DBcart));
    }).then(e => {
      if (DBcart['date']) { } else { this.updateDatetime(); }
      if (DBcart['address']) { } else {
        this.afDB.list(this.userId + '/cart/' + this.storeId + '/address').set('name', '現場顧客');
      }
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
    var mealStyle;
    this.afDB.database.ref(this.userId + '/cart/' + this.storeId + '/other/mealStyle')
      .once('value', function (snapshot) {
        mealStyle = snapshot.val(); console.log(mealStyle, Boolean(mealStyle));
      })
      .then(e => {
        if (mealStyle) {
          this.mealStyle = mealStyle;
        } else {
          this.mealStyle = '自取';
        }
      });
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
    const actionSheet = await this.actionSheetController.create({
      header: '編輯  ' + item['name'],
      buttons: [
        { text: prodStatusHeader, icon: prodStatusIcon, handler: () => { this.afDB.list(this.userId + '/menuList/' + this.className + '/' + item['name']).set('stopSelling', prodStatus); } },
        { text: '編輯商品', icon: 'md-create', handler: () => { this.router.navigateByUrl('/addNewSpec/' + this.className + '/' + item['name']); } },
        { text: '刪除商品', icon: 'ios-trash', handler: () => { this.deleteItem(item); console.log('刪除'); } },
        { text: '取消', role: 'cancel', handler: () => { console.log('Cancel clicked', item); } }
      ]
    });
    await actionSheet.present();
  }

  async addClass() {
    const alert = await this.alertController.create({
      header: '分類名稱',
      inputs: [{ name: 'className', type: 'text', placeholder: '分類名稱' },],
      buttons: [
        { text: '取消', cssClass: 'secondary', handler: () => { } },
        {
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
      this.presentToast('先選擇左方類別');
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

  //============================table===============================

  presentTable() {
    if (this.tableCard) {
      this.tableCard = false;
      console.log('關掉card');
    } else {
      if (!this.chooseItem) { this.chooseItem = '排位取號'; }
      if (this.addToCart) { this.addToCart = false; }
      this.tableCard = true;
      this.getTable();
      console.log('打開card');
    }
  }

  getTable() {
    var item;
    var table = this.afDB.database.ref(this.userId + '/setting/table');
    table.once('value', function (snapshot) {
      item = snapshot.val();// console.log('/setting/table', item);
    }).then(e => {
      if (item) {
        this.tableClassList = item['tableClass']; //console.log('tableClass', item['tableClass']);
        this.nameList = Object.keys(item['tableClass']); //console.log('nameList', this.nameList);
      } else {
        this.tableClassList = false;
        this.nameList = [];
      }
    });
  }

  chooseTable(item) {
    this.chooseItem = item;
    console.log(item);
  }
  selectTable() {
    this.table = this.chooseItem;
    this.presentTable();
  }

  async deleteTable(oldTableClass) {
    console.log(oldTableClass);
    const alert = await this.alertController.create({
      header: '確定刪除「' + oldTableClass + '」區域？',
      buttons: [
        {
          text: '取消', role: 'cancel', cssClass: 'secondary', handler: () => { console.log('Confirm Cancel'); }
        }, {
          text: '確定', handler: data => {
            this.afDB.list(this.userId + '/setting/table/tableClass/' + oldTableClass).remove();
            this.afDB.list(this.userId + '/setting/table/tableItem/' + oldTableClass).remove();
            this.tableUpdate = true;
            this.ngOnInit();
            console.log('deleteTable', this.tableUpdate);
          }
        }
      ]
    });
    await alert.present();
  }
  async addTable() {
    const alert = await this.alertController.create({
      header: '桌號名稱',
      message: '輸入起始編號 及 結束編號',
      inputs: [{ name: 'tableClass', type: 'text', placeholder: '座位區命名' }, { name: 'startNumber', type: 'tel', placeholder: '起始編號' }, { name: 'endNumber', type: 'tel', placeholder: '結束編號' }],
      //inputs: [{ name: 'tableClass', type: 'text', placeholder: '座位區命名', value: 'a' }, { name: 'startNumber', type: 'tel', placeholder: '起始編號', value: '1' }, { name: 'endNumber', type: 'tel', placeholder: '結束編號', value: '3' }],
      buttons: [
        {
          text: '取消', role: 'cancel', cssClass: 'secondary', handler: () => { console.log('Confirm Cancel'); }
        }, {
          text: '確定', handler: data => {
            this.getTable();
            if (!data.tableClass || !data.endNumber || !data.startNumber) {
              if (!data.tableClass) { this.presentToast('區域未命名'); }
              if (!data.startNumber) { this.presentToast('未輸入起始值'); }
              if (!data.endNumber) { this.presentToast('未輸入結束值'); }
              this.afDB.list('').set(data.tableClass, undefined);
            } else {
              var validaTable = this.nameList.some(item => { return item == data.tableClass; });
              console.log('validaTable', validaTable, 'nameList', this.nameList);
              if (validaTable) {
                this.presentToast('區域名稱已存在');
                this.afDB.list('').set(data.tableClass, undefined);
              } else {
                var startNumber = parseInt(data.startNumber);
                var endNumber = parseInt(data.endNumber);
                if (startNumber > endNumber) {
                  var tmp = startNumber; startNumber = endNumber; endNumber = tmp;
                } else {
                  var tableList = {};
                  var createTime = moment().format('YYYYMMDDHHmmss');
                  for (var i = startNumber; i <= endNumber; i++) {
                    var time = parseInt(createTime) + i;
                    var tableNumber = data.tableClass + i; console.log(tableNumber);
                    tableList[tableNumber] = {
                      'tableClass': data.tableClass,
                      'table': tableNumber,
                      'createTime': time
                    };
                  }
                  this.afDB.list(this.userId + '/setting/table/tableClass').update(data.tableClass, {
                    'tableList': tableList,
                    'className': data.tableClass,
                    'createTime': parseInt(createTime)
                  });
                  this.tableUpdate = true;
                  this.ngOnInit(); console.log('addTable');
                }
              }
            }
          }
        }
      ]
    });
    await alert.present();
  }
  //================================================================




  //================================================================
  async datetimePicker() {
    var now = moment();//.add(9, 'months');
    var nowMon = now.format('MM');
    var nextMon = now.add(1, 'months').format('MM');
    var mon = [];
    mon[0] = { text: parseInt(nowMon) + '月', value: nowMon };
    mon[1] = { text: parseInt(nextMon) + '月', value: nextMon };
    //console.log(mon);
    var day = [];
    for (var i = 0; i < 31; i++) {
      if (i < 9) { var d = '0' + (i + 1).toString(); } else { var d = (i + 1).toString(); }
      day[i] = { text: parseInt(d) + '日', value: d };//console.log(day[i]);
    } //console.log(day);
    var hour = [];
    var startTime = 8; var endTime = 23;
    for (var i = 0; i < (endTime - startTime + 1); i++) {
      if ((i + startTime) < 10) { var h = '0' + (i + startTime).toString(); } else { var h = (i + startTime).toString(); }
      hour[i] = { text: h, value: h };
    } //console.log(hour);
    var min = [];
    min = [{ text: '00', value: '00' }, { text: '15', value: 15 }, { text: '30', value: 30 }, { text: '45', value: 45 }];
    const picker = await this.picker.create({
      columns: [
        { name: 'space', options: [{ text: '', value: '' }] }, { name: 'mons', options: mon }, { name: 'days', options: day, selectedIndex: parseInt(now.format('DD')) - 1 }, { name: 'hours', options: hour, selectedIndex: parseInt(now.format('HH')) - 8 },
        { name: 'space', options: [{ text: ':', value: '' }] }, { name: 'mins', options: min }, { name: 'space', options: [{ text: '', value: '' }] }
      ], buttons: [{
        text: '取消', handler: () => {
          this.showDate = '立即出餐';
          var nowDate = moment().format('YYYY-MM-DDTHH:mm:ss');
          var dateTime = this.dateFormat(nowDate);
          this.setDateTime(dateTime);
        }
      }, {
        text: '確定', handler: data => {
          var nowDate = moment().format('YYYY-MM-DDTHH:mm:ss');// console.log(parseInt(nowDate.substring(0, 4) + data.mons.value + data.days.value + data.hours.value + data.mins.value));
          var dateTime = this.dateFormat(nowDate);
          if (parseInt(nowDate.substring(0, 4) + data.mons.value + data.days.value + data.hours.value + data.mins.value) < parseInt(dateTime['nowTime'])) {
            this.presentToast('時間已過，更改為「立即出餐」');
            this.showDate = '立即出餐';
            this.setDateTime(dateTime);
          } else {
            this.showDate = data.mons.value + '月' + data.days.value + '日 , ' + data.hours.value + ':' + data.mins.value;
            var dateTime = {};
            dateTime['year'] = nowDate.substring(0, 4);
            dateTime['mon'] = data.mons.value;
            dateTime['date'] = data.days.value;
            dateTime['time'] = data.hours.value + ':' + data.mins.value;
            this.setDateTime(dateTime);
            console.log('預訂取餐');
            this.presentToast('預訂取餐');
          }
          this.ngOnInit();
        }
      }]
    });
    await picker.present();
  }

  updateDatetime() {
    var day = moment().format('YYYY/MM/DD');
    var time = moment().format('HH:mm');
    var cart = this.afDB.database.ref(this.userId + '/cart/' + this.storeId);
    cart.once('value', function (snapshot) {
      var item = snapshot.val(); console.log('updateDatetime', item);
      if (item) {
        if (item['date']) {
          day = item['date']
          time = item['time'];
        }
      }
    }).then(e => {
      var year = day.substring(0, 4);
      var mon = day.substring(5, 7);
      var date = day.substring(8);
      var hour = time.substring(0, 2);
      var mins = time.substring(3);//console.log(year, mon, date, hour, mins);
      var nowDate = moment().format('YYYY-MM-DDTHH:mm:ss');
      var dateTime = this.dateFormat(nowDate);
      //console.log(parseInt(year + mon + date + hour + mins), parseInt(dateTime['nowTime']));
      //console.log(this.showDate);
      if (parseInt(year + mon + date + hour + mins) <= parseInt(dateTime['nowTime'])) {
        if (this.showDate != '立即出餐') {
          this.presentToast('updateDatetime,時間已過，更改為「立即出餐」');
        }
        this.showDate = '立即出餐';
        this.setDateTime(dateTime);
      } else {
        this.showDate = mon + '月' + date + '日 ,' + hour + ':' + mins;
        console.log('updateDatetime,預訂取餐');
      }
    });
  }

  dateFormat(nowDate) {
    //console.log(nowDate);
    var t = nowDate.indexOf('T');
    var dateTime = {};
    dateTime['year'] = nowDate.substring(0, 4);
    dateTime['mon'] = nowDate.substring(5, 7);
    dateTime['date'] = nowDate.substring(8, t);
    dateTime['time'] = nowDate.substring(t + 1, t + 6);
    dateTime['hour'] = nowDate.substring(t + 1, t + 3);
    dateTime['mins'] = nowDate.substring(t + 4, t + 6);
    dateTime['nowTime'] = parseInt(dateTime['year'] + dateTime['mon'] + dateTime['date'] + dateTime['hour'] + dateTime['mins']);
    //console.log(dateTime);
    return dateTime;
  }

  setDateTime(dateTime) {
    var year = dateTime['year'];
    var mon = dateTime['mon'];
    var date = dateTime['date'];
    var time = dateTime['time'];
    var DBcart_store = this.userId + '/cart/' + this.storeId;
    this.afDB.list(DBcart_store + '/other').set('date', year + '/' + mon + '/' + date);
    this.afDB.list(DBcart_store).set('date', year + '-' + mon + '-' + date);
    this.afDB.list(DBcart_store).set('time', time);
  }


  //================================================================


  async presentToast(message) {
    const toast = await this.toastController.create({
      position: 'middle',
      message: message,
      duration: 1500,
      cssClass: 'toastBlack'
    });
    toast.present();
  }


  goToCheckOut() {
    this.router.navigateByUrl('/checkOut');
    this.cartCard = false;
  }

  goToAddressList() {
    var DBcart_store = this.userId + '/cart/' + this.storeId + '/other';
    this.afDB.list(DBcart_store).set('mealStyle', this.mealStyle);
    this.afDB.list(this.userId).set('upperLayer', 'menuPage');
    this.router.navigateByUrl('/addressList');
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
  
  ionViewWillEnter() {
    console.log('WillEnter');
    this.list = [];
    //==========================================================
    
    this.navStorage.setItem('menus', {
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