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
  selector: 'app-add-bank',
  templateUrl: './add-bank.page.html',
  styleUrls: ['./add-bank.page.scss'],
})
export class AddBankPage implements OnInit {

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


  showAccount = '收銀台';

  accounType;
  accountList;

  pageName;
  categoryType;

  ngOnInit() {
    this.afAuth.authState.subscribe((data) => {
      if (!data) { this.router.navigateByUrl('/login'); console.log('goToLogin'); }
      var addressNumber = data['email'].indexOf('@');
      this.userId = data['email'].substring(0, addressNumber);
      this.storeId = this.userId;
      this.accounType = this.afDB.list(this.userId + '/setting/accounType', ref => ref.orderByChild('createTime')).valueChanges();
      this.accountList = this.afDB.list(this.userId + '/setting/accountList', ref => ref.orderByChild('createTime')).valueChanges();
      this.categoryType = this.route.snapshot.paramMap.get('categoryType');
      this.pageName = this.route.snapshot.paramMap.get('pageName');
      if (this.pageName == 'checkOut') {

      } else { }

      /* this.key = this.route.snapshot.paramMap.get('key');
       if (this.key) {
         this.pageType = 'editPage';
       } else {
         this.pageType = 'addPage';
       }*/
    });
    console.log('ngOnInit');

  }

  selectBank() {
    this.afDB.list(this.userId + '/report/selectBank').set('selectBank', this.showAccount)
      .then(e => {
        this.goBack();
      });
  }

  async selectAccount(account) {
    console.log(account);
    var checkOut, buttonName, buttonIcon;
    if (account['checkOut']) { checkOut = false; buttonName = '隱藏'; buttonIcon = 'ios-eye-off'; } else { checkOut = true; buttonName = '顯示'; buttonIcon = 'ios-eye' }

    const actionSheet = await this.actionSheetController.create({
      header: '顯示/隱藏收款方式',
      buttons: [
        {
          text: buttonName, icon: buttonIcon, handler: () => {
            this.afDB.list(this.userId + '/setting/accountList/' + account['accounType'] + '/' + account['account']).set('checkOut', checkOut);
          }
        }, { text: '取消', role: 'cancel', handler: () => { console.log('Cancel clicked', account); } }
      ]
    });
    await actionSheet.present();
  }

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
            var DBReport_AccounType = this.userId + '/setting/accounType/' + data.account;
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

  async addAccount(accounType) {
    const alert = await this.alertController.create({
      header: '新增帳戶',
      inputs: [{ name: 'account', type: 'text', placeholder: '帳戶名稱' }],
      buttons: [
        {
          text: '取消', role: 'cancel', cssClass: 'secondary', handler: () => { console.log('Confirm Cancel'); }
        }, {
          text: '確定', handler: data => {
            console.log(data.account, Boolean(data.account));
            if (data.account) {
              var DBReport_AccountList = this.userId + '/setting/accountList/' + accounType + '/' + data.account;
              var createTime = moment().format('YYYYMMDDHHmmss');
              this.afDB.list(DBReport_AccountList).set("accounType", accounType);
              this.afDB.list(DBReport_AccountList).set("createTime", parseInt(createTime));
              this.afDB.list(DBReport_AccountList).set("account", data.account);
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

  goToAddNewExpense() {
    this.router.navigateByUrl('/addNewExpense');
  }

  goBack() {
    this.navCtrl.goBack();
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


}
