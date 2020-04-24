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
  userId;
  userEmail;
  userPwd;
  surePwd;

  page = 'login';


  constructor(public navCtrl: NavController,
    public toastController: ToastController, public alertController: AlertController,
    private afDB: AngularFireDatabase, public afAuth: AngularFireAuth,
    private route: ActivatedRoute, private router: Router,
    public actionSheetController: ActionSheetController
  ) { }


  ngOnInit() {
    this.afAuth.authState.subscribe((data) => {
      if (data) {//console.log(data);console.log('goToLogin');
        var addressNumber = data['email'].indexOf('@');
        this.userId = data['email'].substring(0, addressNumber);
        this.router.navigateByUrl('/tabs/(menu:menu)');
      }
      else {
        this.userId = '未登入';
      }
    });
  }

  login() {
    if (this.userEmail) {
      this.afAuth.auth.signInWithEmailAndPassword(this.userEmail, this.userPwd)
        .then(() => this.router.navigateByUrl('/tabs/(menu:menu)'))
        .catch(function (error) {
          var errorCode = error.code;
          var errorMessage = error.message;
          if (errorCode === 'auth/wrong-password') {
            this.presentToast('密碼錯誤', 'middle');
          } else if (errorCode == 'auth/invalid-email') {
            this.presentToast('信箱格式錯誤', 'middle');
          } else if (errorCode == 'auth/user-disabled') {
            this.presentToast('用戶狀態被禁用', 'middle');
          } else if (errorCode == 'auth/user-not-found') {
            this.presentToast('用戶未註冊', 'middle');
          }
        });
    } else {
      this.presentToast('請輸入信箱', 'middle');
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

  register() {
    if (this.page == 'register') {
      console.log(this.userPwd, ',', this.surePwd);
      if ((this.userPwd != null) && (this.surePwd != null) && (this.userPwd == this.surePwd)) {
        this.afAuth.auth
          .createUserWithEmailAndPassword(this.userEmail, this.surePwd)
          .then(() => { this.router.navigateByUrl('/tabs/(menu:menu)') })
          .catch(function (error) {
            var errorCode = error.code;//var errorMessage = error.message;
            if (errorCode === 'auth/email-already-in-use') {
              this.presentToast('信箱已被註冊', 'middle');
            } else if (errorCode == 'auth/invalid-email') {
              this.presentToast('信箱格式錯誤', 'middle');
            } else if (errorCode == 'auth/weak-password') {
              this.presentToast('密碼太脆弱', 'middle');
            } else {
              console.log(error);
            }
          });
      } else {
        this.presentToast('密碼不一致', 'middle');
      }
      this.afAuth.auth.signInWithEmailAndPassword(this.userEmail, this.surePwd);
    } else {
      this.page = 'register';
    }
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

  async presentToast(message, position) {
    if (position) { } else { position = 'bottom'; }
    const toast = await this.toastController.create({
      position: position,  //default:"bottom" | "middle" | "top"
      message: message,
      duration: 2000,
      //  color:'danger'
    });
    toast.present();
  }

}
