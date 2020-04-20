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


  constructor(public navCtrl: NavController,
    public alertController: AlertController, public toastController: ToastController,
    private afDB: AngularFireDatabase, public afAuth: AngularFireAuth,
    private router: Router, private route: ActivatedRoute,
    public actionSheetController: ActionSheetController
  ) { }


  ngOnInit() {
    this.afAuth.authState.subscribe((data) => {
      if (!data) { this.router.navigateByUrl('/login'); console.log('goToLogin'); }
      var addressNumber = data['email'].indexOf('@');
      this.userId = data['email'].substring(0, addressNumber);
      console.log(this.userId);
      //this.menuClass = this.afDB.list(this.userId + '/menuClass').valueChanges();
      //this.getMenuClass();
    });
  }



  saveClass() {
    var DBHasThisName: boolean = false;
    var className: string = this.className;
    this.afDB.database.ref(this.userId + '/menuClass').once('value', function (snapshot) {
      var item = snapshot.val();
      if (item) {//Object.keys(item)=(5) ["3", "9", "aaa", "newwww", "yyy"]
        DBHasThisName = Object.keys(item).some(function (name, index, array) {
          console.log(name, className);
          return name == className;
        });
      } else { DBHasThisName = false; }
    }).then(e => {
      if (DBHasThisName) {
        this.presentToast("已存在此分類", 'middle');
      } else {
        var currenTime = moment().format('YYYYMMDDHHmmss');
        this.afDB.list(this.userId + '/menuClass').set(
          className, {
            'className': className,
            'createTime': parseInt(currenTime)
          });
        this.presentToast("已成功新增，正在前往「菜單頁」", 'middle');
        this.router.navigateByUrl('/tabs/(menu:menu)');
        console.log('saveClass and goToMenu');
      }
    });
  }
  /* 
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
            this.presentToast("已存在此分類", 'middle');
          } else {
            this.afDB.list(this.userId + '/menuClass').set(
              className, {
                'className': className,
                'createTime': parseInt(currenTime)
              });
            this.presentToast("已成功新增，正在前往「菜單頁」", 'middle');
            this.router.navigateByUrl('/tabs/(menu:menu)');
            console.log('saveClass and goToMenu');
          }
          count += 1;
          console.log("count: ", count);
        }
      });
    }
   */

  async presentToast(message, position) {
    if (position) { } else { position = 'bottom'; }
    const toast = await this.toastController.create({
      position: position,  //default:"bottom" | "middle" | "top"
      message: message,
      duration: 1500
    });
    toast.present();
  }

  goBack() {
    this.navCtrl.goBack();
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
