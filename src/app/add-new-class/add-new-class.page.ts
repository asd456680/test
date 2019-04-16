import { Component, OnInit } from '@angular/core';

import { NativeStorage } from '@ionic-native/native-storage/ngx';
import { NavController } from '@ionic/angular';
import * as firebase from 'Firebase';

import { AngularFireDatabase } from '@angular/fire/database';
import { Observable } from 'rxjs/Observable';
import { Router } from '@angular/router';
import { AngularFireAuth } from 'angularfire2/auth';


@Component({
  selector: 'app-add-new-class',
  templateUrl: './add-new-class.page.html',
  styleUrls: ['./add-new-class.page.scss'],
})
export class AddNewClassPage implements OnInit {

  className: string;
  userId;
  menuClass;
  menuList;

  constructor(private navStorage: NativeStorage, public navCtrl: NavController,
    private router: Router,
    private afDB: AngularFireDatabase, public afAuth: AngularFireAuth) {
  }

  ngOnInit() {
    this.afAuth.authState.subscribe((data) => {
      if (!data) {
        this.router.navigateByUrl('/login');
        console.log('goToLogin');
      }
      var addressNumber = data['email'].indexOf('@');
      this.userId = data['email'].substring(0, addressNumber);
      console.log(this.userId);
      this.menuClass = this.afDB.list(this.userId + '/menuClass').valueChanges();
      this.menuList = this.afDB.list(this.userId + '/menuList').valueChanges();

    });
  }
  saveClass() {
    var className: string = this.className;
    var fbHasThisName: boolean = false;
    var count = 0;//新增分類後forEach會再跑一次  因此需要count限制只跑一次
    this.menuClass.forEach(classA => {
      if (count == 0) {
        fbHasThisName = classA.some(function (item, index, array) {
          console.log(index);
          return item == className;
        });
        console.log(fbHasThisName);
        if (fbHasThisName) {
          alert("已存在此分類");
        } else {
          this.afDB.list(this.userId + '/menuClass').set(className, className).then(
            () => console.log('menuClass add New Class'),
            error => console.log("已存在此分類")
          );
          alert("已成功新增，正在前往「菜單頁」");
          this.router.navigateByUrl('/tabs/(order:order)');
          console.log('saveClass and goToOrder');
        }
        count += 1;
        console.log("count: ", count);
      }
    });
  }

  getClass() {
    this.navStorage.getItem('menus')
      .then(
      data => this.menuClass = data.menuClass,
      error => console.error(error)
      );
  }
  getList() {
    this.navStorage.getItem('menus')
      .then(
      data => this.menuList.push(data.menuList),
      error => console.error(error)
      );
  }
}
