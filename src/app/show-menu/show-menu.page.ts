import { environment } from '../../environments/environment';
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
import { Platform } from '@ionic/angular';
import { CheckService } from '../check.service'

import * as ClipboardJS from 'clipboard/dist/clipboard.min.js';
import { InAppBrowser } from '@ionic-native/in-app-browser/ngx';
import { E } from '@angular/core/src/render3';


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
    , public check: CheckService, private iab: InAppBrowser
    //,private admob: AdMob
  ) { }

  objectValues = Object.values;
  objectKeys = Object.keys;

  // orderByTime(prop: object) {
  //   var spec: any[] = Object.values(prop).sort(function (one, two) {
  //     return parseInt(moment(one['createTime']).format('YYYYMMDDHHmmss')) - parseInt(moment(two['createTime']).format('YYYYMMDDHHmmss'));
  //   });
  //   return spec;
  // }
  orderByTime(prop: object) {//console.log(prop)
    var spec: any[] = Object.values(prop).sort(function (one, two) {
      //return parseInt(moment(one['createTime']).format('YYYYMMDDHHmmss')) - parseInt(moment(two['createTime']).format('YYYYMMDDHHmmss'));
      if (one['slot'] == two['slot']) {
        if (one['createTime'] == two['createTime']) {
          return one['prodName'] > two['prodName'] ? 1 : -1;
        }
        return one['createTime'] > two['createTime'] ? 1 : -1;
      }
      return parseInt(one['slot']) > parseInt(two['slot']) ? 1 : -1;
    });
    return spec;
  }
  stringSplit(str: string) {
    return str.split('\n');
  }
  substr(prop, start, end) {
    return prop.substring(start, end);
  }
  orderByCreatTime(prop) {
    var spec: any[] = Object.values(prop).sort(function (one, two) {
      return one['createOrderTime'] > two['createOrderTime'] ? 1 : -1;
    });
    return spec;
  }
  formatBusinessDay(businessDay) {
    const daysOfWeek = ['週一', '週二', '週三', '週四', '週五', '週六', '週日'];
    let msg = '';
    for (const day of businessDay) {
      const dayIndex = parseInt(day);
      if (dayIndex >= 1 && dayIndex <= 7) {
        msg += daysOfWeek[dayIndex - 1] + ' ';
      }
    }
    return msg.trim();
  }
  url = environment.apiUrl;
  //==========================
  storeId: string;
  userId: string;
  status;
  identity;
  shopName;
  showDate = '立即出餐';
  mealStyle = '外送';
  isClosed = false;
  nowUser;
  onlineStore
  //==========================
  menuType = 'photoG';//'list';//'grid';//photoG
  menuClass = {};
  DB_menuList;
  menuList = {};
  grid_menu = {};

  className: string;
  prodName: string;
  showBrand = false;
  picture = {};
  //===========addToCart===============
  item_specify = {};
  specifyList = {};
  speClassList = {}
  prod_speClass = {};
  prod_specify = {}

  addToCart = false;
  quan = 1;
  price = 0;
  bag = [];
  required = false;
  itemRemark;
  //==========================
  //===========card===========

  cartCard = false;

  cart;
  cart_itemId = {};
  cart_length = 0;
  cartTotal = 0;

  orderkey;
  oldKey;
  //==========================
  shopUrl
  shareCard = false;
  //==========================
  multipleCard;
  cartList;

  nextButton = '立即結帳';
  openDetail;
  //==========================
  storeRandom;
  version = '002';
  Boolean = Boolean;
  barBtn = '';


  ngOnInit() {
  }

  doRefresh(event) {
    this.getDB_menu();
    this.getCart();
    setTimeout(() => {
      event.target.complete();
    }, 2000);
  }
  clearData() {
    this.navStorage.remove('nowUser');
    // this.navStorage.remove('cart');
    // this.navStorage.remove('itemList');
  }
  logout() {
    this.navStorage.remove('nowUser');
    // this.navStorage.remove('cart');
    // this.navStorage.remove('itemList');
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
    //console.log('storeRandom', this.storeRandom, Boolean(this.storeRandom));
    //console.log('storeId', this.storeId, Boolean(this.storeId));
    //console.log('userId', this.userId);
    //  if(this.storeId=='x01f5l4t'){ }else{ }
    if (window.location.protocol == 'http:') { window.location.protocol = "https:"; } else { }

    if (!this.storeId) {
      this.storeRandom = this.storeId;
    }
    this.platform.ready().then(() => {
      /*   this.storeId = 'store111';
     this.userId = 'q8on8nl8';
     this.getCart();
     this.getDB_menu();
     this.getShopInfo().then(shopInfo => {
       this.shopInfo = shopInfo[0]; this.shopInfoCard = false;
       // console.log(this.shopInfo['dist']);
     });
    */
      this.check.checkLogin().then(data => {//alert('then' + data + '__' + this.userId);
        this.userId = data;
        this.checkShopInfo().then(data => { });
        // this.getShopInfo().then(shopInfo => { //console.log(shopInfo);
        //   this.shopInfo = shopInfo[0]; this.shopInfoCard = false;
        // });
        this.navStorage.setItem('nowUser', {
          storeId: this.storeId,
          nowUser: this.userId,
          lastPage: 'showMenu',
          status: 'logged_in',
          identity: 'client'//,shopName: this.shopName
        });
        this.getCart();
        this.getDB_menu();
        this.checkShopInfo().then(data => { console.log(this.showBrand) });
        this.getShopInfo().then(shopInfo => {
          this.shopInfo = shopInfo[0]; this.shopInfoCard = false;
          var path = this.url + '/shopInfo/onlineStore';
          this.fetchURL('get', path, {})
            .then(res => {
              console.log(res);
              this.onlineStore = res[0]['count(*)'];
            }).catch(e => { console.log(e); });

          this.presentShopInfo();
          console.log(this.shopInfo);
        });
      }).catch(data => {//alert('checkLogin_error__' + data + '__');
        this.userId = data;//'5udihppm';//
        this.navStorage.setItem('nowUser', {
          storeId: this.storeId,
          nowUser: this.userId,
          lastPage: 'showMenu',
          status: 'logged_in',
          identity: 'client'//,shopName: this.shopName
        });
        this.register();
        this.getCart();
        this.getDB_menu();
        this.checkShopInfo().then(data => { console.log(this.showBrand) });
        this.getShopInfo().then(shopInfo => {
          this.shopInfo = shopInfo[0]; this.shopInfoCard = false;
          var path = this.url + '/shopInfo/onlineStore';
          this.fetchURL('get', path, {})
            .then(res => {
              console.log(res);
              this.onlineStore = res[0]['count(*)'];
            }).catch(e => { console.log(e); });
          if (this.isClosed) { this.presentClosed(); }
          this.presentShopInfo();
          console.log(this.shopInfo);
        });
      });
    });
  }

  async changeView() {//type) {
    // this.menuType = type;
    // if (this.menuType == 'grid') {
    //   this.menuType = 'list';
    // } else if (this.menuType == 'list') {
    //   this.menuType = 'photoG';
    // } else {
    //   this.menuType = 'grid';
    // }
    const actionSheet = await this.actionSheetController.create({
      header: '切換模式？',
      cssClass: 'changeViewSheet',
      buttons: [
        {
          text: '快速模式', handler: () => {
            if (this.picture) {
              this.menuType = 'list';
            } else {
              this.menuType = 'grid';
            }
          }
        }, /*icon: prodStatusIcon*/
        // { text: '編輯模式', handler: () => { this.menuType = 'list'; } },
        { text: '圖片模式', handler: () => { this.menuType = 'photoG'; } }
      ]
    });
    await actionSheet.present();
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
          .then(res => {//this.presentToast('註冊成功');
          }).catch(e => { });
      }).catch(e => { });
  }
  downloadApp() {
    this.iab.create('https://apps.apple.com/tw/app/%E5%BF%AB%E9%80%9F%E9%BB%9E%E9%A4%90/id1590713181');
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
      var characters = "0123456789abcdefghijklmnopqrstuvwxyz+-_"
      var passwordlength = 16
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

  getCart() {//console.log('getCart_', this.orderkey);
    return new Promise<void>((resolve, reject) => {
      var path = this.url + '/cart/count/' + this.userId;
      //console.log('getCart_' + '/cart/count/' + this.userId);
      this.fetchURL('get', path, {})
        .then(count => {
          //console.log('getCart/cart/count/' + this.userId + '__' + JSON.stringify(data));
          //console.log(data[0]['count(*)'], Boolean(data[0]['count(*)']));
          if (count[0]['count(*)']) {
            var path = this.url + '/cart/' + this.userId;
            this.fetchURL('get', path, {})
              .then(data => {
                console.log(data);//console.log(Object.values(data)[0]['storeId'], Object.values(data)[0]['orderkey'])
                if (Object.values(data)[0]['storeId'] == this.storeId) {
                  for (let i = 0; i < Object.values(data).length; i++) {
                    const DBcart_shopItem = data[i];
                    if (DBcart_shopItem['storeId'] == this.storeId) {
                      this.orderkey = DBcart_shopItem['orderkey'];
                      this.cart = DBcart_shopItem;
                    }
                  }
                  this.getItemList();
                  resolve();
                } else {
                  this.presentToast('你已選擇不同餐廳，購物車將被清空');
                  this.clearDB(Object.values(data)[0]['storeId'], Object.values(data)[0]['orderkey'])
                  this.cart = undefined;
                  this.cart_itemId = undefined;
                  this.cartTotal = 0;
                  this.orderkey = undefined;
                  resolve();
                }
              }).catch(e => { });
          } else {
            this.cart = undefined;
            this.cart_itemId = undefined;
            this.cartTotal = 0;
            resolve();
            //this.checkOrderkey().then(orderkey => { this.orderkey = orderkey; });
          }
        }).catch(e => { });
    });
  }

  getItemList() {
    var path = this.url + '/itemList/order/' + this.storeId + '/' + this.orderkey;
    this.fetchURL('get', path, {})
      .then(data => {
        console.log(data);
        for (const key in data) {
          const item = data[key];
          this.cart_itemId[item['itemKey']] = item;
        }
        this.sumUpTotal();
      }).catch(e => { });
  }

  sumUpTotal() {//console.log('sumUpTotal');
    var cartTotal = 0;
    this.cartTotal = 0;
    for (const key in this.cart_itemId) {
      const itemId = this.cart_itemId[key];
      if (itemId['price'] > 0) {
        cartTotal = itemId['price'] * itemId['quan'];
      } else {
        cartTotal = 0;
      }
      this.cartTotal += cartTotal;
    }
    console.log('sumUpTotal', this.cartTotal);
  }
  //========================================================================================
  classList = {};
  async getDB_menu() {
    this.loading.create({ message: '取得菜單中...' }).then((response) => {
      response.present();
      var path = this.url + '/menuList/showMenu/' + this.storeId;
      this.fetchURL('get', path, {})
        .then(data => {
          console.log(data);
          this.DB_menuList = data;
          this.fetchURL('get', this.url + '/menuClass/' + this.storeId, {})
            .then(res => {//console.log(res);
              this.orderByTime(res).forEach(item => { this.menuClass[item['className']] = item; this.classList[item['className']] = item; });
              for (let prod of this.DB_menuList) {//this.wait(prod, className); // wait(prod, className) {    if (prod['className'] == className) {      this.menuList[prod['prodName']] = prod;    }    this.getProdDetail(prod['prodName']); }
                if (this.grid_menu[prod['className']]) { } else { this.grid_menu[prod['className']] = {}; }
                this.grid_menu[prod['className']][prod['prodName']] = prod;
                this.menuList[prod['prodName']] = prod;
              }
              for (const key in this.classList) {
                const item = this.classList[key];// console.log(item);
                if (this.grid_menu[item['className']]) { } else { delete this.classList[item['className']] }
              }
              let firstClass = this.orderByTime(this.classList)[0]['className'];
              this.showList(firstClass).then(v => {
                this.loading.dismiss();//.then(() => { this.presentToast('圖片載入失敗，請重新整理') });//.then(res => { console.log(res); })
                this.changeRef.detectChanges();
                console.log('showList');
              })
            }).catch(e => {
              //this.loading.dismiss().then(() => { 
              this.presentToast('網路不穩請重新嘗試'); //});//.then(res => { console.log(res); })
            });
        }).catch(e => {
          this.loading.dismiss().catch(() => { this.presentToast('網路不穩請重新嘗試') });//.then(res => { console.log(res); })
        });
    });


    this.getPic();
  }

  getPic() {
    return new Promise<void>((resolve, reject) => {
      this.fetchURL('get', this.url + '/menuList/checkstorePic/' + this.storeId, {})
        .then(data => {//console.log(data);
          this.toastController.create({
            position: 'bottom',
            message: '正在載入圖片....',
            cssClass: 'toastBlack_sm'
          }).then((toast) => {
            toast.present();
            for (const key in data) {
              const idList = data[key]['prodId']; //console.log(idList);
              this.fetchURL('get', this.url + '/menuList/foundOnePic/' + this.storeId + '/' + idList, {})
                .then(data => {
                  this.picture[idList] = data[0]['picture'];
                  this.changeRef.detectChanges();
                  //console.log(data);
                }).catch(e => { });
            }
            resolve();
            toast.dismiss();//.then(() => console.log('getPic_then_toast.dismiss'));
          });
        }).catch(e => {
          console.log(e);
          this.picture = false;
          this.menuType = 'grid';
          //console.log(JSON.stringify(e));
          reject();
        });
    });
  }
  presentAddToCart(item) {
    if (this.cartCard) { this.cartCard = false; }
    if (this.cardType) {
      this.cardType = '';
    } else {
      this.required = false;
      if (item) {
        this.className = item['className'];
        this.prodName = item['prodName'];
        var hasSpeClass = Boolean(this.prod_speClass[item['prodName']]);
        var checkPrice = Object.values(this.prod_specify[item['prodName']]).length;
        if (this.addToCart) {
          console.log('關掉addTo');
          this.quan = 1;
          this.addToCart = false;
        } else {
          // if (hasSpeClass) {
          //   this.openAddToCart(item);
          // } else {
          // if (checkPrice >= 2) {
          this.openAddToCart(item);
          // } else {
          //   this.addToBag(Object.values(this.prod_specify[this.prodName])[0]);
          //   this.bagConfirm();
          // }
          // }
        }
        if (this.orderList[this.prodName]) {
          console.log(this.orderList)
        } else {
          this.getOrder();
        }
      } else {
        this.bag = [];
        this.addToCart = false;
        this.quan = 1;
      }
    }
  }
  orderList = {};
  getOrder() {
    this.fetchURL('get', this.url + '/orderList/menu/' + this.storeId, {})
      .then(orderList => {
        // console.log(orderList);
        for (const key in orderList) {
          const orderItem = orderList[key];
          let orderKey = orderItem['orderKey'];
          let name = '';
          if (orderItem['name']) {
            if (orderItem['name'] == '現場顧客') {
              name = '現ＯＯＯ';
            } else {
              for (let i = 0; i < orderItem['name'].length; i++) {
                if (i == 0) {
                  name += (orderItem['name']).substring(0, 1);
                } else {
                  name += 'Ｏ';
                }
              }
            }
          }
          // console.log(orderItem);
          let createOrderTime = orderItem['createOrderTime'];
          this.fetchURL('get', this.url + '/itemList/menuList/' + this.storeId + '/' + orderKey, {})
            .then(itemList => {
              // console.log(itemList);
              for (const key in itemList) {
                const item = itemList[key];
                if (this.orderList[item['prodName']]) { } else { this.orderList[item['prodName']] = []; }
                if (this.orderList[item['prodName']][orderKey]) { } else { this.orderList[item['prodName']][orderKey] = {}; }
                // console.log(this.orderList);
                this.orderList[item['prodName']][orderKey] = {
                  'name': name,
                  'createOrderTime': createOrderTime,
                  "quan": item['quan']
                };
                // this.orderList[item['prodName']].push({
                //   'name': name,
                //   'createOrderTime': createOrderTime,
                //   "quan": item['quan']
                // });
                // console.log(this.orderList)
              }
            })
        }
      })
  }
  //========================================================================================

  presentCart() {
    if (this.addToCart || this.cardType || this.shareCard) {//這個開著就先關掉
      this.addToCart = false;
      this.cardType = '';
      this.shareCard = false;
    } else {
      if (this.cartCard) {
        this.cartCard = false;
        console.log('關掉cart');
      } else {
        //this.presentToast(Boolean(this.cart_itemId));
        if (this.cart_itemId) {
          //check_alert('cart_itemId' + JSON.stringify(this.cart_itemId) + '__' + Boolean(this.cart_itemId.length));
          if (Object.values(this.cart_itemId).length) {//[] true
            // if (this.cart_itemId.length) {// 0 false  [], [0, 1], undefined, this.cart_itemId.length
            // if (this.presentCartReady) {
            this.cartCard = true;
            //this.getCart();
            console.log('打開cart');
            // } else { this.presentToast('請嘗試重新整理'); }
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


  getProdDetail() {//console.log('getProdDetail');
    this.get_specifyList().then(async (specify) => {
      await Promise.all([this.get_speClassList(), this.get_prod_speClass(), this.get_prod_specify()])
        .then(([speClass, prodClass, prodSpec]) => {
          this.changeRef.detectChanges();
          // // console.log(this.grid_menu);
          // let prodList={},show={};
          // for (const key in this.grid_menu) {
          //   const classItem = this.grid_menu[key];
          //   // console.log(key,classItem)
          //   if(show[key]){}else{show[key]={}}
          //   for (const prod in classItem) {
          //     if(show[key][prod]){}else{show[key][prod]={}}
          //     // console.log(prod)
          //     // console.log(this.prod_specify[prod]);

          //     // for (const keyss in this.prod_specify[prod]) {
          //         const item = Object.values(this.prod_specify[prod])[0];
          //         // console.log(item)
          //         // if(prod==item['prodName']){
          //         //   show[key][prod]={[item['specName']]:item['price']};
          //         // }
          //         show[key][item['prodName']]={[item['specName']]:item['price']};
          //         prodList[item['prodName']]={[item['specName']]:item['price']};
          //     // }
          //   }
          // }
          // let st=[];
          // console.log(prodList);
          // console.log(show);
          // // console.log(this.prod_specify)
          // for (const className in show){
          //   console.log(className);
          //   for (const prod in show[className]){
          //       for (const item in show[className][prod]){
          //     console.log(prod,item,'$',show[className][prod][item]);
          //       }
          //   }
          // }
          // console.log(st);
          //console.log('then__', specify, speClass, prodClass, prodSpec);
        }).catch(e => {
          this.changeRef.detectChanges();
        });
    });    //console.log('done');
  }

  get_specifyList() {
    return new Promise<void>((resolve, reject) => {
      // if (Object.values(this.specifyList).length == 0) { } else { resolve(); }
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
    });
  }
  get_speClassList() {
    return new Promise<void>((resolve, reject) => {
      this.fetchURL('get', this.url + '/speClassList/' + this.storeId, {})//this.fetchURL('get', this.url + '/speClassList/' + this.storeId + '/' + prodName, {})
        .then(data => {//0: {speClass: "aa11", specType: "選填", createTime: "2021-04-20T07:08:08.000Z"}
          for (const key in data) {
            const spec = data[key];
            if (this.speClassList[spec['prodName']]) { } else { this.speClassList[spec['prodName']] = {}; }
            this.speClassList[spec['prodName']][spec['speClass']] = spec;
          }
          resolve();//console.log('speClassList', this.speClassList);
        }).catch(e => {
          resolve();
          this.speClassList = false;
          console.log('httpClient_error', e);
        });
    });
  }
  get_prod_speClass() {//console.log('get_prod_speClass');
    return new Promise<object | void>((resolve, reject) => {
      this.fetchURL('get', this.url + '/prod_speClass/' + this.storeId, {})//this.fetchURL('get', this.url + '/prod_speClass/' + this.storeId + '/' + prodName, {})
        .then(res => {        //0: {specName: "a1", speClass: "aa11"}
          //var prod_speClass = {};
          for (const key in res) {
            const item = res[key];
            //console.log(item);
            if (this.specifyList.hasOwnProperty(item['specName'])) {
              item['createTime'] = this.specifyList[item['specName']]['createTime'];
              item['slot'] = this.specifyList[item['specName']]['slot'];
              if (this.prod_speClass[item['prodName']]) { } else { this.prod_speClass[item['prodName']] = {}; }
              if (this.prod_speClass[item['prodName']][item['speClass']]) { } else { this.prod_speClass[item['prodName']][item['speClass']] = {}; }
              if (this.prod_speClass[item['prodName']][item['speClass']][item['specName']]) { } else { this.prod_speClass[item['prodName']][item['speClass']][item['specName']] = {}; }
              this.prod_speClass[item['prodName']][item['speClass']][item['specName']] = item;
            } else {
              //   this.fetchURL('delete', this.url + '/prod_speClass/' + this.storeId + '/' + item['specName'], {})
              //     .then(e => { });
            }
            //this.prod_speClass[item['prodName']][item['speClass']][item['specName']]['createTime'] = this.specifyList[item['specName']]['createTime'];
            //this.prod_speClass[item['prodName']][item['prodName']] = prod_speClass;
          }//this.prod_speClass[prodName] = prod_speClass;
          console.log('prod_speClass', this.prod_speClass);
          resolve(res);
        }).catch(e => {
          this.prod_speClass = false;
          resolve();
          console.log('httpClient_error', e);
        });
    });
  }
  get_prod_specify() {
    return new Promise<object | void>((resolve, reject) => {
      this.fetchURL('get', this.url + '/prod_specify/' + this.storeId, {})//this.fetchURL('get', this.url + '/prod_specify/' + this.storeId + '/' + prodName, {})
        .then(res => {
          Object.values(res).forEach(spec => {
            if (this.prod_specify[spec['prodName']]) { } else { this.prod_specify[spec['prodName']] = {}; }
            this.prod_specify[spec['prodName']][spec['specName']] = spec;
          });
          // var prod_specify = {};
          // for (const key in res) {
          //   const spec = res[key];
          //   prod_specify[spec['specName']] = spec;
          // }
          // this.prod_specify[prodName] = prod_specify;
          resolve();
        }).catch(e => { });
    });
  }



  //========================================================================================

  cardType = '';

  shopInfo = false;
  shopInfoCard = false;
  deliveryCard = false;
  discountCard = false;
  newProdCard = false;

  showDeli;
  showDisc;
  fee;
  getFee() {
    var path = this.url + '/fee/' + this.storeId;
    this.fetchURL('get', path, {})
      .then(res => {//console.log(res);
        this.fee = {};
        var setDeli = ''; var setDisc = '';
        for (const key in res) {
          const item = res[key];
          if (item['feeKey'] == 'freeShipping') {
            setDeli = item['freeShippingConditions'];
            this.fee['freeShipping'] = item['fee'];
          }
          if (item['feeKey'] == 'deliveryFee') {
            this.fee['deliveryFee'] = item['fee'];
          }
          if (item['feeKey'] == 'discount') {
            setDisc = item['freeShippingConditions'];
          }
        }
        // console.log(Boolean(setDeli));
        if (setDeli) { this.showDeli = setDeli.split('\n'); } else { this.showDeli = setDeli; }
        if (setDisc) { this.showDisc = setDisc.split('\n'); } else { this.showDisc = setDisc; }
        // console.log(typeof (this.showDeli), this.showDeli)

      }).catch(e => { console.log('httpClient_error', e); });
  }

  presentDeliver() {
    this.cardType = 'deliveryCard';
    if (this.addToCart || this.cartCard) {
      this.addToCart = false;
      this.cartCard = false;
    } else {
      if (this.shopInfoCard) {
        this.shopInfoCard = false;
      }
      if (this.deliveryCard) {
        this.deliveryCard = false;
        this.cardType = '';
      } else {
        this.deliveryCard = true;
        if (this.shopInfoCard) {
          this.shopInfoCard = false;
        }
      }
    }
  }
  presentDiscount() {
    this.getFee();
    this.cardType = 'discountCard';
    if (this.addToCart || this.cartCard) {
      this.addToCart = false;
      this.cartCard = false;
    } else {
      if (this.shopInfoCard) {
        this.shopInfoCard = false;
      }
      if (this.discountCard) {
        this.discountCard = false;
        this.cardType = '';
      } else {
        if (this.shopInfoCard) {
          this.shopInfoCard = false;
        }
        if (this.shopInfo) { } else {

        }
        this.discountCard = true;
      }
    }
  }
  presentNewProd() {
    this.cardType = 'newProdCard';
    if (this.addToCart || this.cartCard) {
      this.addToCart = false;
      this.cartCard = false;
    } else {
      if (this.newProdCard) {
        this.newProdCard = false;
        this.cardType = '';
      } else {
        if (this.shopInfo) { } else {

        }
        this.newProdCard = true;
      }
    }
  }
  async presentClosed() {
    function substring(prop, n) {
      return prop.substring(0, n);
    }
    this.shopInfo['businessDay'].includes(moment().format('E'))
    let msg = '', headermsg = '';//console.log(Boolean(msg))
    if (this.shopInfo['businessDay']) {//console.log(Boolean(this.shopInfo['businessDay']))
      msg += `<div>`;
      const daysOfWeek = ['週一', '週二', '週三', '週四', '週五', '週六', '週日'];
      for (const day of this.shopInfo['businessDay']) {
        const dayIndex = parseInt(day);
        if (dayIndex >= 1 && dayIndex <= 7) {
          msg += daysOfWeek[dayIndex - 1] + ' ';
        }
      }
      msg += `</div>`;
    } else { }
    msg += `<div>${substring(this.shopInfo['openingHours'], 5)} ~ ${substring(this.shopInfo['closingTime'], 5)}</div>`

    if (this.isClosed) { headermsg = this.shopInfo['shopName'] + '目前暫停接單' } else { headermsg = this.shopInfo['shopName'] + '目前沒有營業' }
    const alert = await this.alertController.create({
      header: headermsg,
      message: msg,//message: msg, subHeader: msg,
      buttons: [
        {
          text: '瀏覽菜單', role: 'cancel', cssClass: 'secondary', handler: () => { console.log('取消'); }
        }
      ]
    });
    await alert.present();
  }
  presentShopInfo() {
    this.getFee();
    this.cardType = 'shopInfoCard';
    if (this.addToCart || this.cartCard) {
      this.addToCart = false;
      this.cartCard = false;
    } else {
      if (this.shopInfoCard) {
        this.shopInfoCard = false;
        this.cardType = '';
        this.barBtn = '';
        let now = moment().format('HH:mm:ss');
        // console.log(this.shopInfo['businessDay'].includes(moment().format('E')));
        // console.log(this.shopInfo['businessDay'], moment().format('E'));
        if (this.shopInfo['businessDay'].includes(moment().format('E'))) {
          // console.log('now', now);
          // console.log(this.shopInfo['openingHours'], now, this.shopInfo['closingTime'])
          // console.log(this.shopInfo['openingHours'] < now, now < this.shopInfo['closingTime'])
          // console.log(this.shopInfo['openingHours'], this.shopInfo['closingTime']);
          if (this.shopInfo['openingHours'] < this.shopInfo['closingTime']) {
            // console.log(this.shopInfo['openingHours'], this.shopInfo['openingHours'] < now, now)
            if (this.shopInfo['openingHours'] < now && now < this.shopInfo['closingTime']) {
            } else {
              this.presentClosed();
            }
          } else if (this.shopInfo['openingHours'] == this.shopInfo['closingTime']) {
            this.presentClosed();
          } else {
            // console.log("now < this.shopInfo['closingTime']",now < this.shopInfo['closingTime'])
            // 15:00 - 02:00
            // console.log(now, now > this.shopInfo['closingTime'], this.shopInfo['closingTime'])
            if (now > this.shopInfo['openingHours']) {
            } else {
              if (now > this.shopInfo['closingTime']) {
                this.presentClosed();
              } else {
              }
            }
          }
        } else {
          this.presentClosed();
        }
        // if (this.shopInfo['openingHours'] < now && now < this.shopInfo['closingTime']) {
        // }else{
        //   this.presentClosed();
        // }
        // console.log(this.shopInfo['openingHours'], '21:00:00', this.shopInfo['closingTime'])
        // console.log(this.shopInfo['openingHours'] < '21:00:00' && '21:00:00' < this.shopInfo['closingTime'])
        // if()
        // this.presentClosed();
      } else {
        if (this.shopInfo) { } else {
          this.getShopInfo().then(shopInfo => {
            this.shopInfo = shopInfo[0]; console.log(shopInfo[0]);
          });
        }
        this.shopInfoCard = true;
        this.barBtn = '聯繫';

      }
    }

  }

  presentShareCard() {
    if (this.shopName) {
      this.shopUrl = "https://www.freeshops.co/cs/" + this.storeId;
      if (this.shareCard) {
        this.shareCard = false;
        console.log('關掉cart');
      } else {
        this.shareCard = true;
        console.log('打開cart');
      }
    } else {
      this.getShopInfo().then(shopInfo => {
        this.shopName = shopInfo[0]['shopName'];
        //this.storeUrl = "http://www.freeshops.co/";
        this.shopUrl = "https://www.freeshops.co/cs/" + this.storeId;
        if (this.shareCard) {
          this.shareCard = false;
          console.log('關掉cart');
        } else {
          this.shareCard = true;
          console.log('打開cart');
        }
      });
    }
  }

  copy() {
    var clipboard = new ClipboardJS('.btn');
    this.presentToast('成功複製');
  }


  checkShopInfo() {
    return new Promise<object>((resolve, reject) => {
      this.fetchURL('get', this.url + '/shopInfo/showInbrand/' + this.storeId, {})
        .then(res => {
          console.log(res);
          this.showBrand = res[0]['showInBrand'];
          this.shopName = res[0]['shopName'];
          // if (res[0]['shopType'] == 'fresh') { this.menuType = 'list' }
          resolve(res);
        }).catch(e => { });
    });
  }

  getShopInfo() {
    return new Promise<object>((resolve, reject) => {
      var path = this.url + '/shopInfo/2/' + this.storeId;
      this.fetchURL('get', path, {})
        .then(res => {
          //console.log(res);
          this.shopName = res[0]['shopName'];
          this.isClosed = res[0]['isClosed'];
          // this.shopInfo=res[0];
          // if (res[0]['shopType'] == 'fresh') { this.menuType = 'list' }
          resolve(res);
        }).catch(e => { });
    });
  }
  checkClass(className) {
    this.className = className;
    console.log(className);
  }
  async showList(className) {
    return new Promise<void>(async (resolve, reject) => {
      console.log('showList_' + className);

      this.className = className;
      this.getProdDetail();

      resolve();//console.log('menuList', this.menuList);
    });
  }
  /*
  showList(className) {
    this.menuList = {};
    this.className = className;
    this.DB_menuList.forEach(prod => {
      if (prod['className'] == className) {
        this.menuList[prod['prodName']] = prod;
      }
      this.getProdDetail(prod['prodName']);
    });
  }*/

  //========================================================================================
  bagClass = ['價格'];
  openAddToCart(item) {
    this.bag['價格'] = {};
    //console.log(this.speClassList, item['prodName']);
    if (this.speClassList) {
      if (this.speClassList[item['prodName']]) {
        var speClassList = this.orderByTime(this.speClassList[item['prodName']]);
        for (const key in speClassList) {
          const speClass = speClassList[key];
          console.log(speClass, speClass['specType']); console.log(parseInt(speClass['specType']) >= 1, speClass['specType'] >= 1)
          if (speClass['specType'] == '必選' || speClass['specType'] >= 1) {
            //requiredList.push(speClass['speClass']);
            this.bag[speClass['speClass']] = {};
            this.bagClass.push(speClass['speClass']);
          }//console.log(this.bag, speClass, speClass['specType']);//, requiredList);
        }
      } else { }
    } else { }

    this.itemRemark = '';
    // if (this.prod_specify[item['prodName']]) {
    // } else {
    //   // Promise.all([this.getSpeClassList(item['prodName']), this.getProdspeClass(item['prodName']), this.getProdSpecify(item['prodName'])])
    //   //   .then(v => {
    //   //     this.loading.dismiss().then(res => { console.log(res); }).catch(e => { this.presentToast('網路不穩請重新嘗試') })
    //   //   });
    //   // //
    //   this.getProdDetail(item['prodName']);
    // }
    this.addToCart = true;
    console.log('打開addTo');

  }
  async addToBag(itemSpec) {
    console.log('itemSpec', itemSpec); console.log('bag', this.bag);
    if (itemSpec['speClass']) {
      //prod_speClass
    } else {
      //prod_specify
      itemSpec['speClass'] = '價格';
    }
    //var bagClass = Object.keys(this.bag);
    if (itemSpec.speClass != '價格' && (this.speClassList[itemSpec.prodName][itemSpec.speClass]['specQuan'] > 1)) {
      if (this.bag[itemSpec.speClass]) { } else { this.bag[itemSpec.speClass] = {}; }
      if (this.bag[itemSpec.speClass][itemSpec.specName]) {
        delete this.bag[itemSpec.speClass][itemSpec.specName];
        var requClass = this.bagClass.some(classItem => {
          //console.log(itemSpec.speClass, classItem);
          return itemSpec.speClass == classItem;
        });//console.log('requClass', requClass);
        if (requClass) { } else { delete this.bag[itemSpec.speClass]; }
      } else {
        if (Object.values(this.bag[itemSpec.speClass]).length == this.speClassList[itemSpec.prodName][itemSpec.speClass]['specQuan']) {
          this.presentToast('「' + itemSpec.speClass + '」最多可選擇' + this.speClassList[itemSpec.prodName][itemSpec.speClass]['specQuan'])
        } else {
          this.bag[itemSpec.speClass][itemSpec.specName] = itemSpec;
        }
      }
    } else {
      if (this.bag[itemSpec.speClass] && this.bag[itemSpec.speClass][itemSpec.specName]) {
        this.bag[itemSpec.speClass] = {};
        var requClass = this.bagClass.some(classItem => {
          //console.log(itemSpec.speClass, classItem);
          return itemSpec.speClass == classItem;
        });//console.log('requClass', requClass);
        if (requClass) { } else { delete this.bag[itemSpec.speClass]; }
        //delete bagClass[itemSpec.speClass];
        //console.log(bagClass);
      } else {
        this.bag[itemSpec.speClass] = {};
        this.bag[itemSpec.speClass][itemSpec.specName] = itemSpec;
        //bagClass[itemSpec.speClass] = itemSpec.speClass;
      }//console.log('bag', this.bag); 
    }
    this.checkRequired();
  }


  checkRequired() {
    var required = Object.values(this.bag).every(speClass => {
      console.log(speClass, Boolean(Object.values(speClass).length));
      return Boolean(Object.values(speClass).length);
    });//console.log(required);
    this.required = required;
  }

  bagConfirm() {
    var bagClass = Object.keys(this.bag);// console.log('bag', this.bag, 'bagClass', bagClass);
    if (this.required) {
      var cartSpec = "", cartPrice: number = 0;
      Object.values(bagClass).forEach(classItem => {//console.log('classItem',classItem);
        Object.values(this.bag[classItem]).forEach(specNameItem => {//console.log(this.bag, specNameItem, this.specifyList);
          if (cartSpec == "") {
            cartSpec += specNameItem['specName'];
          } else {
            cartSpec += '_' + specNameItem['specName'];
          }
          if (classItem == '價格') {
            cartPrice += parseInt(specNameItem['price']);
          } else {
            cartPrice += parseInt(this.specifyList[specNameItem['specName']]['price']);
          }
        });//console.log(cartSpec)
      });//console.log(this.cart_itemId);
      if (this.cart_itemId) { } else { this.cart_itemId = {}; }
      var cartQuan = 0;
      var quan: number = cartQuan + this.quan;
      var cartDetail = {
        'prodName': this.prodName,
        'className': this.className,
        'specName': cartSpec,
        'price': cartPrice,
        'quan': quan,
        'itemRemark': this.itemRemark
      };//console.log(cartDetail);
      this.sentToCart(cartDetail).then(itemKey => {
        //this.cart_itemId[itemKey] = cartDetail;
        this.presentToast('成功加到購物車');
        this.sumUpTotal();
        console.log('sentToCart_then')
      }).catch(e => {
        console.log('sentToCart_catch')
        this.sentToCart(cartDetail).then(itemKey => {
          //this.cart_itemId[itemKey] = cartDetail;


          this.sumUpTotal();
        });
      });
      this.presentAddToCart(false);
      this.itemRemark = '';
    } else {
      this.presentToast('必選未選');
    }
    //console.log(name_spec, cartSpec, cartPrice, cartQuan);
  }

  async deleteCartItem(slidingItem, item, i) {
    console.log(slidingItem, item, item['itemKey']);
    if (this.cart_itemId[item['itemKey']]) {
      this.loading.create({ message: '正在刪除...' }).then((response) => {
        response.present();
        this.setDB_itemQuan('delete', this.cart_itemId[item['itemKey']]['itemKey'], {})
          .then(res => {
            delete this.cart_itemId[item['itemKey']];//this.cart_itemId.splice(i, 1);
            let cartTotal = this.cartTotal
            this.cartTotal = cartTotal - (item['quan'] * item['price']);
            this.changeRef.detectChanges();
            if (Object.values(this.cart_itemId).length) { } else { this.presentCart(); }
            this.loading.dismiss().then(res => { /*console.log(res);*/ }).catch(e => { this.presentToast('網路不穩請重新嘗試') })
          }).catch(e => {
            this.loading.dismiss().then(res => { this.presentToast('網路不穩請重新嘗試') })
          })
      });
    } else {
      this.presentToast('請重新整理後再試');
    } console.log(this.cart_itemId);
    // let cartTotal = this.cartTotal
    // this.cartTotal = cartTotal - (item['quan'] * item['price']);
    slidingItem.close(); // <-- this is the important bit!
  }

  setDB_itemQuan(method, itemKey, quan) {
    return new Promise<object | void>((resolve, reject) => {
      // console.log('setDB_itemQuan', this.cart_itemId);
      var path = this.url + '/itemList/' + this.storeId + '/' + itemKey;
      if (method == 'patch') {
        var body: Object = { 'quan': quan }
        this.fetchURL('patch', path, body)
          .then(data => {
            // this.navStorage.getItem('itemList').then(data => {
            //   data[i]['quan'] = quan;
            //   this.navStorage.setItem('itemList', data).then(res => {
            //     console.log(JSON.stringify(res));//console.log('itemList', data);//
            //   })
            // })
            //this.presentCartReady = true;
            resolve();
          }).catch(e => { reject(); console.log('httpClient_error', e); });
      } else {
        this.fetchURL('delete', path, {})
          .then(data => {
            // this.navStorage.getItem('itemList').then(data => {
            //   var aa = []; aa = data;
            //   aa.splice(i, 1);
            //   this.navStorage.setItem('itemList', aa).then(res => {
            //     console.log(JSON.stringify(res));//console.log('itemList', data);//
            //   });
            // });
            //this.presentCartReady = true;
            this.presentToast('已刪除');
            resolve();
          }).catch(e => { reject(); console.log('httpClient_error', e); });
      }
    });
  }
  //presentCartReady = true;
  sentToCart(item) {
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
    return new Promise<string>((resolve, reject) => {
      var itemKey = moment().valueOf(); console.log(itemKey);//userIDRandom();
      this.checkOrderkey().then(orderkey => {
        this.orderkey = orderkey;
        var body: Object = {
          'prodName': item['prodName'],
          'className': item['className'],
          'specName': item['specName'],
          'quan': item['quan'],
          'price': item['price'],
          'itemRemark': item['itemRemark'],
          'storeId': this.storeId,
          'identity': this.userId,
          'orderkey': orderkey,
          'itemKey': itemKey,
        };
        this.fetchURL('post', this.url + '/itemList', body)
          .then(itemId => {//console.log(itemId);
            body["itemId"] = itemId;
            this.cart_itemId[itemKey] = body;
            this.fetchURL('get', this.url + '/cart/count/' + this.userId, {})
              .then(res => {
                var data = res[0];
                var cartbody: Object = {
                  'storeId': this.storeId,
                  'orderkey': orderkey,
                  'identity': this.userId,
                  'shopName': this.shopName,
                  'mealStyle': this.mealStyle
                };//console.log('sentToCart', cartbody);
                if (data['count(*)'] == 0) {
                  var path = this.url + '/cart';
                  this.fetchURL('post', path, cartbody)
                    .then(res => {
                      resolve(itemKey.toString());
                    }).catch(e => { console.log('httpClient_error', e); });
                } else {
                  var path = this.url + '/cart/' + this.userId + '/' + orderkey;
                  this.fetchURL('patch', path, cartbody)
                    .then(res => {
                      resolve(itemKey.toString());
                    }).catch(e => { console.log('httpClient_error', e); });
                }
              }).catch(e => { });
          }).catch(e => { reject(e); });
      });
    });

  }

  //========================================================================================
  patchQuan(quan) {
    this.quan = parseInt(quan);
  }
  patchCartQuan(cartItem, i) {
    console.log(this.cart_itemId);
    console.log(cartItem);

    //  console.log(this.cart_itemId.indexOf(cartItem['itemKey']))
    this.setDB_itemQuan('patch', cartItem['itemKey'], cartItem['quan']);
    var cartTotal = 0;
    for (const key in this.cart_itemId) {
      const item = this.cart_itemId[key];
      console.log(item);
      cartTotal += item['quan'] * item['price'];
    }
    console.log(cartTotal);

    this.cartTotal = cartTotal;
    console.log(this.cartTotal);

    //  this.fetchURL('patch',this.url+'/cart/')

  }
  checkDetail() {
    this.loading.create().then((response) => {
      response.present();
      this.getCart().then(async () => {
        if (this.cart_itemId) {
          if (Object.values(this.cart_itemId).length) {
            console.log('checkDetail');
            for (const key in this.cart_itemId) {
              const item = this.cart_itemId[key];//console.log(item['prodName'], key);
              await this.checkSelling_menu(item, key).then(() => { });
              await this.checkSelling_prod_specify(item, key)
                .then(newTotal => {
                  return new Promise<void>(async (resolve, reject) => {
                    //烏龍鮮奶茶（10升＿5分糖 ＿多冰）
                    //愛文芒果乾（1包）
                    if (item['specName'].indexOf('_') >= 0) {//(item['specName'].split('_')).length > 1) {
                      await this.checkSpecSelling_specifyList(newTotal, item, key)
                        .then(newTotals => {
                          console.log(item, newTotals);
                          if (this.cart_itemId[key]['price'] == newTotals) {
                            resolve();
                          } else {
                            this.cart_itemId[key]['price'] = newTotals;
                            var body: Object = { 'price': newTotals }
                            this.fetchURL('patch', this.url + '/itemList/' + this.storeId + '/' + item['itemKey'], body)
                              .then(data => {
                                // this.navStorage.getItem('itemList').then(data => {
                                //   data[key]['price'] = newTotals;
                                //   this.navStorage.setItem('itemList', data).then(res => {
                                //     console.log(JSON.stringify(res));
                                //   })
                                // })
                                resolve();
                              }).catch(e => { console.log('httpClient_error', e); });
                          }
                        });
                    } else {
                      if (this.cart_itemId[key]['price'] == newTotal) {
                        resolve();
                      } else {
                        this.cart_itemId[key]['price'] = newTotal;
                        var body: Object = { 'price': newTotal }
                        this.fetchURL('patch', this.url + '/itemList/' + this.storeId + '/' + item['itemKey'], body)
                          .then(data => {
                            // this.navStorage.getItem('itemList').then(data => {
                            //   data[key]['price'] = newTotal;
                            //   this.navStorage.setItem('itemList', data).then(res => {
                            //     console.log(JSON.stringify(res));
                            //   })
                            // })
                            resolve();
                          }).catch(e => { console.log('httpClient_error', e); });
                      }
                    }
                  })
                }).then(() => {
                  console.log('sumUpTotal', item['prodName']);
                  this.sumUpTotal();
                });
            }//console.log('for end')
            let hasStopSelling = Object.values(this.cart_itemId).some(cart => {//function(v,i,a){
              return (cart.hasOwnProperty('stopSelling') && cart['stopSelling'] == 1);
            });
            console.log(hasStopSelling);
            if (hasStopSelling) {
              this.presentToast('請移除已停賣商品');
              this.changeRef.detectChanges();
              if (this.cartCard) { } else { this.presentCart(); }
            } else {
              this.goToCheckOut();//this.updateDatetime();
            }
            this.loading.dismiss().then(res => { /*console.log(res);*/ }).catch(e => { this.presentToast('網路不穩請重新嘗試') })
          } else {
            this.loading.dismiss().then(res => { this.presentToast('購物車沒有商品'); }).catch(e => { this.presentToast('網路不穩請重新嘗試') })
          }
        } else {
          this.loading.dismiss().then(res => { this.presentToast('購物車沒有商品'); }).catch(e => { this.presentToast('網路不穩請重新嘗試') })
        }
      }).catch(e => {
        this.loading.dismiss().then(res => { this.presentToast('網路不穩請重新嘗試') }).catch(e => { this.presentToast('網路不穩請重新嘗試') })
      });
    }).catch(e => {
      this.loading.dismiss().then(res => { this.presentToast('網路不穩請重新嘗試') }).catch(e => { this.presentToast('網路不穩請重新嘗試') })
    });
  }
  checkSelling_menu(item, key) {//console.log(item);
    return new Promise<void>((resolve, reject) => {
      this.fetchURL('post', this.url + '/menuList/checkSelling/' + this.storeId, { prodName: item['prodName'] })
        .then(stopProd => {
          if (stopProd[0]['count(*)']) {//console.log(key);
            this.cart_itemId[key]['stopSelling'] = 1;
            this.menuList[item['prodName']]['stopSelling'] = 1;
            this.grid_menu[item['className']][item['prodName']]['stopSelling'] = 1;
            resolve();
          } else {//console.log(stopProd[0]['count(*)']);
            resolve();
          }
        });
    });
  }
  checkSelling_prod_specify(item, key) {//console.log(item);
    //console.log(this.prod_specify)
    return new Promise<number>((resolve, reject) => {
      let spec;
      if (item['specName'].indexOf('_') >= 0) {
        spec = (item['specName']).substring(0, item['specName'].indexOf('_'));
      } else {
        spec = item['specName'];
      }
      this.fetchURL('post', this.url + '/prod_specify/checkSelling/' + this.storeId,
        {
          prodName: item['prodName'],
          specName: spec
        }).then(stopProd => {
          if (stopProd[0]['count(*)']) {
            this.cart_itemId[key]['stopSelling'] = 1;
            this.prod_specify[item['prodName']][spec]['stopSelling'] = 1;
          } else {
          }
        }).then(() => {
          let newTotal = 0;
          this.fetchURL('post', this.url + '/prod_specify/prodPrice/' + this.storeId,
            {
              prodName: item['prodName'],
              specName: spec
            }).then(price => {
              newTotal = this.prod_specify[item['prodName']][spec]['price'];
              if (this.prod_specify[item['prodName']][spec]['price'] == price[0]['price']) {
              } else {
                this.prod_specify[item['prodName']][spec]['price'] = price[0]['price'];
              }
              console.log(newTotal);
              resolve(newTotal);
            });
        });
    });
  }
  checkSpecSelling_specifyList(newTotal, item, i) {//console.log(item);
    //console.log(this.specifyList)
    return new Promise<void>(async (resolve, reject) => {
      let specList = ((item['specName']).split('_')).splice(1);//console.log('specList', specList);
      for (const key in specList) {
        const specItem = specList[key];
        await this.fetchURL('post', this.url + '/specifyList/checkSelling/' + this.storeId,
          {
            specName: specItem
          }).then(stopProd => {
            console.log(stopProd); console.log(stopProd[0]['count(*)']);
            if (stopProd[0]['count(*)']) {
              console.log(key);
              this.cart_itemId[i]['stopSelling'] = 1;
              this.specifyList[specItem]['stopSelling'] = 1;
            } else {
            }
          }).then(async () => {//console.log(specItem);
            await this.fetchURL('post', this.url + '/specifyList/prodPrice/' + this.storeId,
              {
                specName: specItem
              }).then(price => {//console.log(this.cart_itemId[i]['price'], this.specifyList[specItem]['price']);
                if (this.specifyList[specItem]['price'] == price[0]['price']) {
                } else {
                  this.specifyList[specItem]['price'] = price[0]['price'];
                  // patchSpec = true;
                }
                // 600+100+0
                newTotal += price[0]['price']; console.log(price[0]['price'], '+=', newTotal)
              });
          })
      }
      resolve(newTotal);//console.log('for end', newTotal);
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
    console.log(this.cart_itemId, item, quan, item['itemKey']);
    quan++;
    this.cart_itemId[item['itemKey']]['quan'] = quan;
    if (this.cart_itemId[item['itemKey']]['itemKey']) {
      this.loading.create({ message: '取得菜單中...' }).then((response) => {
        response.present();
        this.setDB_itemQuan('patch', item['itemKey'], quan)
          .then(res => {
            this.loading.dismiss().then(res => { /*console.log(res);*/ }).catch(e => { this.presentToast('網路不穩請重新嘗試') })
          }).catch(e => {
            this.loading.dismiss().then(res => { this.presentToast('網路不穩請重新嘗試') })
          })
      });
    }
    this.cartTotal = this.cartTotal + item['price'];
  }
  cartRmQuan(item, quan, i) {
    console.log(this.cart_itemId, item, quan, item['itemKey']);
    if (quan > 1) {
      quan--;
      this.cart_itemId[item['itemKey']]['quan'] = quan;
      if (this.cart_itemId[item['itemKey']]['itemKey']) {
        this.loading.create({ message: '取得菜單中...' }).then((response) => {
          response.present();
          this.setDB_itemQuan('patch', item['itemKey'], quan)
            .then(res => {
              this.loading.dismiss().then(res => { /*console.log(res);*/ }).catch(e => { this.presentToast('網路不穩請重新嘗試') })
            }).catch(e => {
              this.loading.dismiss().then(res => { this.presentToast('網路不穩請重新嘗試') })
            })
        });
      }
    } else {
      this.loading.create({ message: '正在刪除...' }).then((response) => {
        response.present();
        if (this.cart_itemId[item['itemKey']]['itemKey']) {
          this.setDB_itemQuan('delete', this.cart_itemId[item['itemKey']]['itemKey'], {}).then(() => {
            delete this.cart_itemId[item['itemKey']]; //this.cart_itemId.splice(i, 1);
            this.changeRef.detectChanges();//console.log(this.cart_itemId, Boolean(this.cart_itemId))
            if (Object.values(this.cart_itemId).length) { } else { this.presentCart(); }
            this.loading.dismiss().then(res => { /*console.log(res);*/ }).catch(e => { this.presentToast('網路不穩請重新嘗試') })
          }).catch(e => {
            this.loading.dismiss().then(res => { this.presentToast('網路不穩請重新嘗試') })
          });
        }
      });
    }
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
            this.clearDB(this.storeId, this.orderkey);
            this.sumUpTotal();
            this.presentCart();
            console.log('刪除,關掉cart');
          }
        }
      ]
    });
    await alert.present();
  }
  clearDB(storeId, orderkey) {
    // alert(storeId + '||' + orderkey + '||' + this.storeId);
    var path = this.url + '/itemList/order/' + storeId + '/' + orderkey;
    this.fetchURL('delete', path, {})
      .then(data => { 
        this.cart_itemId = [];
        this.changeRef.detectChanges();
      }).catch(e => { });
    this.fetchURL('delete', this.url + '/cart/' + this.userId + '/' + orderkey, {})
      .then(res => {
        this.getCart();
        // this.presentToast('已刪除');
        this.cartTotal = 0;
        this.changeRef.detectChanges();
      }).catch(e => { alert(e);});
  }
  goToCartList() {
    this.router.navigateByUrl('/tabs/(cartList:cartList)');
  }
  goToShopList() {
    this.multipleCard = false;
    if (this.shopInfoCard) { this.shopInfoCard = false; }
    // this.iab.create('https://liff.line.me/1645278921-kWRPP32q/?accountId=582jhude')
    this.router.navigateByUrl('/brand');
  }
  goToOrderList() {
    this.navStorage.setItem('nowUser', {
      storeId: this.storeId,
      nowUser: this.userId,
      shopName: this.shopName,
      lastPage: 'showMenu',
      status: 'logged_in',
      identity: 'client'
    });
    this.router.navigateByUrl('/trade');
  }
  goToMenu(storeId) {
    console.log('goToMenu', storeId);
    this.router.navigateByUrl('/cs/' + storeId);
  }
  goToCheckOut() {
    console.log('goToCheckOut');
    this.router.navigateByUrl('/checkOut');
    this.cartCard = false;
    this.navStorage.setItem('nowUser', {
      storeId: this.storeId,
      nowUser: this.userId,
      shopName: this.shopName,
      lastPage: 'showMenu',
      status: 'logged_in',
      identity: 'client'
    });
  }


  async goToLogin() {
    const alert = await this.alertController.create({
      header: '商家上線',//message: msg, subHeader: msg,
      buttons: [
        {
          text: '繼續瀏覽', role: 'cancel', cssClass: 'secondary', handler: () => { console.log('取消'); }
        }, {
          text: '開始註冊', handler: data => {
            //window.open('https://lin.ee/2Qy3FEk', '_system');
            this.router.navigateByUrl('/register');
          }
        }
      ]
    });
    await alert.present();
  }

  ionBackdropTap(e) {
    this.cartCard = false;
    this.addToCart = false;

    this.shareCard = false;
    this.shopInfoCard = false;
    this.discountCard = false;
    this.deliveryCard = false;
    this.newProdCard = false;
    this.cardType = '';
    this.barBtn = '';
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
  fetchURL(method: string, path: string, body: Object) {
    var option = { headers: new HttpHeaders({ 'Content-Type': 'application/json' }) };
    var proxy = '';
    if (method == 'get') {
      return new Promise<Object>((resolve, reject) => {
        this.httpClient.get(proxy + path)//.subscribe(res => { resolve(res); }, error => { console.log('httpClient_error', error); reject(error); });
          .subscribe(res => {
            resolve(res);
          }, error => { reject(error); });
      });
    } else if (method == 'post') {
      return new Promise<Object>((resolve, reject) => {
        this.httpClient.post(proxy + path, body, option)//.subscribe(res => { resolve(res); }, error => { console.log('httpClient_error', error); reject(error); });
          .subscribe(res => {
            resolve(res);
          }, error => { reject(error); });// console.log('httpClient_error', JSON.stringify(error)); });
      });
    } else if (method == 'patch') {
      return new Promise<Object>((resolve, reject) => {
        this.httpClient.patch(proxy + path, body, option)//.subscribe(res => { resolve(res); }, error => { console.log('httpClient_error', error); reject(error); });
          .subscribe(res => {
            resolve(res);
          }, error => { reject(error); });//console.log('httpClient_error', JSON.stringify(error)); });
      });
    } else if (method == 'delete') {
      return new Promise<Object>((resolve, reject) => {
        this.httpClient.delete(proxy + path, option)//.subscribe(res => { resolve(res); }, error => { console.log('httpClient_error', error); reject(error); });
          .subscribe(res => {
            resolve(res);//clearTimeout(waitConn);
          }, error => { reject(error); });//console.log('httpClient_error', JSON.stringify(error)); });
      });
    } else { alert('method不屬於其中'); }
  }
}/*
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