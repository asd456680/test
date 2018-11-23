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
    //alert('ngOnInit');
    this.navStorage.getItem('menus')
      .then(
      data => this.menuClass = data.menuClass,//console.log(data),
      error => console.error(error)
      );
    this.navStorage.getItem('menus')
      .then(
      data => this.menuList = data.menuList,
      error => console.error(error)
      );
  }

  ionViewWillEnter() {
    alert(' will  menuClass is ' + this.menuClass);
    alert(' will  menuList is ' + this.menuList);
  }

  saveClass() {
    this.menuClass.push(this.className);



    //this.menuList.push();
    //this.menuList[this.menuClass.length-1][0].push(this.className);
    // this.menuList[this.menuList.length][0] = this.className;
    alert('2 .' + this.menuList);

    this.navStorage.setItem('menus', {
      menuClass: this.menuClass,
      menuList: this.menuList
    }).then(
      () => alert('Stored New Class'),
      error => console.error('Error storing item', error)
      );
    console.log('saveClass and goToOrder');
  }
}
