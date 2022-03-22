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
import { Platform } from '@ionic/angular';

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
    private changeRef: ChangeDetectorRef, public platform: Platform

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
    this.platform.ready().then(() => {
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
          console.log(error);
          /* this.storeId = 'x01f5l4t';
          this.userId = 'x01f5l4t';
          this.identity = 'store';
          this.getAccount();
          this.categoryType = this.route.snapshot.paramMap.get('categoryType');

          //  */this.router.navigateByUrl('/login'); console.log('goToLogin');
        });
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
    this.fetchURL('get', this.url + '/accounType/' + this.storeId, {})
      .then(res => {
        for (const key in res) {
          var accounType = res[key];
          this.accounType[accounType['showName']] = accounType;
        }
        console.log('accounType', this.accounType);
      }).catch(e => { console.log('httpClient_error', e); });
    this.accountList = {};

    this.fetchURL('get', this.url + '/accountList/' + this.storeId, {})
      .then(res => {
        for (const key in res) {
          var account = res[key];
          this.accountList[account['account']] = account;          //if (account['categoryType'] != 'expense') { }
        } console.log('accountList', this.accountList);
      }).catch(e => { console.log('httpClient_error', e); });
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
  showHideTransfer() {
    console.log(this.oldAccount);
    if (this.oldAccount) { } else {
      this.oldAccount = this.accountList[this.account];
    }
    var showInCheckOut, buttonIcon;
    if (this.oldAccount['showInCheckOut']) {
      showInCheckOut = 0; this.buttonName = '隱藏'; buttonIcon = 'ios-eye-off';
    } else {
      showInCheckOut = 1; this.buttonName = '開啟'; buttonIcon = 'ios-eye'
    }
    var path = this.url + '/accountList/' + this.storeId + '/' + this.oldAccount['account'];
    var body: Object = {
      'showInCheckOut': showInCheckOut
    };

    this.fetchURL('patch', path, body)
      .then(res => {
        this.accountList[this.oldAccount['account']]['showInCheckOut'] = showInCheckOut;
        console.log(this.accountList);
        if (this.transferCard) {
          this.presentTransfer();
        }
        this.changeRef.detectChanges();
      }).catch(e => { console.log('httpClient_error', e); });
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
                this.presentTransfer();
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
                this.presentTransfer();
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
    return new Promise<void>((resolve, rejects) => {
      var path = this.url + '/accountList/' + this.storeId + '/' + account;
      this.fetchURL('delete', path, {})
        .then(res => {
          delete this.accountList[account];
          resolve();
        }).catch(e => { console.log('httpClient_error', e); });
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

              this.fetchURL('patch', path, body)
                .then(res => {
                  this.accounType[old['accounType']]['showName'] = data.showName;
                }).catch(e => { console.log('httpClient_error', e); });
            }
          }
        }
      ]
    });
    await alert.present();
  }

  account
  bankCode: string;
  accountNo
  bankURL
  remark
  bankQR
  oldAccount;

  selectTransfer() {
    console.log(this.account, this.accountList, this.accountNo);
    console.log(this.cardButtonName, this.cardButtonName == '完成編輯');
    if (this.account == 'linePay' || this.account == 'linePayMoney') {
      this.editTransfer();
    } else {
      if (this.bankCode.length <= 4) {
        if (this.cardButtonName == '完成編輯') {
          this.editTransfer();
        } else {
          this.addTransfer();
        }
      } else {
        this.presentToast('請填寫正確銀行代碼');
      }
    }
  }
  editTransfer() {
    if (this.account) {
      if (this.account == this.oldAccount['account']) {
        var body: Object = {
          account: this.account,
          bankCode: this.bankCode,
          accountNo: this.accountNo,
          bankURL: this.bankURL,
          remark: this.remark,
          bankQR: this.bankQR
        };
        console.log(this.oldAccount, this.accountList);
        this.fetchURL('patch', this.url + '/accountList/' + this.storeId + '/' + this.oldAccount['account'], body)
          .then(res => {
            this.accountList[this.account] = {
              account: this.account,
              accounType: this.oldAccount['accounType'],
              categoryType: this.categoryType,
              showInCheckOut: this.oldAccount['showInCheckOut'],
              bankCode: this.bankCode,
              accountNo: this.accountNo,
              bankURL: this.bankURL,
              remark: this.remark,
              bankQR: this.bankQR
            }; console.log(this.accountList);
            if (this.account == this.oldAccount['account']) { } else {
              delete this.accountList[this.oldAccount['account']];
            } console.log(this.accountList); this.presentTransfer();
          }).catch(e => { console.log('httpClient_error', e); });
      } else {
        var hasAccountName = Object.values(this.accountList).some(acc => { return acc['account'] == this.account; });
        console.log('editTransfer', 'hasAccountName', hasAccountName);
        if (hasAccountName) {
          this.presentToast('重複的帳戶名稱');
        } else {
          var body: Object = {
            account: this.account,
            bankCode: this.bankCode,
            accountNo: this.accountNo,
            bankURL: this.bankURL,
            remark: this.remark,
            bankQR: this.bankQR
          };
          console.log(this.oldAccount, this.accountList);
          this.fetchURL('patch', this.url + '/accountList/' + this.storeId + '/' + this.oldAccount['account'], body)
            .then(res => {
              this.accountList[this.account] = {
                account: this.account,
                accounType: this.oldAccount['accounType'],
                categoryType: this.categoryType,
                showInCheckOut: this.oldAccount['showInCheckOut'],
                bankCode: this.bankCode,
                accountNo: this.accountNo,
                bankURL: this.bankURL,
                remark: this.remark,
                bankQR: this.bankQR
              }; console.log(this.accountList);
              if (this.account == this.oldAccount['account']) { } else {
                delete this.accountList[this.oldAccount['account']];
              } console.log(this.accountList);
              this.presentTransfer();
            }).catch(e => { console.log('httpClient_error', e); });
        }
      }
    } else {
      this.presentToast('未輸入名稱');
    }
  }
  addTransfer() {
    if (this.account) {
      var hasAccountName = Object.values(this.accountList).some(acc => { return acc['account'] == this.account; });
      console.log('addTransfer', 'hasAccountName', hasAccountName);
      if (hasAccountName) {
        this.presentToast('重複的帳戶名稱');
      } else {
        var path = this.url + '/accountList';
        var body: Object = {
          storeId: this.storeId,
          accounType: this.oldAccount['accounType'],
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
              storeId: this.storeId,
              accounType: this.oldAccount['accounType'],
              account: this.account,
              categoryType: this.categoryType,
              showInCheckOut: 0,
              bankCode: this.bankCode,
              accountNo: this.accountNo,
              bankQR: this.bankQR,
              bankURL: this.bankURL,
              remark: this.remark,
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
      this.account = '';
      this.bankCode = '';
      this.accountNo = '';
      this.bankURL = '';
      this.remark = '';
      this.bankQR = '';
      this.oldAccount = '';
    } else {
      this.transferCard = true;
    }
  }

  addAccount(accounType) {
    console.log(accounType, this.cardButtonName);
    this.oldAccount = {}
    this.oldAccount['accounType'] = accounType;
    if (this.transferCard) {
      this.presentTransfer();
    } else {
      this.cardTitle = '新增帳戶';
      this.cardButtonName = '確定新增';
      console.log('cardButtonName', this.cardButtonName);
      this.presentTransfer();
    }
  }

  editAccount(oldAccount) {
    console.log(oldAccount, this.cardButtonName);
    this.oldAccount = oldAccount;
    this.getTransfer(oldAccount);
    if (this.transferCard) {
      this.presentTransfer();
    } else {
      if (oldAccount['showInCheckOut']) {
        this.buttonName = '隱藏';
      } else {
        this.buttonName = '顯示';
      }
      this.cardTitle = '編輯帳戶';
      this.cardButtonName = '完成編輯';
      console.log('cardButtonName', this.cardButtonName);

      this.presentTransfer();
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
        //this.http.get(path, {}, headers).then(res => {resolve(res.data);}).catch(e => {
        this.http_client('get', path, body)
          .then(res => {
            resolve(res);
          }).catch(e => { alert('getURL' + path); reject(); console.log('httpClient_error', e); });
        //   });
      } else if (method == 'post') {
        //this.http.post(path, body, headers).then(res => {resolve(res.data);}).catch(e => {
        this.http_client('post', path, body)
          .then(res => {
            resolve(res);
          }).catch(e => { alert('postURL' + path); reject(); console.log('httpClient_error', e); });
        //  });
      } else if (method == 'patch') {
        //this.http.patch(path, body, headers).then(res => {resolve(res.data);}).catch(e => {
        this.http_client('patch', path, body)
          .then(res => {
            resolve(res);
          }).catch(e => { alert('patchURL' + path); reject(); console.log('httpClient_error', e); });
        //   });
      } else if (method == 'delete') {
        //this.http.delete(path, {}, headers).then(res => {resolve(res.data);}).catch(e => {
        this.http_client('delete', path, {})
          .then(res => {
            resolve(res);
          }).catch(e => { alert('deleteURL' + path); reject(); console.log('httpClient_error', e); });
        //   });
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
    /* const actionSheet = await this.actionSheetController.create({
       header: '顯示/隱藏收款方式',
       buttons: [
         {
         }, { text: '取消', role: 'cancel', handler: () => { console.log('Cancel clicked', account); } }
       ]
     });
     await actionSheet.present();*/
  }


}
