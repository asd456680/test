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
      if (this.key) {
        this.pageType = 'editPage';
        this.updateEditPage();
      } else { }
      this.showBank();
      this.changeType(this.categoryType);
    });
  }

  changeType(type) {
    this.categoryType = type;
    if (type == 'transfer') {
      var DBcategory = this.userId + '/report/category/expense';
    } else {
      var DBcategory = this.userId + '/report/category/' + this.categoryType;
    }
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
      header: '新增類別', subHeader: '兩個字以內',
      inputs: [{ name: 'category', type: 'text', placeholder: '薪資、其他' },],
      buttons: [
        {
          text: '取消', role: 'cancel', cssClass: 'secondary', handler: () => { console.log('Confirm Cancel'); }
        }, {
          text: '確定', handler: data => {
            var cateLength = (data.category).length;
            if (cateLength <= 2 && cateLength != 0) {
              var DBcategory = this.userId + '/report/category/' + this.categoryType;
              this.afDB.list(DBcategory).set(data.category, data.category);
            } else {
              this.presentToast('兩個字以內', 'middle');
              this.afDB.list(DBcategory).set('', false);
            }
            console.log(cateLength, data.category);
          }
        }
      ]
    });
    await alert.present();
  }


  async editCategory(category) {
    var DBcategory = this.userId + '/report/category/' + this.categoryType;
    const alert = await this.alertController.create({
      header: '編輯類別', subHeader: '兩個字以內',
      inputs: [
        { name: 'category', type: 'text', value: category },
      ],
      buttons: [
        {
          text: '確定', handler: data => {
            var cateLength = (data.category).length;
            if (cateLength <= 2 && cateLength != 0) {
              this.afDB.list(DBcategory + '/' + category).remove();
              this.afDB.list(DBcategory).set(data.category, data.category);
            } else {
              this.presentToast('兩個字以內', 'middle');
              this.afDB.list(DBcategory).set('', false);
            }
            console.log(cateLength, category, data.category);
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

  async presentToast(message, position) {
    const toast = await this.toastController.create({
      position: position,
      message: message,
      duration: 1500
    });
    toast.present();
  }

  checkField() {
    if (!this.showAmount) {
      this.presentToast('請輸入金額', 'middle');
    } else {
      if (!this.showAccount) {
        this.presentToast('請選擇帳戶', 'middle');
      } else {
        if (this.pageType == 'addPage') {
          this.saveRecord();
        } else {
          this.editRecoed();
        }
      }
    }
  }

  saveRecord() {
    var pickerDate = moment(this.pickerDate).format('YYYY/MM/DD');
    var DBReport_type = this.userId + '/report/record/' + pickerDate;
    var key = this.afDB.list(DBReport_type).push({
      categoryType: this.categoryType,
      amount: this.showAmount,
      remark: this.showRemark,
      account: this.showAccount,
      category: this.showCategory,
      date: pickerDate
    }).key;
    this.afDB.list(DBReport_type + '/' + key).set('key', key).then(e => {
      this.goToReport();
    });
  }

  editRecoed() {
    var currDate = this.currDate['year'] + '/' + this.currDate['mon'] + '/' + this.currDate['day'];
    var pickerDate = moment(this.pickerDate).format('YYYY/MM/DD');
    var DBReport_type = this.userId + '/report/record/' + pickerDate;
    if (pickerDate == currDate) {
      this.afDB.list(DBReport_type).update(this.key, {
        categoryType: this.categoryType,
        amount: this.showAmount,
        remark: this.showRemark,
        account: this.showAccount,
        category: this.showCategory
      }).then(e => {
        this.goToReport();
      });
    } else { //remove & add
      this.afDB.list(this.userId + '/report/record/' + currDate + '/' + this.key).remove();
      this.saveRecord();
    }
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
