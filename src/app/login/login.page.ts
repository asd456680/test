import { Component, OnInit } from '@angular/core';
import { AngularFireAuth } from 'angularfire2/auth';
import * as firebase from 'firebase/app';
import { Router } from '@angular/router';



@Component({
  selector: 'app-login',
  templateUrl: './login.page.html',
  styleUrls: ['./login.page.scss'],
})
export class LoginPage implements OnInit {
  userId;
  userEmail;
  userPwd;


  constructor(private router: Router, public afAuth: AngularFireAuth) { }

  ngOnInit() {
    this.afAuth.authState.subscribe((data) => {
      if (data) {
        console.log(data);
        console.log('goToLogin');
        var addressNumber = data['email'].indexOf('@');
        this.userId = data['email'].substring(0, addressNumber);
        this.router.navigateByUrl('/tabs/(order:order)');
      }
      else {
        this.userId = '未登入';
      }
    });

  }

  login() {
    this.afAuth.auth.signInWithEmailAndPassword(this.userEmail, this.userPwd)
      .then(() => this.router.navigateByUrl('/tabs/(order:order)'))
      .catch(function (error) {
        var errorCode = error.code;
        var errorMessage = error.message;
        if (errorCode === 'auth/wrong-password') {
          alert('密碼錯誤');
        } else if (errorCode == 'auth/invalid-email') {
          alert('信箱格式錯誤');
        } else if (errorCode == 'auth/user-disabled') {
          alert('用戶狀態被禁用');
        } else if (errorCode == 'auth/user-not-found') {
          alert('用戶未註冊');
        }
      });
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
}
