import { Component, OnInit } from '@angular/core';
import { Observable } from 'rxjs/Observable';

import { NavController } from '@ionic/angular';
import { Router } from '@angular/router';
import { ActivatedRoute } from '@angular/router';
import { NavigationEnd } from '@angular/router';

import { AlertController } from '@ionic/angular';
import { ToastController } from '@ionic/angular';
import { LocalNotifications } from '@ionic-native/local-notifications/ngx';

import { ActionSheetController } from '@ionic/angular';
import { PickerController } from '@ionic/angular';

import * as moment from 'moment';

import { LoadingController } from '@ionic/angular';
import { NativeStorage } from '@ionic-native/native-storage/ngx';
import { HTTP } from '@ionic-native/http/ngx';
import { HttpClient, HttpHeaders, HttpErrorResponse } from '@angular/common/http';
import 'rxjs/add/operator/map';
import { format, resolve } from 'url';
import { rejects } from 'assert';
import { ChangeDetectorRef } from '@angular/core';

import { Tabs, Tab } from '@ionic/angular';
import { Platform } from '@ionic/angular';

import { AngularFireAuth } from 'angularfire2/auth';
import { AngularFireDatabase } from '@angular/fire/database';


@Component({
  selector: 'app-menu',
  templateUrl: './menu.page.html',
  styleUrls: ['./menu.page.scss'],
})

export class MenuPage implements OnInit {

  constructor(private localNotifications: LocalNotifications,
    public alertController: AlertController, public toastController: ToastController,
    public navCtrl: NavController, private router: Router, private route: ActivatedRoute,
    public actionSheetController: ActionSheetController, private picker: PickerController,
    private navStorage: NativeStorage,
    private http: HTTP, private httpClient: HttpClient, public loading: LoadingController,
    private platform: Platform, private changeRef: ChangeDetectorRef
    // this.changeRef.detectChanges();
  ) { }

  objectValues = Object.values;
  objectKeys = Object.keys;

  orderByTime(prop: object) {
    var spec: any[] = Object.values(prop).sort(function (one, two) {
      //return parseInt(moment(one['createTime']).format('YYYYMMDDHHmmss')) - parseInt(moment(two['createTime']).format('YYYYMMDDHHmmss'));
      return one['createTime'] > two['createTime'] ? 1 : -1;

    });
    return spec;
  }
  showMonDate(prop) {
    return prop.substring(5);
  }
  //==========================
  storeId: string;

  menuClass = {};
  DB_menuList;
  menuList = {};

  className: string;
  prodName: string;

  //===========addToCart===============
  item_specify = {};
  specifyList = {};
  speClassList = {}
  prod_speClass = {};
  prod_specify = {}

  addToCart = false;
  quan = 1;
  bag = [];
  required = false;

  //==========================
  shopName;
  shopLogo;

  mealStyle = '自取';
  showDate = '立即出餐';

  //today_ = moment().format("YYYY-MM-DD");

  //===========card===========
  cartCard = false;

  cart;
  cart_itemId = [];
  cart_length = 0;
  cartTotal = 0;

  orderkey;
  oldKey;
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

  url = 'http://www.freeshops.co:3000';

  status = '';
  version = '';
  identity = '';
  lastPage;

  ionViewWillEnter() {
    this.cartCard = false;
    console.log('ionViewWillEnter');
  }
  ionViewDidEnter() { console.log('ionViewDidEnter'); }

  ionViewWillLeave() { this.cartCard = false; console.log('ionViewWillLeave'); }
  ionViewDidLeave() { console.log('ionViewDidLeave'); }
  ngOnDestroy() {
    this.subscription.unsubscribe();
    console.log('ngOnDestroy');
  }

  subscription;
  async ngOnInit() {
    console.log('ngOnInit');
    //this.changeRef.detectChanges();
    await this.onEnter();

    this.subscription = this.router.events.subscribe((event) => {
      if (event instanceof NavigationEnd && event.url === '/tabs/(menu:menu)') {
        this.onEnter();
      }
    });
  }

  /*    
  this.afDB.database.ref(this.userId + '/newOrder').on('value', function (snapshot) {
    var newOrder = snapshot.val(); console.log('newOrder', newOrder);
    //that.showNotification();
  });
  this.sumUpTotal();
  this.getShopInfo();
  this.getTable();
  if (this.tableUpdate) { this.getTable(); }
  this.updateDatetime();
  if (this.version == newVersion) {
  } else {    this.updateApp();  } }*/


  async onEnter(): Promise<void> {
    console.log('onEnter');
    this.navStorage.getItem('nowUser').then(
      data => {
        this.storeId = data['nowUser'];
        this.status = data['status'];
        this.identity = data['identity'];
        this.lastPage = data['lastPage'];
        this.className = data['className'];
        this.shopName = data['shopName'];
        // if (data['lastPage'] == 'addNewSpec' || data['lastPage'] == 'login' || data['lastPage'] == 'register') {
        this.presentLoading(2000).then(() => {
          this.getDB_menu();
          this.getCart();
        });
        /*  this.navStorage.setItem('nowUser', {
               storeId: this.storeId,
               nowUser: this.storeId,
               shopName: this.shopName,
               lastPage: 'menu',
               status: 'logged_in',
               identity: 'store'
             }).then(() => {
               this.lastPage = 'menu';
             });} else {
           console.log(this.lastPage);
           // this.getDB_menu();
           // this.getCart();
         }*/
        console.log(data);
      }, error => {
        this.storeId = 'store111';
        var lastPage = 'addNewSpec';
        if (lastPage == 'addNewSpec') {
          this.presentLoading(2000).then(() => {
            this.getDB_menu();
            this.getCart();
          });
        } else {
          this.getDB_menu();
          this.getCart();
        }
        //  /*  */this.router.navigateByUrl('/login'); console.log(error);
      });
  }


  async getDB_menu() {
    var path = this.url + '/menuList/' + this.storeId;
    this.http.get(path, {}, {})
      .then(res => {
        var data = Object.values(JSON.parse(res.data));
        this.DB_menuList = data;
        this.http.get(this.url + '/menuClass/' + this.storeId, {}, {})
          .then(res => {
            var data = this.orderByTime(JSON.parse(res.data));
            data.forEach(item => {
              this.menuClass[item['className']] = item;
            });
            if (this.className) {
              this.showList(this.className).then(() => {
                this.changeRef.detectChanges();
              });
            } else {
              this.showList(data[0]['className']).then(() => {
                this.changeRef.detectChanges();
              });
            }
          }).catch(e => { });
      }).catch(e => {
        this.http_client('get', path, {})
          .then(res => {
            this.DB_menuList = res; console.log(res);
            this.http_client('get', this.url + '/menuClass/' + this.storeId, {})
              .then(res => {
                this.orderByTime(res).forEach(item => {
                  this.menuClass[item['className']] = item;
                });
                if (this.className) {
                  this.showList(this.className).then(() => {
                    this.changeRef.detectChanges();
                  });
                } else {
                  this.showList(this.orderByTime(res)[0]['className']).then(() => {
                    this.changeRef.detectChanges();
                  });
                }
              }).catch(e => { console.log('httpClient_error', e); });
          }).catch(e => { console.log('httpClient_error', e); });
      });

  }

  async showList(className) {
    return new Promise<boolean>(async (resolve, reject) => {
      console.log('showList_' + className);
      this.menuList = {};
      this.className = className;
      for (let prod of this.DB_menuList) {
        await this.wait(prod, className);
      }
      resolve();
      console.log('menuList', this.menuList);
    });
  }

  wait(prod, className) {
    if (prod['className'] == className) {
      this.menuList[prod['prodName']] = prod;
    }
  }

  getCart() {
    console.log('getCart_', this.orderkey);

    var path = this.url + '/cart/count/' + this.storeId;
    this.http.get(path, {}, {})
      .then(res => {
        var data = Object.values(JSON.parse(res.data))[0];
        if (data['count(*)'] == 0) {
          this.cart = undefined;
          this.cart_itemId = [];
          this.cartTotal = 0;
          this.orderkey = moment().valueOf();
        } else {
          var path = this.url + '/cart/' + this.storeId;
          this.http.get(path, {}, {})
            .then(res => {
              var data = Object.values(JSON.parse(res.data))[0];
              this.orderkey = data['orderkey'];
              this.shopName = data['shopName'];
              if (data['mealStyle']) { this.mealStyle = data['mealStyle']; } else {
                this.mealStyle = '自取';
              }
              this.cart = data;
              this.getItemList();
            }).catch(e => { });
        }
      }).catch(e => {
        this.http_client('get', path, {})
          .then(res => {
            var data = res[0];
            if (data['count(*)'] == 0) {
              this.cart = undefined;
              this.cart_itemId = [];
              this.cartTotal = 0;
              this.orderkey = moment().valueOf();
              console.log('orderkey', this.orderkey);
            } else {
              var path = this.url + '/cart/' + this.storeId;
              this.http_client('get', path, {})
                .then(res => {
                  console.log(res);
                  var data = res[0];
                  this.orderkey = data['orderkey'];
                  this.shopName = data['shopName'];
                  if (data['mealStyle']) { this.mealStyle = data['mealStyle']; } else {
                    this.mealStyle = '自取';
                  } this.cart = data;
                  console.log('cart', this.cart);
                  this.getItemList();
                }).catch(e => { console.log('httpClient_error', e); });
            }
          }).catch(e => { console.log('httpClient_error', e); });
      });
  }

  getItemList() {
    var path = this.url + '/itemList/order/' + this.storeId + '/' + this.orderkey;

    this.http.get(path, {}, {})
      .then(res => {
        var data = Object.values(JSON.parse(res.data));
        this.cart_itemId = data;
        this.sumUpTotal();
      }).catch(e => {
        this.http_client('get', path, {})
          .then(res => {
            console.log(res);
            this.cart_itemId = Object.values(res);
            this.sumUpTotal();
          }).catch(e => { console.log('httpClient_error', e); });
      });
  }
  presentAddToCart(prodName) {
    console.log('presentAddToCart', prodName);
    //this.getCart();
    this.required = false;
    if (prodName) {
      if (this.addToCart) {
        console.log('關掉addTo');
        this.quan = 1;
        this.addToCart = false;
      } else {
        if (this.tableCard) { this.tableCard = false; }
        this.prodName = prodName;
        if (this.prod_specify[prodName]) {
          if (this.menuList[prodName]['updateField']) {
            this.getProdDetail(prodName);
            this.presentLoading(2000).then(() => {
              this.updataData(prodName);
            });
          } else { }
        } else {
          this.getProdDetail(prodName);
        }
        this.addToCart = true;
        console.log('打開addTo');
      }
    } else {
      this.bag = [];
      this.addToCart = false;
      this.quan = 1;
    }
  }
  updataData(prodName) {
    var body: Object = {
      'updateField': 0
    };
    var headers = { 'Content-Type': 'application/x-www-form-urlencoded', 'charset': 'utf-8' };
    this.http.patch(this.url + '/menuList/' + this.storeId + '/' + prodName, body, headers)
      .then(res => {
        var data = Object.values(JSON.parse(res.data));
        this.menuList[prodName]['updateField'] = 0;
      }).catch(e => {
        this.http_client('patch', this.url + '/menuList/' + this.storeId + '/' + prodName, body)
          .then(res => {
            this.menuList[prodName]['updateField'] = 0;
          }).catch(e => { console.log('httpClient_error', e); });
      });
  }

  get_specifyList(prodName) {
    return new Promise<object>((resolve, reject) => {
      if (this.menuList[prodName]['updateField'] || Object.values(this.specifyList).length == 0) {
        this.fetchURL('get', this.url + '/specifyList/' + this.storeId, {})
          .then(data => {
            //0: {specName: "a1", createTime: "2021-04-20T06:45:17.000Z", price: 100, stopSelling: 0}
            //1: {specName: "a2", createTime: "2021-04-20T06:45:17.000Z", price: 200, stopSelling: 0}
            for (const key in data) {
              const spec = data[key];
              this.specifyList[spec['specName']] = spec;
            }
            resolve();
            console.log('specifyList', this.specifyList);
          }).catch(e => {
            resolve();
            console.log('httpClient_error', e);
          });
      } else {
        resolve();
      }
    });
  }
  get_speClassList(prodName) {
    return new Promise<object>((resolve, reject) => {
      this.fetchURL('get', this.url + '/speClassList/' + this.storeId + '/' + prodName, {})
        .then(data => {//0: {speClass: "aa11", specType: "選填", createTime: "2021-04-20T07:08:08.000Z"}
          var speClassList = {};
          for (const key in data) {
            const spec = data[key];
            speClassList[spec['speClass']] = spec;
          }
          this.speClassList[prodName] = speClassList;
          resolve();
          console.log('speClassList', this.speClassList);
        }).catch(e => {
          resolve();
          this.speClassList[prodName] = false;
          console.log('httpClient_error', e);
        });
    });
  }
  get_prod_speClass(prodName) {
    console.log('get_prod_speClass');
    return new Promise<object>((resolve, reject) => {
      this.fetchURL('get', this.url + '/prod_speClass/' + this.storeId + '/' + prodName, {})
        .then(res => {        //0: {specName: "a1", speClass: "aa11"}
          var prod_speClass = {};
          for (const key in res) {
            const item = res[key];
            prod_speClass[item['specName']] = item;
            prod_speClass[item['specName']]['createTime'] = this.specifyList[item['specName']]['createTime'];
          }
          this.prod_speClass[prodName] = prod_speClass;
          console.log('prod_speClass', this.prod_speClass);
          resolve(res);
        }).catch(e => {
          this.prod_speClass[prodName] = false;
          resolve();
          console.log('httpClient_error', e);
        });
    });
  }
  get_prod_specify(prodName) {
    return new Promise<object>((resolve, reject) => {
      this.fetchURL('get', this.url + '/prod_specify/' + this.storeId + '/' + prodName, {})
        .then(data => {
          var prod_specify = {};
          for (const key in data) {
            const spec = data[key];
            prod_specify[spec['specName']] = spec;
          }
          this.prod_specify[prodName] = prod_specify;
          resolve();
        }).catch(e => { });
    });
  }
  getProdDetail(prodName) {
    console.log('getProdDetail');
    this.get_specifyList(prodName).then(async (specify) => {
      await Promise.all([this.get_speClassList(prodName), this.get_prod_speClass(prodName), this.get_prod_specify(prodName)])
        .then(([speClass, prodClass, prodSpec]) => {
          this.changeRef.detectChanges();
          console.log('then__', specify, speClass, prodClass, prodSpec);
        }).catch(e => {
          this.changeRef.detectChanges();
        });
    });

    console.log('done');
  }

  async addToBag(itemSpec) {    //console.log('itemSpec', itemSpec);
    if (itemSpec['speClass']) {
      //prod_speClass
    } else {
      //prod_specify
      itemSpec['speClass'] = '價格';
    }
    var bagClass = Object.keys(this.bag);
    if (this.bag[itemSpec.speClass] == itemSpec) {
      delete this.bag[itemSpec.speClass];
      delete bagClass[itemSpec.speClass];
    } else {
      this.bag[itemSpec.speClass] = itemSpec;
      bagClass[itemSpec.speClass] = itemSpec.speClass;
    }
    //console.log('bag', this.bag);
    this.checkRequired();
  }

  async checkRequired() {
    return new Promise<boolean>((resolve, rejects) => {
      var requiredList = ['價格'];
      for (const key in this.speClassList[this.prodName]) {
        const speClass = this.speClassList[this.prodName][key];
        if (speClass['specType'] == '必選') { requiredList.push(speClass['speClass']) }
        console.log(speClass, speClass['specType']);
      }
      resolve();
      var required = Object.values(requiredList).every(speClass => {
        console.log(this.bag[speClass], Boolean(this.bag[speClass]), speClass, required);
        return this.bag[speClass];
      });
      this.required = required;
    });

  }

  checkCart(name_spec) {
    function hasitem(cart_itemId: any[]) {
      return cart_itemId.some(item => {
        return item['prodName'] + '_' + item['specName'] == name_spec;
      });
    }
    return new Promise<number>((resolve, reject) => {
      if (this.cart_itemId.length) {//alert('hasitem' + JSON.stringify(hasitem(this.cart_itemId)));
        if (hasitem(this.cart_itemId)) {
          for (let i = 0; i < this.cart_itemId.length; i++) {
            var item = this.cart_itemId[i];//alert(i + '_' + ((item['prodName'] + '_' + item['specName']) == name_spec));
            if ((item['prodName'] + '_' + item['specName']) == name_spec) {
              resolve(i);
            }
          }
        } else { resolve(0); }
      } else { resolve(0); }

    });
  }
  bagConfirm() {
    var bagClass = Object.keys(this.bag); console.log('bag', this.bag, 'bagClass', bagClass);
    if (this.required) {
      var cartSpec = "", cartPrice: number = 0;
      Object.values(bagClass).forEach(bagItem => {
        console.log(bagItem, this.specifyList);
        if (cartSpec == "") {
          cartSpec += this.bag[bagItem].specName;
        } else {
          cartSpec += '_' + this.bag[bagItem].specName;
        }
        if (bagItem == '價格') {
          cartPrice += parseInt(this.bag[bagItem]['price']);
        } else {
          cartPrice += parseInt(this.specifyList[this.bag[bagItem].specName]['price']);
        }
      }); console.log(this.cart_itemId);
      if (this.cart_itemId) { } else { this.cart_itemId = []; }
      var name_spec = this.prodName + '_' + cartSpec;
      var cartQuan = 0;
      this.checkCart(name_spec).then(num => {
        var cartHasSpec = num;
        console.log(cartHasSpec, Boolean(cartHasSpec));
        if (cartHasSpec) {
          var quan: number = this.cart_itemId[cartHasSpec - 1]['quan'] + this.quan;
          this.cart_itemId[cartHasSpec - 1]['quan'] = quan;
          this.setDB_itemQuan('patch', this.cart_itemId[cartHasSpec - 1]['itemKey'], quan, num)
            .then(() => {
              //this.presentToast('成功新增');
            });
        } else {
          var quan: number = cartQuan + this.quan;
          var cartDetail = {
            'prodName': this.prodName,
            'className': this.className,
            'specName': cartSpec,
            'price': cartPrice,
            'quan': quan
          };
          this.cart_itemId.push(cartDetail);
          this.sentToCart().then(() => {
            //this.presentToast('成功加到購物車');
          });
        }
        this.sumUpTotal();
        this.presentAddToCart(false);
      });      /*  */
    } else {
      this.presentToast('必選');
    }
    //console.log(name_spec, cartSpec, cartPrice, cartQuan);
  }

  //========================================================================================

  checkOrderkey() {
    return new Promise<string>((resolve, reject) => {// alert(this.storeId + '/' + this.orderkey);
      if (this.orderkey) {
        var path = this.url + '/orderList/checkKey/' + this.storeId + '/' + this.orderkey;
        this.fetchURL('get', path, {})
          .then(data => {//alert(path + JSON.stringify(data));
            if (data[0]['count(*)'] == 0) {
              resolve(this.orderkey);
            } else {
              resolve(userIDRandom());
              this.oldKey = this.orderkey;
            }
          }).catch(e => {
            resolve(userIDRandom());
          });
      } else {
        resolve(userIDRandom());
      }
    });
    function userIDRandom() {
      var characters = "0123456789abcdefghijklmnopqrstuvwxyz"
      var passwordlength = 8
      var password = ""
      var n = 0
      var randomnumber = 0
      while (n < passwordlength) {
        n++
        randomnumber = Math.floor(characters.length * Math.random());
        password += characters.substring(randomnumber, randomnumber + 1)
      }//alert(password);
      return password;
    }
  }

  sentToCart() {
    function userIDRandom() {
      var characters = "0123456789abcdefghijklmnopqrstuvwxyz"
      var passwordlength = 8
      var password = ""
      var n = 0
      var randomnumber = 0
      while (n < passwordlength) {
        n++
        randomnumber = Math.floor(characters.length * Math.random());
        password += characters.substring(randomnumber, randomnumber + 1)
      }//alert(password);
      return password;
    }//alert(JSON.stringify(this.cart_itemId));
    return new Promise<object>((resolve, reject) => {
      var id: number = this.cart_itemId.length - 1;
      var itemKey = userIDRandom();
      this.cart_itemId[id]['itemKey'] = itemKey;
      var item = this.cart_itemId[id];
      this.checkOrderkey().then(orderkey => {
        //this.presentCartReady = false;
        this.orderkey = orderkey;
        var body: Object = {
          'storeId': this.storeId,
          'orderkey': orderkey,
          'itemKey': itemKey,
          'prodName': item['prodName'],
          'className': item['className'],
          'specName': item['specName'],
          'quan': item['quan'],
          'price': item['price'],
          'identity': this.storeId
        };//alert(JSON.stringify(body));
        this.fetchURL('post', this.url + '/itemList', body)
          .then(data => {
            this.fetchURL('get', this.url + '/cart/count/' + this.storeId, {})
              .then(res => {
                var data = res[0];
                var body: Object = {
                  'storeId': this.storeId,
                  'orderkey': orderkey,
                  'identity': this.storeId,
                  'shopName': this.shopName,
                  'mealStyle': this.mealStyle
                };
                if (data['count(*)'] == 0) {
                  var path = this.url + '/cart';
                  this.fetchURL('post', path, body)
                    .then(res => {
                      //this.presentCartReady = true;
                      //alert(JSON.stringify(this.cart_itemId));
                      resolve();
                    }).catch(e => { console.log('httpClient_error', e); });
                } else {
                  var path = this.url + '/cart/' + this.storeId + '/' + this.oldKey;
                  this.fetchURL('patch', path, body)
                    .then(res => {
                      //this.presentCartReady = true;
                      // alert(JSON.stringify(this.cart_itemId));
                      resolve();
                    }).catch(e => { console.log('httpClient_error', e); });
                }
              }).catch(e => { });
          }).catch(e => { });
      });
    });

  }

  presentCart() {
    if (this.addToCart) {//這個開著就先關掉
      this.addToCart = false;
    } else {
      if (this.cartCard) {
        this.cartCard = false;
        console.log('關掉cart');
      } else {
        console.log(this.cart_itemId, this.cart_itemId.length);
        if (this.cart_itemId && this.cart_itemId.length == 0) {
          this.presentToast('購物車沒有商品');
        } else {
          //this.getCart();
          this.cartCard = true;
          console.log('打開cart');
        }
      }
    }
  }
  sumUpTotal() {
    var cartTotal = 0;
    this.cartTotal = 0;
    this.cart_itemId.forEach(itemId => {
      if (itemId['price'] > 0) {
        cartTotal = itemId['price'] * itemId['quan'];
      }
      this.cartTotal += cartTotal;
    }); console.log('sumUpTotal', this.cartTotal);
  }

  //============================================================================

  cartAddQuan(item, quan, i) {
    console.log(this.cart_itemId, item, i);
    quan++;
    this.cart_itemId[i]['quan'] = quan;
    if (this.cart_itemId[i]['itemKey']) {
      this.setDB_itemQuan('patch', this.cart_itemId[i]['itemKey'], quan, i);
    }
    var total = item['price'] * item['quan'];
    this.cartTotal = this.cartTotal + total;
  }
  cartRmQuan(item, quan, i) {
    console.log(this.cart_itemId, item, i);
    if (quan > 1) {
      quan--;
      this.cart_itemId[i]['quan'] = quan;
      if (this.cart_itemId[i]['itemKey']) {
        this.setDB_itemQuan('patch', this.cart_itemId[i]['itemKey'], quan, i);
      }
    } else {
      if (this.cart_itemId[i]['itemKey']) {
        this.setDB_itemQuan('delete', this.cart_itemId[i]['itemKey'], {}, i);
      } this.cart_itemId.splice(i, 1);
    }
    if (this.cart_itemId) { } else { this.presentCart(); }
    var total = item['price'] * item['quan'];
    this.cartTotal = this.cartTotal - total;
  }
  async deleteCartItem(slidingItem, item, i) {
    console.log(slidingItem, item, i);
    if (this.cart_itemId[i]['itemKey']) {
      this.setDB_itemQuan('delete', this.cart_itemId[i]['itemKey'], {}, i);
    } delete this.cart_itemId[i];
    slidingItem.close(); // <-- this is the important bit!
  }


  setDB_itemQuan(method, itemKey, quan, i) {
    return new Promise<object>((resolve, reject) => {
      console.log('setDB_itemQuan');
      var path = this.url + '/itemList/' + this.storeId + '/' + itemKey;
      if (method == 'patch') {
        var body: Object = { 'quan': quan }
        this.fetchURL('patch', path, body)
          .then(data => {
            //this.presentCartReady = true;
            resolve();
          }).catch(e => { console.log('httpClient_error', e); });
      } else {
        var headers = { 'Content-Type': 'application/x-www-form-urlencoded', 'charset': 'utf-8' };
        this.fetchURL('delete', path, {})
          .then(data => {
            //this.presentCartReady = true;
            this.presentToast('已刪除');
          }).catch(e => { console.log('httpClient_error', e); });
      }
    });

  }



  //============================================================================

  changeMeal(mealStyle) {
    this.mealStyle = mealStyle;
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



  async presentLoading(sec) {
    const loading = await this.loading.create({
      cssClass: 'my-custom-class',
      translucent: true,
      message: '更新中......',
      duration: sec
    });
    await loading.present();
    const { role, data } = await loading.onDidDismiss();
  }



  stopSellingProd(item) {
    var headers = { 'Content-Type': 'application/x-www-form-urlencoded', 'charset': 'utf-8' };
    var option = { headers: new HttpHeaders({ 'Content-Type': 'application/json' }) };
    //this.http.setDataSerializer( "json" );
    var path = this.url + '/menuList/' + this.storeId + '/' + item['prodName'];
    if (item['stopSelling'] == 0) { item['stopSelling'] = 1; } else { item['stopSelling'] = 0; }
    var body: Object = {
      'stopSelling': item['stopSelling']
    };


    this.http.patch(path, body, headers)
      .then(res => {
        var data = Object.values(JSON.parse(res.data));
      }).catch(e => {
        this.http_client('patch', path, body)
          .then(res => {
            console.log(res);
          }).catch(e => { console.log('httpClient_error', e); });
      });
  }

  getShopInfo() {

    /*
    var item;
    this.afDB.database.ref(this.userId + '/shopInfo').once('value', function (snapshot) {
      item = snapshot.val(); console.log('getShopInfo', item);
    }).then(e => {
      this.shopName = item['shopName'];
      this.shopLogo = item['shopLogo'];
    });
    */
  }
  //=======================================


  addDB_menuClass(className) {
    return new Promise<object>((resolve, reject) => {
      console.log('addDB_menuClass');
      var headers = { 'Content-Type': 'application/x-www-form-urlencoded', 'charset': 'utf-8' };
      var path = this.url + '/menuClass';
      var body: Object = {
        'storeId': this.storeId,
        'className': className
      };
      console.log(body, this.menuClass);
      this.http.post(path, body, headers)
        .then(res => {
          var data = Object.values(JSON.parse(res.data));
          resolve();
        }).catch(e => {
          this.http_client('post', path, body)
            .then(res => {
              resolve();
            }).catch(e => { console.log('httpClient_error', e); });
        });
    });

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
            console.log(Boolean(Object.values(this.menuClass)));
            if (Object.values(this.menuClass)) {
              DBHasThisName = Object.values(this.menuClass).some(classItem => {
                console.log(classItem, className);
                return classItem['className'] == className;
              });
              if (DBHasThisName) {
                this.presentToast("已存在此分類");
              } else {
                this.addDB_menuClass(className).then(() => {
                  this.presentToast("新增成功");
                  console.log(this.menuClass);
                  var currenTime = moment().format('YYYYMMDDHHmmss');
                  this.menuClass[className] = { 'className': className, 'createTime': currenTime };
                  this.changeRef.detectChanges();
                  console.log(this.menuClass);
                });
              }
            } else {
              this.addDB_menuClass(className).then(() => {
                this.presentToast("新增成功");
                console.log(this.menuClass);
                var currenTime = moment().format('YYYYMMDDHHmmss');
                this.menuClass[className] = { 'className': className, 'createTime': currenTime };
                console.log(this.menuClass);
                this.changeRef.detectChanges();
              });
            }
          }
        }
      ]
    });
    await alert.present();
  }


  async editClass(classItem) {
    console.log(classItem);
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

              DBHasThisName = Object.values(this.menuClass).some(classItem => {
                console.log(classItem, className);
                return classItem['className'] == className;
              });
              if (DBHasThisName) {
                this.presentToast("已存在此分類");
              } else {
                var path = this.url + '/menuClass/' + this.storeId + '/' + oldClassName;
                var headers = { 'Content-Type': 'application/x-www-form-urlencoded', 'charset': 'utf-8' };
                this.http.delete(path, {}, headers)
                  .then(res => {
                    var data = Object.values(JSON.parse(res.data));
                    delete this.menuClass[oldClassName];
                    this.addDB_menuClass(className).then(async () => {
                      this.presentToast("新增成功");
                      var currenTime = moment().format('YYYYMMDDHHmmss');
                      this.menuClass[className] = { 'className': className, 'createTime': currenTime };
                      for (let prod in this.menuList) {
                        console.log(prod);
                        //Object.values(this.menuList).forEach(prod => {                    });
                        await this.patchMenu(this.menuList[prod], oldClassName, className);
                      }
                      this.presentToast('修改成功');
                      console.log("done");
                      this.className = className;
                      this.getDB_menu();
                      this.showList(className).then(() => {
                        this.changeRef.detectChanges();
                      });
                    });
                  }).catch(e => {
                    this.http_client('delete', path, {})
                      .then(async res => {
                        delete this.menuClass[oldClassName];
                        this.addDB_menuClass(className).then(async () => {
                          this.presentToast("新增成功");
                          console.log(this.menuClass);
                          var currenTime = moment().format('YYYYMMDDHHmmss');
                          this.menuClass[className] = { 'className': className, 'createTime': currenTime };
                          console.log(this.menuClass);
                          console.log(this.menuList);
                          for (let prodName in this.menuList) {
                            console.log(prodName, this.menuList[prodName]);
                            //Object.values(this.menuList).forEach(prod => {                    });
                            await this.patchMenu(this.menuList[prodName], oldClassName, className);
                          }
                          this.presentToast('修改成功');
                          console.log("done");
                          this.className = className;
                          this.getDB_menu();
                          this.showList(className).then(() => {
                            console.log("showList");
                            this.changeRef.detectChanges();
                          });
                        }).catch(e => { console.log('httpClient_error', e); });
                      });
                  });
              }
            }
          }
        }
      ]
    });
    await alert.present();
  }
  patchMenu(prod, oldClassName, className) {
    return new Promise<object>((resolve, reject) => {
      var headers = { 'Content-Type': 'application/x-www-form-urlencoded', 'charset': 'utf-8' };
      console.log(prod);
      console.log(this.menuList);
      if (prod['className'] == oldClassName) {
        this.menuList[prod['prodName']]['className'] = className;
        var path = this.url + '/menuList/' + this.storeId + '/' + prod['prodName'];
        var body: Object = {
          'className': className
        };
        this.http.patch(path, body, headers).then(res => {
          resolve();
        }).catch(e => {
          this.http_client('patch', path, body).then(res => {
            console.log('修改' + prod['prodName']);
            resolve();
          }).catch(e => { console.log('httpClient_error', e); });
        });
      }
    });

  }

  async deleteClass(item) {
    console.log(item['className']);
    const alert = await this.alertController.create({
      header: '刪除「 ' + item['className'] + ' 」，底下菜單類別也會一併移除',
      buttons: [
        {
          text: '取消刪除',
          role: 'cancel',
          cssClass: 'secondary',
          handler: () => { console.log('取消刪除', item); }
        }, {
          text: '確定刪除',
          handler: data => {
            this.deleteDB_menuClass(item['className']);
          }
        }
      ]
    });
    await alert.present();
  }

  deleteDB_menuClass(className) {
    var path = this.url + '/menuClass/' + this.storeId + '/' + className;
    var headers = { 'Content-Type': 'application/x-www-form-urlencoded', 'charset': 'utf-8' };
    this.http.delete(path, {}, headers)
      .then(res => {
        var data = Object.values(JSON.parse(res.data));
        delete this.menuClass[className];
        this.presentToast('已刪除' + className);
        this.http.delete(this.url + '/menuList/class/' + this.storeId + '/' + className, {}, headers).then(res => {
          this.presentToast('已刪除分類底下產品');
          for (const key in this.menuList) {
            const prod = this.menuList[key];
            if (prod['className'] == className) {
              delete this.menuList['prodName'];
            }
          }
        }).catch(e => { });
        this.changeRef.detectChanges();
      }).catch(e => {
        this.http_client('delete', path, {})
          .then(res => {
            this.presentToast('已刪除' + className);
            delete this.menuClass[className];
            this.http_client('delete', this.url + '/menuList/class/' + this.storeId + '/' + className, {}).then(res => {
              this.presentToast('已刪除分類底下產品');
              for (const key in this.menuList) {
                const prod = this.menuList[key];
                if (prod['className'] == className) {
                  delete this.menuList['prodName'];
                }
              }
            }).catch(e => { });
            this.changeRef.detectChanges();
          }).catch(e => { console.log('httpClient_error', e); });
      });
  }

  async deleteItem(item) {
    const alert = await this.alertController.create({
      header: '確定刪除「 ' + item['prodName'] + ' 」？',
      buttons: [
        {
          text: '取消',
          role: 'cancel',
          cssClass: 'secondary',
          handler: () => { console.log('取消刪除', item['prodName']); }
        }, {
          text: '確定',
          handler: data => {
            var path = this.url + '/menuList/' + this.storeId + '/' + item['prodName']
            console.log(this.menuList);
            var headers = { 'Content-Type': 'application/x-www-form-urlencoded', 'charset': 'utf-8' };
            this.http.delete(path, {}, headers)
              .then(res => {
                var data = Object.values(JSON.parse(res.data));
                delete this.menuList[item['prodName']];
                this.presentToast('已刪除');
                this.getDB_menu();
                this.changeRef.detectChanges();
              }).catch(e => {
                this.presentToast(e);
                this.http_client('delete', path, {})
                  .then(res => {
                    console.log(this.menuList);
                    delete this.menuList[item['prodName']];
                    this.getDB_menu();
                    this.changeRef.detectChanges();
                  }).catch(e => { console.log('httpClient_error', e); });
              });
            //this.presentToast('未啟用');// this.afDB.list(this.userId + '/menuList/' + this.className + '/' + item['name']).remove();
          }
        }
      ]
    });
    await alert.present();
  }

  addNewProd(className) {
    if (className) {
      //page   addProd  /className  edit  /className/itemName
      this.navStorage.setItem('nowUser', {
        storeId: this.storeId,
        nowUser: this.storeId,
        lastPage: 'menu',
        status: 'logged_in',
        shopName: this.shopName,
        identity: 'store',
        className: this.className
      });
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
            var headers = { 'Content-Type': 'application/x-www-form-urlencoded', 'charset': 'utf-8' };
            var path = this.url + '/itemList/order/' + this.storeId + '/' + this.orderkey;
            this.http.delete(path, {}, headers)
              .then(res => {
                var data = Object.values(JSON.parse(res.data));
                var path = this.url + '/cart/' + this.storeId + '/' + this.orderkey;
                this.http.delete(path, {}, headers)
                  .then(res => {
                    this.cartTotal = 0;
                    this.changeRef.detectChanges();
                    this.getCart();
                  }).catch(e => { });
              }).catch(e => {
                this.http_client('delete', path, {})
                  .then(res => {
                    var path = this.url + '/cart/' + this.storeId + '/' + this.orderkey;
                    this.http_client('delete', path, {})
                      .then(res => {
                        this.cartTotal = 0;
                        this.changeRef.detectChanges();
                        this.getCart();
                      }).catch(e => { console.log('httpClient_error', e); });
                  }).catch(e => { console.log('httpClient_error', e); });
              });
            this.sumUpTotal();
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
    this.presentToast('未修改table');
    /* var item;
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
     });*/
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
            // this.afDB.list(this.userId + '/setting/table/tableClass/' + oldTableClass).remove();
            //    this.afDB.list(this.userId + '/setting/table/tableItem/' + oldTableClass).remove();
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
              //    this.afDB.list('').set(data.tableClass, undefined);
            } else {
              var validaTable = this.nameList.some(item => { return item == data.tableClass; });
              console.log('validaTable', validaTable, 'nameList', this.nameList);
              if (validaTable) {
                this.presentToast('區域名稱已存在');
                //     this.afDB.list('').set(data.tableClass, undefined);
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
                  /*     this.afDB.list(this.userId + '/setting/table/tableClass').update(data.tableClass, {
                         'tableList': tableList,
                         'className': data.tableClass,
                         'createTime': parseInt(createTime)
                       });*/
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
      header: '編輯  ' + item['prodName'],
      buttons: [
        { text: prodStatusHeader, icon: prodStatusIcon, handler: () => { this.stopSellingProd(item); } },
        {
          text: '編輯商品', icon: 'md-create', handler: () => {
            this.navStorage.setItem('nowUser', {
              storeId: this.storeId,
              nowUser: this.storeId,
              shopName: this.shopName,
              lastPage: 'menu',
              status: 'logged_in',
              identity: 'store',
              className: this.className
            });
            this.router.navigateByUrl('/addNewSpec/' + this.className + '/' + item['prodName']);
          }
        },
        { text: '刪除商品', icon: 'ios-trash', handler: () => { this.deleteItem(item); console.log('刪除'); } },
        { text: '取消', role: 'cancel', handler: () => { console.log('Cancel clicked', item); } }
      ]
    });
    await actionSheet.present();
  }

  checkDetail() {
    this.presentLoading(3000);
    console.log('checkDetail');
    //this.getCart();
    this.updateDatetime();
  }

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
          this.setDateTime(nowDate);
        }
      }, {
        text: '確定', handler: data => {
          var nowTime = moment().format('YYYYMMDDHHmmss');// console.log(parseInt(nowDate.substring(0, 4) + data.mons.value + data.days.value + data.hours.value + data.mins.value));

          if (parseInt(nowTime.substring(0, 4) + data.mons.value + data.days.value + data.hours.value + data.mins.value) < parseInt(nowTime)) {
            this.presentToast('時間已過，更改為「立即出餐」');
            this.showDate = '立即出餐';
            this.setDateTime(nowTime);
          } else {
            this.showDate = data.mons.value + '月' + data.days.value + '日 , ' + data.hours.value + ':' + data.mins.value;

            this.setDateTime(nowTime);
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
    console.log('updateDatetime', '＿cart＿', this.cart);

    var cart = this.cart;

    if (cart && cart['date']) {
      var day: string = cart['date'];
      var time: string = cart['time'];
    } else {
      var day = moment().format('YYYYMMDD');
      var time = moment().format('HHmmss');
    }
    var nowTime = moment().format('YYYYMMDDHHmmss');
    console.log(parseInt(day + time), parseInt(nowTime));
    //console.log(this.showDate);
    if (parseInt(day + time) <= parseInt(nowTime)) {
      if (this.showDate != '立即出餐') {
        this.presentToast('updateDatetime,時間已過，更改為「立即出餐」');
      }
      this.showDate = '立即出餐';
      this.setDateTime(nowTime);
    } else {
      var updateDay = moment(day);
      var updateTime = moment(time);
      this.showDate = updateDay.format('MM') + '月' + updateDay.format('DD') + '日 ,' + updateTime.format('HH') + ':' + updateTime.format('mm');
      console.log('updateDatetime,預訂取餐');
    }
  }
  formatDate(date: string) {
    //2021 04 27 14 11 28 //moment("2014-02-27T10:00:00");
    var newDate = date.substring(0, 4) + '-' + date.substring(4, 6) + '-' + date.substring(6, 8) + 'T' + date.substring(8, 10) + ':' + date.substring(10, 12) + ':' + date.substring(12);
    return newDate;
  }


  setDateTime(nowDate) {
    console.log(nowDate);
    var dateTime = this.formatDate(nowDate);
    console.log(this.cartTotal, 'cart', this.cart);
    this.checkOrderkey().then(orderkey => {
      var body: Object = {
        'storeId': this.storeId,
        'orderkey': orderkey,
        'mealStyle': this.mealStyle,
        'date': moment(dateTime).format('YYYY-MM-DD'),
        'date_': moment(dateTime).format('YYYY-MM-DD'),
        'time': moment(dateTime).format('HH:mm:ss'),
        'identity': this.storeId,
        'shopName': this.shopName
      };
      console.log(body);
      if (this.cart) {
        var path = this.url + '/cart/' + this.storeId + '/' + orderkey;
        var headers = { 'Content-Type': 'application/x-www-form-urlencoded', 'charset': 'utf-8' };
        this.http.patch(path, body, headers)
          .then(res => {
            var data = Object.values(JSON.parse(res.data));
            this.goToCheckOut();
          }).catch(e => {
            this.http_client('patch', path, body)
              .then(res => {
                this.goToCheckOut();
              }).catch(e => { console.log('httpClient_error', e); });
          });
      } else {
        //alert(Boolean(this.cart) + JSON.stringify(this.cart));
        var path = this.url + '/cart';
        var headers = { 'Content-Type': 'application/x-www-form-urlencoded', 'charset': 'utf-8' };
        this.http.post(path, body, headers)
          .then(res => {
            var data = Object.values(JSON.parse(res.data));
            this.goToCheckOut();
          }).catch(e => {
            this.http_client('post', path, body)
              .then(res => {
                this.goToCheckOut();
              }).catch(e => { console.log('httpClient_error', e); });
          });
      }
    });
  }
  //====================================fetchURL====================================================
  fetchURL(method, path, body) {
    return new Promise<object>((resolve, reject) => {
      var headers = { 'Content-Type': 'application/x-www-form-urlencoded', 'charset': 'utf-8' };
      if (method == 'get') {
        this.http.get(path, {}, headers)
          .then(res => {
            resolve(res.data);
          }).catch(e => {
            this.http_client('get', path, body)
              .then(res => {
                resolve(res);
              }).catch(e => { alert('getURL' + path); reject(); console.log('httpClient_error', e); });
          });
      } else if (method == 'post') {
        this.http.post(path, body, headers)
          .then(res => {
            resolve(res.data);
          }).catch(e => {
            this.http_client('post', path, body)
              .then(res => {
                resolve(res);
              }).catch(e => { alert('postURL' + path); reject(); console.log('httpClient_error', e); });
          });
      } else if (method == 'patch') {
        this.http.patch(path, body, headers)
          .then(res => {
            resolve(res.data);
          }).catch(e => {
            this.http_client('patch', path, body)
              .then(res => {
                resolve(res);
              }).catch(e => { alert('patchURL' + path); reject(); console.log('httpClient_error', e); });
          });
      } else if (method == 'delete') {
        this.http.delete(path, {}, headers)
          .then(res => {
            resolve(res.data);
          }).catch(e => {
            this.http_client('delete', path, {})
              .then(res => {
                resolve(res);
              }).catch(e => { alert('deleteURL' + path); reject(); console.log('httpClient_error', e); });
          });
      } else { alert('method不屬於其中'); }
    });
  }
  //====================================http_client====================================================
  http_client(method: string, path: string, body: Object) {
    var option = { headers: new HttpHeaders({ 'Content-Type': 'application/json' }) };
    var proxy = '';//'https://cors-anywhere.herokuapp.com/';
    if (method == 'get') {
      return new Promise<Object>((resolve, reject) => {
        try {
          this.httpClient.get(proxy + path)
            .map(res => {
              resolve(res);
            }).subscribe(res => { });
        } catch (error) { console.log('httpClient_error', error); reject(error); }
      });
    } else if (method == 'post') {
      return new Promise<Object>((resolve, reject) => {
        try {
          this.httpClient.post(proxy + path, body, option)
            .map(res => {
              resolve(res);
            }).subscribe(res => { });
        } catch (error) { console.log('httpClient_error', error); reject(error); }
      });
    } else if (method == 'patch') {
      return new Promise<Object>((resolve, reject) => {
        try {
          this.httpClient.patch(proxy + path, body, option)
            .map(res => {
              resolve(res);
            }).subscribe(res => { });
        } catch (error) { console.log('httpClient_error', error); reject(error); }
      });
    } else if (method == 'delete') {
      return new Promise<Object>((resolve, reject) => {
        try {
          this.httpClient.delete(proxy + path, option)
            .map(res => {
              resolve(res);
            }).subscribe(res => { });
        } catch (error) { console.log('httpClient_error', error); reject(error); }
      });
    } else {

    }
  }
  //================================================================

  ionBackdropTap(e) {
    this.cartCard = false;
    this.addToCart = false;
    this.tableCard = false;
    this.QRCard = false;
    e.target.style.background = '#000';
    //console.log(e, e.target.style.background);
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


  async presentToast(message) {
    const toast = await this.toastController.create({
      position: 'middle',
      message: message,
      duration: 1500,
      cssClass: 'toastBlack'
    });
    toast.present();
  }

  goToLogin() {
    this.router.navigateByUrl('/login');
    this.cartCard = false;
  }

  goToCheckOut() {
    console.log('goToCheckOut');
    this.router.navigateByUrl('/checkOut_store');
    this.navStorage.setItem('nowUser', {
      storeId: this.storeId,
      nowUser: this.storeId,
      shopName: this.shopName,
      lastPage: 'menu',
      status: 'logged_in',
      identity: 'store'
    });
    this.cartCard = false;
  }

  goToAddressList() {
    // var DBcart_store = this.userId + '/cart/' + this.storeId + '/other';
    //  this.afDB.list(DBcart_store).set('mealStyle', this.mealStyle);
    //  this.afDB.list(this.userId).set('upperLayer', 'menuPage');
    var path = this.url + '/cart/' + this.storeId + '/' + this.orderkey;
    var headers = { 'Content-Type': 'application/x-www-form-urlencoded', 'charset': 'utf-8' };
    this.http.patch(path, { mealStyle: this.mealStyle }, headers)
      .then(res => {
        var data = Object.values(JSON.parse(res.data));
        this.router.navigateByUrl('/addressList');
      }).catch(e => {
        this.http_client('patch', path, { mealStyle: this.mealStyle })
          .then(res => {
            this.router.navigateByUrl('/addressList');
          }).catch(e => { console.log('httpClient_error', e); });
      });
  }
}