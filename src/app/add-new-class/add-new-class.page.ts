import { Component, OnInit } from '@angular/core';

import { NativeStorage } from '@ionic-native/native-storage/ngx';
import { NavController } from '@ionic/angular';

let that;

@Component({
  selector: 'app-add-new-class',
  templateUrl: './add-new-class.page.html',
  styleUrls: ['./add-new-class.page.scss'],
})
export class AddNewClassPage implements OnInit {
  public menuClass = [];
  public menuList = [];

  className: string;


  constructor(private navStorage: NativeStorage, public navCtrl: NavController) {
    that = this;
  }

  ngOnInit() {
    this.getClass();
    this.getList();
  }

  ionViewWillLeave() {
    //alert('ionViewWillLeave');
    this.getClass();
    this.getList();
  }


  saveClass() {
    var className = this.className;

    //for (var classA in this.menuClass) {
    if (this.menuClass.hasOwnProperty(className) || this.menuList.hasOwnProperty(className)) {
      alert("已存在此分類");
      console.log("this.menuClass : " + this.menuClass);
      console.log("this.menuList : " + this.menuList);

    }
    else {
      var menuList = this.menuList;

      alert("else");
      this.menuClass.push(className);

      console.log("this.menuClass : " + this.menuClass);

      this.menuList[className] = [];

      console.log("className" + className);

      this.menuList.push(this.menuList[className]);

      console.log("this.menuList[className]: " + menuList[className]);

      for (var key in this.menuList) {
        if (this.menuList.hasOwnProperty(key)) {
          console.log(key + " : " + this.menuList[key]);

        }
      }
      console.log("this.menuList : " + this.menuList);
      this.menuList = menuList;

      //=============================setItem===========================================
      this.navStorage.setItem('menus', {
        menuClass: this.menuClass,
        menuList: this.menuList
      }).then(
        () => console.log('Stored New Class'),
        error => console.error('Error storing item', error)
        );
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
