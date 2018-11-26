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
    
    
    this.menuClass.push(this.className);
    console.log("this.menuClass : " + this.menuClass);



    this.navStorage.setItem('menus', {
      menuClass: this.menuClass,
      menuList: this.menuList
    }).then(
      () => console.log('Stored New Class'),
      error => console.error('Error storing item', error)
      );
    console.log('saveClass and goToOrder');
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
      data => this.menuList = data.menuList,
      error => console.error(error)
      );
  }
}
