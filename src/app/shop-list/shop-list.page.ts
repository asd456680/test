import { Component, OnInit } from '@angular/core';
import { ChangeDetectorRef } from '@angular/core';
import { Observable } from 'rxjs/Observable';
import { NavController } from '@ionic/angular';

import { AngularFireAuth } from 'angularfire2/auth';
import { AngularFireDatabase } from '@angular/fire/database';

import { Router } from '@angular/router';
import { ActivatedRoute } from '@angular/router';
import { NavigationEnd } from '@angular/router';

import { ToastController } from '@ionic/angular';
import { AlertController } from '@ionic/angular';

import { ActionSheetController } from '@ionic/angular';
import { PickerController } from '@ionic/angular';

import { NativeStorage } from '@ionic-native/native-storage/ngx';
import { HTTP } from '@ionic-native/http/ngx';
import { HttpClient, HttpHeaders, HttpErrorResponse } from '@angular/common/http';
import * as moment from 'moment';


@Component({
  selector: 'app-shop-list',
  templateUrl: './shop-list.page.html',
  styleUrls: ['./shop-list.page.scss'],
})
export class ShopListPage implements OnInit {


  constructor(public navCtrl: NavController,
    public toastController: ToastController, public alertController: AlertController,
    private afDB: AngularFireDatabase, public afAuth: AngularFireAuth,
    private route: ActivatedRoute, private router: Router,
    public actionSheetController: ActionSheetController, private picker: PickerController
    , private http: HTTP, private httpClient: HttpClient, private navStorage: NativeStorage
    , private changeRef: ChangeDetectorRef
    // this.changeRef.detectChanges();
  ) { }

  objectValues = Object.values;
  objectKeys = Object.keys;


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

  url = 'http://www.freeshops.co:3000';

  today_ = moment().format("YYYY-MM-DD");

  userId;
  storeId;
  status;
  identity;
  shopList = {};

  //==========================
  mealStyle = '自取';
  showDate = '立即取餐';
  cartAddress;
  //==========================
  tableCard = false;
  table = "選擇桌號";
  chooseItem;
  tableClassList;
  nameList;

  //==========================

  subscription;
  async ngOnInit() {
    console.log('ngOnInit');
    //this.changeRef.detectChanges();
    await this.onEnter();

    this.subscription = this.router.events.subscribe((event) => {
      if (event instanceof NavigationEnd && event.url === '/tabs/(shopList:shopList)') {
        this.onEnter();
      }
    });
  }
  async onEnter(): Promise<void> {
    console.log('onEnter');// do your on enter page stuff here
    this.navStorage.getItem('nowUser').then(
      data => {
        console.log(data);
        this.userId = data['nowUser'];
        this.status = data['status'];
        this.identity = data['identity'];
        this.initData();
      }, error => {
        //this.userId = 'client111';
        this.initData();
        console.log(error);
      });
  }

  initData() {
    var path = this.url + '/shopInfo';
    this.fetchURL('get', path, {})
      .then(res => {
        console.log(res);
        for (const key in res) {
          const shopList = res[key];
          if (shopList['online']) {
            var storeId = shopList['storeId'];
            this.shopList[storeId] = {};
            //this.shopList['shopOnline']['online']=shopList['online'];
            this.shopList[storeId]['storeId'] = shopList['storeId'];
            this.shopList[storeId]['openDelivery'] = shopList['openDelivery'];
            this.shopList[storeId]['openStayIn'] = shopList['openStayIn'];
            this.shopList[storeId]['openTakeOut'] = shopList['openTakeOut'];
            //this.shopList[storeId] = {};
            this.shopList[storeId]['shopLogo'] = false;
            this.shopList[storeId]['storeId'] = shopList['storeId'];
            this.shopList[storeId]['shopName'] = shopList['shopName'];
            this.shopList[storeId]['shopPhone'] = shopList['shopPhone'];
            this.shopList[storeId]['openingHours'] = shopList['openingHours'];
            this.shopList[storeId]['closingTime'] = shopList['closingTime'];
            this.shopList[storeId]['address'] = shopList['city'] + ' ' + shopList['dist'] + ' ' + shopList['road'];
          } else { }
        }
        console.log(this.shopList);
      }).catch(e => { });
    //this.getCart();
    console.log('ngOnInit');
  }



  ionViewWillEnter() { console.log('ionViewWillEnter'); }
  ionViewDidEnter() { console.log('ionViewDidEnter'); }

  ionViewWillLeave() { console.log('ionViewWillLeave'); }
  ionViewDidLeave() { console.log('ionViewDidLeave'); }
  ngOnDestroy() { console.log('ngOnDestroy'); }


  ionBackdropTap(e) {
    this.tableCard = false;
    e.target.style.background = '#000';
    console.log(e, e.target.style.background);
  }

  custAddress

  getCart() {
    var path = this.url + '/cart/count/' + this.userId;
    this.http.get(path, {}, {})
      .then(res => {
        var data = Object.values(JSON.parse(res.data))[0];
        if (data['count(*)'] == 0) { } else {
          var path = this.url + '/cart/' + this.userId;
          this.http.get(path, {}, {})
            .then(res => {
              var data = Object.values(JSON.parse(res.data))[0];
              if (data['mealStyle']) { this.mealStyle = data['mealStyle']; } else {
                this.mealStyle = '自取';
              }
              if (data['custKey']) {
                this.http.get(this.url + '/custDetail/' + this.userId + '/' + data['custKey'], {}, {})
                  .then(res => {
                    var data = Object.values(JSON.parse(res.data))[0];
                    this.custAddress = {
                      custKey: data['custKey'],
                      name: data['name'],
                      phone: data['phone'],
                      city: data['city'],
                      dist: data['dist'],
                      road: data['road']
                    };
                  }).catch(e => { console.log('httpClient_error', e); });
              }
            }).catch(e => { });
        }
      }).catch(e => {
        this.http_client('get', path, {})
          .then(res => {
            var data = res[0];
            if (data['count(*)'] == 0) { } else {
              var path = this.url + '/cart/' + this.userId;
              this.http_client('get', path, {})
                .then(res => {
                  console.log(res);
                  var data = res[0];
                  if (data['mealStyle']) { this.mealStyle = data['mealStyle']; } else {
                    this.mealStyle = '自取';
                  }
                  if (data['custKey']) {
                    this.http_client('get', this.url + '/custDetail/' + this.userId + '/' + data['custKey'], {})
                      .then(res => {
                        var data = res[0];
                        console.log(data);
                        this.custAddress = {
                          custKey: data['custKey'],
                          name: data['name'],
                          phone: data['phone'],
                          city: data['city'],
                          dist: data['dist'],
                          road: data['road']
                        };
                        console.log('custAddress', this.custAddress);
                      }).catch(e => { console.log('httpClient_error', e); });
                  }
                }).catch(e => { console.log('httpClient_error', e); });
            }
          }).catch(e => { console.log('httpClient_error', e); });
      });
  }

  changeMeal(mealStyle) {
    this.mealStyle = mealStyle;
    console.log(this.mealStyle);
    //this.changeRef.detectChanges();
    /*
        this.shopList[storeId]['storeId'] = shopList['storeId'];
    
        if (this.mealStyle == '內用' && shopList['openStayIn']) {
          setShopList(shopList);
        } else if (this.mealStyle == '外送' && shopList['openDelivery']) {
          setShopList(shopList);
        } else if (this.mealStyle == '自取' && shopList['openTakeOut']) {
          setShopList(shopList);
        } else { }
    */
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

  goToAddressList() {
    console.log('goTo AddressList');
    this.navStorage.setItem('nowUser', {
      lastPage: 'clientLogin',
      status: 'logged_in',
      nowUser: this.userId,
      identity: this.identity,
      mealStyle: this.mealStyle
    });
    // this.afDB.list(this.userId + '/cartDetail').set('mealStyle', this.mealStyle);
    // this.afDB.list(this.userId).set('upperLayer', 'shopListPage');
    this.router.navigateByUrl('/addressList');
  }


  updataData() {
    var body: Object = {
      'mealStyle': this.mealStyle
    };
    var headers = { 'Content-Type': 'application/x-www-form-urlencoded', 'charset': 'utf-8' };
    this.http.patch(this.url + '/cart', body, headers)
      .then(res => {
        var data = Object.values(JSON.parse(res.data));
      }).catch(e => {
        this.http_client('patch', this.url + '/cart', body)
          .then(res => {
          }).catch(e => { console.log('httpClient_error', e); });
      });
  }

  goToMenu(storeId) {
    if (this.mealStyle) {
      console.log('goTo Menu');
      this.navStorage.setItem('nowUser', {
        lastPage: 'clientLogin',
        status: 'logged_in',
        nowUser: this.userId,
        storeId: storeId,
        identity: this.identity,
        mealStyle: this.mealStyle,
        shopName: this.shopList[storeId]['shopName']
      });
      //this.updataData();
      this.router.navigateByUrl('/cs/' + storeId);
    } else {
      this.presentToast('選擇用餐方式');
    }
  }



  logout() {
    //this.afAuth.auth.signOut();
    this.navStorage.remove('nowUser');
    this.router.navigateByUrl('/clientLogin');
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
