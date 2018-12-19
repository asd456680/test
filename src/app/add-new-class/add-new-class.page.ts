import { Component, OnInit } from '@angular/core';

import { NativeStorage } from '@ionic-native/native-storage/ngx';
import { NavController } from '@ionic/angular';
import * as firebase from 'Firebase';

let that;
import { AngularFireDatabase } from '@angular/fire/database';
import { Observable } from 'rxjs/Observable';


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
    private afDB: AngularFireDatabase) {
    that = this;
    this.menuClass = afDB.list('menuClass').valueChanges();
    this.menuList = afDB.list('menuList').valueChanges();
  }

  ngOnInit() {

  }
  saveClass() {


    //===============================================================
    var className = this.className;
    var fbHasThisName;
    this.menuClass.forEach(classA => {
      console.log('=============classA==================');
      console.log(classA);

      fbHasThisName = classA.filter(function (item, array) {
        return item == className;
      });
      console.log(fbHasThisName);

      //空陣列轉為布林值
      if (fbHasThisName.length == 0) {
        fbHasThisName = false; console.log(fbHasThisName);
        //Boolean(fbHasThisName) == false; console.log(fbHasThisName);
        //console.log(fbHasThisName);
      }
    });

    if (fbHasThisName) {
      alert("已存在此分類");
      console.log("已存在此分類");
    }
    else {
      console.log("正在新增分類");
      alert("正在新增分類");
      this.afDB.list('menuClass').set(className, className).then(
        () => console.log('add New Class'),
        error => console.error('firebase Error storing item', error)
      );

      this.afDB.list('menuList/' + className).set(className, '點擊下方 ＋ 新增商品');

      //=============================setItem===========================================
      /*this.navStorage.setItem('menus', {
        menuClass: this.menuClass,
        menuList: this.menuList
      }).then(
        () => console.log('Stored New Class'),
        error => console.error('Error storing item', error)
        );
        */
      console.log('saveClass and goToOrder');
      //========================================================================

    }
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
