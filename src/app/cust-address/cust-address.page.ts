import { environment } from '../../environments/environment';
import { Component, OnInit } from '@angular/core';
import { Observable } from 'rxjs/Observable';

import { NavController } from '@ionic/angular';
import { Router } from '@angular/router';
import { ActivatedRoute } from '@angular/router';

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
import 'rxjs/add/operator/map'
import { ChangeDetectorRef } from '@angular/core';

import { CheckService } from '../check.service'
import { Platform } from '@ionic/angular';
import { FetchService } from '../fetch.service';//1. 增加HeroService並移除HEROES


@Component({
  selector: 'app-cust-address',
  templateUrl: './cust-address.page.html',
  styleUrls: ['./cust-address.page.scss'],
})
export class CustAddressPage implements OnInit {

  constructor(
    private localNotifications: LocalNotifications,
    public alertController: AlertController, public toastController: ToastController,
    public navCtrl: NavController, private router: Router, private route: ActivatedRoute,
    public actionSheetController: ActionSheetController, private picker: PickerController,
    private navStorage: NativeStorage,
    private http: HTTP, private httpClient: HttpClient, public loading: LoadingController,
    private changeRef: ChangeDetectorRef, public check: CheckService
    , public platform: Platform, private fetch: FetchService

  ) { }

  objectValues = Object.values;
  objectKeys = Object.keys;

  orderByClientTime(prop: object) {
    var item: any[] = Object.values(prop).sort(function (one, two) {
      if (one['date'] == two['date']) {
        return one['time'] < two['time'] ? 1 : -1;
      }
      return one['date'] < two['date'] ? 1 : -1;
    });
    return item;
  }

  statusCN = {
    new: '進行中',
    prepare: '進行中',
    success: '已完成',
    cancel: '已取消'
  };
  url = environment.apiUrl;

  storeId;
  userId;
  status;
  identity;
  orderkey;
  nowUser

  ngOnInit() { }

  ionViewDidEnter() { console.log('ionViewDidEnter'); }
  checkLogin() {
    return new Promise<string>((resolve, reject) => {
      this.navStorage.getItem('shopInfo')
        .then(nowUser => {
          this.nowUser = nowUser;
          this.storeId = nowUser['storeId'];
          if (nowUser['nowUser']) {//alert(JSON.stringify(nowUser));
            this.fetchURL('get', this.url + '/checkId/' + nowUser['nowUser'], {}).then(owerId => {//alert('已註冊' + nowUser['nowUser'] + JSON.stringify(owerId));
              //alert('已註冊' + nowUser['nowUser'] + data[0]['count(*)']);
              if (owerId[0]['identity'] == 'store') {
                reject(nowUser['nowUser']);
              } else {
                this.status = 'logout';
                resolve(nowUser);
              }
            }).catch(e => {//alert('http checkId/logins _false');
              this.status = 'logout';
              alert('請關閉視窗重新再試1');
            });
          } else {//alert('未註冊' + data[0]['count(*)']);
            this.status = 'logout';//alert('false data[count0]');
            alert('請關閉視窗重新再試2');
          }
        }, error => { //無商家資料 改確認客戶//alert('checkLogin > nowUser> error無資料');
          reject();
        });
    });
  }
  phone
  ionViewWillEnter() {
    console.log('ionViewWillEnter');
    this.platform.ready().then(() => {
      this.checkLogin().then(data => {        //this.navStorage.getItem('nowUser').then(data => {  }, error => { //無資料//alert('checkLogin > nowUser> error無資料');          });
        this.nowUser = data; console.log(this.nowUser)
        this.userId = data['nowUser'];
        this.storeId = data['storeId'];
        this.status = data['status'];
        this.identity = data['identity'];
        this.phone = this.route.snapshot.paramMap.get('phone');
        this.loading.create({ message: '正在取得歷史訂單...' })
          .then((response) => {
            response.present();
            this.getOrder().then(() => {//console.log('getOrder().then')
              this.getcustDetail(); this.changeRef.detectChanges();
            }).catch(e => {// console.log('getOrder().catch')
              this.presentToast('查無歷史訂單，正在回到客戶資料2');
              setTimeout(() => { this.goToAddress(); }, 3000)
            })
          });
        //============================================
      }).catch(storeId => {//report
        // alert(this.nowUser + ' | ' + storeId);
        this.storeId = storeId;
        this.phone = this.route.snapshot.paramMap.get('phone');
        // console.log(' this.phone', this.phone)
        this.loading.create({ message: '正在取得歷史訂單...' })
          .then((response) => {
            response.present();
            this.getOrder().then(() => {//console.log('getOrder().then')
              this.getcustDetail(); this.changeRef.detectChanges();
            }).catch(e => {// console.log('getOrder().catch')
              this.presentToast('查無歷史訂單，正在回到客戶資料1');
              setTimeout(() => { this.goToAddress(); }, 3000)
            })
          });
        //      /*     */  this.presentToast('查無歷史訂單，正在回到客戶資料');this.goToAddress();
      });
    });
  }
  custDetail
  cust;
  getcustDetail() {
    return new Promise<void>((resolve, reject) => {
      // var path = this.url + '/custDetail/' + this.userId;
      // console.log(path)
      // this.fetchURL('get', path, {})
      //   .then(data => {
      //     console.log(data);
      //     if (Object.values(data).length) { //this.custDetail = data;
      //       for (const key in data) {
      //         var cust: {} = data[key];
      //         var custkey: string = cust['custKey'];
      //         this.custDetail[custkey] = cust; console.log(this.custDetail)
      //         // this.DB_custDetail[custkey] = cust;
      //       }
      //       resolve();
      //     } else {
      //       this.presentToast('尚未新增客戶');
      //     }
      //   }).catch(e => {
      //   });
    });
  }

  orderList_client
  getOrder() {
    return new Promise<void>((resovle, reject) => {
      // let path = this.url + '/orderList/trade/client/' + this.userId;
      let path = this.url + '/orderList/getStorePhone/' + this.storeId + '/' + this.phone;//this.cust['phone'];
      this.fetchURL('get', path, {})
        .then(data => {
          this.loading.dismiss().then(res => { /*console.log(res);*/ }).catch(e => { this.presentToast('網路不穩請重新嘗試') })
          console.log(data);
          this.orderList_client = data;
          resovle();
          //console.log(this.orderByClientTime(data));
        }).catch(e => {
          this.loading.dismiss().then(res => { /*console.log(res);*/ }).catch(e => { this.presentToast('網路不穩請重新嘗試') })
          this.orderList_client = false;
          reject();
          //console.log('httpClient_error', e);
        });
    });

  }
  goToAddress() {
    this.navStorage.setItem('lastPage', 'custAddress');
    this.router.navigateByUrl('/addressList'); //+ orderItem['identity']);
  }

  goToDetail(orderItem) {
    // if (this.identity == 'store') {
    //   console.log(orderItem);
    //   var key = orderItem['orderKey'];
    //   var format = this.dateFormat(orderItem.date);
    //   this.router.navigateByUrl('/orderDetail/' + format['year'] + format['mon'] + format['day'] + '/' + key);
    // } else {
    console.log(orderItem);
    var key = orderItem['orderKey'];
    this.router.navigateByUrl('/order/' + orderItem['storeId'] + '/' + key);
    // order/:userId/:orderkey
    // this.router.navigateByUrl('/orderDetails/' + key); //+ orderItem['identity']);
    this.navStorage.setItem('orderDetail', orderItem);
    // }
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
  //====================================fetchURL====================================================
  fetchURL(method: string, path: string, body: Object) {
    return new Promise<Object>((resolve, reject) => {
      this.fetch.fetchURL(method, path, body)
        .then(res => resolve(res)).catch(error => reject(error));
    });
  }
}
