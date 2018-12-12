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
    this.menuClass = afDB.list('menuClass');
    this.menuList = afDB.list('menuList');
  }

  ngOnInit() {

  }
  saveClass() {


    //===============================================================
    var className = this.className;

    this.menuClass.forEach(classA => {
      console.log('===============================');

      console.log(classA);
      if (classA.hasOwnProperty(className)) {
        alert("已存在此分類");
      }
      else {
        alert("else");
        this.afDB.list('menuClass/' + className).set(className, className).then(
          () => console.log('Stored New Class'),
          error => console.error('Error storing item', error)
        );
        console.log("this.menuClass : ");
        console.log(this.menuClass);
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
