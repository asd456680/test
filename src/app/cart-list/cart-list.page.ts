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
import 'rxjs/add/observable/interval';
import 'rxjs/add/operator/mergeMapTo';
import 'rxjs/add/operator/map';

import { format, resolve } from 'url';
import { rejects } from 'assert';
import { ChangeDetectorRef } from '@angular/core'
import { AngularFireAuth } from 'angularfire2/auth';

@Component({
  selector: 'app-cart-list',
  templateUrl: './cart-list.page.html',
  styleUrls: ['./cart-list.page.scss'],
})
export class CartListPage implements OnInit {

  constructor(private localNotifications: LocalNotifications,
    public alertController: AlertController, public toastController: ToastController,
    public navCtrl: NavController, private router: Router, private route: ActivatedRoute,
    public actionSheetController: ActionSheetController, private picker: PickerController,
    private navStorage: NativeStorage,
    private http: HTTP, private httpClient: HttpClient, public loading: LoadingController,
    private changeRef: ChangeDetectorRef// this.changeRef.detectChanges();
    , public afAuth: AngularFireAuth

  ) { }

  url = 'http://www.freeshops.co:3000';

  objectValues = Object.values;
  objectKeys = Object.keys;


  userId;
  storeId;
  identity;
  status;

  isChecked;
  openDetail;


  itemList = {};

  //===========card===========
  cartCard = false;

  cart = {};
  cart_length = 0;
  cartTotal = 0;

  orderkey;
  checkBoxList = {};

  //======================


  subscription;
  async ngOnInit() {
    console.log('ngOnInit');
    //this.changeRef.detectChanges();
    await this.onEnter();

    this.subscription = this.router.events.subscribe((event) => {
      if (event instanceof NavigationEnd && event.url === '/tabs/(cartList:cartList)') {
        this.onEnter();
      }
    });
  }

  async onEnter(): Promise<void> {
    console.log('onEnter');// do your on enter page stuff here
    this.navStorage.getItem('nowUser').then(
      data => {
        this.identity = data['identity'];
        this.userId = data['nowUser'];
        this.storeId = data['storeId'];
        this.status = data['status'];
        //============================================
        this.initData();
        //============================================
      }, error => {
        console.log(error);
      this.identity = 'client';
        this.userId = 'client111';
        this.storeId = 'store111';
        this.initData();
        // /* */this.router.navigateByUrl('/clientLogin'); console.log('goToLogin');
      });
  }

  initData() {
    this.getCart();
    console.log('checkBoxList', this.checkBoxList);
  }
  ionViewWillEnter() { console.log('ionViewWillEnter'); }
  ionViewDidEnter() { console.log('ionViewDidEnter'); }

  ionViewWillLeave() { console.log('ionViewWillLeave'); }
  ionViewDidLeave() { console.log('ionViewDidLeave'); }
  ngOnDestroy() { console.log('ngOnDestroy'); }
  /*

  cartAddQuan(item, quan) {
    this.presentToast('尚未開放');
  }
  cartRmQuan(item, quan) {
    this.presentToast('尚未開放');
  }       */

  getCart() {
    console.log('getCart_', this.orderkey);

    var path = this.url + '/cart/count/' + this.userId;
    this.http.get(path, {}, {})
      .then(res => {
        var data = Object.values(JSON.parse(res.data))[0];
        if (data['count(*)'] == 0) {
          this.cart = undefined;
          this.itemList = {};
          this.cartTotal = 0;
          this.orderkey = moment().valueOf();
        } else {
          var path = this.url + '/cart/' + this.userId;
          this.http.get(path, {}, {})
            .then(res => {
              var data = Object.values(JSON.parse(res.data));
              for (const key in data) {
                const cartItem = data[key];
                this.cart[cartItem['storeId']] = cartItem;
                this.orderkey = cartItem['orderkey'];
                this.getItemList(cartItem['storeId'], cartItem['orderkey']);
              }
            }).catch(e => { });
        }
      }).catch(e => {
        this.http_client('get', path, {})
          .then(res => {
            var data = res[0];
            if (data['count(*)'] == 0) {
              this.cart = undefined;
              this.itemList = {};
              this.cartTotal = 0;
              this.orderkey = moment().valueOf();
              console.log('orderkey', this.orderkey);
            } else {
              var path = this.url + '/cart/' + this.userId;
              this.http_client('get', path, {})
                .then(res => {
                  //var data = res[0];
                  for (const key in res) {
                    const cartItem = res[key];
                    this.cart[cartItem['storeId']] = cartItem;
                    this.orderkey = cartItem['orderkey'];
                    this.getItemList(cartItem['storeId'], cartItem['orderkey']);
                  }
                  console.log('cart', this.cart);
                }).catch(e => { console.log('httpClient_error', e); });
            }
          }).catch(e => { console.log('httpClient_error', e); });
      });
  }

  sumUpTotal(storeId) {
    var cartTotal = 0;
    this.cartTotal = 0;
    this.itemList[storeId].forEach(itemId => {
      if (itemId['price'] > 0) {
        cartTotal = itemId['price'] * itemId['quan'];
      }
      this.cartTotal += cartTotal;
      this.cart[storeId]['subtotal'] = this.cartTotal;
    }); console.log('sumUpTotal', this.cartTotal);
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


  getItemList(storeId, orderkey) {
    console.log(this.itemList, this.openDetail, orderkey)
    if (this.itemList[storeId]) {
    } else {
      var path = this.url + '/itemList/order/' + storeId + '/' + orderkey;
      this.http.get(path, {}, {})
        .then(res => {
          var data = Object.values(JSON.parse(res.data));
          this.itemList[storeId] = data;
          this.sumUpTotal(storeId);
        }).catch(e => {
          this.http_client('get', path, {})
            .then(res => {
              this.itemList[storeId] = res;
              this.sumUpTotal(storeId);
              console.log('itemList', res);
            }).catch(e => { console.log('httpClient_error', e); });
        });

    }
  }
  cartAddQuan(item, i, quan, storeId, subtotal) {
    console.log(this.itemList, item, i, quan);
    quan++;
    this.itemList[storeId][i]['quan'] = quan;
    if (this.itemList[storeId][i]['itemKey']) {
      this.setDB_itemQuan('patch', this.itemList[storeId][i]['itemKey'], quan);
    }
    var total = item['price'] * item['quan'];
    this.cart[storeId]['subtotal'] = this.cart[storeId]['subtotal'] + total;
    console.log(this.itemList, item, i, quan);
  }
  cartRmQuan(item, i, quan, storeId, subtotal) {
    console.log(this.itemList, item, i, quan);
    if (quan > 1) {
      quan--;
      this.itemList[storeId][i]['quan'] = quan;
      if (this.itemList[storeId][i]['itemKey']) {
        this.setDB_itemQuan('patch', this.itemList[storeId][i]['itemKey'], quan);
      }
    } else {
      if (this.itemList[storeId][i]['itemKey']) {
        this.setDB_itemQuan('delete', this.itemList[storeId][i]['itemKey'], {});
      } delete this.itemList[storeId][i];
    }
    var total = item['price'] * item['quan'];
    this.cart[storeId]['subtotal'] = this.cart[storeId]['subtotal'] - total;
  }/*
  cartAddQuan(item, quan, storeId, cartTotal) {
    quan++;
    var DBcart_store = this.userId + '/cart/' + storeId;
    var spec = item['specName'];
    var itemId = '/itemId/' + item['itemName'] + '_' + spec;
    this.afDB.list(DBcart_store + itemId).set('quan', quan);
    this.afDB.list(DBcart_store).set('cartTotal', cartTotal + item['price']);
    if (this.checkBoxList[storeId]) {
      this.cartTotal = this.cartTotal + item['price'];
    } else {
      this.cartTotal = this.cartTotal + cartTotal + item['price'];
    }
    this.checkBoxList[storeId] = true;
  }
  cartRmQuan(item, quan, storeId, cartTotal) {
    var DBcart_store = this.userId + '/cart/' + storeId;
    var spec = item['specName'];
    var itemId = '/itemId/' + item['itemName'] + '_' + spec;
    if (quan > 1) {
      quan--;
      this.afDB.list(DBcart_store + itemId).set('quan', quan);
    } else {
      this.afDB.list(DBcart_store + itemId).remove();
    }
    this.afDB.list(DBcart_store).set('cartTotal', cartTotal - item['price']);
    if (this.checkBoxList[storeId]) {
      this.cartTotal = this.cartTotal - item['price'];
    } else {
      this.cartTotal = this.cartTotal + cartTotal - item['price'];
    }
    this.checkBoxList[storeId] = true;
  }*/

  async clear(storeId, orderkey, shopName) {
    const alert = await this.alertController.create({
      header: '確定清空「' + shopName + '」的購物車？',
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
            var path = this.url + '/itemList/order/' + storeId + '/' + orderkey;
            console.log(path);
            this.http.delete(path, {}, {})
              .then(res => {
                var data = Object.values(JSON.parse(res.data));
                var path = this.url + '/cart/' + this.userId + '/' + orderkey;
                this.http.delete(path, {}, {})
                  .then(res => {
                    delete this.cart[storeId];
                  }).catch(e => { });
              }).catch(e => {
                this.http_client('delete', path, {})
                  .then(res => {
                    var path = this.url + '/cart/' + this.userId + '/' + orderkey;
                    this.http_client('delete', path, {})
                      .then(res => {
                        delete this.cart[storeId];
                      }).catch(e => { console.log('httpClient_error', e); });
                  }).catch(e => { console.log('httpClient_error', e); });
              });
            console.log('刪除,關掉cart');
          }
        }
      ]
    });
    await alert.present();
  }

  async deleteCartItem(slidingItem, item, i) {
    console.log(slidingItem, item, i);
    if (this.itemList[i]['itemKey']) {
      this.setDB_itemQuan('delete', this.itemList[i]['itemKey'], {});
    } delete this.itemList[i];
    slidingItem.close(); // <-- this is the important bit!
  }

  setDB_itemQuan(method, itemKey, quan) {
    console.log('setDB_itemQuan');
    var path = this.url + '/itemList/' + this.storeId + '/' + itemKey;
    if (method == 'patch') {
      var body: Object = { 'quan': quan }

      var headers = { 'Content-Type': 'application/x-www-form-urlencoded', 'charset': 'utf-8' };
      this.http.patch(path, body, headers)
        .then(res => {
          var data = Object.values(JSON.parse(res.data));
        }).catch(e => {
          this.http_client('patch', path, body)
            .then(res => { }).catch(e => { console.log('httpClient_error', e); });
        });
    } else {
      var headers = { 'Content-Type': 'application/x-www-form-urlencoded', 'charset': 'utf-8' };
      this.http.delete(path, {}, headers)
        .then(res => {
          var data = Object.values(JSON.parse(res.data));
        }).catch(e => {
          this.http_client('delete', path, {})
            .then(res => { }).catch(e => { console.log('httpClient_error', e); });
        });
    }
  }
  subtotal = 0;
  storeIdChecked(storeId, checked, cartTotal) {
    if (checked) {
      this.checkBoxList[storeId] = true;
      this.subtotal += this.cart[storeId]['subtotal'];
    } else {
      this.checkBoxList[storeId] = false;
      this.subtotal -= this.cart[storeId]['subtotal'];
    }
    console.log(this.checkBoxList, storeId, checked, Boolean(checked), this.cart[storeId]['subtotal']);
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
  goToShowMenu(storeId) {
    console.log('goToShowMenu');
    this.router.navigateByUrl('/showMenu/' + storeId);
    this.navStorage.setItem('nowUser', {
      storeId: this.storeId,
      nowUser: this.userId,
      lastPage: 'cartList',
      status: 'logged_in',
      identity: 'client'
    });
  }
  goToCheckOut() {
    console.log('goToCheckOut');
    this.router.navigateByUrl('/checkOut');
    this.cartCard = false;
    this.navStorage.setItem('nowUser', {
      storeId: this.storeId,
      nowUser: this.userId,
      lastPage: 'cartList',
      status: 'logged_in',
      identity: 'client'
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
