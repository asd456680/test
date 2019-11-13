import { Component, OnInit, ViewChild } from '@angular/core';
import { Observable } from 'rxjs/Observable';
import { AlertController } from '@ionic/angular';

import { NavController } from '@ionic/angular';
import { Router } from '@angular/router';
import { ActivatedRoute } from '@angular/router';

import { AngularFireDatabase } from '@angular/fire/database';
import { AngularFireAuth } from 'angularfire2/auth';
import { PickerController } from '@ionic/angular';
import * as moment from 'moment';


@Component({
  selector: 'app-add-new-expense',
  templateUrl: './add-new-expense.page.html',
  styleUrls: ['./add-new-expense.page.scss'],
})


export class AddNewExpensePage implements OnInit {

  constructor(public navCtrl: NavController, public alertController: AlertController,
    private afDB: AngularFireDatabase, public afAuth: AngularFireAuth,
    private route: ActivatedRoute, private router: Router,
    public pickerCtrl: PickerController
  ) { }

  storeId;
  userId;


  DBcategory;
  categoryType = 'expense';
  categoryList;
  accountList;
  key;

  //input
  showAmount;
  showRemark = '';


  //editPage
  currDate;
  showAccount = 'cash';
  showCategory;
  pickerDate;
  pickerYear;

  recordList;

  pageType = 'addPage'; //editPage

  ngOnInit() {
    this.afAuth.authState.subscribe((data) => {
      if (!data) {
        this.router.navigateByUrl('/login');
        console.log('goToLogin');
      }
      var addressNumber = data['email'].indexOf('@');
      this.userId = data['email'].substring(0, addressNumber);
      this.storeId = this.userId;
      this.DBcategory = this.userId + '/report/category/' + this.categoryType;
      this.categoryList = this.afDB.list(this.DBcategory).valueChanges();
      var DBReport_AccountList = this.userId + '/report/accountList';
      this.accountList = this.afDB.list(DBReport_AccountList, ref => ref.orderByChild('createTime')).valueChanges();

      this.key = this.route.snapshot.paramMap.get('key');
      if (this.key && this.route.snapshot.paramMap.get('type')) {
        this.updateEditPage();
      } else { }
    });
    var date = this.route.snapshot.paramMap.get('date');
    this.currDate = this.dateFormat(date);
    this.pickerDate = moment(date).format('YYYY-MM-DD');
    this.pickerYear = parseInt(this.currDate['year']);
  }

  updateEditPage() {
    this.categoryType = this.route.snapshot.paramMap.get('type');
    this.pageType = 'editPage';
    var date = this.currDate['year'] + '/' + this.currDate['mon'] + '/' + this.currDate['day'];

    var DBRecordList = this.userId + '/report/record/' + date + '/' + this.categoryType;
    this.recordList = this.afDB.list(DBRecordList).valueChanges();
    this.recordList.forEach(data => {
      Object.values(data).forEach(id => {
        if (id['key'] == this.key) {
          this.showAmount = id['amount'];
          this.showAccount = id['account'];
          this.showRemark = id['remark'];
          this.showCategory = id['category'];
        }
      });
    });
  }
  async addAccount() {
    const alert = await this.alertController.create({
      header: '新增帳戶',
      inputs: [
        {
          name: 'account',
          type: 'text',
          placeholder: '銀行、刷卡、錢包...'
        },
      ],
      buttons: [
        {
          text: '取消',
          role: 'cancel',
          cssClass: 'secondary',
          handler: () => {
            console.log('Confirm Cancel');
          }
        }, {
          text: '確定',
          handler: data => {
            var DBReport_AccountList = this.userId + '/report/accountList/' + data.account;
            var createTime = moment().format('YYYYMMDDHHmmss');
            this.afDB.list(DBReport_AccountList).set("createTime", parseInt(createTime));
            this.afDB.list(DBReport_AccountList).set("account", data.account);
            console.log(data.account);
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
          text: '取消',
          role: 'cancel',
          cssClass: 'secondary',
          handler: () => {
            console.log('Confirm Cancel');
          }
        }, {
          text: '確定',
          handler: data => {
            var DBReport_AccountList = this.userId + '/report/accountList/' + account;
            this.afDB.list(DBReport_AccountList).remove();
          }
        }
      ]
    });
    await alert.present();
  }

  async addCategory() {
    const alert = await this.alertController.create({
      header: '新增類別',
      subHeader: '兩個字以內',
      inputs: [
        {
          name: 'category',
          type: 'text',
          placeholder: '薪資、其他'
        },
      ],
      buttons: [
        {
          text: '取消',
          role: 'cancel',
          cssClass: 'secondary',
          handler: () => {
            console.log('Confirm Cancel');
          }
        }, {
          text: '確定',
          handler: data => {
            var cateLength = (data.category).length;
            if (cateLength <= 2 && cateLength != 0) {
              this.afDB.list(this.DBcategory).set(data.category, data.category);
            } else { }
            console.log(cateLength, data.category);
          }
        }
      ]
    });
    await alert.present();
  }


  async editCategory(category) {
    const alert = await this.alertController.create({
      header: '編輯類別',
      subHeader: '兩個字以內',
      inputs: [
        {
          name: 'category',
          type: 'text',
          value: category
        },
      ],
      buttons: [
        {
          text: '確定',
          handler: data => {
            var cateLength = (data.category).length;
            if (cateLength <= 2 && cateLength != 0) {
              this.afDB.list(this.DBcategory + '/' + category).remove();
              this.afDB.list(this.DBcategory).set(data.category, data.category);
            } else { }
            console.log(cateLength, category, data.category);
          }
        }, {
          text: '刪除',
          handler: () => {
            this.afDB.list(this.DBcategory + '/' + category).remove();
          }
        }, {
          text: '取消',
          role: 'cancel',
          cssClass: 'secondary',
          handler: () => {
            console.log('Confirm Cancel');
          }
        }
      ]
    });
    await alert.present();
  }

  checkField() {
    if (!this.showAmount) {
      alert('請輸入金額');
    } else {
      if (this.pageType == 'addPage') {
        this.saveRecord();
      } else {
        this.editRecoed();
      }
    }
  }

  saveRecord() {
    var pickerDate = moment(this.pickerDate).format('YYYY/MM/DD');
    var DBReport_type = this.userId + '/report/record/' + pickerDate + '/' + this.categoryType;
    var key = this.afDB.list(DBReport_type).push({
      categoryType: this.categoryType,
      amount: this.showAmount,
      remark: this.showRemark,
      account: this.showAccount,
      category: this.showCategory,
      date: pickerDate
    }).key;
    this.afDB.list(DBReport_type + '/' + key).set('key', key);
    this.goToReport();
  }
  editRecoed() {
    var currDate = this.currDate['year'] + '/' + this.currDate['mon'] + '/' + this.currDate['day'];
    var pickerDate = moment(this.pickerDate).format('YYYY/MM/DD');
    var DBReport_type = this.userId + '/report/record/' + pickerDate + '/' + this.categoryType;

    if (pickerDate == currDate) {
      this.afDB.list(DBReport_type + '/' + this.key).set('categoryType', this.categoryType);
      this.afDB.list(DBReport_type + '/' + this.key).set('amount', this.showAmount);
      this.afDB.list(DBReport_type + '/' + this.key).set('remark', this.showRemark);
      this.afDB.list(DBReport_type + '/' + this.key).set('account', this.showAccount);
      this.afDB.list(DBReport_type + '/' + this.key).set('category', this.showCategory);
    } else { //remove & add
      this.afDB.list(this.userId + '/report/record/' + currDate + '/' + this.categoryType + '/' + this.key).remove();
      this.saveRecord();
    }
  }


  changeType(type) {
    this.categoryList = this.afDB.list(this.userId + '/report/category/' + type).valueChanges();
    this.categoryType = type;
  }

  selectAccount(account) {
    this.showAccount = account;
  }
  selectCategory(category) {
    this.showCategory = category;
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


}
