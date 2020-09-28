import { Component, OnInit } from '@angular/core';
import { Observable } from 'rxjs/Observable';
import { NavController } from '@ionic/angular';

import { AngularFireDatabase } from '@angular/fire/database';
import { AngularFireAuth } from 'angularfire2/auth';

import { Router } from '@angular/router';
import { ActivatedRoute } from '@angular/router';

import { AlertController } from '@ionic/angular';
import { ToastController } from '@ionic/angular';
import { ActionSheetController } from '@ionic/angular';




@Component({
  selector: 'app-address-list',
  templateUrl: './address-list.page.html',
  styleUrls: ['./address-list.page.scss'],
})



export class AddressListPage implements OnInit {

  objectValues = Object.values;
  objectKeys = Object.keys;

  orderBy(key: string, prop) {
    var item = Object.values(prop).sort(function (one, two) {
      return one[key] > two[key] ? 1 : -1;
    });
    return item;
  }

  userId;
  storeId;
  custDetail;
  searchPhone;
  pageName;

  /*
  custItems = [];
  showCustItem = [];
*/

  constructor(public navCtrl: NavController,
    public alertController: AlertController, public toastController: ToastController,
    private afDB: AngularFireDatabase, public afAuth: AngularFireAuth,
    private router: Router, private route: ActivatedRoute,
    public actionSheetController: ActionSheetController
  ) { }

  ionViewWillEnter() {
    this.getCustList();
    console.log('ionViewWillEnter');
  }

  ionViewDidEnter() { console.log('ionViewDidEnter'); }

  ngOnInit() {
    this.afAuth.authState.subscribe((data) => {
      if (!data) { this.router.navigateByUrl('/login'); console.log('goToLogin'); }
      var addressNumber = data['email'].indexOf('@');
      this.userId = data['email'].substring(0, addressNumber);
      console.log(this.userId);
      this.storeId = this.userId;
      this.getCustList();
      var custUpperLayer;
      this.afDB.database.ref(this.userId + '/setting/custUpperLayer').once('value', function (snapshot) {
        custUpperLayer = snapshot.val(); /*console.log(item);*/
      }).then(e => {
        if (custUpperLayer) {
          this.pageName = custUpperLayer;
        } else { }
      });
    });
    //this.showCustItem = this.custItems;
  }

  getCustList() {
    var item;
    var cust = this.afDB.database.ref(this.userId + '/custDetail');
    cust.once('value', function (snapshot) { item = snapshot.val(); /*console.log(item);*/ }).then(e => {
      if (item) {
        this.custDetail = item;
      } else {
        // this.presentToast('尚未新增客戶', 'middle');
      }
    });
  }

  searchInput(e) {
    var custDetail;
    var cust = this.afDB.database.ref(this.userId + '/custDetail');
    cust.once('value', function (snapshot) {
      custDetail = snapshot.val();
    }).then(v => {
      const value = e.target.value;
      if (value && value.trim() != '') {
        this.custDetail = Object.values(custDetail).filter((item) => {
          return (item['phone'].indexOf(value) > -1);
        });
      }
    });
  }
  searchBlur(e) {
    this.searchPhone = '';
    this.getCustList();
  }
  chooseAddess(itemDetail) {
    if (itemDetail) {
      this.afDB.list(this.userId + '/cart/' + this.storeId).set('address', itemDetail);
    } else {
      this.afDB.list(this.userId + '/cart/' + this.storeId + '/address').remove();
    }
    this.goBack();
  }
  editCust(itemDetail) {
    console.log(itemDetail);
    this.router.navigateByUrl('/addCustAddress/' + itemDetail);
  }
  goBack() {
    var upperLayer;
    this.afDB.database.ref(this.userId + '/upperLayer').once('value', function (snapshot) {
      upperLayer = snapshot.val(); console.log(upperLayer);
    }).then(e => {
      if (upperLayer) {
        if (upperLayer == 'menuPage') {
          this.router.navigateByUrl('/tabs/(menu:menu)');
        } else if (upperLayer == 'storePage') {
          this.router.navigateByUrl('/tabs/(store:store)');
        } else if (upperLayer == 'checkOutPage') {
          this.router.navigateByUrl('/checkOut');
        } else {
          this.router.navigateByUrl('/tabs/(menu:menu)');
        }
      } else { }
    });

  }

  doRefresh(event) {
    this.getCustList();
    this.searchPhone = '';
    setTimeout(() => {
      this.presentToast('更新完成');
      event.target.complete();
    }, 2000);
  }
  async presentToast(message) {
    const toast = await this.toastController.create({
      position: 'middle',
      message: message,
      duration: 1500,
      cssClass: 'toastBlack'
    });
    toast.present();
  }
}
