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
  userId;
  userEmail;
  userPwd;
  surePwd;
  validation;

  storeId;

  constructor(public navCtrl: NavController,
    public toastController: ToastController, public alertController: AlertController,
    private afDB: AngularFireDatabase, public afAuth: AngularFireAuth,
    private route: ActivatedRoute, private router: Router,
    public actionSheetController: ActionSheetController
  ) { }
  ngOnInit() {
  }

  FBLogin() {
    this.afAuth.auth.signInWithPopup(new firebase.auth.FacebookAuthProvider())

    //this.afAuth.auth.signInWithPopup(new firebase.auth.GoogleAuthProvider());
  }

  register() {
    console.log(this.userPwd, ',', this.surePwd);
    if ((this.userPwd != null) && (this.surePwd != null) && (this.userPwd == this.surePwd)) {
      this.afAuth.auth
        .createUserWithEmailAndPassword(this.userEmail, this.surePwd)
        .then(() => this.qqqq())
        .catch(function (error) { // Handle Errors here.
          var errorCode = error.code;
          var errorMessage = error.message;
          if (errorCode === 'auth/email-already-in-use') {
            alert('信箱已被註冊');
          } else if (errorCode == 'auth/invalid-email') {
            alert('信箱格式錯誤');
          } else if (errorCode == 'auth/weak-password') {
            alert('密碼太脆弱');
          } else {
            console.log(error);
          }
        });
    } else {
      alert('密碼不一致');
    }

    this.afAuth.auth.signInWithEmailAndPassword(this.userEmail, this.surePwd);

  }

  qqqq() {
    this.router.navigateByUrl('/login');
    // this.afDB.list(this.userId).set('identity', this.storeId);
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

}
