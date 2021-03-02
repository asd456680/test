import { Component, OnInit } from '@angular/core';
import { Observable } from 'rxjs/Observable';
import { NavController } from '@ionic/angular';

import { AngularFireAuth } from 'angularfire2/auth';
import { AngularFireDatabase } from '@angular/fire/database';

import { ToastController } from '@ionic/angular';
import { AlertController } from '@ionic/angular';

import { Router } from '@angular/router';
import { ActivatedRoute } from '@angular/router';

import { ActionSheetController } from '@ionic/angular';
import * as moment from 'moment';

import * as firebase from 'firebase/app';

@Component({
  selector: 'app-register',
  templateUrl: './register.page.html',
  styleUrls: ['./register.page.scss'],
})
export class RegisterPage implements OnInit {

  constructor(public navCtrl: NavController,
    public toastController: ToastController, public alertController: AlertController,
    private afDB: AngularFireDatabase, public afAuth: AngularFireAuth,
    private route: ActivatedRoute, private router: Router,
    public actionSheetController: ActionSheetController
  ) { }


  userEmail;
  userPwd;
  shopName;


  verifyEmail = true;
  verifyPsw = true;
  verifyShopName = true;


  ngOnInit() {
    var userKey = this.route.snapshot.paramMap.get('userKey');
    console.log(userKey);
    var registerDB;
    this.afDB.database.ref('/register/' + userKey).once('value', function (snapshot) {
      registerDB = snapshot.val(); console.log('registerDB', registerDB);
    }).then(e => {
      this.userEmail = registerDB['userEmail'];
      this.userPwd = registerDB['userPwd'];
    });
  }

  register() {
    if (this.shopName != null) {
      var that = this;
      this.afAuth.auth
        .createUserWithEmailAndPassword(this.userEmail, this.userPwd)
        .then(() => {
          this.afAuth.auth.signInWithEmailAndPassword(this.userEmail, this.userPwd);
          var addressNumber = this.userEmail.indexOf('@');
          var storeId = this.userEmail.substring(0, addressNumber);
          this.afDB.list(storeId).set('storeId', storeId);
          this.afDB.list(storeId + '/shopInfo').set('shopName', this.shopName);
          var currentTime = moment().format('YYYYMMDDmmss');

          var accounType = {
            現金: {
              accounType: '現金',
              createTime: currentTime,
              showAccounTypeName: '現金'
            },
            刷卡: {
              accounType: '刷卡',
              createTime: currentTime,
              showAccounTypeName: '刷卡'
            },
            線上: {
              accounType: '線上',
              createTime: currentTime,
              showAccounTypeName: '線上'
            }
          };
          var accountList = {
            刷卡: {
              linePay: {
                accounType: '刷卡',
                account: 'linePay',
                categoryType: 'share',
                createTime: currentTime
              },
              悠遊付: {
                accounType: '刷卡',
                account: '悠遊付',
                categoryType: 'income',
                createTime: currentTime
              },
              街口: {
                accounType: '刷卡',
                account: '街口',
                categoryType: 'expense',
                createTime: currentTime
              }
            },
            員工代付: {
              員工汪: {
                accounType: '員工代付',
                account: '員工汪',
                categoryType: 'expense',
                createTime: currentTime
              },
              員工邱: {
                accounType: '員工代付',
                account: '員工邱',
                categoryType: 'expense',
                createTime: currentTime
              },
              員工馬: {
                accounType: '員工代付',
                account: '員工馬',
                categoryType: 'expense',
                createTime: currentTime
              }
            },
            支付方式: {
              未付帳款: {
                accounType: '支付方式',
                account: '未付帳款',
                categoryType: 'expense',
                createTime: currentTime
              }
            },
            收款方式: {
              未收帳款: {
                accounType: '收款方式',
                account: '未收帳款',
                categoryType: 'income',
                createTime: currentTime,
                checkOut: true
              }
            },
            現金: {
              收銀台A: {
                accounType: '現金',
                account: '收銀台A',
                categoryType: 'share',
                createTime: currentTime,
                checkOut: true
              }
            },
            線上: {
              中信: {
                accounType: '線上',
                account: '中信',
                categoryType: 'income',
                createTime: currentTime
              },
              台新: {
                accounType: '線上',
                account: '台新',
                categoryType: 'share',
                createTime: currentTime
              },
              國泰: {
                accounType: '線上',
                account: '國泰',
                categoryType: 'expense',
                createTime: currentTime
              }
            }
          };
          var fee = {
            'deliveryArea': { 'fee': 0 },
            deliveryFee: {
              createTime: currentTime,
              fee: 0,
              feeNameCN: '外送費',
              feeName: 'deliveryFee',
            },
            serviceFee: {
              createTime: currentTime,
              fee: 0,
              feeNameCN: '服務費',
              feeName: 'serviceFee',
            },
            freeShipping: {
              createTime: currentTime,
              fee: 0,
              feeNameCN: '滿額免運',
              feeName: 'freeShipping',
            }
          };
          this.afDB.list(storeId + '/report').set('category', {
            expense: {
              水電費: '水電費',
              薪資: '薪資'
            }, income: {
              其他: '其他'
            }, transfer: {
              取出零用金: '取出零用金',
              存入零用金: '存入零用金'
            }
          });
          this.afDB.list(storeId).set('setting', {
            accounType: accounType,
            accountList: accountList,
            fee: fee
          }).then(e => {
            this.router.navigateByUrl('/storeDetail/shopInfo)');
          });
        }).catch(function (error) {
          console.log(error);
          var errorCode = error.code;//var errorMessage = error.message;
          if (errorCode === 'auth/email-already-in-use') {
            that.presentToast('此用戶已被註冊');
            that.verifyEmail = false;
          } else if (errorCode == 'auth/invalid-email') {
            that.presentToast('信箱格式錯誤');
            that.verifyEmail = false;
          } else if (errorCode == 'auth/weak-password') {
            that.presentToast('密碼必須使用英數字混合，包含至少5個字元');
            that.verifyPsw = false;
          } else { }
        });
    } else {
      this.verifyShopName = false;
      this.presentToast('輸入店名');
    }
  }

  async presentToast(message) {
    const toast = await this.toastController.create({
      position: 'middle',  //default:"bottom" | "middle" | "top"
      message: message,
      duration: 2000,
      cssClass: 'toastBlack',
    });
    toast.present();
  }

  goBack() {
    this.navCtrl.goBack();
    //this.router.navigateByUrl('/tabs/(orderList:orderList)');
  }

  ionViewWillEnter() { console.log('ionViewWillEnter'); }
  ionViewDidEnter() { console.log('ionViewDidEnter'); }
  ionViewWillLeave() {
    var userKey = this.route.snapshot.paramMap.get('userKey');
    this.afDB.list('/register/' + userKey).remove();

    console.log('ionViewWillLeave');
  }
  ionViewDidLeave() { console.log('ionViewDidLeave'); }
  ngOnDestroy() { console.log('ngOnDestroy'); }



}
