import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { Observable } from 'rxjs/Observable';
import { NavController } from '@ionic/angular';
import { NativeStorage } from '@ionic-native/native-storage/ngx';

import { Router } from '@angular/router';
import { ActivatedRoute } from '@angular/router';

import { ActionSheetController } from '@ionic/angular';
import { PickerController } from '@ionic/angular';

import { ToastController } from '@ionic/angular';
import { AlertController } from '@ionic/angular';
import { LoadingController } from '@ionic/angular';

import { HTTP } from '@ionic-native/http/ngx';
import { HttpClient, HttpHeaders, HttpErrorResponse } from '@angular/common/http';

import * as moment from 'moment';

@Component({
  selector: 'app-add-bank',
  templateUrl: './add-bank.page.html',
  styleUrls: ['./add-bank.page.scss'],
})
export class AddBankPage implements OnInit {

  constructor(public navCtrl: NavController, private navStorage: NativeStorage,
    private route: ActivatedRoute, private router: Router,
    public actionSheetController: ActionSheetController,
    public toastController: ToastController, public alertController: AlertController, public loading: LoadingController,
    private http: HTTP, private httpClient: HttpClient,
    private changeRef: ChangeDetectorRef

  ) { }

  objectValues = Object.values;
  objectKeys = Object.keys;

  orderByTime(prop: object) {
    var spec: any[] = Object.values(prop).sort(function (one, two) {//return one['createTime'] - two['createTime'];
      return parseInt(moment(one['createTime']).format('YYYYMMDDHHmmss')) - parseInt(moment(two['createTime']).format('YYYYMMDDHHmmss'));
    });
    return spec;
  }
  url = 'http://www.freeshops.co:3000';

  storeId;
  userId;
  status;
  identity;

  showAccount = '收銀台';

  accounType;
  accountList;

  pageName;
  categoryType;
  cardTitle = '新增帳戶';
  cardButtonName = '確定新增';

  ngOnInit() {
    this.navStorage.getItem('shopInfo').then(
      data => {
        console.log(data);
        this.storeId = data['nowUser'];
        this.status = data['status'];
        this.identity = data['identity']
        //============================================
        this.pageName = this.route.snapshot.paramMap.get('pageName');
        if (this.pageName == 'checkOut') {
        } else { }
        this.getAccount();
        this.categoryType = this.route.snapshot.paramMap.get('categoryType');
        //============================================
      }, error => {
       /* console.log(error);
        this.storeId = 'store111';
        this.userId = 'store111';
        this.identity = 'store';
        this.getAccount();
        this.categoryType = this.route.snapshot.paramMap.get('categoryType');

        //*/this.router.navigateByUrl('/login'); console.log('goToLogin');
      });
    /* 
    this.accounType = this.afDB.list(this.storeId + '/setting/accounType', ref => ref.orderByChild('createTime')).valueChanges();
    this.accountList = this.afDB.list(this.storeId + '/setting/accountList', ref => ref.orderByChild('createTime')).valueChanges();
    this.key = this.route.snapshot.paramMap.get('key');
     if (this.key) {
       this.pageType = 'editPage';
     } else {
       this.pageType = 'addPage';
     }
*/
    console.log('ngOnInit');
  }

  getAccount() {
    this.accounType = {};

    this.http.get(this.url + '/accounType/' + this.storeId, {}, {})
      .then(res => {
        var data = Object.values(JSON.parse(res.data));
        for (const key in data) {
          var accounType = res[key];
          this.accounType[accounType['showName']] = accounType;
        }
      }).catch(e => {
        this.http_client('get', this.url + '/accounType/' + this.storeId, {})
          .then(res => {
            for (const key in res) {
              var accounType = res[key];
              this.accounType[accounType['showName']] = accounType;
            }
            console.log('accounType', this.accounType);
          }).catch(e => { console.log('httpClient_error', e); });
      });
    this.accountList = {};
    this.http.get(this.url + '/accountList/' + this.storeId, {}, {})
      .then(res => {
        var data = Object.values(JSON.parse(res.data));
        for (const key in data) {
          var account = res[key];
          this.accountList[account['account']] = account;
        }
      }).catch(e => {
        this.http_client('get', this.url + '/accountList/' + this.storeId, {})
          .then(res => {
            for (const key in res) {
              var account = res[key];
              this.accountList[account['account']] = account;          //if (account['categoryType'] != 'expense') { }
            } console.log('accountList', this.accountList);
          }).catch(e => { console.log('httpClient_error', e); });
      });
  }

  getTransfer(oldAccount) {
    var data = this.accountList[oldAccount['account']];
    console.log(data);
    this.account = data['account'];
    this.categoryType = data['categoryType'];
    this.bankCode = data['bankCode'];
    this.accountNo = data['accountNo'];
    this.bankQR = data['bankQR'];
    this.bankURL = data['bankURL'];
    this.remark = data['remark'];

  }


  buttonName;
  showHideTransfer(oldAccount) {
    if (oldAccount) { } else {
      oldAccount = this.accountList[this.account];
    }
    var showInCheckOut, buttonIcon;
    if (oldAccount['showInCheckOut']) {
      showInCheckOut = 0; this.buttonName = '隱藏'; buttonIcon = 'ios-eye-off';
    } else {
      showInCheckOut = 1; this.buttonName = '顯示'; buttonIcon = 'ios-eye'
    }
    var path = this.url + '/accountList/' + this.storeId + '/' + oldAccount['account'];
    var body: Object = {
      'showInCheckOut': showInCheckOut
    };
    var headers = { 'Content-Type': 'application/x-www-form-urlencoded', 'charset': 'utf-8' };
    this.http.patch(path, body, headers)
      .then(res => {
        var data = Object.values(JSON.parse(res.data));
        this.accountList[oldAccount['account']]['showInCheckOut'] = showInCheckOut;
        if (this.transferCard) {
          this.presentTransfer();
        }
        this.changeRef.detectChanges();
      }).catch(e => {
        this.http_client('patch', path, body)
          .then(res => {
            this.accountList[oldAccount['account']]['showInCheckOut'] = showInCheckOut;
            console.log(this.accountList);
            if (this.transferCard) {
              this.presentTransfer();
            }
            this.changeRef.detectChanges();
          }).catch(e => { console.log('httpClient_error', e); });
      });
  }
  async editAccount(oldAccount) {
    if (this.transferCard) {
      this.presentTransfer();
    } else {
      if (oldAccount['showInCheckOut']) {
        this.buttonName = '隱藏';
      } else {
        this.buttonName = '顯示';
      }
      if (oldAccount['accounType'] == '轉帳' || oldAccount['accounType'] == '轉帳') {
        this.getTransfer(oldAccount);
        this.cardTitle = '編輯帳戶';
        this.cardButtonName = '完成編輯';
        this.presentTransfer();
      } else {
        const alert = await this.alertController.create({
          header: '編輯帳戶',
          inputs: [{ name: 'account', value: oldAccount['account'], type: 'text' }],
          buttons: [
            {
              text: this.buttonName, handler: () => {
                this.showHideTransfer(oldAccount);
              }
            }, {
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
    }
  }

  async deleteAccount(account) {
    if (account) {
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
    } else {
      const alert = await this.alertController.create({
        header: '確定刪除 ' + this.account + ' 嗎？',
        buttons: [
          {
            text: '取消', role: 'cancel', cssClass: 'secondary', handler: () => { console.log('Confirm Cancel'); }
          }, {
            text: '確定', handler: data => {
              this.delete_DBAccount(this.account).then(v => {
                this.presentToast('已刪除此帳戶');
                this.changeRef.detectChanges();
              });

            }
          }
        ]
      });
      await alert.present();
    }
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
                  this.accounType[old['accounType']]['showName'] = data.showName;
                }).catch(e => {
                  this.http_client('patch', path, body)
                    .then(res => {
                      this.accounType[old['accounType']]['showName'] = data.showName;
                    }).catch(e => { console.log('httpClient_error', e); });
                });
            }
          }
        }
      ]
    });
    await alert.present();
  }

  account
  bankCode
  accountNo
  bankURL
  remark
  bankQR
  addTransfer() {
    if (this.account) {
      var hasAccountName = Object.values(this.accountList).some(acc => { return acc['account'] == this.account; });
      console.log('hasAccountName', hasAccountName);
      if (hasAccountName) {
        var path = this.url + '/accountList/' + this.storeId + '/' + this.account;
        var body: Object = {
          account: this.account,
          bankCode: this.bankCode,
          accountNo: this.accountNo,
          bankURL: this.bankURL,
          remark: this.remark,
          bankQR: this.bankQR
        };
        this.fetchURL('patch', path, body)
          .then(res => {
            this.accountList[this.account] = {
              account: this.account,
              accounType: '轉帳',
              categoryType: this.categoryType,
              showInCheckOut: 0,
              bankCode: this.bankCode,
              accountNo: this.accountNo,
              bankURL: this.bankURL,
              remark: this.remark,
              bankQR: this.bankQR
            };
            this.presentTransfer();
          }).catch(e => { console.log('httpClient_error', e); });
      } else {
        var path = this.url + '/accountList';
        var body: Object = {
          storeId: this.storeId,
          accounType: '轉帳',
          account: this.account,
          categoryType: this.categoryType,
          showInCheckOut: 0,
          bankCode: this.bankCode,
          accountNo: this.accountNo,
          bankQR: this.bankQR,
          bankURL: this.bankURL,
          remark: this.remark
        }; console.log(body);
        this.fetchURL('post', path, body)
          .then(res => {
            var createTime = moment().format('YYYY-MM-DDTHH:mm:ss');
            this.accountList[this.account] = {
              account: this.account,
              accounType: '轉帳',
              categoryType: this.categoryType,
              showInCheckOut: 0,
              createTime: createTime
            };
            this.presentTransfer();
          }).catch(e => { console.log('httpClient_error', e); });
      }
    } else {
      this.presentToast('未輸入名稱');
    }
  }
  transferCard = false;
  presentTransfer() {
    if (this.transferCard) {
      this.transferCard = false;
    } else {
      this.transferCard = true;
    }
  }

  async addAccount(accounType) {
    if (this.transferCard) {
      this.presentTransfer();
    } else {
      if (accounType == '轉帳' || accounType == '轉帳') {
        this.cardTitle = '新增帳戶';
        this.cardButtonName = '確定新增';
        this.presentTransfer();
      } else {
        this.account = '';
        this.bankCode = '';
        this.accountNo = '';
        this.bankURL = '';
        this.remark = '';
        this.bankQR = '';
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
                      categoryType: 'share'
                    }; var headers = { 'Content-Type': 'application/x-www-form-urlencoded', 'charset': 'utf-8' };
                    this.http.patch(path, body, headers)
                      .then(res => {
                        this.accountList[data.account]['categoryType'] = 'share';
                        this.changeRef.detectChanges();
                      }).catch(e => {
                        this.http_client('patch', path, body)
                          .then(res => {
                            this.accountList[data.account]['categoryType'] = 'share';
                            this.changeRef.detectChanges();
                          }).catch(e => { console.log('httpClient_error', e); });
                      });
                    //this.afDB.list(DBReport_AccountList + '/' + data.account).set('categoryType', 'share');
                  } else {
                    var path = this.url + '/accountList';
                    var body: Object = {
                      storeId: this.storeId,
                      account: data.account,
                      accounType: accounType,
                      categoryType: this.categoryType,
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
                        this.changeRef.detectChanges();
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
                            this.changeRef.detectChanges();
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
    }
  }


  goToAddNewExpense() {
    this.router.navigateByUrl('/addNewExpense');
  }

  goBack() {
    if (this.transferCard) {
      this.presentTransfer();
    } else {
      this.navCtrl.goBack();
    }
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
              }).catch(e => { alert('get' + path); reject(); console.log('httpClient_error', e); });
          });
      } else if (method == 'post') {
        this.http.post(path, body, headers)
          .then(res => {
            resolve(res.data);
          }).catch(e => {
            this.http_client('post', path, body)
              .then(res => {
                resolve(res);
              }).catch(e => { alert('post' + path); reject(); console.log('httpClient_error', e); });
          });
      } else if (method == 'patch') {
        this.http.patch(path, body, headers)
          .then(res => {
            resolve(res.data);
          }).catch(e => {
            this.http_client('patch', path, body)
              .then(res => {
                resolve(res);
              }).catch(e => { alert('patch' + path); reject(); console.log('httpClient_error', e); });
          });
      } else if (method == 'delete') {
        this.http.delete(path, {}, headers)
          .then(res => {
            resolve(res.data);
          }).catch(e => {
            this.http_client('delete', path, {})
              .then(res => {
                resolve(res);
              }).catch(e => { alert('delete' + path); reject(); console.log('httpClient_error', e); });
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

  //========================================================================================


  /*
    async addAccounType() {
      const alert = await this.alertController.create({
        header: '新增交易方式',
        inputs: [{ name: 'account', type: 'text', placeholder: '銀行、預付、現金' }],
        buttons: [
          {
            text: '取消', role: 'cancel', cssClass: 'secondary', handler: () => { console.log('Confirm Cancel'); }
          }, {
            text: '確定', handler: data => {
              var createTime = moment().format('YYYYMMDDHHmmss');
              var DBReport_AccounType = this.storeId + '/setting/accounType/' + data.account;
              this.afDB.list(DBReport_AccounType).set("createTime", parseInt(createTime));
              this.afDB.list(DBReport_AccounType).set("accounType", data.account);
              this.afDB.list(DBReport_AccounType).set("category", this.categoryType);
              console.log(data.account);
            }
          }
        ]
      });
      await alert.present();
    }
  */

  selectBank() {
    /* this.afDB.list(this.storeId + '/report/selectBank').set('selectBank', this.showAccount)
       .then(e => {
         this.goBack();
       });*/
  }

  async selectAccount(account) {
    console.log(account);
    var showInCheckOut, buttonName, buttonIcon;
    if (account['showInCheckOut']) {
      showInCheckOut = 0; buttonName = '隱藏'; buttonIcon = 'ios-eye-off';
    } else {
      showInCheckOut = 1; buttonName = '顯示'; buttonIcon = 'ios-eye'
    }
    this.accountList[account['account']]['showInCheckOut'] = showInCheckOut;
    const actionSheet = await this.actionSheetController.create({
      header: '顯示/隱藏收款方式',
      buttons: [
        {
        }, { text: '取消', role: 'cancel', handler: () => { console.log('Cancel clicked', account); } }
      ]
    });
    await actionSheet.present();
  }


}
