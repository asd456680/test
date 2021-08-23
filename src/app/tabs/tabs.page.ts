import { Component, ViewChild, AfterViewInit, ElementRef, OnInit } from '@angular/core';

import { Tabs, Tab } from '@ionic/angular';

import { Observable } from 'rxjs/Observable';
import * as moment from 'moment';

//=================================================
import { NavController } from '@ionic/angular';
import { ToastController } from '@ionic/angular';
import { AlertController } from '@ionic/angular';

import { Router } from '@angular/router';
import { ActivatedRoute } from '@angular/router';

import { MenuPage } from '../menu/menu.page';
import { OrderListPage } from '../order-list/order-list.page';
import { ReportPage } from '../report/report.page';
import { StorePage } from '../store/store.page';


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
import { Platform } from '@ionic/angular';


@Component({
  selector: 'app-tabs',
  templateUrl: 'tabs.page.html',
  styleUrls: ['tabs.page.scss']
})



export class TabsPage implements OnInit {

  constructor(
    public alertController: AlertController, public toastController: ToastController,
    private router: Router, private route: ActivatedRoute,
    private navStorage: NativeStorage,
    private http: HTTP, private httpClient: HttpClient, public loading: LoadingController,
    private changeRef: ChangeDetectorRef, public navCtrl: NavController// this.changeRef.detectChanges();
    , public platform: Platform
  ) { }
  url = 'http://www.freeshops.co:3000';

  //userId;
  nowUser;
  orderList;

  identity;
  showLabel1;
  showUrl1;
  showIcon1;
  showLabel2;
  showUrl2;
  showIcon2;
  showLabel3;
  showUrl3;
  showIcon3;

  @ViewChild(Tabs) tabs: Tabs;
  @ViewChild('orderList') orderListTab: ElementRef;
  ngOnInit() { }
  ngAfterViewInit() {
    this.platform.ready().then(() => {
      this.check_shopInfo();
    });

    console.log('ngAfterViewInit');
  }

  checkLogin() {
    return new Promise<string>((resolve, reject) => {
      this.navStorage.getItem('shopInfo')
        .then(nowUser => {
          //alert('tabs'+JSON.stringify(nowUser));
          //this.nowUser = nowUser;
          if (nowUser['nowUser']) {
            this.fetchURL('get', this.url + '/checkId/' + nowUser['nowUser'], {}).then(owerId => {//alert('已註冊' + nowUser['nowUser'] + JSON.stringify(owerId));
              if (owerId[0]['identity'] == 'store') {
                resolve(nowUser);
              } else {
                alert('請以商家帳號重新登入');
                this.router.navigateByUrl('/login');
              }
            }).catch(e => {//alert('請關閉頁面或重新整理');alert('未註冊' + data[0]['count(*)']);//alert('false data[count0]');
              //reject(userIDRandom());
              alert('無此用戶，請重新註冊');
              this.router.navigateByUrl('/login');
            });
          } else {//alert('false nowUser[nowUser]');
            //reject(userIDRandom());
            alert('未登入，請重新登入');
            this.router.navigateByUrl('/login');
          }
        }, error => { //無資料//alert('checkLogin > nowUser> 無資料' + JSON.stringify(error));
          alert('未登入');
          this.router.navigateByUrl('/login');
          //reject(userIDRandom());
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

  check_shopInfo() {

    this.checkLogin().then(nowUser => {//identity==store
      this.nowUser = nowUser['nowUser'];
      this.identity = 'store';
      this.showLabel1 = '訂單';
      this.showUrl1 = '/tabs/(orderList:orderList)';
      this.showIcon1 = 'ios-paper';
      this.showLabel2 = '菜單';
      this.showUrl2 = '/tabs/(menu:menu)';
      this.showIcon2 = 'ios-book';
      this.showLabel3 = '財報';
      this.showUrl3 = '/tabs/(report:report)';
      this.showIcon3 = 'md-pie';
      this.changeRef.detectChanges();
      this.checkOrder();
    }).catch(e => {//identity==client
      this.changeRef.detectChanges();
      this.router.navigateByUrl('/login'); console.log('goToLogin');
    });
    /* this.navStorage.getItem('nowUser').then(
       data => {
         console.log(data);
         this.nowUser = data['nowUser'];
         this.identity = 'store';
         this.showLabel1 = '訂單';
         this.showUrl1 = '/tabs/(orderList:orderList)';
         this.showIcon1 = 'ios-paper';
         this.showLabel2 = '菜單';
         this.showUrl2 = '/tabs/(menu:menu)';
         this.showIcon2 = 'ios-book';
         this.showLabel3 = '財報';
         this.showUrl3 = '/tabs/(report:report)';
         this.showIcon3 = 'md-pie';
         this.checkOrder();
               }, error => {
         console.log(error);
         this.router.navigateByUrl('/login'); console.log('goToLogin');
               });
 */
    /*
    //============================================
    var path = this.url + '/checkId/' + this.nowUser;
    console.log(path);
    this.http.get(path, {}, {})
      .then(res => {
        var data = Object.values(JSON.parse(res.data));
        this.identity = 'store';//data[0]['identity'];
        if (data[0]['identity'] == 'store') {
          this.showLabel1 = '訂單';
          this.showUrl1 = '/tabs/(orderList:orderList)';
          this.showIcon1 = 'ios-paper';
          this.showLabel2 = '菜單';
          this.showUrl2 = '/tabs/(menu:menu)';
          this.showIcon2 = 'ios-book';
          this.showLabel3 = '財報';
          this.showUrl3 = '/tabs/(report:report)';
          this.showIcon3 = 'md-pie';
        } else {
          this.showLabel1 = '商家列表';
          this.showUrl1 = '/tabs/(shopList:shopList)';
          this.showIcon1 = 'ios-home';
          this.showLabel2 = '購物車';
          this.showUrl2 = '/tabs/(cartList:cartList)';
          this.showIcon2 = 'ios-cart';
          this.showLabel3 = '訂單';
          this.showUrl3 = '/tabs/(orderList:orderList)';
          this.showIcon3 = 'ios-paper';
        }
        this.checkOrder();
      }).catch(e => {
        this.http_client('get', path, {})
          .then(res => {
            console.log(res);
            this.identity = res[0]['identity'];
            if (res[0]['identity'] == 'store') {
              this.showLabel1 = '訂單';
              this.showUrl1 = '/tabs/(orderList:orderList)';
              this.showIcon1 = 'ios-paper';
              this.showLabel2 = '菜單';
              this.showUrl2 = '/tabs/(menu:menu)';
              this.showIcon2 = 'ios-book';
              this.showLabel3 = '財報';
              this.showUrl3 = '/tabs/(report:report)';
              this.showIcon3 = 'md-pie';
            } else {
              this.showLabel1 = '商家列表';
              this.showUrl1 = '/tabs/(shopList:shopList)';
              this.showIcon1 = 'ios-home';
              this.showLabel2 = '購物車';
              this.showUrl2 = '/tabs/(cartList:cartList)';
              this.showIcon2 = 'ios-cart';
              this.showLabel3 = '訂單';
              this.showUrl3 = '/tabs/(orderList:orderList)';
              this.showIcon3 = 'ios-paper';
            }
            this.checkOrder();
          }).catch(e => { console.log('httpClient_error', e); });
      });*/
    //============================================
    /*
  }, error => {
    console.log(error);
    this.router.navigateByUrl('/login'); console.log('goToLogin');
   this.nowUser = 'client111';
    var path = this.url + '/checkId/' + this.nowUser;
    console.log(path);
    this.http.get(path, {}, {})
      .then(res => {
        var data = Object.values(JSON.parse(res.data));
        this.identity = data[0]['identity'];
        if (data[0]['identity'] == 'store') {
          this.showLabel1 = '訂單';
          this.showUrl1 = '/tabs/(orderList:orderList)';
          this.showIcon1 = 'ios-paper';
          this.showLabel2 = '菜單';
          this.showUrl2 = '/tabs/(menu:menu)';
          this.showIcon2 = 'ios-book';
          this.showLabel3 = '財報';
          this.showUrl3 = '/tabs/(report:report)';
          this.showIcon3 = 'md-pie';
        } else {
          this.showLabel1 = '商家列表';
          this.showUrl1 = '/tabs/(shopList:shopList)';
          this.showIcon1 = 'ios-home';
          this.showLabel2 = '購物車';
          this.showUrl2 = '/tabs/(cartList:cartList)';
          this.showIcon2 = 'ios-cart';
          this.showLabel3 = '訂單';
          this.showUrl3 = '/tabs/(orderList:orderList)';
          this.showIcon3 = 'ios-paper';
        }
        this.checkOrder();
      }).catch(e => {
        this.http_client('get', path, {})
          .then(res => {
            console.log(res);
            this.identity = res[0]['identity'];
            if (res[0]['identity'] == 'store') {
              this.showLabel1 = '訂單';
              this.showUrl1 = '/tabs/(orderList:orderList)';
              this.showIcon1 = 'ios-paper';
              this.showLabel2 = '菜單';
              this.showUrl2 = '/tabs/(menu:menu)';
              this.showIcon2 = 'ios-book';
              this.showLabel3 = '財報';
              this.showUrl3 = '/tabs/(report:report)';
              this.showIcon3 = 'md-pie';
            } else {
              this.showLabel1 = '商家列表';
              this.showUrl1 = '/tabs/(shopList:shopList)';
              this.showIcon1 = 'ios-home';
              this.showLabel2 = '購物車';
              this.showUrl2 = '/tabs/(cartList:cartList)';
              this.showIcon2 = 'ios-cart';
              this.showLabel3 = '訂單';
              this.showUrl3 = '/tabs/(orderList:orderList)';
              this.showIcon3 = 'ios-paper';
            }
            this.checkOrder();
          }).catch(e => { console.log('httpClient_error', e); });
      }); // 
  }); */
  }
  checkOrder() {
    /*
    setInterval(() => {
      this.fetchURL('get', this.url + '/orderList/countStatus/' + this.nowUser + '/new', {})
        .then(data => {//console.log(data[0]['count(*)']);
          if (data[0]['count(*)']) {
            alert('有新訂單！請至訂單管理');
          } else {  }
        }).catch(e => { });
    }, 60000);
    */

    var today = moment().format('YYYY-MM-DD');

    var path = this.url + '/orderList/' + this.nowUser + '/' + today + '/new';

    this.fetchURL('get', path, {})
      .then(res => {
        //console.log(res[0]['count(*)']);
        if (res[0]['count(*)'] == 0) {
          this.orderListTab['badge'] = null;
        } else {
          this.orderListTab['badge'] = res[0]['count(*)'];
        }
      }).catch(e => { console.log('httpClient_error', e); });
  }

  selectTabPage(tab: Tab, tabs: Tabs) {
    console.log('selectTabPage', tab.label, tab);
    if (tab['label'] == '訂單') {
      tab['badge'] = null;
    } else if (tab['label'] == '菜單') {
      //MenuPage.prototype.ngOnInit();
    } else if (tab['label'] == '財報') {
      //ReportPage.prototype.ngOnInit();
    } else if (tab['label'] == '帳戶') {
      //StorePage.prototype.ngOnInit();
    } else { }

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

/* console.log('checkOrder');
this.afDB.database.ref(this.userId + '/orderList').once('value', function (snapshot) {
  orderList = snapshot.val(); console.log('checkOrder', snapshot);
}).then(e => {
  if (orderList) {
    if (!this.oldList) {
      this.oldList = orderList;
      this.orderListTab['badge'] = "N";
      console.log('!this.oldList', Boolean(this.oldList == orderList));
    } else {
      if (JSON.stringify(this.oldList) == JSON.stringify(orderList)) {
        console.log('this.oldList==orderList');
        //this.orderListTab['badge'] = null;
      } else {
        console.log('this.oldList!=orderList');
        this.orderListTab['badge'] = "N";
        this.oldList = orderList;
      }
    }
  } else { }
});*/
/* this.tabs.ionChange.subscribe(ev => {
   this.tabs.getSelected().then(tab => {
     if (tab['label'] == '訂單') {
       tab['badge'] = null;
     } else { }
   });
 });*/
/*
this.tabs.getSelected().then(tab => {
  this.selectedTabName = tab.label;
  tab.setAttribute('badge', this.badgeNumber);
  //tab.badgeColor="red";
  console.log('set', tab.label);
});*/
/*
  tabs.getSelected().then(tab => {
    if (tab.label == '訂單') {
      tab.setAttribute('badge', null);
      console.log('remove', tab);
    }
  });*/