import { Component, OnInit } from '@angular/core';
import { Observable } from 'rxjs/Observable';
import { NavController } from '@ionic/angular';

import { AngularFireAuth } from 'angularfire2/auth';
import { AngularFireDatabase } from '@angular/fire/database';

import { Router } from '@angular/router';
import { ActivatedRoute } from '@angular/router';

import { ToastController } from '@ionic/angular';
import { AlertController } from '@ionic/angular';

import { ActionSheetController } from '@ionic/angular';
import { PickerController } from '@ionic/angular';

import * as moment from 'moment';


@Component({
  selector: 'app-add-new-expense',
  templateUrl: './add-new-expense.page.html',
  styleUrls: ['./add-new-expense.page.scss'],
})


export class AddNewExpensePage implements OnInit {

  constructor(public navCtrl: NavController,
    public toastController: ToastController, public alertController: AlertController,
    private afDB: AngularFireDatabase, public afAuth: AngularFireAuth,
    private route: ActivatedRoute, private router: Router,
    public actionSheetController: ActionSheetController
  ) { }

  objectValues = Object.values;
  objectKeys = Object.keys;

  orderByTime(prop: string) {
    var spec = Object.values(prop).sort(function (one, two) {
      return one['createTime'] - two['createTime'];
    });
    return spec;
  }
  userId;
  storeId;


  categoryType = 'expense';
  categoryList;
  key;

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
    this.afAuth.authState.subscribe((data) => {
      if (!data) { this.router.navigateByUrl('/login'); console.log('goToLogin'); }
      var addressNumber = data['email'].indexOf('@');
      this.userId = data['email'].substring(0, addressNumber);
      this.storeId = this.userId;

      if (this.route.snapshot.paramMap.get('date')) { //有日期就是編輯 沒有就給今天
        var date = this.route.snapshot.paramMap.get('date');
      } else {
        var date = moment().format('YYYYMMDD');
      }
      this.currDate = this.dateFormat(date);//console.log(this.currDate);
      this.pickerDate = moment(date).format('YYYY-MM-DD');
      this.pickerYear = parseInt(this.currDate['year']);
      this.key = this.route.snapshot.paramMap.get('key');
      this.categoryType = 'expense';

      if (this.key) {
        this.pageType = 'editPage';
        this.updateEditPage();
      } else { }
      this.showBank();
      this.changeType('expense');

      this.accounType = this.afDB.list(this.userId + '/setting/accounType', ref => ref.orderByChild('createTime')).valueChanges();
      this.accountList = this.afDB.list(this.userId + '/setting/accountList', ref => ref.orderByChild('createTime')).valueChanges();

    });
  }
  ionViewWillEnter() {
    this.categoryType = 'expense';
    this.changeType('expense');

  }

  changeType(type) {
    this.categoryType = type;
    /* 
    if (type == 'transfer') {
       var DBcategory = this.userId + '/report/category/expense';
    } else {
    */
    var DBcategory = this.userId + '/report/category/' + this.categoryType;
    // }
    this.categoryList = this.afDB.list(DBcategory).valueChanges();
    var item;
    this.afDB.database.ref(DBcategory).once('value', function (snapshot) {
      item = snapshot.val(); //console.log(item);if (item) { } else { }
    }).then(e => {
      if (this.pageType == 'editPage') {

      } else {
        this.showCategory = Object.values(item)[0];
      }
      console.log(this.showCategory);
    });
  }

  updateEditPage() {
    console.log('updateEditPage');
    var item;
    var date = this.currDate['year'] + '/' + this.currDate['mon'] + '/' + this.currDate['day'];
    var DBRecordList = this.afDB.database.ref(this.userId + '/report/record/' + date + '/' + this.key);
    DBRecordList.once('value', function (snapshot) {
      item = snapshot.val(); console.log(item);
      if (item) { } else { }
    }).then(e => {
      this.showAmount = parseInt(item['amount']);
      this.showAccount = item['account'];
      this.showCategory = item['category'];
      this.categoryType = item['categoryType'];
      this.showRemark = item['remark'];
      if (item['employee']) { this.showEmployee = item['employee']; }
    });
  }

  showBank() {
    console.log('showBank');
    var DBReportBank = this.afDB.list(this.userId + '/report/selectBank').valueChanges();
    DBReportBank.forEach(bank => {
      if (bank.length == 0) {
        if (this.pageType == 'editPage') {
          var item;
          this.afDB.database.ref(this.userId + '/report/record/' + this.currDate['year'] + '/' + this.currDate['mon'] + '/' + this.currDate['day'] + '/' + this.key)
            .once('value', function (snapshot) { item = snapshot.val(); })
            .then(e => { this.showAccount = item['account']; });
        } else {
          this.showAccount = false;
        }
      } else { this.showAccount = bank[0]; } //console.log(item, Boolean(item));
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
            var DBReport_Record = this.userId + '/report/record/' + this.currDate['year'] + '/' + this.currDate['mon'] + '/' + this.currDate['day'] + '/' + this.key;
            this.afDB.list(DBReport_Record).remove();
            this.goToReport();
          }
        }
      ]
    });
    await alert.present();
  }

  async deleteAccount(account) {
    const alert = await this.alertController.create({
      header: '確定刪除 ' + account + ' 嗎？',
      buttons: [
        {
          text: '取消', role: 'cancel', cssClass: 'secondary', handler: () => { console.log('Confirm Cancel'); }
        }, {
          text: '確定', handler: data => {
            var DBReport_AccountList = this.userId + '/setting/account/' + account;
            this.afDB.list(DBReport_AccountList).remove();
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
            if (this.categoryType == 'transfer') {
              var DBcategory = this.userId + '/report/category/' + this.categoryType;
              this.afDB.list(DBcategory).set(data.category, data.category);
            } else {
              /* var cateLength = (data.category).length;
              if (cateLength <= 2 && cateLength != 0) {*/
              var DBcategory = this.userId + '/report/category/' + this.categoryType;
              this.afDB.list(DBcategory).set(data.category, data.category);
              /*  } else {
                  this.presentToast('兩個字以內');
                  this.afDB.list(DBcategory).set('', false);
                } console.log(cateLength, data.category);*/
            }
          }
        }
      ]
    });
    await alert.present();
  }


  async editCategory(category) {
    var DBcategory = this.userId + '/report/category/' + this.categoryType;
    const alert = await this.alertController.create({
      header: '編輯類別', //subHeader: '兩個字以內',
      inputs: [
        { name: 'category', type: 'text', value: category },
      ],
      buttons: [
        {
          text: '確定', handler: data => {
            /* var cateLength = (data.category).length;
             if (cateLength <= 2 && cateLength != 0) {*/
            this.afDB.list(DBcategory + '/' + category).remove();
            this.afDB.list(DBcategory).set(data.category, data.category);
            /* } else {
               this.presentToast('兩個字以內');
               this.afDB.list(DBcategory).set('', false);
             }
             console.log(cateLength, category, data.category);*/
          }
        }, {
          text: '刪除', handler: () => {
            this.afDB.list(DBcategory + '/' + category).remove();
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
            console.log(data.account, Boolean(data.account));
            if (data.account) {
              var DBReport_AccountList = this.userId + '/setting/accountList/' + accounType;
              var hasAccountName;
              this.afDB.database.ref(DBReport_AccountList).once('value', function (snapshot) {
                var item = snapshot.val(); console.log('checkAccountName', item);
                if (item) {
                  hasAccountName = Object.values(item).some(acc => { return acc['account'] == data.account; });
                } else {
                  hasAccountName = false;
                }
              }).then(e => {
                if (hasAccountName) {
                  this.afDB.list(DBReport_AccountList + '/' + data.account).set('categoryType', 'share');
                } else {
                  var createTime = moment().format('YYYYMMDDHHmmss');
                  this.afDB.list(DBReport_AccountList + '/' + data.account).set("accounType", accounType);
                  this.afDB.list(DBReport_AccountList + '/' + data.account).set("createTime", parseInt(createTime));
                  this.afDB.list(DBReport_AccountList + '/' + data.account).set("account", data.account);
                  this.afDB.list(DBReport_AccountList + '/' + data.account).set("categoryType", this.categoryType);
                }
              });
            } else {
              this.presentToast('未輸入名稱');
              this.afDB.list(DBReport_AccountList).set('', false);
            }
          }
        }
      ]
    });
    await alert.present();
  }

  async editAccount(oldAccount) {
    var DBReport_AccountList = this.userId + '/setting/accountList/' + oldAccount['accounType'] + '/';
    const alert = await this.alertController.create({
      header: '編輯帳戶',
      inputs: [{ name: 'account', value: oldAccount['account'], type: 'text' }],
      buttons: [
        {
          text: '刪除', handler: data => {
            this.afDB.list(DBReport_AccountList + oldAccount['account']).remove().then(e => {
              this.presentToast('已刪除此帳戶');
            });
          }
        }, {
          text: '確定', handler: data => {
            console.log(data.account, Boolean(data.account));
            if (data.account == oldAccount) { }
            else if (data.account == '') {
              this.presentToast('未輸入名稱');
            } else {
              this.afDB.list(DBReport_AccountList + oldAccount['account']).remove();
              this.afDB.list(DBReport_AccountList).set(
                data.account, {
                accounType: oldAccount['accounType'],
                createTime: oldAccount['createTime'],
                account: data.account,
                categoryType: oldAccount['categoryType']
              });
            }
          }
        }
      ]
    });
    await alert.present();
  }

  async editAccounType(oldAccounType) {
    const alert = await this.alertController.create({
      header: '編輯群組名稱',
      inputs: [{ name: 'accounType', value: oldAccounType, type: 'text' }],
      buttons: [
        {
          text: '取消', role: 'cancel', cssClass: 'secondary', handler: () => { console.log('Confirm Cancel'); }
        }, {
          text: '確定', handler: data => {
            console.log(data.accounType, Boolean(data.accounType));
            var DBReport_AccounType = this.userId + '/setting/accounType/';
            if (data.accounType == oldAccounType || data.accounType == '') {
              this.afDB.list(DBReport_AccounType + oldAccounType).set("showAccounTypeName", oldAccounType);
            } else {
              this.afDB.list(DBReport_AccounType + oldAccounType).set("showAccounTypeName", data.accounType);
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

  /*
    checkField() {
      if (!this.showAmount) {
        this.presentToast('輸入金額');
      } else {
        if (!this.showAccount) {
          this.presentToast('選擇帳戶');
        } else {
          if (this.categoryType == 'transfer') {
            if (!this.showEmployee) {
              this.presentToast('選擇人員')
            } else {
              if (this.pageType == 'addPage') {
                this.saveRecord();
              } else {
                this.editRecoed();
              }
            }
          } else {
            if (this.pageType == 'addPage') {
              this.saveRecord();
            } else {
              this.editRecoed();
            }
          }
   
        }
      }
    }
  */
  saveRecord() {
    var pickerDate = moment(this.pickerDate).format('YYYY/MM/DD');
    var nowTime = moment().format('HH:mm');
    var DBReport_type = this.userId + '/report/record/' + pickerDate;
    if (this.categoryType == 'transfer') {
      var key = this.afDB.list(DBReport_type).push({
        categoryType: this.categoryType,
        amount: this.showAmount,
        remark: this.showRemark,
        account: this.showAccount,
        category: this.showCategory,
        recordTime: nowTime,
        date: pickerDate,
        employee: this.showEmployee
      }).key;
    } else {
      var key = this.afDB.list(DBReport_type).push({
        categoryType: this.categoryType,
        amount: this.showAmount,
        remark: this.showRemark,
        account: this.showAccount,
        category: this.showCategory,
        recordTime: nowTime,
        date: pickerDate
      }).key;
    }
    this.afDB.list(DBReport_type + '/' + key).set('key', key).then(e => {
      this.goToReport();
    });
  }

  editRecoed() {
    var currDate = this.currDate['year'] + '/' + this.currDate['mon'] + '/' + this.currDate['day'];
    var pickerDate = moment(this.pickerDate).format('YYYY/MM/DD');
    var nowTime = moment().format('HH:mm');
    var DBReport_type = this.userId + '/report/record/' + pickerDate;
    if (pickerDate == currDate) {
      this.afDB.list(DBReport_type).update(this.key, {
        categoryType: this.categoryType,
        amount: this.showAmount,
        remark: this.showRemark,
        account: this.showAccount,
        recordTime: nowTime,
        category: this.showCategory
      }).then(e => {
        this.goToReport();
      });
    } else { //remove & add
      this.afDB.list(this.userId + '/report/record/' + currDate + '/' + this.key).remove();
      this.saveRecord();
    }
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
    //  this.router.navigateByUrl('/addBank/' + this.key);
    // }
  }

  goToReport() {
    this.afDB.list(this.userId + '/report/selectBank').remove();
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


}
