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

import { Tabs, Tab } from '@ionic/angular';

import { LoadingController } from '@ionic/angular';
import { NativeStorage } from '@ionic-native/native-storage/ngx';
import { HTTP } from '@ionic-native/http/ngx';
import { HttpClient, HttpHeaders, HttpErrorResponse } from '@angular/common/http';
import 'rxjs/add/operator/map'
import { ChangeDetectorRef } from '@angular/core'
import { format, resolve } from 'url';
import { rejects } from 'assert';

@Component({
  selector: 'app-add-new-expense',
  templateUrl: './add-new-expense.page.html',
  styleUrls: ['./add-new-expense.page.scss'],
})


export class AddNewExpensePage implements OnInit {

  constructor(private localNotifications: LocalNotifications,
    public alertController: AlertController, public toastController: ToastController,
    public navCtrl: NavController, private router: Router, private route: ActivatedRoute,
    public actionSheetController: ActionSheetController, private picker: PickerController,
    private navStorage: NativeStorage,
    private http: HTTP, private httpClient: HttpClient, public loading: LoadingController,
    private changeRef: ChangeDetectorRef
  ) { }

  objectValues = Object.values;
  objectKeys = Object.keys;

  orderByTime(prop: string) {
    var spec = Object.values(prop).sort(function (one, two) {
      return one['createTime'] - two['createTime'];
    });
    return spec;
  }

  url = 'http://www.freeshops.co:3000';
  storeId;
  status;
  identity;
  userId;

  categoryType = 'expense';
  categoryList = {};
  reportKey;

  //input
  showAmount: number;
  showRemark = '';


  //editPage
  currDate;
  showAccount;
  showCategory;
  pickerDate;
  pickerYear;

  recordList;

  pageType = 'addPage'; //editPage
  accounType;
  accountList;


  showEmployee;


  ngOnInit() {
    this.navStorage.getItem('shopInfo').then(
      data => {
        console.log(data);
        this.storeId = data['nowUser'];
        this.status = data['status'];
        this.identity = data['identity']
        //============================================
        this.initData();
        //============================================
      }, error => {
        console.log(error);
        //this.storeId = 'store111';
        //this.initData();
        this.router.navigateByUrl('/login'); console.log('goToLogin');
      });
  }
  initData() {
    if (this.route.snapshot.paramMap.get('date')) { //有日期就是編輯 沒有就給今天
      var date = this.route.snapshot.paramMap.get('date');
    } else {
      var date = moment().format('YYYYMMDD');
    }
    this.currDate = this.dateFormat(date); console.log('currDate', this.currDate);
    this.pickerDate = moment(date).format('YYYY-MM-DD');
    this.pickerYear = parseInt(this.currDate['year']);
    this.reportKey = this.route.snapshot.paramMap.get('key');
    this.categoryType = 'expense';
    this.getAccount();

    if (this.reportKey) {
      this.pageType = 'editPage';
      this.updateEditPage();
    } else { }
    this.changeType('expense');
  }
  getAccount() {
    this.accounType = {};
    var path = this.url + '/accounType/' + this.storeId;

    this.http.get(path, {}, {})
      .then(res => {
        var data = Object.values(JSON.parse(res.data));
        this.accounType = data;
      }).catch(e => {
        this.http_client('get', path, {})
          .then(res => {
            this.accounType = res;
            console.log('accounType', this.accounType);
          }).catch(e => { console.log('httpClient_error', e); });
      });

    this.accountList = {};
    var path = this.url + '/accountList/' + this.storeId;

    this.http.get(path, {}, {})
      .then(res => {
        var data = Object.values(JSON.parse(res.data));
        for (const key in data) {
          var account = res[key];
          this.accountList[account['account']] = account;
        }
      }).catch(e => {
        this.http_client('get', path, {})
          .then(res => {
            for (const key in res) {
              var account = res[key];
              this.accountList[account['account']] = account;          //if (account['categoryType'] != 'expense') { }
            } console.log('accountList', this.accountList);
          }).catch(e => { console.log('httpClient_error', e); });
      });
  }

  ionViewWillEnter() {
    this.categoryType = 'expense';
    this.changeType('expense');

  }

  getCategory() {
    return new Promise<Object>((resolve, rejects) => {
      if (this.categoryList[this.categoryType]) {
        resolve();
      } else {
        var path = this.url + '/categoryList/' + this.storeId;

        this.http.get(path, {}, {})
          .then(res => {
            var data = Object.values(JSON.parse(res.data));
            for (let i = 0; i < Object.values(data).length; i++) {
              var categoryItem = res[i];
              if (this.categoryList[categoryItem['categoryType']]) { } else { this.categoryList[categoryItem['categoryType']] = {}; }
              this.categoryList[categoryItem['categoryType']][categoryItem['category']] = categoryItem;
              resolve();
            }
          }).catch(e => {
            this.http_client('get', path, {})
              .then(res => {
                for (let i = 0; i < Object.values(res).length; i++) {
                  var categoryItem = res[i];
                  if (this.categoryList[categoryItem['categoryType']]) { } else { this.categoryList[categoryItem['categoryType']] = {}; }
                  this.categoryList[categoryItem['categoryType']][categoryItem['category']] = categoryItem;
                  resolve();
                }
              }).catch(e => { console.log('httpClient_error', e); });
          });
      }
    });
  }

  changeType(type) {
    this.categoryType = type;
    this.getCategory().then(categoryList => {
      if (this.pageType != 'editPage') {
        this.showCategory = Object.values(this.categoryList[this.categoryType])[0]['category'];
      } else { }
    });
  }

  updateEditPage() {
    console.log('updateEditPage');
    var path = this.url + '/reportRecord/' + this.storeId + '/' + this.reportKey;

    this.http.get(path, {}, {})
      .then(res => {
        var data = Object.values(JSON.parse(res.data));
        var recordItem = data[0];
        this.showAmount = parseInt(recordItem['amount']);
        this.showAccount = recordItem['payment'];
        this.showCategory = recordItem['category'];
        this.categoryType = recordItem['categoryType'];
        this.showRemark = recordItem['remark'];
        if (recordItem['employee']) { this.showEmployee = recordItem['employee']; }
      }).catch(e => {
        this.http_client('get', path, {})
          .then(res => {
            var recordItem = res[0];
            this.showAmount = parseInt(recordItem['amount']);
            this.showAccount = recordItem['payment'];
            this.showCategory = recordItem['category'];
            this.categoryType = recordItem['categoryType'];
            this.showRemark = recordItem['remark'];
            if (recordItem['employee']) { this.showEmployee = recordItem['employee']; }
          }).catch(e => { console.log('httpClient_error', e); });
      });
  }


  async deleteExpense() {
    const alert = await this.alertController.create({
      header: '確定刪除此筆紀錄嗎？',
      buttons: [
        {
          text: '取消', role: 'cancel', cssClass: 'secondary', handler: () => { console.log('Confirm Cancel'); }
        }, {
          text: '確定', handler: data => {
            var path = this.url + '/prod_specify';
            this.http.get(path, {}, {})
              .then(res => {
                var data = Object.values(JSON.parse(res.data));
              }).catch(e => {
                this.http_client('get', path, {})
                  .then(res => {
                  }).catch(e => { console.log('httpClient_error', e); });
              });
            this.goToReport();
          }
        }
      ]
    });
    await alert.present();
  }


  async addCategory() {
    const alert = await this.alertController.create({
      header: '新增類別', //subHeader: '兩個字以內',
      inputs: [{ name: 'category', type: 'text', placeholder: '薪資、其他' },],
      buttons: [
        {
          text: '取消', role: 'cancel', cssClass: 'secondary', handler: () => { console.log('Confirm Cancel'); }
        }, {
          text: '確定', handler: data => {
            var path = this.url + '/categoryList';
            var body: Object = {
              storeId: this.storeId,
              'category': data.category,
              categoryType: this.categoryType
            }
            var headers = { 'Content-Type': 'application/x-www-form-urlencoded', 'charset': 'utf-8' };
            this.http.post(path, body, headers)
              .then(res => {
                var data = Object.values(JSON.parse(res.data));
              }).catch(e => {
                this.http_client('post', path, body)
                  .then(res => { }).catch(e => { console.log('httpClient_error', e); });
              });
          }
        }
      ]
    });
    await alert.present();
  }

  async editCategory(category) {
    const alert = await this.alertController.create({
      header: '編輯類別', //subHeader: '兩個字以內',
      inputs: [
        { name: 'category', type: 'text', value: category },
      ],
      buttons: [
        {
          text: '確定', handler: data => {
            var path = this.url + '/categoryList/' + this.storeId + '/' + category;
            var body: Object = {
              storeId: this.storeId,
              'category': data.category,
              categoryType: this.categoryType
            }
            var headers = { 'Content-Type': 'application/x-www-form-urlencoded', 'charset': 'utf-8' };
            this.http.patch(path, body, headers)
              .then(res => {
                var data = Object.values(JSON.parse(res.data));
              }).catch(e => {
                this.http_client('patch', path, body)
                  .then(res => { }).catch(e => { console.log('httpClient_error', e); });

              });
          }
        }, {
          text: '刪除', handler: () => {
            var path = this.url + '/categoryList/' + this.storeId + '/' + category;

            var headers = { 'Content-Type': 'application/x-www-form-urlencoded', 'charset': 'utf-8' };
            this.http.delete(path, {}, headers)
              .then(res => {
                var data = Object.values(JSON.parse(res.data));
              }).catch(e => {
                this.http_client('delete', path, {})
                  .then(res => { }).catch(e => { console.log('httpClient_error', e); });
              });
          }
        }, {
          text: '取消', role: 'cancel', cssClass: 'secondary', handler: () => { console.log('Confirm Cancel'); }
        }
      ]
    });
    await alert.present();
  }

  async addAccount(accounType) {
    const alert = await this.alertController.create({
      header: '新增帳戶',
      inputs: [{ name: 'account', type: 'text', placeholder: '帳戶名稱' }],
      buttons: [
        {
          text: '取消', role: 'cancel', cssClass: 'secondary', handler: () => {
            console.log('Confirm Cancel');
          }
        }, {
          text: '確定', handler: data => {
            if (data.account) {
              var hasAccountName = Object.values(this.accountList).some(acc => { return acc['account'] == data.account; });
              console.log('hasAccountName', hasAccountName);
              if (hasAccountName) {
                var path = this.url + '/accountList/' + this.storeId + '/' + data.account;
                var body: Object = {
                  catagoryType: 'share'
                }; var headers = { 'Content-Type': 'application/x-www-form-urlencoded', 'charset': 'utf-8' };
                this.http.patch(path, body, headers)
                  .then(res => {
                    this.accountList[data.account]['catagoryType'] = 'share';
                  }).catch(e => {
                    this.http_client('patch', path, body)
                      .then(res => {
                        this.accountList[data.account]['catagoryType'] = 'share';
                      }).catch(e => { console.log('httpClient_error', e); });
                  });
                //this.afDB.list(DBReport_AccountList + '/' + data.account).set('categoryType', 'share');
              } else {
                var path = this.url + '/accountList';
                var body: Object = {
                  storeId: this.storeId,
                  account: data.account,
                  accounType: accounType,
                  catagoryType: this.categoryType,
                  showInCheckOut: 0
                }; console.log(body);
                var headers = { 'Content-Type': 'application/x-www-form-urlencoded', 'charset': 'utf-8' };
                this.http.post(path, body, headers)
                  .then(res => {
                    var createTime = moment().format('YYYY-MM-DDTHH:mm:ss');
                    this.accountList[data.account] = {
                      account: data.account,
                      accounType: accounType,
                      categoryType: this.categoryType,
                      showInCheckOut: 0,
                      createTime: createTime
                    };
                  }).catch(e => {
                    this.http_client('post', path, body)
                      .then(res => {
                        var createTime = moment().format('YYYY-MM-DDTHH:mm:ss');
                        this.accountList[data.account] = {
                          account: data.account,
                          accounType: accounType,
                          categoryType: this.categoryType,
                          showInCheckOut: 0,
                          createTime: createTime
                        };
                      }).catch(e => { console.log('httpClient_error', e); });
                  });
              }
            } else {
              this.presentToast('未輸入名稱');
            }
          }
        }
      ]
    });
    await alert.present();
  }

  async editAccount(oldAccount) {
    const alert = await this.alertController.create({
      header: '編輯帳戶',
      inputs: [{ name: 'account', value: oldAccount['account'], type: 'text' }],
      buttons: [
        {
          text: '刪除', handler: data => {
            this.deleteAccount(oldAccount['account']);
          }
        }, {
          text: '確定', handler: data => {
            if (data.account == '') {
              this.presentToast('未輸入名稱');
            } else {
              if (data.account == oldAccount['account']) {
              } else {
                var path = this.url + '/accountList/' + this.storeId + '/' + oldAccount['account'];
                var body: Object = {
                  account: data.account
                };
                var headers = { 'Content-Type': 'application/x-www-form-urlencoded', 'charset': 'utf-8' };
                this.http.patch(path, body, headers)
                  .then(res => {
                    delete this.accountList[oldAccount['account']];
                    this.accountList[data.account] = {
                      account: data.account,
                      accounType: oldAccount['accounType'],
                      createTime: oldAccount['createTime'],
                      categoryType: oldAccount['categoryType'],
                      showInCheckOut: oldAccount['showInCheckOut']
                    };
                    this.changeRef.detectChanges();
                  }).catch(e => {
                    this.http_client('patch', path, body)
                      .then(res => {
                        delete this.accountList[oldAccount['account']];
                        this.accountList[data.account] = {
                          account: data.account,
                          accounType: oldAccount['accounType'],
                          createTime: oldAccount['createTime'],
                          categoryType: oldAccount['categoryType'],
                          showInCheckOut: oldAccount['showInCheckOut']
                        };
                        this.changeRef.detectChanges();
                      }).catch(e => { console.log('httpClient_error', e); });
                  });
              }
            }
          }
        }
      ]
    });
    await alert.present();
  }

  delete_DBAccount(account) {
    return new Promise<Object>((resolve, rejects) => {
      var path = this.url + '/accountList/' + this.storeId + '/' + account;
      var headers = { 'Content-Type': 'application/x-www-form-urlencoded', 'charset': 'utf-8' };
      this.http.delete(path, {}, headers)
        .then(res => {
          delete this.accountList[account];
          resolve();
        }).catch(e => {
          this.http_client('delete', path, {})
            .then(res => {
              delete this.accountList[account];
              resolve();
            }).catch(e => { console.log('httpClient_error', e); });
        });
    });
  }
  async deleteAccount(account) {
    const alert = await this.alertController.create({
      header: '確定刪除 ' + account + ' 嗎？',
      buttons: [
        {
          text: '取消', role: 'cancel', cssClass: 'secondary', handler: () => { console.log('Confirm Cancel'); }
        }, {
          text: '確定', handler: data => {
            this.delete_DBAccount(account).then(v => {
              this.presentToast('已刪除此帳戶');
              this.changeRef.detectChanges();
            });

          }
        }
      ]
    });
    await alert.present();
  }

  async editAccounType(old) {
    const alert = await this.alertController.create({
      header: '編輯群組名稱',
      inputs: [{ name: 'showName', value: old['showName'], type: 'text' }],
      buttons: [
        {
          text: '取消', role: 'cancel', cssClass: 'secondary', handler: () => { console.log('Confirm Cancel'); }
        }, {
          text: '確定', handler: data => {
            if (data.showName == old['showName'] || data.showName == '') {
            } else {
              var path = this.url + '/accounType/' + this.storeId + '/' + old['accounType'];
              var body: Object = {
                showName: data.showName
              };
              var headers = { 'Content-Type': 'application/x-www-form-urlencoded', 'charset': 'utf-8' };
              this.http.patch(path, body, headers)
                .then(res => {
                  var data = Object.values(JSON.parse(res.data));
                }).catch(e => {
                  this.http_client('patch', path, body)
                    .then(res => { }).catch(e => { console.log('httpClient_error', e); });
                });
            }
          }
        }
      ]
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

  checkField() {
    if (!this.showAmount) {
      this.presentToast('輸入金額');
    } else {
      if (this.categoryType) {
        if (!this.showAccount) {
          this.presentToast('選擇帳戶');
        } else {
          if (this.categoryType == 'transfer' && !this.showEmployee) {
            this.presentToast('選擇人員');
          } else {
            if (this.pageType == 'addPage') {
              this.saveRecord();
            } else {
              this.editRecoed();
            }
          }
        }
      } else {
        this.presentToast('選擇類別');
      }
    }
  }

  saveRecord() {
    var pickerDate = moment(this.pickerDate);
    if (this.categoryType == 'transfer') {
      var body: Object = {
        storeId: this.storeId,
        reportKey: moment().unix(),
        category: this.showCategory,
        categoryType: this.categoryType,
        employee: this.showAccount,
        amount: this.showAmount,
        date: pickerDate.format('YYYY-MM-DDTHH:mm:ss'),
        year: pickerDate.format('YYYY'),
        mon: pickerDate.format('YYYY-MM'),
        day: pickerDate.format('YYYY-MM-DD'),
        remark: this.showRemark
      }; console.log(body);
    } else {
      var body: Object = {
        storeId: this.storeId,
        reportKey: moment().unix(),
        category: this.showCategory,
        categoryType: this.categoryType,
        payment: this.showAccount,
        amount: this.showAmount,
        date: pickerDate.format('YYYY-MM-DDTHH:mm:ss'),
        year: pickerDate.format('YYYY'),
        mon: pickerDate.format('YYYY-MM'),
        day: pickerDate.format('YYYY-MM-DD'),
        remark: this.showRemark
      }; console.log(body);
    }
    var path = this.url + '/reportRecord';

    var headers = { 'Content-Type': 'application/x-www-form-urlencoded', 'charset': 'utf-8' };
    this.http.post(path, body, headers)
      .then(res => {
        var data = Object.values(JSON.parse(res.data));
        this.goToReport();
      }).catch(e => {
        this.http_client('post', path, body)
          .then(res => {
            this.goToReport();
          }).catch(e => { console.log('httpClient_error', e); });
      });
  }

  editRecoed() {
    var currDate = this.currDate['year'] + '-' + this.currDate['mon'] + '-' + this.currDate['day'];
    var pickerDate = moment(this.pickerDate);
    //if (pickerDate.format('YYYY-MM-DD') == currDate) {
    var body: Object = {
      storeId: this.storeId,
      reportKey: moment().unix(),
      category: this.showCategory,
      categoryType: this.categoryType,
      payment: this.showAccount,
      amount: this.showAmount,
      date: pickerDate.format('YYYY-MM-DDTHH:mm:ss'),
      year: pickerDate.format('YYYY'),
      mon: pickerDate.format('YYYY-MM'),
      day: pickerDate.format('YYYY-MM-DD'),
      remark: this.showRemark
    }; console.log(body);

    var path = this.url + '/reportRecord/' + this.storeId + '/' + this.reportKey;
    var headers = { 'Content-Type': 'application/x-www-form-urlencoded', 'charset': 'utf-8' };
    this.http.patch(path, body, headers)
      .then(res => {
        var data = Object.values(JSON.parse(res.data));
        this.goToReport();
      }).catch(e => {
        this.http_client('patch', path, body)
          .then(res => {
            this.goToReport();
          }).catch(e => { console.log('httpClient_error', e); });
      });
    /*  } else { //remove & add
        this.saveRecord();
      }*/
  }

  selectEmployee(employee) {
    this.showEmployee = employee;
  }

  selectAccount(account) {
    this.showAccount = account;
  }
  selectCategory(category) {
    this.showCategory = category;
  }
  goToAddBank() {
    //  if (this.pageType == 'addPage') {
    this.router.navigateByUrl('/addBank/' + this.categoryType + '/addNewExpense');
    //  } else {
    //  this.router.navigateByUrl('/addBank/' + this.reportKey);
    // }
  }

  goToReport() {
    this.router.navigateByUrl('/tabs/(report:report)');
  }

  //var days = this.dateFormat(date);
  dateFormat(orderDate) {
    //20190812
    var year = orderDate.substring(0, 4);
    var mon = orderDate.substring(4, 6);
    var day = orderDate.substring(6);
    //  console.log(year, mon, date);
    var date = {};
    date['year'] = year;
    date['mon'] = mon;
    date['day'] = day;
    //  console.log(format['year'], format['mon'], format['date']);
    return date;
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
