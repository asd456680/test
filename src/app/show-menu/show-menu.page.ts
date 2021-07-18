import { Component, OnInit, ViewChild, AfterViewInit, ElementRef } from '@angular/core';
import { ChangeDetectorRef } from '@angular/core';
import { Observable } from 'rxjs/Observable';

import { Router } from '@angular/router';
import { ActivatedRoute } from '@angular/router';

import { ToastController } from '@ionic/angular';
import { AlertController } from '@ionic/angular';
import { LoadingController } from '@ionic/angular';

import { NavController } from '@ionic/angular';
import { ActionSheetController } from '@ionic/angular';
import { PickerController } from '@ionic/angular';

import { NativeStorage } from '@ionic-native/native-storage/ngx';
import { HTTP } from '@ionic-native/http/ngx';
import { HttpClient, HttpHeaders, HttpErrorResponse } from '@angular/common/http';
import * as moment from 'moment';
import { stringify } from 'querystring';
import { Platform } from '@ionic/angular';
import { Storage } from '@ionic/storage';



@Component({
  selector: 'app-show-menu',
  templateUrl: './show-menu.page.html',
  styleUrls: ['./show-menu.page.scss'],
})
export class ShowMenuPage implements OnInit {

  constructor(public navCtrl: NavController,
    public toastController: ToastController, public alertController: AlertController,
    private route: ActivatedRoute, private router: Router,
    public actionSheetController: ActionSheetController, private picker: PickerController
    , private http: HTTP, private httpClient: HttpClient, private navStorage: NativeStorage
    , private changeRef: ChangeDetectorRef, public loading: LoadingController
    , public platform: Platform// this.changeRef.detectChanges();
  ) { }

  objectValues = Object.values;
  objectKeys = Object.keys;

  orderByTime(prop: object) {
    var spec: any[] = Object.values(prop).sort(function (one, two) {
      return parseInt(moment(one['createTime']).format('YYYYMMDDHHmmss')) - parseInt(moment(two['createTime']).format('YYYYMMDDHHmmss'));
    });
    return spec;
  }
  url = 'http://www.freeshops.co:3000';
  //==========================
  storeId: string;
  userId: string;
  status;
  identity;
  shopName;
  showDate = '立即出餐';
  mealStyle = '自取';

  nowUser;
  //==========================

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
  //===========card===========

  cartCard = false;

  cart;
  cart_itemId = [];
  cart_length = 0;
  cartTotal = 0;

  orderkey;
  oldKey;
  //==========================
  multipleCard;
  cartList;

  nextButton = '立即結帳';
  openDetail;
  //==========================
  storeRandom;
  version = '002';

  ngOnInit() {


  }
  clearData() {
    this.navStorage.remove('nowUser');
    this.navStorage.remove('cart');
    this.navStorage.remove('itemList');
  }
  logout() {
    this.navStorage.remove('nowUser');
    this.navStorage.remove('cart');
    this.navStorage.remove('itemList');
    //this.navStorage.remove('custAddress');

    if (this.identity == 'store') {
      this.router.navigateByUrl('/login');
    } else {
      this.router.navigateByUrl('/clientLogin');
    }
    //this.afAuth.auth.signOut();
  }
  ionViewWillLeave() {
    this.cartCard = false;
    this.addToCart = false;
    this.multipleCard = false;
    console.log('ionViewWillLeave');
  }

  ionViewWillEnter() {
    this.initData();
  }
  initData() {
    this.storeId = this.route.snapshot.paramMap.get('storeId');
    this.storeRandom = this.route.snapshot.paramMap.get('storeRandom');
    console.log('storeRandom', this.storeRandom, Boolean(this.storeRandom));
    console.log('storeId', this.storeId, Boolean(this.storeId));
    console.log('userId', this.userId);
    if (!this.storeId) {
      this.storeRandom = this.storeId;
    }
    this.platform.ready().then(() => {
      this.checkLogin().then(data => {//alert('then' + data + '__' + this.userId);
        this.userId = data;
        this.getCart();
        this.getDB_menu();
        this.getShopInfo().then(shopInfo => { });
      }).catch(data => {
        alert('checkLogin_error__' + data + '__');
        this.userId = data;
        this.navStorage.setItem('nowUser', {
          storeId: this.storeId,
          nowUser: this.userId,
          lastPage: 'showMenu',
          status: 'logged_in',
          identity: 'client',
          shopName: this.shopName
        }).then(() => {
          this.navStorage.getItem('nowUser').then(data => {
            alert('setItem>getItem' + JSON.stringify(data));
          });
        }).catch(error => {
          alert('setItem_error' + JSON.stringify(error));
        })
        this.register();
        this.getCart();
        this.getDB_menu();
        this.getShopInfo().then(shopInfo => { });
      });
    });
  }

  register() {//alert('register');
    var path = this.url + '/checkId';
    var body: Object = {
      'owerId': this.userId,
      'identity': 'client'
    };
    this.fetchURL('post', path, body)
      .then(data => {
        this.version = '002';
        var body: Object = {
          'userId': this.userId,
          'password': this.userId,
          'version': this.version,
          'identity': 'client'
        };
        this.fetchURL('post', this.url + '/clientInfo', body)
          .then(res => {
            this.presentToast('註冊成功');
          }).catch(e => { });
      }).catch(e => { });
  }


  checkLogin() {
    return new Promise<string>((resolve, reject) => {
      this.navStorage.getItem('nowUser')
        .then(nowUser => {
          alert(JSON.stringify(nowUser));
          //this.nowUser = nowUser;
          if (nowUser['nowUser']) {
            var path = this.url + '/checkId/logins/' + nowUser['nowUser'];
            this.fetchURL('get', path, {}).then(data => {
              if (data[0]['count(*)'] == 1) { //alert('已註冊' + nowUser['nowUser'] + data[0]['count(*)']);
                if (data['identity'] == 'store') {
                  this.navStorage.remove('nowUser');
                  this.router.navigateByUrl('/showMenu/' + this.storeId);
                  alert('已切換至顧客模式');
                } else {
                  this.status = 'logged_in';
                  resolve(nowUser['nowUser']);
                }
              } else {//alert('未註冊' + data[0]['count(*)']);
                this.status = 'logout'; alert('false data[count0]');
                reject(userIDRandom());
              }
            }).catch(e => {
              this.status = 'logout';
              reject(userIDRandom()); alert('http checkId/logins _false');
            });
          } else {
            alert('false nowUser[nowUser]');
            this.status = 'logout';
            reject(userIDRandom());
          }
        }, error => { //無資料
          alert('checkLogin > nowUser> 無資料' + JSON.stringify(error));
          this.status = 'logout';
          reject(userIDRandom());
        });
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

  getCart() {
    console.log('getCart_', this.orderkey);
    var path = this.url + '/cart/count/' + this.userId;//alert('getCart_' + '/cart/count/' + this.userId);
    this.fetchURL('get', path, {})
      .then(data => {alert('getCart' + JSON.stringify(data) + JSON.stringify((data[0]['count(*)'])));
        if (data[0]['count(*)'] == 0) {
          this.cart = undefined;
          this.cart_itemId = undefined;
          this.cartTotal = 0;
          //this.checkOrderkey().then(orderkey => { this.orderkey = orderkey; });
        } else {
          var path = this.url + '/cart/' + this.userId;
          this.fetchURL('get', path, {})
            .then(data => {//alert(JSON.stringify(data));
              for (let i = 0; i < Object.values(data).length; i++) {
                const DBcart_shopItem = data[i];
                if (DBcart_shopItem['storeId'] == this.storeId) {
                  this.orderkey = DBcart_shopItem['orderkey'];
                  this.cart = DBcart_shopItem;
                }
              }
              this.getItemList();
            }).catch(e => { });
        }
      }).catch(e => { });
  }

  getItemList() {
    var path = this.url + '/itemList/order/' + this.storeId + '/' + this.orderkey;
    this.fetchURL('get', path, {})
      .then(data => {
        this.cart_itemId = Object.values(data);
        this.sumUpTotal();
      }).catch(e => { });
  }

  sumUpTotal() {
    console.log('sumUpTotal');
    var cartTotal = 0;
    this.cartTotal = 0;
    this.cart_itemId.forEach(itemId => {
      if (itemId['price'] > 0) {
        cartTotal = itemId['price'] * itemId['quan'];
      }
      this.cartTotal += cartTotal;
    }); console.log('sumUpTotal', this.cartTotal);
  }
  //========================================================================================
  getDB_menu() {
    var path = this.url + '/menuList/' + this.storeId;
    this.fetchURL('get', path, {})
      .then(data => {
        this.DB_menuList = data;
        this.fetchURL('get', this.url + '/menuClass/' + this.storeId, {})
          .then(data => {
            Object.values(data).forEach(item => {
              this.menuClass[item['className']] = item;
            });
            this.showList(data[0]['className']);
          }).catch(e => { });
      }).catch(e => { });
  }

  presentAddToCart(prodName) {
    if (this.shopInfoCard) {
      this.shopInfoCard = false;
    } else {
      this.required = false;
      if (prodName) {
        if (this.addToCart) {
          console.log('關掉addTo');
          this.quan = 1;
          this.addToCart = false;
        } else {
          this.prodName = prodName;
          if (this.prod_specify[prodName]) {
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
  }

  presentCart() {
    if (this.addToCart || this.shopInfoCard) {//這個開著就先關掉
      this.addToCart = false;
      this.shopInfoCard = false;
    } else {
      if (this.cartCard) {
        this.cartCard = false;
        console.log('關掉cart');
      } else {
        //this.presentToast(Boolean(this.cart_itemId));
        if (this.cart_itemId) {
          //check_alert('cart_itemId' + JSON.stringify(this.cart_itemId) + '__' + Boolean(this.cart_itemId.length));
          if (this.cart_itemId.length) {//[] true
            // if (this.cart_itemId.length) {// 0 false  [], [0, 1], undefined, this.cart_itemId.length
            this.getCart();
            this.cartCard = true;
            console.log('打開cart');
            // }
          } else {
            this.presentToast('購物車沒有商品');
          }
        } else {
          this.presentToast('購物車沒有商品');
        }
      }
    }
  }

  get_specifyList() {
    return new Promise<object>((resolve, reject) => {
      this.http.get(this.url + '/specifyList/' + this.storeId, {}, {})
        .then(res => {
          var data = Object.values(JSON.parse(res.data));
          data.forEach(spec => {
            this.specifyList[spec['specName']] = spec;
          }); resolve();
        }).catch(e => {
          //resolve();
          this.http_client('get', this.url + '/specifyList/' + this.storeId, {})
            .then(res => {
              //0: {specName: "a1", createTime: "2021-04-20T06:45:17.000Z", price: 100, stopSelling: 0}
              //1: {specName: "a2", createTime: "2021-04-20T06:45:17.000Z", price: 200, stopSelling: 0}
              Object.values(res).forEach(spec => {
                this.specifyList[spec['specName']] = spec;
              });
              resolve();
              console.log('specifyList', this.specifyList);
            }).catch(e => {
              resolve();
              console.log('httpClient_error', e);
            });
        });
    });
  }

  getProdDetail(prodName) {
    console.log('getProdDetail');
    this.http.get(this.url + '/speClassList/' + this.storeId + '/' + prodName, {}, {})
      .then(res => {
        var data = Object.values(JSON.parse(res.data));
        var speClassList = {};
        data.forEach(spec => {
          speClassList[spec['speClass']] = spec;
        });
        this.speClassList[prodName] = speClassList;
      }).catch(e => {

        this.http_client('get', this.url + '/speClassList/' + this.storeId + '/' + prodName, {})
          .then(res => {        //0: {speClass: "aa11", specType: "選填", createTime: "2021-04-20T07:08:08.000Z"}
            var speClassList = {};
            Object.values(res).forEach(spec => {
              speClassList[spec['speClass']] = spec;
            });
            this.speClassList[prodName] = speClassList;
            console.log('speClassList', this.speClassList);
          }).catch(e => { console.log('httpClient_error', e); });
      });
    this.get_specifyList().then(() => {
      this.http.get(this.url + '/prod_speClass/' + this.storeId + '/' + prodName, {}, {})
        .then(res => {
          var data = Object.values(JSON.parse(res.data));
          var prod_speClass = {};
          for (const key in data) {
            const item = data[key];
            prod_speClass[item['specName']] = item;
            prod_speClass[item['specName']]['createTime'] = this.specifyList[item['specName']]['createTime'];
          }
          this.prod_speClass[prodName] = prod_speClass;
          /*var prod_speClass = data;  this.prod_speClass[prodName] = prod_speClass;*/
        }).catch(e => {

          this.http_client('get', this.url + '/prod_speClass/' + this.storeId + '/' + prodName, {})
            .then(res => {        //0: {specName: "a1", speClass: "aa11"}//var prod_speClass = res;
              var prod_speClass = {};
              for (const key in res) {
                const item = res[key];
                prod_speClass[item['specName']] = item;
                prod_speClass[item['specName']]['createTime'] = this.specifyList[item['specName']]['createTime'];
              }
              this.prod_speClass[prodName] = prod_speClass;
              console.log('prod_speClass', this.prod_speClass);
            }).catch(e => { console.log('httpClient_error', e); });
        });
    });

    this.http.get(this.url + '/prod_specify/' + this.storeId + '/' + prodName, {}, {})
      .then(res => {
        var data = Object.values(JSON.parse(res.data));
        var prod_specify = {};
        data.forEach(spec => {
          prod_specify[spec['specName']] = spec;
        });
        this.prod_specify[prodName] = prod_specify;
      }).catch(e => {
        this.http_client('get', this.url + '/prod_specify/' + this.storeId + '/' + prodName, {})
          .then(res => {        //0: {specName: "21", stopSelling: 0, createTime: "2021-04-17T07:12:02.000Z", price: 99}
            var prod_specify = {};
            Object.values(res).forEach(spec => {
              prod_specify[spec['specName']] = spec;
            });
            this.prod_specify[prodName] = prod_specify;
            console.log('prod_specify', this.prod_specify);
          }).catch(e => { console.log('httpClient_error', e); });
      });
  }


  //========================================================================================

  shopInfo;
  shopInfoCard = false;
  presentShopInfo() {
    if (this.addToCart) {
      this.addToCart = false;
    } else {
      if (this.shopInfoCard) {
        this.shopInfoCard = false;
      } else {
        this.shopInfoCard = true;
        this.getShopInfo().then(shopInfo => {
          this.shopInfo = shopInfo[0];
          console.log(shopInfo[0]);
        });
      }
    }
  }

  getShopInfo() {
    return new Promise<object>((resolve, reject) => {
      var path = this.url + '/shopInfo/2/' + this.storeId;
      this.http.get(path, {}, {})
        .then(res => {
          var data = Object.values(JSON.parse(res.data));
          this.shopName = data[0]['shopName'];
          resolve(data);
        }).catch(e => {
          this.http_client('get', path, {})
            .then(res => {
              console.log(res);
              this.shopName = res[0]['shopName'];
              resolve(res);
            }).catch(e => { });
        });
    });
  }

  showList(className) {
    if (this.shopInfoCard) {
      this.shopInfoCard = false;
    } else {
      console.log('showList_' + className);
      this.menuList = {};
      this.className = className;
      this.DB_menuList.forEach(prod => {
        if (prod['className'] == className) {
          this.menuList[prod['prodName']] = prod;
        }
      });
    }
  }
  //========================================================================================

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
    await this.checkRequired();
  }

  async checkRequired() {
    return new Promise<boolean>((resolve, rejects) => {
      var requiredList = ['價格'];
      for (const key in this.speClassList[this.prodName]) {
        const speClass = this.speClassList[this.prodName][key];
        if (speClass['specType'] == '必選') { requiredList.push(speClass['speClass']) }
      }//console.log(requiredList);
      resolve();
      var required = Object.values(requiredList).every(speClass => {
        //console.log(this.bag[speClass], Boolean(this.bag[speClass]), speClass, required);
        return this.bag[speClass];
      });
      this.required = required;
    });
  }

  checkCart(name_spec) {
    return new Promise<number>((resolve, reject) => {
      if (this.cart_itemId) {
        var hasitem = this.cart_itemId.some(item => {
          return item['prodName'] + '_' + item['specName'] == name_spec;
        });
      } else {
        var hasitem = false;
      }
      if (hasitem) {
        for (let i = 0; i < this.cart_itemId.length; i++) {
          var item = this.cart_itemId[i];
          if ((item['prodName'] + '_' + item['specName']) == name_spec) {
            resolve(i);
          } else { resolve(0); }
        }
      } else { resolve(0); }
    });
  }
  bagConfirm() {
    var bagClass = Object.keys(this.bag); //console.log('bagClass', bagClass);
    if (this.required) {
      var cartSpec = "", cartPrice: number = 0;
      Object.values(bagClass).forEach(bagItem => {
        //console.log(this.bag, bagItem, this.specifyList);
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
          var quan: number = this.cart_itemId[cartHasSpec]['quan'] + this.quan;
          this.cart_itemId[cartHasSpec]['quan'] = quan;
          this.setDB_itemQuan('patch', this.cart_itemId[cartHasSpec - 1]['itemKey'], quan, num)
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
          this.sentToCart();
        }
        this.sumUpTotal();
        this.presentAddToCart(false);
      });      /*  */
    } else {
      this.presentToast('必選');
    }
    //console.log(name_spec, cartSpec, cartPrice, cartQuan);
  }


  setDB_itemQuan(method, itemKey, quan, i) {
    console.log('setDB_itemQuan');
    var path = this.url + '/itemList/' + this.storeId + '/' + itemKey;
    if (method == 'patch') {
      var body: Object = { 'quan': quan }
      var headers = { 'Content-Type': 'application/x-www-form-urlencoded', 'charset': 'utf-8' };
      this.fetchURL('patch', path, body)
        .then(data => { }).catch(e => { console.log('httpClient_error', e); });
    } else {
      var headers = { 'Content-Type': 'application/x-www-form-urlencoded', 'charset': 'utf-8' };
      this.fetchURL('delete', path, {})
        .then(data => { }).catch(e => { console.log('httpClient_error', e); });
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
    var id: number = this.cart_itemId.length - 1;
    var itemKey = userIDRandom();
    this.cart_itemId[id]['itemKey'] = itemKey;
    var item = this.cart_itemId[id];
    this.checkOrderkey().then(orderkey => {
      this.orderkey = orderkey;
      var path = this.url + '/itemList';
      var body: Object = {
        'storeId': this.storeId,
        'orderkey': orderkey,
        'itemKey': itemKey,
        'prodName': item['prodName'],
        'className': item['className'],
        'specName': item['specName'],
        'quan': item['quan'],
        'price': item['price'],
        'identity': this.userId
      };
      alert(JSON.stringify(body));
      this.fetchURL('post', path, body)
        .then(data => {
          this.fetchURL('get', this.url + '/cart/count/' + this.userId, {})
            .then(res => {
              var data = res[0];
              var body: Object = {
                'storeId': this.storeId,
                'orderkey': orderkey,
                'identity': this.userId,
                'shopName': this.shopName,
                'mealStyle': this.mealStyle
              };
              if (data['count(*)'] == 0) {
                var path = this.url + '/cart';
                this.fetchURL('post', path, body)
                  .then(res => { }).catch(e => { console.log('httpClient_error', e); });
              } else {
                var path = this.url + '/cart/' + this.userId + '/' + this.oldKey;
                this.fetchURL('patch', path, body)
                  .then(res => { }).catch(e => { console.log('httpClient_error', e); });
              }
            }).catch(e => { });
        });
    });
  }

  //========================================================================================

  checkDetail() {
    console.log('checkDetail');
    this.presentLoading(3000);
    this.getCart();
    this.goToCheckOut();//this.updateDatetime();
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

  openCartDetail(storeId) {
    if (this.openDetail) {
      if (this.openDetail == storeId) {
        this.openDetail = false;
      } else {
        this.openDetail = storeId;
      }
    } else {
      this.openDetail = storeId;
    }
  }
  cartAddQuan(item, quan, i) {
    console.log(this.cart_itemId, item, i);
    quan++;
    this.cart_itemId[i]['quan'] = quan;
    if (this.cart_itemId[i]['itemKey']) {
      this.setDB_itemQuan('patch', this.cart_itemId[i]['itemKey'], quan, i);
    }
    var total = item['price'] * item['quan'];
    this.cartTotal = this.cartTotal + item['price'];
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
      }
      this.cart_itemId.splice(i, 1);
      //delete this.cart_itemId[i];
      console.log(this.cart_itemId, Boolean(this.cart_itemId));
    }
    if (this.cart_itemId) {
      if (this.cart_itemId.length) { } else { this.presentCart(); }
    } else { this.presentCart(); }
    var total = item['price'] * item['quan'];
    this.cartTotal = this.cartTotal - item['price'];
  }

  //========================================================================================

  //========================================================================================

  async clear() {
    const alert = await this.alertController.create({
      header: '確定清空購物車？',
      buttons: [
        {
          text: '取消', role: 'cancel', cssClass: 'secondary', handler: () => { console.log('取消'); }
        }, {
          text: '清空', cssClass: 'secondary', handler: () => {

            var path = this.url + '/itemList/order/' + this.storeId + '/' + this.orderkey;
            var headers = { 'Content-Type': 'application/x-www-form-urlencoded', 'charset': 'utf-8' };
            this.fetchURL('delete', path, {})
              .then(data => {
                this.fetchURL('delete', this.url + '/cart/' + this.userId + '/' + this.orderkey, {})
                  .then(res => {
                    this.cartTotal = 0;
                    this.presentCart();
                    this.getCart();
                    this.changeRef.detectChanges();
                  }).catch(e => { });
              }).catch(e => { });
            //this.sumUpTotal();
            //this.presentCart();
            console.log('刪除,關掉cart');

          }
        }
      ]
    });
    await alert.present();
  }

  goToCartList() {
    this.router.navigateByUrl('/tabs/(cartList:cartList)');
  }
  goToShopList() {
    this.multipleCard = false;
    if (this.shopInfoCard) { this.shopInfoCard = false; }
    this.router.navigateByUrl('/tabs/(shopList:shopList)');
  }
  goToOrderList() {
    this.router.navigateByUrl('/tabs/(orderList:orderList)');
  }
  goToMenu(storeId) {
    console.log('goToMenu', storeId);
    this.router.navigateByUrl('/showMenu/' + storeId);
  }
  goToCheckOut() {
    console.log('goToCheckOut');
    this.router.navigateByUrl('/checkOut');
    this.cartCard = false;
    this.navStorage.setItem('nowUser', {
      storeId: this.storeId,
      nowUser: this.userId,
      lastPage: 'showMenu',
      status: 'logged_in',
      identity: 'client',
      shopName: this.shopName
    });
  }


  async goToLogin() {
    const alert = await this.alertController.create({
      header: '訂購前需登入',//message: msg, subHeader: msg,
      buttons: [
        {
          text: '繼續瀏覽', role: 'cancel', cssClass: 'secondary', handler: () => { console.log('取消'); }
        }, {
          text: '前往登入', handler: data => {
            this.navStorage.setItem('nowUser', {
              nowUser: this.userId,
              storeId: this.storeId,
              shopName: this.shopName,
              lastPage: 'showMenu',
              status: 'logout',
              identity: 'client'
            });
            this.router.navigateByUrl('/clientLogin');
          }
        }
      ]
    });
    await alert.present();
  }

  ionBackdropTap(e) {
    this.cartCard = false;
    this.addToCart = false;
    this.multipleCard = false;
    // this.tableCard = false;
    this.shopInfoCard = false;
    e.target.style.background = '#000';
    //console.log(e, e.target.style.background);
  }

  async presentLoading(sec) {
    const loading = await this.loading.create({
      cssClass: 'my-custom-class',
      translucent: true,
      //message: '更新中......',
      duration: sec
    });
    await loading.present();
    const { role, data } = await loading.onDidDismiss();
  }
  async presentToast(message) {
    const toast = await this.toastController.create({
      position: 'middle',  //default:"bottom" | "middle" | "top"
      message: message,
      duration: 2000,
      cssClass: 'toastBlack',
    });
    toast.present();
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
}
/*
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
    //alert('updateDatetime＿cart＿'+ this.cart);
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
    if (parseInt(moment(day + 'T' + time).format('YYYYMMDDHHmmss')) <= parseInt(nowTime)) {
      if (this.showDate != '立即出餐') {
        this.presentToast('updateDatetime,時間已過，更改為「立即出餐」');
      }
      this.showDate = '立即出餐';
      this.setDateTime(nowTime);
      //this.initData();
    } else {
      var updateDay = moment(day + 'T' + time);
      this.showDate = updateDay.format('MM') + '月' + updateDay.format('DD') + '日 ,' + updateDay.format('HH') + ':' + updateDay.format('mm');
      console.log('updateDatetime,預訂取餐');
    }
  }
  formatDate(date: string) {
    //2021 04 27 14 11 28 //moment("2014-02-27T10:00:00");
    var newDate = date.substring(0, 4) + '-' + date.substring(4, 6) + '-' + date.substring(6, 8) + 'T' + date.substring(8, 10) + ':' + date.substring(10, 12) + ':' + date.substring(12);
    return newDate;
  }


  setDateTime(nowDate) {
    console.log('setDateTime', nowDate);
    var dateTime = this.formatDate(nowDate);
    console.log(this.cartTotal, 'cart', this.cart);

    var body: Object = {
      'storeId': this.storeId,
      'orderkey': this.orderkey,
      'identity': this.userId,
      'date': moment(dateTime).format('YYYY-MM-DD'),
      'date_': moment(dateTime).format('YYYY-MM-DD'),
      'time': moment(dateTime).format('HH:mm:ss'),
      'shopName': this.shopName,
      'mealStyle': this.mealStyle
    };
    console.log(body);
    if (this.cart) {
      var path = this.url + '/cart/' + this.userId + '/' + this.orderkey;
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
  }*/