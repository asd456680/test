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
import { ChangeDetectorRef } from '@angular/core'
import { format, resolve } from 'url';
import { rejects } from 'assert';
import { Platform } from '@ionic/angular';

@Component({
  selector: 'app-analysis',
  templateUrl: './analysis.page.html',
  styleUrls: ['./analysis.page.scss'],
})

export class AnalysisPage implements OnInit {

  constructor(private localNotifications: LocalNotifications,
    public alertController: AlertController, public toastController: ToastController,
    public navCtrl: NavController, private router: Router, private route: ActivatedRoute,
    public actionSheetController: ActionSheetController, private picker: PickerController,
    private navStorage: NativeStorage,
    private http: HTTP, private httpClient: HttpClient, public loading: LoadingController,
    private platform: Platform, private changeRef: ChangeDetectorRef
  ) { }

  objectValues = Object.values;
  objectKeys = Object.keys;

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
  percent(one, two) {
    var percent = Math.round((one / two) * 1000) / 10;
    return percent;
  }

  secondDecimalPlace(one, two) {
    var percent = Math.round((one / two) * 100) / 100;
    return percent;
  }
  orderByDay(prop) {
    //console.log(prop);
    var item = Object.values(prop).sort(function (one, two) {
      //console.log(Boolean(Object.keys(one)< Object.keys(two)));
      return Object.keys(one) < Object.keys(two) ? 1 : -1;
    });
    return item;
  }

  url = environment.apiUrl;
  storeId;
  status;
  identity;
  analysisType = 'sale';

  start = moment().format('YYYY/MM/DD');
  end;
  period = 'today';
  //==========================
  accounType = {};
  accountList = {};

  income = 0;
  expense = 0;
  transfer = 0;
  accountExpense;
  accountIncome;
  accountTransfer;
  surplus = 0;
  cash_surplus = 0;
  surplusName;
  //==========================
  delivery = 0;
  takeOut = 0;
  stayIn = 0;
  accountDelivery;
  accountTakeOut;
  accountStayIn;
  //==========================
  menuList = {};
  menuClass = {};
  menuClass_other = {};
  menuList_other = {};
  className: string;

  quan: number = 0;
  quanPercent = 100;
  amount: number = 0;
  amountPercent = 100;
  orderQuan: number = 0;
  //==========================
  payDetail = {};
  categoryList = {};



  ngOnInit() { console.log('ngOnInit'); }
  ionViewWillLeave() { console.log('ionViewWillLeave'); }
  ionViewDidLeave() { console.log('ionViewDidLeave'); }
  ngOnDestroy() { console.log('ngOnDestroy'); }
  ionViewDidEnter() { console.log('ionViewDidEnter'); }

  ionViewWillEnter() {
    console.log('ionViewWillEnter');
    this.platform.ready().then(() => {

      this.navStorage.getItem('shopInfo').then(
        data => {//console.log(data);
          this.storeId = data['nowUser'];
          this.status = data['status'];
          this.identity = data['identity']
          // console.log('analysisType',this.analysisType);
          if (this.analysisType == 'payDetail' || this.analysisType == 'income' || this.analysisType == 'expense') {
          } else {
            this.checkPageEncrypt();
            this.setReportAccount();
          }
          //  console.log(JSON.stringify(this.showPayDetail))
          //============================================

          //============================================
        }, error => {
      /*  this.storeId = 'gua1jccp';//'kmfyofbh';//faf3zmd8';//x01f5l4t
          this.checkPageEncrypt();
          this.setReportAccount();
          //      */ console.log(error); this.router.navigateByUrl('/login'); console.log('goToLogin');
        });
    });
  }

  report = {};
  setReportAccount() {
    var path = this.url + '/accountList/' + this.storeId;
    this.fetchURL('get', path, {})
      .then(res => {
        for (const key in res) {
          var account = res[key];
          if (account['accounType'] == '支付方式' || account['accounType'] == '收款方式' || account['accounType'] == '員工代付') {
            this.report[account['account']] = account['account'];
          } else {
            this.report[account['account']] = account['accounType'];
          }
        } //console.log('report', this.report);
      }).catch(e => { });//console.log('httpClient_error', e); });
  }
  presentAddToCart(item) {
    if (this.menuList.hasOwnProperty(item['prodName']) && this.menuList_other.hasOwnProperty(item['prodName'])) {
      if (this.menuList[item['prodName']]['className'] == this.menuList_other[item['prodName']]['className']) {
      } else {
        if (item['className'] == this.menuList[item['prodName']]['className']) {
          this.presentToast('此分類曾經被編輯/刪除，請往下尋找原始分類');
          // this.presentToast('此分類曾經被編輯或刪除，報表將顯示此期間原始紀錄')
          // this.presentToast('此分類或產品曾經被編輯或刪除，報表將顯示原訂單紀錄')

        } else {
          this.presentToast('此分類曾經被編輯/刪除，在菜單中發現不同分類但同名產品')//菜單中依然存在此產品
        }
      }
    }
    if (this.menuList_other.hasOwnProperty(item['prodName']) && (!this.menuList.hasOwnProperty(item['prodName']))) {
      //已刪除此產品
      this.presentToast('此產品曾經被編輯或刪除，報表將顯示此期間原始紀錄')
    }

    /*  // console.log(item);    // console.log(this.menuList_other);
    if (this.menuList_other.hasOwnProperty(item['prodName'])) {
      console.log(item['className'])
      console.log(this.className)
      if (this.menuList.hasOwnProperty(item['prodName'])) {
        if (this.menuClass_other.hasOwnProperty(item['className'])) {
        } else {
          this.presentToast('此產品曾經被編輯或刪除，報表將顯示此期間原始紀錄')
        }
      }
    }
    // )) {
    // } else {     
    // }
  ]*/
  }
  //=====================================================================================================
  getCategory() {
    return new Promise<Object>((resolve, rejects) => {
      var path = this.url + '/categoryList/' + this.storeId;
      this.fetchURL('get', path, {})
        .then(res => {
          for (let i = 0; i < Object.values(res).length; i++) {
            var cate = res[i]; console.log(cate);
            if (cate['categoryType'] == 'expense') {
              this.categoryList[cate['category']] = {};
              this.categoryList[cate['category']]['name'] = cate['category'];
              this.categoryList[cate['category']]['total'] = 0;
            }
          }
          resolve(this.categoryList);
        }).catch(e => { });//console.log('httpClient_error', e); });
    });
  }
  resetIncomeAccount() {
    return new Promise<void>((resolve, rejects) => {
      console.log('resetIncomeAccount');
      this.delivery = 0;
      this.takeOut = 0;
      this.stayIn = 0;
      this.accountDelivery = {};
      this.accountTakeOut = {};
      this.accountStayIn = {};
      for (const key in this.accounType) {//console.log(this.accounType);
        var account = this.accounType[key];
        //console.log(account);
        if (account['accounType'] == '支付方式' || account['accounType'] == '員工代付') { } else {
          if (this.accountDelivery[account['accounType']]) { } else {
            this.accountDelivery[account['accounType']] = {};
            this.accountDelivery[account['accounType']]['showName'] = account['showName'];
            this.accountDelivery[account['accounType']]['account'] = account['accounType'];
            this.accountDelivery[account['accounType']]['total'] = 0;
          }
          if (this.accountTakeOut[account['accounType']]) { } else {
            this.accountTakeOut[account['accounType']] = {};
            this.accountTakeOut[account['accounType']]['showName'] = account['showName'];
            this.accountTakeOut[account['accounType']]['account'] = account['accounType'];
            this.accountTakeOut[account['accounType']]['total'] = 0;
          }
          if (this.accountStayIn[account['accounType']]) { } else {
            this.accountStayIn[account['accounType']] = {};
            this.accountStayIn[account['accounType']]['showName'] = account['showName'];
            this.accountStayIn[account['accounType']]['account'] = account['accounType'];
            this.accountStayIn[account['accounType']]['total'] = 0;
          }
        }
      }
      for (const key in this.accountList) {
        var account = this.accountList[key];
        this.accountList[account['account']] = account;
        if (account['accounType'] == '收款方式') {
          this.accountDelivery[account['account']] = {};
          this.accountDelivery[account['account']]['account'] = account['account'];
          this.accountDelivery[account['account']]['total'] = 0;
          this.accountTakeOut[account['account']] = {};
          this.accountTakeOut[account['account']]['account'] = account['account'];
          this.accountTakeOut[account['account']]['total'] = 0;
          this.accountStayIn[account['account']] = {};
          this.accountStayIn[account['account']]['account'] = account['account'];
          this.accountStayIn[account['account']]['total'] = 0;
        }
      }
      resolve();
      //console.log(this.accountDelivery, this.accountTakeOut, this.accountStayIn);
    });
  }

  showCategory() {
    if (this.analysisType == 'expense') {
      this.getCategory().then(categoryList => {
        this.resetTotal(this.period);
      });
    } else {
      this.resetIncomeAccount().then(v => {
        this.resetTotal(this.period);

      });
    }
  }
  resetAccount() {
    console.log('resetAccount');
    this.getAccount().then(v => {
      this.resetTotal(this.period);
    });
  }
  //====================================getAccount=================================================================
  getAccount() {
    return new Promise<void>((resolve, rejects) => {
      this.fetchURL('get', this.url + '/accounType/' + this.storeId, {})
        .then(res => {
          this.cash_surplus = 0;
          this.income = 0;
          this.expense = 0;
          this.transfer = 0;
          this.accountIncome = {};
          this.accountExpense = {};
          this.accountTransfer = {};
          this.accountExpense['員工代付'] = {};
          this.accountExpense['員工代付']['account'] = '員工代付';
          this.accountExpense['員工代付']['total'] = 0;
          for (const key in res) {//console.log(res);
            var account = res[key];
            this.accounType[account['accounType']] = account;
            if (this.accountExpense[account['accounType']]) { } else {
              this.accountExpense[account['accounType']] = {};
              this.accountExpense[account['accounType']]['showName'] = account['showName'];
              this.accountExpense[account['accounType']]['account'] = account['accounType'];
              this.accountExpense[account['accounType']]['total'] = 0;
            }
            if (this.accountIncome[account['accounType']]) { } else {
              this.accountIncome[account['accounType']] = {};
              this.accountIncome[account['accounType']]['showName'] = account['showName'];
              this.accountIncome[account['accounType']]['account'] = account['accounType'];
              this.accountIncome[account['accounType']]['total'] = 0;
            }
          }
          this.fetchURL('get', this.url + '/accountList/' + this.storeId, {})
            .then(res => {
              for (const key in res) {
                var account = res[key];
                this.accountList[account['account']] = account;
                if (account['accounType'] == '現金') { this.surplusName = account['account'] + '結餘'; }
                if (account['accounType'] == '支付方式') {
                  this.accountExpense[account['account']] = {};
                  this.accountExpense[account['account']]['account'] = account['account'];
                  this.accountExpense[account['account']]['total'] = 0;
                }
                if (account['accounType'] == '收款方式') {
                  this.accountIncome[account['account']] = {};
                  this.accountIncome[account['account']]['account'] = account['account'];
                  this.accountIncome[account['account']]['total'] = 0;
                }
                if (account['accounType'] == '員工代付') {
                  this.accountTransfer[account['account']] = {};
                  this.accountTransfer[account['account']]['account'] = account['account'];
                  this.accountTransfer[account['account']]['total'] = 0;
                }
              }
              // console.log('accountExpense', this.accountExpense);
              // console.log('accountIncome', this.accountIncome);
              // console.log('accountTransfer', this.accountTransfer);
              resolve();
            }).catch(e => { });//console.log('httpClient_error', e); });
        }).catch(e => { });//console.log('httpClient_error', e); });
    });
  }
  //-----------------------------------------------------------------------------------------------------
  DB_menuList;
  grid_menu = {};
  speClassList = {};
  prod_specify = {};
  prod_speClass = {};
  specifyList = {};
  resetMenuClass() {//console.log('resetMenuClass');
    this.DB_menuList = {};
    this.speClassList = {}; this.prod_specify = {}; this.prod_speClass = {}; this.specifyList = {};
    // this.loading.create({ message: '取得菜單中...' }).then((response) => {
    //   response.present();
    var path = this.url + '/menuList/showMenu/' + this.storeId;
    this.fetchURL('get', path, {})
      .then(data => {
        this.DB_menuList = data;
        this.menuClass_other = {};
        this.menuList_other = {};
        this.fetchURL('get', this.url + '/menuClass/' + this.storeId, {})
          .then(res => {
            //console.log(res); console.log(this.DB_menuList);
            this.orderByTime(res).forEach(item => {
              this.menuClass[item['className']] = item;
              this.menuClass[item['className']]['quan'] = 0;
              this.menuClass[item['className']]['quanPercent'] = 0;
              this.menuClass[item['className']]['amount'] = 0;
              this.menuClass[item['className']]['amountPercent'] = 0;

            });
            for (let prod of this.DB_menuList) {//this.wait(prod, className); // wait(prod, className) {    if (prod['className'] == className) {      this.menuList[prod['prodName']] = prod;    }    this.getProdDetail(prod['prodName']); }
              // if (this.grid_menu[prod['className']]) { } else { this.grid_menu[prod['className']] = {}; }
              // this.grid_menu[prod['className']][prod['prodName']] = prod;
              // this.grid_menu[prod['className']][prod['prodName']]['quan'] = 0;
              // this.grid_menu[prod['className']][prod['prodName']]['quanPercent'] = 0;
              // this.grid_menu[prod['className']][prod['prodName']]['amount'] = 0;
              // this.grid_menu[prod['className']][prod['prodName']]['amountPercent'] = 0;
              this.menuList[prod['prodName']] = prod;
              this.menuList[prod['prodName']]['quan'] = 0;
              this.menuList[prod['prodName']]['quanPercent'] = 0;
              this.menuList[prod['prodName']]['amount'] = 0;
              this.menuList[prod['prodName']]['amountPercent'] = 0;
            }

            let firstClass = this.orderByTime(res)[0]['className'];
            this.showList(firstClass).then(v => {
              this.loading.dismiss();//.then(() => { this.presentToast('圖片載入失敗，請重新整理') });//.then(res => { console.log(res); })
              this.changeRef.detectChanges();
              console.log('showList');
            });
            this.resetTotal(this.period);
          }).catch(e => {
            this.loading.dismiss().then(() => { this.presentToast('請新增菜品，或更換網路後重新嘗試') });
            // this.presentToast('網路不穩請重新嘗試'); //});//.then(res => { console.log(res); })
          });
        //}).then(async () => {
      }).catch(e => {
        // this.loading.dismiss().catch(() => { this.presentToast('網路不穩請重新嘗試') });//.then(res => { console.log(res); })
        // });
      });
  }

  async showList(className) {
    return new Promise<object | void>(async (resolve, reject) => {
      //console.log('showList_' + className);
      this.className = className;
      this.getProdDetail();
      if (this.menuClass_other.hasOwnProperty(className)) { this.presentToast('此分類曾經被編輯或刪除，報表將顯示原訂單紀錄'); }
      //console.log(this.grid_menu[className]);
      //console.log(this.picture);
      resolve();
    });
  }
  getProdDetail() {
    //console.log('getProdDetail');
    this.get_specifyList().then(async (specify) => {
      await Promise.all([this.get_speClassList(), this.get_prod_speClass(), this.get_prod_specify()])
        .then(([speClass, prodClass, prodSpec]) => {
          this.changeRef.detectChanges();
          // let menu = {};
          // menu['menuTime'] = moment().format('YYYY-MM-DDTHH:mm:ss');
          // menu['DB_menuList'] = this.DB_menuList;
          // menu['grid_menu'] = this.grid_menu;
          // menu['menuList'] = this.menuList;
          // menu['menuClass'] = this.menuClass;
          // menu['specifyList'] = this.specifyList;
          // menu['speClassList'] = this.speClassList;
          // menu['prod_speClass'] = this.prod_speClass;
          // menu['prod_specify'] = this.prod_specify;
          // this.navStorage.setItem('menu', menu).then(() => {
          //   // this.navStorage.getItem('menu').then(data => { console.log(data) })
          // });
          //console.log('then__', specify, speClass, prodClass, prodSpec);
        }).catch(e => {
          this.changeRef.detectChanges();
        });
    });
    //console.log('done');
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
          //console.log('specifyList', this.specifyList);
        }).catch(e => {
          resolve();
          // console.log('httpClient_error', e);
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
          // console.log('httpClient_error', e);
        });
    });
  }
  get_prod_speClass() {//console.log('get_prod_speClass');
    return new Promise<object | void>((resolve, reject) => {
      this.fetchURL('get', this.url + '/prod_speClass/' + this.storeId, {})//this.fetchURL('get', this.url + '/prod_speClass/' + this.storeId + '/' + prodName, {})
        .then(res => {    // console.log(res);     //0: {specName: "a1", speClass: "aa11"}
          //var prod_speClass = {};
          for (const key in res) {
            const item = res[key];
            //console.log(item); console.log(item['specName']); console.log(this.specifyList);// console.log(this.specifyList[item['specName']]);
            if (this.specifyList.hasOwnProperty(item['specName'])) {
              item['createTime'] = this.specifyList[item['specName']]['createTime'];
              if (this.prod_speClass[item['prodName']]) { } else { this.prod_speClass[item['prodName']] = {}; }
              if (this.prod_speClass[item['prodName']][item['speClass']]) { } else { this.prod_speClass[item['prodName']][item['speClass']] = {}; }
              if (this.prod_speClass[item['prodName']][item['speClass']][item['specName']]) { } else { this.prod_speClass[item['prodName']][item['speClass']][item['specName']] = {}; }
              this.prod_speClass[item['prodName']][item['speClass']][item['specName']] = item;
            } else {
            }
          }
          resolve(res);
        }).catch(e => {
          this.prod_speClass = false;
          resolve();
          // console.log('httpClient_error', e);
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

          resolve();
        }).catch(e => { });
    });
  }
  //   var classList = []; var orderItem;
  //   var path = this.url + '/menuClass/' + this.storeId;
  //   this.fetchURL('get', path, {})
  //     .then(res => {
  //       for (const key in res) {
  //         var item = res[key];
  //         this.menuClass[item['className']] = item;
  //         this.menuClass[item['className']]['quan'] = 0;
  //         this.menuClass[item['className']]['quanPercent'] = 0;
  //         this.menuClass[item['className']]['amount'] = 0;
  //         this.menuClass[item['className']]['amountPercent'] = 0;
  //       }
  //       orderItem = Object.values(this.menuClass).sort(function (one, two) {
  //         return parseInt(moment(one['createTime']).format('YYYYMMDDHHmmss')) - parseInt(moment(two['createTime']).format('YYYYMMDDHHmmss'));
  //       });
  //       console.log('menuClass', this.menuClass, 'orderItem', orderItem);
  //       this.showList(orderItem[0]['className']);
  //     }).catch(e => { console.log('httpClient_error', e); });
  // }

  // showList(className) {
  //   console.log('showList', className, this.period);
  //   this.className = className; //console.log(this.className);
  //   var path = this.url + '/menuList/' + this.storeId;
  //   this.fetchURL('get', path, {})
  //     .then(res => {
  //       for (const key in res) {
  //         var prod = res[key];
  //         this.menuList[prod['prodName']] = prod;
  //         this.menuList[prod['prodName']]['quan'] = 0;
  //         this.menuList[prod['prodName']]['quanPercent'] = 0;
  //         this.menuList[prod['prodName']]['amount'] = 0;
  //         this.menuList[prod['prodName']]['amountPercent'] = 0;
  //       }
  //       console.log('menuList', this.menuList);
  //       this.resetTotal(this.period);
  //     }).catch(e => { console.log('httpClient_error', e); });


  //=====================================resetTotal================================================================
  wait_resetTotal() {
    return new Promise<void>((resolve, rejects) => {
      if (this.analysisType == 'sale') {
        this.cash_surplus = 0;
        this.income = 0;
        this.expense = 0;
        this.transfer = 0;
        this.accountExpense['員工代付']['total'] = 0;

        Object.values(this.accountExpense).forEach(pay => {
          this.accountExpense[pay['account']]['total'] = 0;
        });
        Object.values(this.accountIncome).forEach(pay => {
          this.accountIncome[pay['account']]['total'] = 0;
        });
        Object.values(this.accountTransfer).forEach(pay => {
          this.accountTransfer[pay['account']]['total'] = 0;
        });
        resolve();
      } else if (this.analysisType == 'expense') {
        this.expense = 0;
        Object.keys(this.categoryList).forEach(cate => {//console.log(cate);
          this.categoryList[cate]['total'] = 0;
        });
        resolve();
      } else if (this.analysisType == 'income') {
        this.quan = 0;
        this.amount = 0;
        this.orderQuan = 0;
        this.delivery = 0;
        this.takeOut = 0;
        this.stayIn = 0;
        //console.log(this.accountIncome, this.accountDelivery);
        Object.values(this.accountDelivery).forEach(pay => {
          this.accountDelivery[pay['account']]['total'] = 0;
          this.accountTakeOut[pay['account']]['total'] = 0;
          this.accountStayIn[pay['account']]['total'] = 0;
        });
        resolve();
      } else if (this.analysisType == 'payDetail') {
        this.showPayDetail = {};
      } else {
        this.quan = 0;
        this.amount = 0;
        this.menuClass_other = {};
        this.menuList_other = {};
        Object.values(this.menuClass).forEach(className => {//{className: "3", createTime: 20200213133333}
          this.menuClass[className['className']]['quan'] = 0;
          this.menuClass[className['className']]['quanPercent'] = 0;
          this.menuClass[className['className']]['amount'] = 0;
          this.menuClass[className['className']]['amountPercent'] = 0;
        });

        Object.values(this.menuList).forEach(itemName => {//{createTime: 20200220130451, descript: "", minPrice: 20, name: "dsdasd", speClass: {…}, …}
          // Object.values(this.grid_menu[className['className']]).forEach(itemName => {//{createTime: 20200220130451, descript: "", minPrice: 20, name: "dsdasd", speClass: {…}, …}
          //   this.grid_menu[className['className']][itemName['prodName']]['finished'] = {};
          //   this.grid_menu[className['className']][itemName['prodName']]['finished']['quan'] = 0;
          //   this.grid_menu[className['className']][itemName['prodName']]['finished']['quanPercent'] = 0;
          //   this.grid_menu[className['className']][itemName['prodName']]['finished']['amount'] = 0;
          //   this.grid_menu[className['className']][itemName['prodName']]['finished']['amountPercent'] = 0;

          //   this.grid_menu[className['className']][itemName['prodName']]['unFinished'] = {};
          //   this.grid_menu[className['className']][itemName['prodName']]['unFinished']['quan'] = 0;
          //   this.grid_menu[className['className']][itemName['prodName']]['unFinished']['quanPercent'] = 0;
          //   this.grid_menu[className['className']][itemName['prodName']]['unFinished']['amount'] = 0;
          //   this.grid_menu[className['className']][itemName['prodName']]['unFinished']['amountPercent'] = 0;
          //console.log(itemName);
          this.menuList[itemName['prodName']]['finished'] = {};
          this.menuList[itemName['prodName']]['finished']['quan'] = 0;
          this.menuList[itemName['prodName']]['finished']['quanPercent'] = 0;
          this.menuList[itemName['prodName']]['finished']['amount'] = 0;
          this.menuList[itemName['prodName']]['finished']['amountPercent'] = 0;

          this.menuList[itemName['prodName']]['unFinished'] = {};
          this.menuList[itemName['prodName']]['unFinished']['quan'] = 0;
          this.menuList[itemName['prodName']]['unFinished']['quanPercent'] = 0;
          this.menuList[itemName['prodName']]['unFinished']['amount'] = 0;
          this.menuList[itemName['prodName']]['unFinished']['amountPercent'] = 0;
        });

        // console.log(this.menuList);
        // console.log(this.menuClass);
        resolve();
      }
    });
  }

  resetTotal(period) {
    console.log('resetTotal', period);
    this.period = period;
    this.wait_resetTotal().then(v => {
      this.changeDuringTime();
    });
  }

  changeDuringTime() {
    console.log('changeDuringTime');
    var today = moment();
    if (this.period == 'today') {
      this.start = today.format('YYYY-MM-DD');
      this.end = this.start;
      this.duringTime(this.start);
      this.presentLoading(500);
    } else if (this.period == 'yesterday') {
      var startDay = moment().subtract(1, 'day');
      console.log(startDay.format('YYYY-MM-DD'));
      this.start = startDay.format('YYYY-MM-DD');
      this.end = this.start;
      console.log(this.start)
      this.duringTime(this.start);
      this.presentLoading(500);
    } else if (this.period == 'thisMon') {
      var daysInMonth = today.daysInMonth();
      this.start = today.format('YYYY-MM-') + '01';
      this.end = today.format('YYYY-MM-') + daysInMonth;
      this.duringTime(today.format('YYYY-MM'));
      this.presentLoading(1500);
    } else if (this.period == 'thisYear') {
      // this.start = today.format('YYYY') + '-01-01';
      // this.end = today.format('YYYY') + '-12-31'
      // this.duringTime(today.format('YYYY'));
      // this.presentLoading(500);
    } else if (this.period == 'thisWeek') {
      var startDayWeekday = today.weekday();
      var startDay = moment().subtract(startDayWeekday, 'day');
      this.start = startDay.format('YYYY-MM-DD');
      this.end = startDay.add(6, 'day').format('YYYY-MM-DD');
      this.calcDuringTime();
    } else if (this.period == 'custom') {
      //this.datetimePicker();
      this.startDate();
    } else {
      console.log(this.period, this.start, this.end);
      this.calcDuringTime();
    }
    console.log(this.period, this.start, this.end);
  }
  updateTime;
  duringTime(date) {
    // this.loading.create().then((response) => {
    //   response.present();
    console.log('duringTime', date, this.analysisType);
    function formatDate(date) {
      var newDate = date.substring(0, 4) + '-' + date.substring(5, 7) + '-' + date.substring(8, 10);
      return newDate;
    }
    this.payDetail = {};
    if (this.analysisType == 'product' || this.analysisType == 'sale' || this.analysisType == 'income') {
      if (this.period == 'thisYear') {
        var path = this.url + '/orderList/year/' + this.storeId + '/' + date;
      } else if (this.period == 'thisMon') {
        var path = this.url + '/orderList/mon/' + this.storeId + '/' + date;
      } else if (this.period == 'today') {
        var path = this.url + '/orderList/day/' + this.storeId + '/' + date;
      } else if (this.period == 'thisWeek') {
        var path = this.url + '/orderList/day/' + this.storeId + '/' + date;
      } else {
        var path = this.url + '/orderList/day/' + this.storeId + '/' + date;
      }
      //console.log(path);
      // console.log()
      // if(this.updateTime&&this.updateTime>)
      this.fetchURL('get', path, {})
        .then(async res => {
          //console.log(res);
          this.updateTime = moment().format('YYYY-MM-DDTHH:mm');//console.log(this.updateTime)
          for (const key in res) {
            var orderItem = res[key]; //console.log(orderItem, key);
            this.orderQuan++;
            // if (orderItem['status'] == 'success') { this.calcOrderTotal(orderItem); }
            if (orderItem['status'] == 'cancel') { } else { await this.calcOrderTotal(orderItem); }
          }
          //console.log(res);
          // this.loading.dismiss();//.then(() => { this.presentToast('請重新整理') });//.then(res => { console.log(res); })
          // }).catch(e => { this.loading.dismiss(); });//console.log('httpClient_error', e); });
        }).catch(e => { });//console.log('httpClient_error', e); });
    }
    if (this.analysisType == 'expense' || this.analysisType == 'sale') {
      if (this.period == 'thisYear') {
        var path = this.url + '/reportRecord/year/' + this.storeId + '/' + date;
      } else if (this.period == 'thisMon') {
        var path = this.url + '/reportRecord/mon/' + this.storeId + '/' + date;
      } else if (this.period == 'today') {
        var path = this.url + '/reportRecord/day/' + this.storeId + '/' + date;
      } else if (this.period == 'thisWeek') {
        var path = this.url + '/reportRecord/day/' + this.storeId + '/' + date;
      } else {
        var path = this.url + '/reportRecord/day/' + this.storeId + '/' + date;
      }

      this.fetchURL('get', path, {})
        .then(async res => {
          // console.log(res);
          // console.log( Object.values(res).length);
          for (let index = 0; index < Object.values(res).length; index++) {
            var reportItem = res[index]; //console.log(index,reportItem);
            // for (const key in res) {
            // var reportItem = res[key];//console.log(reportItem);
            //  await this.calcReportTotal(reportItem);
            try {
              await this.calcReportTotal(reportItem); // 确保异步任务完成
            } catch (error) {
              console.error(`Error processing index ${index}:`, error);
            }
          }
          //   this.loading.dismiss();//.then(() => { this.presentToast('請重新整理') });//.then(res => { console.log(res); })
          // }).catch(e => { this.loading.dismiss(); });//console.log('httpClient_error', e); });
        }).catch(e => { });//console.log('httpClient_error', e); });
    }
    // });
  }

  calcOrderTotal(keyList) {
    // console.log('calcOrderTotal', keyList);
    // console.log('accountIncome', this.accountIncome, 'this.report', this.report, this.report[keyList['payment']], 'keyList', keyList['payment']);
    if (this.analysisType == 'sale') {//console.log('report', this.report);
      this.income += keyList['subtotal']; //console.log(this.income);
      if (this.report[keyList['payment']]) {
        if (this.report[keyList['payment']] == '現金') { this.cash_surplus += keyList['subtotal']; }
        this.accountIncome[this.report[keyList['payment']]]['total'] += keyList['subtotal'];
        this.setPayDetail('order', 'income', this.report[keyList['payment']], keyList);
      } else {
        this.accountIncome['轉帳']['total'] += keyList['subtotal'];
        this.setPayDetail('order', 'income', '轉帳', keyList);
      }// console.log('cash_surplus', this.cash_surplus); 
      this.changeRef.detectChanges();
    } else if (this.analysisType == 'income') {//console.log('report', this.report);//console.log('status_已完成', other);
      if (keyList['mealStyle'] == '外送') {
        this.delivery += keyList['subtotal'];
        this.accountDelivery[this.report[keyList['payment']]]['total'] += keyList['subtotal'];
      } else if (keyList['mealStyle'] == '自取') {
        this.takeOut += keyList['subtotal'];
        this.accountTakeOut[this.report[keyList['payment']]]['total'] += keyList['subtotal'];
      } else {
        this.stayIn += keyList['subtotal'];
        this.accountStayIn[this.report[keyList['payment']]]['total'] += keyList['subtotal'];
      }

      var path = this.url + '/itemList/getSellingItem/' + this.storeId + '/' + keyList['orderKey'];
      this.fetchURL('get', path, {})
        .then(res => {
          for (const key in res) {
            var itemList = res[key]; //console.log('itemList', itemList);
            // if (this.menuList.hasOwnProperty(itemList['prodName'])) {
            this.quan += itemList['quan'];
            this.amount += itemList['quan'] * itemList['price'];
            // }else{}
          }
        }).catch(e => { });//console.log('httpClient_error', e); });
      this.changeRef.detectChanges();
      //console.log(this.quan / this.orderQuan);
    } else {
      //console.log('keyList', keyList);
      var path = this.url + '/itemList/getSellingItem/' + this.storeId + '/' + keyList['orderKey'];
      this.fetchURL('get', path, {})
        .then(async res => {
          for (const key in res) {
            //console.log(res);
            var item = await res[key]; //console.log(key, item);
            //console.log(this.menuList[item['prodName']])
            this.quan += item['quan'];
            this.amount += item['quan'] * item['price'];
            console.log(item['className'], item['prodName'], this.menuList.hasOwnProperty(item['prodName']))
            if (this.menuClass.hasOwnProperty(item['className'])) {
              this.menuClass[item['className']]['quan'] += item['quan'];
              this.menuClass[item['className']]['amount'] += item['quan'] * item['price'];

              if (this.menuList.hasOwnProperty(item['prodName'])) {
                if (keyList['status'] == 'success') {
                  this.menuList[item['prodName']]['finished']['quan'] += item['quan'];
                  this.menuList[item['prodName']]['finished']['amount'] += item['quan'] * item['price'];
                } else if (keyList['status'] == 'cancel') {
                } else {
                  this.menuList[item['prodName']]['unFinished']['quan'] += item['quan'];
                  this.menuList[item['prodName']]['unFinished']['amount'] += item['quan'] * item['price'];
                }
              }
            } else {
              if (this.menuClass_other[item['className']]) { } else {
                this.menuClass_other[item['className']] = {};
                this.menuClass_other[item['className']]['className'] = item['className'];
                this.menuClass_other[item['className']]['quan'] = 0;
                this.menuClass_other[item['className']]['amount'] = 0;
              }
              this.menuClass_other[item['className']]['quan'] += item['quan'];
              this.menuClass_other[item['className']]['amount'] += item['quan'] * item['price'];

              if (this.menuList_other[item['prodName']]) { } else {
                this.menuList_other[item['prodName']] = {};
                this.menuList_other[item['prodName']]['prodName'] = item['prodName'];
                this.menuList_other[item['prodName']]['className'] = item['className'];
                this.menuList_other[item['prodName']]['finished'] = {};
                this.menuList_other[item['prodName']]['finished']['quan'] = 0;
                this.menuList_other[item['prodName']]['finished']['quanPercent'] = 0;
                this.menuList_other[item['prodName']]['finished']['amount'] = 0;
                this.menuList_other[item['prodName']]['finished']['amountPercent'] = 0;

                this.menuList_other[item['prodName']]['unFinished'] = {};
                this.menuList_other[item['prodName']]['unFinished']['quan'] = 0;
                this.menuList_other[item['prodName']]['unFinished']['quanPercent'] = 0;
                this.menuList_other[item['prodName']]['unFinished']['amount'] = 0;
                this.menuList_other[item['prodName']]['unFinished']['amountPercent'] = 0;
              }
              if (keyList['status'] == 'success') {
                this.menuList_other[item['prodName']]['finished']['quan'] += item['quan'];
                this.menuList_other[item['prodName']]['finished']['amount'] += item['quan'] * item['price'];
              } else if (keyList['status'] == 'cancel') {
              } else {
                this.menuList_other[item['prodName']]['unFinished']['quan'] += item['quan'];
                this.menuList_other[item['prodName']]['unFinished']['amount'] += item['quan'] * item['price'];
              }
            }
            // if (this.menuList.hasOwnProperty(item['prodName'])) {

            // } else {

            // }//console.log(item);
          }
          //console.log(this.menuClass, this.amount, this.quan);
          this.changeRef.detectChanges();
          /*var itemList = res[key]; console.log('itemList', itemList);
            this.quan += itemList['quan'];
            this.amount += itemList['quan'] * itemList['price'];
            this.orderQuan++;
          }*/
          // }).catch(e => { console.log('httpClient_error', e); });
        }).catch(e => { });//console.log('httpClient_error', e); });
    }
  }


  calcReportTotal(keyList) {
    //console.log('calcReportTotal', keyList);
    //console.log(this.analysisType, this.categoryList);
    if (this.analysisType == 'expense') {
      var amount = parseInt(keyList['amount']);
      if (keyList['categoryType'] == 'expense') {
        this.expense += amount;
      }
      //console.log('true', keyList, this.categoryList, amount);
      if (this.categoryList[keyList['category']]) {
        this.categoryList[keyList['category']]['total'] += amount;
      }
      this.setPayDetail('report', 'category', keyList['category'], keyList);
    } else {
      var amount = parseInt(keyList['amount']);
      var account = keyList['payment'];
      if (keyList['categoryType'] == 'expense') {
        if (this.accountExpense[this.report[account]]) {
          this.expense += amount; //console.log('expense', this.report[account], account, amount, this.accountExpense);
          this.accountExpense[this.report[account]]['total'] += amount;
          if (this.report[account] == '現金') { this.cash_surplus -= amount; }// console.log('report_expense', this.cash_surplus);
          this.setPayDetail('report', 'expense', this.report[account], keyList);
          //console.log('expense', this.accountExpense);
        } else {
          this.expense += amount; //console.log('expense', '員工代付', account, amount, this.accountExpense);
          this.accountExpense['員工代付']['total'] += amount;
          this.setPayDetail('report', 'expense', '員工代付', keyList);
          //console.log('expense', this.accountExpense);

          this.transfer -= amount; //console.log('transfer', this.report[account], account, this.accountTransfer);
          this.accountTransfer[this.report[account]]['total'] -= amount;
          this.setPayDetail('report', 'transfer', this.report[account], keyList);
          //console.log('transfer', this.accountTransfer);
        }
      } else if (keyList['categoryType'] == 'income') {
        this.income += amount; //console.log('income', this.report[account], account, this.accountIncome);
        this.accountIncome[this.report[account]]['total'] += amount;
        if (this.report[account] == '現金') { this.cash_surplus += amount; } //console.log('report_income', this.cash_surplus);
        this.setPayDetail('report', 'income', this.report[account], keyList);
        //console.log('income', this.accountIncome);
      } else {
        var employee = keyList['employee'];
        //console.log('transfer', this.report[employee], keyList, this.accountTransfer);
        if (keyList['category'] == '取出零用金') {
          if (this.report[account] == '現金') { this.cash_surplus -= amount; } //console.log('report_transfer', this.cash_surplus); 
          this.transfer -= amount;
          this.accountTransfer[this.report[employee]]['total'] -= amount;
        } else {
          if (this.report[account] == '現金') { this.cash_surplus += amount; } //console.log('report_transfer', this.cash_surplus); 
          this.transfer += amount;
          this.accountTransfer[this.report[employee]]['total'] += amount;
        }
        this.setPayDetail('report', 'transfer', this.report[employee], keyList);
        //console.log('transfer', this.accountTransfer);
      }
    }
  }


  setPayDetail(type, categoryType, payType, id) {
    //console.log('setPayDetail', type, categoryType, payType, id);
    var date = this.dateFormat(id['date']);

    if (!this.payDetail[categoryType]) { this.payDetail[categoryType] = {}; }
    if (!this.payDetail[categoryType][payType]) { this.payDetail[categoryType][payType] = {}; }
    if (!this.payDetail[categoryType][payType][date['year']]) { this.payDetail[categoryType][payType][date['year']] = {}; }
    if (!this.payDetail[categoryType][payType][date['year']][date['mon']]) { this.payDetail[categoryType][payType][date['year']][date['mon']] = {}; }
    if (!this.payDetail[categoryType][payType][date['year']][date['mon']][date['date']]) { this.payDetail[categoryType][payType][date['year']][date['mon']][date['date']] = {}; }
    if (!this.payDetail[categoryType][payType][date['year']][date['mon']][date['date']][date['year'] + '-' + date['mon'] + '-' + date['date']]) { this.payDetail[categoryType][payType][date['year']][date['mon']][date['date']][date['year'] + '-' + date['mon'] + '-' + date['date']] = {}; }
    if (type == 'order') {
      this.payDetail[categoryType][payType][date['year']][date['mon']][date['date']][date['year'] + '-' + date['mon'] + '-' + date['date']][id['orderKey']] = {
        showName: id['numberPlate'] + id['mealStyle'],
        account: id['payment'],
        amount: id['subtotal'],
        remark: id['status'],
        date: id['date'],
        key: id['orderKey'],
        source: 'order'
      }
    } else {
      this.payDetail[categoryType][payType][date['year']][date['mon']][date['date']][date['year'] + '-' + date['mon'] + '-' + date['date']][id['reportKey']] = {
        showName: id['category'],
        account: id['payment'],
        amount: id['amount'],
        remark: id['remark'],
        date: id['date'],
        key: id['reportKey'],
        source: 'report'
      }
    }
    //console.log(this.payDetail);
  }

  showPayDetail;
  pay = '';
  categoryType;
  goToPayDetail(pay, categoryType) {
    console.log(this.payDetail, categoryType, pay);
    this.categoryType = categoryType;
    if (this.payDetail[categoryType][pay]) {
      /* this.afDB.list(this.storeId + '/payDetail/' + categoryType).set(pay, this.payDetail[categoryType][pay]);
       this.afDB.list(this.storeId + '/payDetail').set('startDate', this.start);
       this.afDB.list(this.storeId + '/payDetail').set('endDate', this.end);*/
      this.analysisType = 'payDetail';
      this.showPayDetail = this.payDetail[categoryType][pay];
      this.pay = pay;
      //console.log(this.payDetail[categoryType][pay]);
      //console.log(this.start, this.end);
      //this.router.navigateByUrl('/payDetail/' + categoryType + '/' + pay);
    } else { this.presentToast('無資料'); }
  }

  calcDuringTime() {
    //this.presentLoading(1500);
    //this.start = '2020/12/20'; this.end = '2021/01/04';
    //this.start = '2020/03/30'; this.end = '2020/03/30';
    //this.start = '2020/03/21'; this.end = '2020/03/27';
    //this.start = '2020/03/28'; this.end = '2020/04/03';
    //this.start = '2020/03/20'; this.end = '2020/05/28';
    //this.start = '2020/11/20'; this.end = '2021/03/04';
    var startYear = this.start.substring(0, 4);
    var startMon = this.start.substring(5, 7);
    var startDay = this.start.substring(8);

    var endYear = this.end.substring(0, 4);
    var endMon = this.end.substring(5, 7);
    var endDay = this.end.substring(8);
    if (startYear == endYear) {
      if (startMon == endMon) {
        if (startDay == endDay) {
          //2020/03/30-2020/03/30
          this.duringTime(this.end);
        } else {
          //2020/03/22-2020/03/28
          this.calcDay(startDay, endDay, startYear, startMon);
        }
      } else {
        //console.log('endMon',parseInt(endMon), 'startMon',parseInt(startMon), (parseInt(endMon) - parseInt(startMon)))
        if ((parseInt(endMon) - parseInt(startMon)) > 1) {
          //2020/03/20-2020/05/28
          this.calcMonth(parseInt(startMon) + 1, endMon, startYear);
        } else {
          //2020/03/29-2020/04/04
          this.calcDay(1, endDay, startYear, endMon); console.log(1, endDay, startYear, endMon)
        } //console.log(startMon, endMon);
        var daysInMonth = moment(startYear + '-' + startMon).daysInMonth();
        this.calcDay(startDay, daysInMonth, startYear, startMon); console.log(startDay, daysInMonth, startYear, startMon)
      }
    } else {
      if ((parseInt(endMon) + 12 - parseInt(startMon)) > 1) {
        //2020/11/20-2021/03/04
        this.calcMonth(parseInt(startMon) + 1, 12, startYear);
        this.calcMonth(1, endMon, endYear);
      }
      //2020/12/20-2021/01/04
      var daysInMonth = moment(startYear + '-' + startMon).daysInMonth();
      this.calcDay(startDay, daysInMonth, startYear, startMon);
      this.calcDay(1, endDay, endYear, endMon);
    }
  }
  calcDay(s, e, y, m) {
    for (var i = parseInt(s); i <= e; i++) {
      if (i <= 9) { var d = '0' + i.toString(); } else { var d = i.toString(); }
      this.duringTime(y + '-' + m + '-' + d);
    }
  }
  calcMonth(s, e, y) {
    for (var j = (parseInt(s)); j <= parseInt(e); j++) {
      if (j <= 9) { var jMonth = '0' + j.toString(); } else { var jMonth = j.toString(); }
      var jdaysInMonth = moment(y + '-' + jMonth, "YYYY-MM").daysInMonth();
      for (var i = 1; i <= jdaysInMonth; i++) {
        if (i <= 9) { var d = '0' + i.toString(); } else { var d = i.toString(); }
        this.duringTime(y + '-' + jMonth + '-' + d);
      }
    }
  }

  // async datetimePicker() {
  //   var startMon = [];
  //   var endMon = [];
  //   for (var i = 0; i < 12; i++) {
  //     if (i < 9) { var d = '0' + (i + 1).toString(); } else { var d = (i + 1).toString(); }
  //     //  startMon[i] = { text: parseInt(d) + '月', value: d };//console.log(day[i]);
  //     //  endMon[i] = { text: parseInt(d) + '月', value: d };//console.log(day[i]);
  //     startMon[i] = { text: d, value: d };//console.log(day[i]);
  //     endMon[i] = { text: d, value: d };//console.log(day[i]);
  //   }
  //   var endDay = [];
  //   var startDay = [];
  //   for (var i = 0; i < 31; i++) {
  //     if (i < 9) { var d = '0' + (i + 1).toString(); } else { var d = (i + 1).toString(); }
  //     startDay[i] = { text: d, value: d };//console.log(day[i]);
  //     endDay[i] = { text: d, value: d };//console.log(day[i]);
  //   }
  //   var startYear = [];
  //   var endYear = [];
  //   var thisYear = parseInt(moment().format('YYYY'));
  //   var years = 2020;
  //   console.log('years', years);
  //   for (let i = 0; i < 6; i++) {
  //     startYear[i] = { text: years + i, value: years + i };//console.log(day[i]);
  //     endYear[i] = { text: years + i, value: years + i };//console.log(day[i]);
  //   }

  //   const picker = await this.picker.create({
  //     cssClass:'pickerFont',
  //     columns: [
  //       { name: 'startYear', options: startYear },
  //       { name: 'startMons', options: startMon }, { name: 'startDays', options: startDay },
  //       //  { name: 'space2', options: [{ text: '-', value: '-' }] },         // { name: 'space3', options: [{ text: '', value: '' }] }
  //       // { name: 'endYear', options: endYear },
  //       // { name: 'endMons', options: endMon }, { name: 'endDays', options: endDay },
  //     ],
  //     buttons: [{
  //       text: '取消', handler: () => { }
  //     }, {
  //       text: '確定起始日期', handler: data => {
  //         this.period = '';
  //         if (data.startMons.value <= data.endMons.value) {
  //           this.start = data.startYear.value + '/' + data.startMons.value + '/' + data.startDays.value;
  //           this.end = data.endYear.value + '/' + data.endMons.value + '/' + data.endDays.value;
  //         } else {
  //           this.start = data.endYear.value + '/' + data.endMons.value + '/' + data.endDays.value;
  //           this.end = data.startYear.value + '/' + data.startMons.value + '/' + data.startDays.value;
  //         }
  //         //this.ngOnInit();
  //         //this.changeDuringTime('pickerDate');
  //         this.calcDuringTime();
  //       }
  //     }]
  //   });
  //   picker.onDidDismiss();
  //   await picker.present();
  // }
  initDateTime() {
    var startMon = [];
    var endMon = [];
    for (var i = 0; i < 12; i++) {
      if (i < 9) { var d = '0' + (i + 1).toString(); } else { var d = (i + 1).toString(); }
      //  startMon[i] = { text: parseInt(d) + '月', value: d };//console.log(day[i]);
      //  endMon[i] = { text: parseInt(d) + '月', value: d };//console.log(day[i]);
      startMon[i] = { text: d, value: d };//console.log(day[i]);
      endMon[i] = { text: d, value: d };//console.log(day[i]);
    }
    var endDay = [];
    var startDay = [];
    for (var i = 0; i < 31; i++) {
      if (i < 9) { var d = '0' + (i + 1).toString(); } else { var d = (i + 1).toString(); }
      startDay[i] = { text: d, value: d };//console.log(day[i]);
      endDay[i] = { text: d, value: d };//console.log(day[i]);
    }
    var startYear = [];
    var endYear = [];
    var thisYear = parseInt(moment().format('YYYY'));
    var years = 2020;
    console.log('years', years);
    for (let i = 0; i < 6; i++) {
      startYear[i] = { text: years + i, value: years + i };//console.log(day[i]);
      endYear[i] = { text: years + i, value: years + i };//console.log(day[i]);
    }
  }

  async startDate() {
    var startMon = [];
    var endMon = [];
    for (var i = 0; i < 12; i++) {
      if (i < 9) { var d = '0' + (i + 1).toString(); } else { var d = (i + 1).toString(); }
      //  startMon[i] = { text: parseInt(d) + '月', value: d };//console.log(day[i]);
      //  endMon[i] = { text: parseInt(d) + '月', value: d };//console.log(day[i]);
      startMon[i] = { text: d, value: d };//console.log(day[i]);
      endMon[i] = { text: d, value: d };//console.log(day[i]);
    }
    var endDay = [];
    var startDay = [];
    for (var i = 0; i < 31; i++) {
      if (i < 9) { var d = '0' + (i + 1).toString(); } else { var d = (i + 1).toString(); }
      startDay[i] = { text: d, value: d };//console.log(day[i]);
      endDay[i] = { text: d, value: d };//console.log(day[i]);
    }
    var startYear = [];
    var endYear = [];
    var thisYear = parseInt(moment().format('YYYY'));
    var years = 2021;
    var selectedThisYearIndex, selectedEndYearIndex;
    console.log('years', years);
    for (let i = 0; i < 6; i++) {
      startYear[i] = { text: years + i, value: years + i };//console.log(day[i]);
      endYear[i] = { text: years + i, value: years + i };//console.log(day[i]);
      if ((years + i).toString() == moment().format('YYYY')) { selectedThisYearIndex = i; selectedEndYearIndex = i; }
    }
    let now = moment()

    const picker = await this.picker.create({
      cssClass: 'pickerFont',
      columns: [
        { name: 'startYear', options: startYear, selectedIndex: selectedThisYearIndex },
        { name: 'startMons', options: startMon, selectedIndex: parseInt(moment().format('MM')) - 1 }, { name: 'startDays', options: startDay, selectedIndex: parseInt(moment().format('DD')) - 1 },
        //  { name: 'space2', options: [{ text: '-', value: '-' }] },         // { name: 'space3', options: [{ text: '', value: '' }] }
        // { name: 'endYear', options: endYear },
        // { name: 'endMons', options: endMon }, { name: 'endDays', options: endDay },
      ],
      buttons: [{
        text: '取消', handler: () => { }
      }, {
        text: '確定起始日期', handler: data => {
          this.start = data.startYear.value + '-' + data.startMons.value + '-' + data.startDays.value;
          console.log(this.start);
          this.endDate();
        }
      }]
    });
    picker.onDidDismiss();
    await picker.present();
  }
  async endDate() {
    var startMon = [];
    var endMon = [];
    for (var i = 0; i < 12; i++) {
      if (i < 9) { var d = '0' + (i + 1).toString(); } else { var d = (i + 1).toString(); }
      //  startMon[i] = { text: parseInt(d) + '月', value: d };//console.log(day[i]);
      //  endMon[i] = { text: parseInt(d) + '月', value: d };//console.log(day[i]);
      startMon[i] = { text: d, value: d };//console.log(day[i]);
      endMon[i] = { text: d, value: d };//console.log(day[i]);
    }
    var endDay = [];
    var startDay = [];
    for (var i = 0; i < 31; i++) {
      if (i < 9) { var d = '0' + (i + 1).toString(); } else { var d = (i + 1).toString(); }
      startDay[i] = { text: d, value: d };//console.log(day[i]);
      endDay[i] = { text: d, value: d };//console.log(day[i]);
    }
    var startYear = [];
    var endYear = [];
    var thisYear = parseInt(moment().format('YYYY'));
    var years = 2021;
    var selectedThisYearIndex, selectedEndYearIndex;
    console.log('years', years);
    for (let i = 0; i < 6; i++) {
      startYear[i] = { text: years + i, value: years + i };//console.log(day[i]);
      endYear[i] = { text: years + i, value: years + i };//console.log(day[i]);
      if ((years + i).toString() == moment().format('YYYY')) { selectedThisYearIndex = i; selectedEndYearIndex = i; }
    }
    const picker = await this.picker.create({
      cssClass: 'pickerFont',
      columns: [
        // { name: 'startYear', options: startYear },
        // { name: 'startMons', options: startMon }, { name: 'startDays', options: startDay },
        //  { name: 'space2', options: [{ text: '-', value: '-' }] },         // { name: 'space3', options: [{ text: '', value: '' }] }
        { name: 'endYear', options: endYear, selectedIndex: selectedEndYearIndex },
        { name: 'endMons', options: endMon, selectedIndex: parseInt(moment().format('MM')) - 1 }, { name: 'endDays', options: endDay, selectedIndex: parseInt(moment().format('DD')) - 1 },
      ],
      buttons: [{
        text: '取消', handler: () => { }
      }, {
        text: '確定結束日期', handler: data => {
          this.period = '';
          // if (data.startMons.value <= data.endMons.value) {
          // this.start = data.startYear.value + '-' + data.startMons.value + '-' + data.startDays.value;
          this.end = data.endYear.value + '-' + data.endMons.value + '-' + data.endDays.value;
          // } else {
          //   this.start = data.endYear.value + '-' + data.endMons.value + '-' + data.endDays.value;
          //   this.end = data.startYear.value + '-' + data.startMons.value + '-' + data.startDays.value;
          // }
          //this.ngOnInit();
          //this.changeDuringTime('pickerDate');
          console.log(this.end);
          this.calcDuringTime();
        }
      }]
    });
    picker.onDidDismiss();
    await picker.present();
  }



  goToReport() {
    this.router.navigateByUrl('/tabs/(report:report)');
  }

  swipe(e) {//2 右往左 mon+1   4 左往右 mon-1
    if (e.direction == 4) {
      this.goBack();
    } else {
      console.log(e.direction);
    }
  }
  goToDetail(key) {
    console.log(key);
    var date = moment(key['date']).format('YYYYMMDD');
    if (key['source'] == 'order') {//orderDetail/20201105/-MLM-q2LSr3YAAhtSB_3
      this.router.navigateByUrl('/orderDetail/' + date + '/' + key['key']);
      //this.router.navigateByUrl('/orderDetail/' + key['key']);
      /*
      account: "未收"
      amount: 30
      date: "2020/11/05"
      key: "-ML0nA5cNF7JujHHZGKj"
      remark: "已完成"
      showName: "001自取"
      source: "order"
      */
    } else {    //addNewExpense/20201128/-MNCEKg4YyeCY0ewEQg7
      /*
      account: "收銀台A"
      amount: "1500"
      date: "2020/11/03"
      key: "-MLBAShq7r4pyr6GdcsQ"
      remark: ""
      showName: "柳丁"
      source: "report"
      */
      this.router.navigateByUrl('/addNewExpense/' + date + '/' + key['key']);
    }
  }

  goBack() {
    if (this.analysisType == 'expense' || this.analysisType == 'income' || this.analysisType == 'payDetail') {
      this.changeType('sale');
    } else {
      this.navCtrl.back();
    }
    //  this.router.navigateByUrl('/tabs/(orderList:orderList)');
  }
  changeType(type) {
    this.quan = 0;
    this.amount = 0;
    this.analysisType = type;
    console.log(type);
    if (type == 'sale') {
      this.resetAccount();
    } else if (type == 'expense') {
      this.showCategory();
    } else if (type == 'income') {
      this.showCategory();
    } else {
      this.resetMenuClass();
    }

  }
  //this.presentLoading();
  async presentLoading(sec) {
    const loading = await this.loading.create({
      cssClass: 'my-custom-class',
      translucent: true,
      message: '計算中.....',
      duration: sec
    });
    await loading.present();
    const { role, data } = await loading.onDidDismiss();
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

  dateFormat(nowDate) {
    //"2019/05/22";
    var year = nowDate.substring(0, 4);
    var mon = nowDate.substring(5, 7);
    var date = nowDate.substring(8, 10);
    var min = date.substring(11, 13);
    var sec = date.substring(14);

    //console.log(year, mon, date);
    var format = {};
    format['year'] = year;
    format['mon'] = mon;
    format['date'] = date;
    format['min'] = date;
    format['sec'] = date;
    //console.log(format['year'], format['mon'], format['date']);
    return format;
  }
  checkPageEncrypt() {
    /* var encrypt;
       this.afDB.database.ref(this.userId + '/setting/encrypt/reportPage')
         .once('value', function (snapshot) {
           encrypt = snapshot.val(); console.log('encrypt', encrypt);
         }).then(e => {
           if (encrypt) {
             this.checkPage();
           } else {}      });*/
    if (this.analysisType == 'sale') {
      this.resetAccount();
    } else if (this.analysisType == 'expense') {
      this.showCategory();
    } else {
      this.resetMenuClass();
    }

  }

  async checkPage() {
    const alert = await this.alertController.create({
      header: '此頁面已加密，請輸入密碼',
      inputs: [{ name: 'pagePsw', type: 'password' }],
      buttons: [
        {
          text: '取消', role: 'cancel', cssClass: 'secondary', handler: () => {
            console.log('取消');
            this.presentToast('密碼錯誤，返回上頁');
            this.router.navigateByUrl('/tabs/(report:report)');
          }
        }, {
          text: '確定', handler: data => {
            /* var pass;
             this.afDB.database.ref(this.userId + '/setting/encrypt/pagePassW').once('value', function (snapshot) {
               pass = snapshot.val(); console.log(pass);
             }).then(e => {
               if (data.pagePsw == pass) {*/
            if (this.analysisType == 'sale') {
              this.resetAccount();
            } else if (this.analysisType == 'expense') {
              this.showCategory();
            } else {
              this.resetMenuClass();
            }
            /*    } else {
                  this.presentToast('密碼錯誤，返回上頁');
                  this.router.navigateByUrl('/tabs/(report:report)');
                }
              });*/
          }
        }
      ]
    });
    await alert.present();
  }
  doRefresh(event) {
    if (this.analysisType == 'sale') {
      this.resetAccount();
    } else if (this.analysisType == 'expense') {
      this.showCategory();
    } else {
      this.resetMenuClass();
    }
    setTimeout(() => {
      console.log('Async operation has ended');
      event.target.complete();
    }, 2000);
  }

  //====================================fetchURL====================================================
  fetchURL(method: string, path: string, body: Object) {
    var option = { headers: new HttpHeaders({ 'Content-Type': 'application/json' }) };
    var proxy = '';//'https://cors-anywhere.herokuapp.com/';
    if (method == 'get') {
      return new Promise<Object>((resolve, reject) => {
        this.httpClient.get(proxy + path)//.subscribe(res => { resolve(res); }, error => { console.log('httpClient_error', error); reject(error); });
          .subscribe(res => { resolve(res); }, error => { reject(error); });//console.log('httpClient_error', JSON.stringify(error)); });
      });
    } else if (method == 'post') {
      return new Promise<Object>((resolve, reject) => {
        this.httpClient.post(proxy + path, body, option)//.subscribe(res => { resolve(res); }, error => { console.log('httpClient_error', error); reject(error); });
          .subscribe(res => { resolve(res); }, error => { reject(error); });//console.log('httpClient_error', JSON.stringify(error)); });
      });
    } else if (method == 'patch') {
      return new Promise<Object>((resolve, reject) => {
        this.httpClient.patch(proxy + path, body, option)//.subscribe(res => { resolve(res); }, error => { console.log('httpClient_error', error); reject(error); });
          .subscribe(res => { resolve(res); }, error => { reject(error); });//console.log('httpClient_error', JSON.stringify(error)); });
      });
    } else if (method == 'delete') {
      return new Promise<Object>((resolve, reject) => {
        this.httpClient.delete(proxy + path, option)//.subscribe(res => { resolve(res); }, error => { console.log('httpClient_error', error); reject(error); });
          .subscribe(res => { resolve(res); }, error => { reject(error); });//console.log('httpClient_error', JSON.stringify(error)); });
      });
    } else { alert('method不屬於其中'); }
  }
}