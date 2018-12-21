import { Component, OnInit } from '@angular/core';

import { NativeStorage } from '@ionic-native/native-storage/ngx';
import { NavController } from '@ionic/angular';
import * as firebase from 'Firebase';

let that;
import { AngularFireDatabase } from '@angular/fire/database';
import { Observable } from 'rxjs/Observable';
import { Router } from '@angular/router';


@Component({
  selector: 'app-add-new-class',
  templateUrl: './add-new-class.page.html',
  styleUrls: ['./add-new-class.page.scss'],
})
export class AddNewClassPage implements OnInit {
  /*
  public menuClass = [];
  public menuList = [];
*/
  className: string;


  menuClass;
  menuList;

  constructor(private navStorage: NativeStorage, public navCtrl: NavController,
    private router: Router, private afDB: AngularFireDatabase) {
    that = this;
    this.menuClass = afDB.list('menuClass').valueChanges();
    this.menuList = afDB.list('menuList').valueChanges();
  }

  ngOnInit() {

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
          that.afDB.list('menuClass').set(className, className).then(
            () => console.log('menuClass add New Class'),
            error => console.log("error's 已存在此分類")
          );
          that.afDB.list('menuList/' + className).set(className, '點擊下方 ＋ 新增商品').then(
            () => console.log('menuList add New Class'),
            error => console.error("firebase can't storage", error)
          );
          alert("已成功新增，正在回到訂單畫面");
          that.router.navigateByUrl('/tabs/(order:order)');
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
