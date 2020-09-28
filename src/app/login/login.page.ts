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
  selector: 'app-login',
  templateUrl: './login.page.html',
  styleUrls: ['./login.page.scss'],
})
export class LoginPage implements OnInit {

  constructor(public navCtrl: NavController,
    public toastController: ToastController, public alertController: AlertController,
    private afDB: AngularFireDatabase, public afAuth: AngularFireAuth,
    private route: ActivatedRoute, private router: Router,
    public actionSheetController: ActionSheetController
  ) { }

  userId;
  userEmail;
  userPwd;

  verifyEmail = true;
  verifyPsw = true;

  ngOnInit() {
    this.afAuth.authState.subscribe((data) => {
      if (data) {//console.log(data);console.log('goToLogin');
        var addressNumber = data['email'].indexOf('@');
        this.userId = data['email'].substring(0, addressNumber);
        this.checkIdentity();
      }
      else {
        this.userId = '未登入';
      }
    });
  }


  checkIdentity() {
    var userDB;
    this.afDB.database.ref(this.userId).once('value', function (snapshot) {
      userDB = snapshot.val(); console.log('userDB', userDB);
    }).then(e => {
      if (userDB['storeId']) {
        if (userDB['storeId'] == this.userId) {
          console.log('store');
          this.router.navigateByUrl('/tabs/(menu:menu)');
        }
      } else {
        console.log('client');
        this.presentToast('請從網頁客戶端登入');
        this.logout();
      }
    });
  }

  login() {
    if (this.userEmail) {
      if (this.userPwd) {
        if (!this.verifyPsw) { this.verifyPsw = true; }
        var that = this;
        this.afAuth.auth.signInWithEmailAndPassword(this.userEmail, this.userPwd)
          .then(() => {
            this.checkIdentity();
          })
          .catch(function (error) {
            console.log(error);
            that.verifyEmail = false;
            var errorCode = error.code;
            var errorMessage = error.message;
            if (errorCode === 'auth/wrong-password') {
              that.presentToast('密碼錯誤');
              that.verifyEmail = true;
              that.verifyPsw = false;
            } else if (errorCode == 'auth/invalid-email') {
              that.presentToast('信箱格式錯誤');
            } else if (errorCode == 'auth/argument-error') {
              that.presentToast('信箱格式錯誤');
            } else if (errorCode == 'auth/user-disabled') {
              that.presentToast('用戶狀態被禁用，請聯繫客服');
            } else if (errorCode == 'auth/user-not-found') {
              that.goToRegister();
            } else {
              that.presentToast('信箱錯誤');
            }
          });
      } else {
        this.verifyPsw = false;
        this.presentToast('請輸入密碼');
      }
    } else {
      this.verifyEmail = false;
      this.presentToast('請輸入信箱');
    }
  }

  forgetPwd() {
    this.afAuth.auth.sendPasswordResetEmail(this.userEmail);
  }

  FBLogin() {
    this.afAuth.auth.signInWithPopup(new firebase.auth.FacebookAuthProvider())
    //this.afAuth.auth.signInWithPopup(new firebase.auth.GoogleAuthProvider());
  }
  logout() {
    this.afAuth.auth.signOut();
  }

  async goToRegister() {
    const alert = await this.alertController.create({
      header: '帳號未註冊，註冊新帳戶？',
      buttons: [
        {
          text: '取消', role: 'cancel', cssClass: 'secondary', handler: () => { console.log('Confirm Cancel'); }
        }, {
          text: '註冊', handler: data => {
            var userKey = this.afDB.list('/register').push({
              userEmail: this.userEmail,
              userPwd: this.userPwd
            }).key;
            this.router.navigateByUrl('/register/' + userKey);
          }
        }
      ]
    });
    await alert.present();
  }



  sendValidation() {
    var actionCodeSettings = {
      url: 'https://easypos-app.firebaseapp.com/__/auth/action',
      iOS: {
        bundleId: 'com.example.ios'
      },
      android: {
        packageName: 'com.example.android',
        installApp: true,
        minimumVersion: '12'
      },
      handleCodeInApp: true
    };
    this.afAuth.auth.currentUser.sendEmailVerification(actionCodeSettings)
      .then(() => { console.log(actionCodeSettings) })
      .catch(error => console.log(error));
    console.log('sendValidation');
  }

  goBack() {
    this.navCtrl.goBack();
    //  this.router.navigateByUrl('/tabs/(orderList:orderList)');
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

}
