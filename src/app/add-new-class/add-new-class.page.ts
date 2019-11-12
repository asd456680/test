import { Component, OnInit } from '@angular/core';

import { NativeStorage } from '@ionic-native/native-storage/ngx';
import { NavController } from '@ionic/angular';
import * as firebase from 'Firebase';

import { AngularFireDatabase } from '@angular/fire/database';
import { Observable } from 'rxjs/Observable';
import { Router } from '@angular/router';
import { AngularFireAuth } from 'angularfire2/auth';
import * as moment from 'moment';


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
    });
  }
  saveClass() {
    var currenTime = moment().format('YYYYMMDDHHmmss');
    var className: string = this.className;
    var DBHasThisName: boolean = false;
    var count = 0;//新增分類後forEach會再跑一次  因此需要count限制只跑一次
    this.menuClass.forEach(classItem => {
      if (count == 0) {
        DBHasThisName = classItem.some(function (item, index, array) {
          return item['className'] == className;
        });
        if (DBHasThisName) {
          alert("已存在此分類");
        } else {
          this.afDB.list(this.userId + '/menuClass').set(
            className, {
              'className': className,
              'createTime': parseInt(currenTime)
            });
          alert("已成功新增，正在前往「菜單頁」");
          this.router.navigateByUrl('/tabs/(menu:menu)');
          console.log('saveClass and goToMenu');
        }
        count += 1;
        console.log("count: ", count);
      }
    });
  }
  /*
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
      */
}
