import { Component, OnInit } from '@angular/core';
import { Observable } from 'rxjs/Observable';
import { NavController } from '@ionic/angular';

import { AngularFireAuth } from 'angularfire2/auth';
import { AngularFireDatabase } from '@angular/fire/database';
import { AngularFireStorage } from '@angular/fire/storage';

import { ActionSheetController } from '@ionic/angular';
import { AlertController } from '@ionic/angular';
import { ToastController } from '@ionic/angular';
import { LoadingController } from '@ionic/angular';

import { Router } from '@angular/router';
import { ActivatedRoute } from '@angular/router';

import * as moment from 'moment';
import { ImagePicker } from '@ionic-native/image-picker/ngx';
import { Crop } from '@ionic-native/crop/ngx';
import { File } from '@ionic-native/file/ngx';


import * as firebase from 'firebase/app';
import { NgxQRCodeModule } from 'ngx-qrcode2';


@Component({
  selector: 'app-set-network',
  templateUrl: './set-network.page.html',
  styleUrls: ['./set-network.page.scss'],
})
export class SetNetworkPage implements OnInit {

  constructor(public navCtrl: NavController,
    public toastController: ToastController, public alertController: AlertController,
    private afDB: AngularFireDatabase, public afAuth: AngularFireAuth, private afStorage: AngularFireStorage,
    private route: ActivatedRoute, private router: Router, public actionSheetController: ActionSheetController
    , private imagePicker: ImagePicker, private crop: Crop, private file: File, public loadingController: LoadingController
  ) { }

  objectValues = Object.values;
  objectKeys = Object.keys;

  orderByTime(prop: string) {
    var spec = Object.values(prop).sort(function (one, two) {
      return one['createTime'] - two['createTime'];
    });
    return spec;
  }
  orderByPrice(prop: string) {
    var spec = Object.values(prop).sort(function (one, two) {
      return one['price'] < two['price'] ? 1 : -1;
    });
    return spec;
  }

  userId;
  storeId;
  showImageSrc;
  className: string;
  itemName: string;
  descript: string = ''; editField = '';

  itemSpeClassList: Observable<any[]>;
  itemSpecNameList: Observable<any[]>;
  specifyList;
  speClassList;
  prodNameList = [];
  prod_Specify = {};
  bag = [];


  speClass;
  specType = '選填';
  required = false;
  optional = true;

  specName = [];
  price: number;





  page = 'addProd';
  addSpeCard;


  ngOnInit() { }
  ionViewWillEnter() {
    this.afAuth.authState.subscribe((data) => {
      if (!data) { this.router.navigateByUrl('/login'); console.log('goToLogin'); }
      var addressNumber = data['email'].indexOf('@');
      this.userId = data['email'].substring(0, addressNumber);
      this.storeId = this.userId;
      this.className = this.route.snapshot.paramMap.get('className');
      this.itemName = this.route.snapshot.paramMap.get('itemName');
      // addProd:  /className  edit:  /className/itemName
      this.getProd();
      console.log(this.itemName);
    });
    console.log('ionViewWillEnter');
  }

  getProd() {
    console.log('getProd');
    var itemDBAddress = this.userId + '/menuList/' + this.className;
    var classList, prodNameList = [];
    this.afDB.database.ref(itemDBAddress).once('value', function (snapshot) {
      classList = snapshot.val(); console.log(classList);
      if (classList) {
        Object.values(classList).forEach(prod => {
          prodNameList.push(prod['name']);
        });
      } else {/*新類別 沒舊產品的時候*/ }
    }).then(e => {
      this.prodNameList = prodNameList;
      if (this.itemName) {
        this.page = 'edit';
        this.getImageSrc();
        this.getProdDetail();
      } else {
        this.page = 'addProd';
        this.itemName = '';
        this.descript = '';
      }
    });
  }

  getProdDetail() {
    var itemDBAddress = this.userId + '/menuList/' + this.className + '/' + this.itemName;
    var prod, prod_Specify = {};
    this.afDB.database.ref(itemDBAddress).once('value', function (snapshot) {
      prod = snapshot.val(); console.log(prod);
    }).then(e => {
      if (prod['speClass']) { this.speClassList = prod['speClass']; } else { this.speClassList = false; }
      if (prod['descript']) { this.descript = prod['descript']; } else { this.descript = ''; }
      if (prod['specify']) { this.prod_Specify = prod['specify']; } else { this.prod_Specify = false; }
      var that = this;
      this.itemSpeClassList = this.afDB.list(itemDBAddress + '/speClass', ref => ref.orderByChild('createTime')).valueChanges();
      this.itemSpecNameList = this.afDB.list(itemDBAddress + '/specify', ref => ref.orderByChild('createTime')).valueChanges();
      this.afDB.database.ref(this.userId + '/specifyList').on('value', function (snapshot) {
        that.specifyList = snapshot.val(); console.log(that.specifyList);
      });
    });
  }

  speCardTitle;
  speCardButton;
  oldSpeClass;
  speCardType = 'addCard';

  presentAddSpeCard(oldSpeClass) {
    console.log(oldSpeClass);
    if (this.itemName) {
      this.speCardType = 'addCard';
      this.speCardTitle = '新增分類';
      this.speCardButton = '確定新增';
      this.speClass = '';
      if (this.addSpeCard) {
        this.addSpeCard = false;
        this.bag = [];
        console.log('關閉card', this.addSpeCard);
      } else {
        this.addSpeCard = true;
        console.log('打開card', this.addSpeCard);
      }
    } else {
      this.presentToast('請輸入商品名稱');
    }

  }
  //=================================================================
  goToEditSpec(oldSpeClass) {
    this.router.navigateByUrl('/editSpec/' + oldSpeClass);
    this.afDB.list(this.userId).set('DBAddress', {
      userId: this.userId,
      itemName: this.itemName,
      className: this.className
    });
  }

  addSpeClass() {
    var itemDBAddress = this.validaSpeClass();
    console.log('itemDBAddress', itemDBAddress);
    var createTime = moment().format('YYYYMMDDHHmmss');
    this.afDB.list(itemDBAddress).update(this.speClass, {
      className: this.speClass,
      createTime: parseInt(createTime),
      specType: this.specType
    }).then(e => {
      this.speClassList[this.speClass] = {
        className: this.speClass,
        createTime: parseInt(createTime),
        specType: this.specType
      }
      this.presentAddSpeCard(false);
    });
  }
  validaSpeClass() {
    if (this.speClass) {
      if (this.specType) {
        console.log(this.speClassList);
        if (this.speClassList) { //加過  確認重複
          var validaSpeClass = Object.values(this.speClassList).some(item => { return item == this.speClass; });
          if (validaSpeClass && this.speClass != '規格') {
            var itemDBAddress = ''; console.log(Boolean(itemDBAddress));
            this.presentToast('重複的分類名稱');
          } else {
            var itemDBAddress = this.userId + '/menuList/' + this.className + '/' + this.itemName + '/speClass';
          }
        } else {//沒加過
          var itemDBAddress = this.userId + '/menuList/' + this.className + '/' + this.itemName + '/speClass';
        }
      } else {
        var itemDBAddress = '';
        this.presentToast('必選、選填');
      }
    } else {
      var itemDBAddress = '';
      this.presentToast('輸入分類名稱');
    }
    return itemDBAddress;
  }


  //=================================================================

  //======================================================================================

  //======================================================================================
  //======================================================================================

  checkMinPrice(itemName) {
    var specList = [];
    if (this.itemName) {
      var spec; var prod; var that = this;
      this.afDB.database.ref(this.userId + '/menuList/' + this.className + '/' + itemName).once('value', function (snapshot) {
        prod = snapshot.val();// console.log(item);
        if (prod && prod['specify']) {
          if (prod['specify']['規格']) { spec = prod['specify']['規格']; } else { spec = false; }
        } else {
          that.checkAction();
        }
      }).then(e => {
        var minPrice;
        if (spec) {
          Object.values(spec).forEach(spec => {
            console.log('checkMinPrice', spec);
            specList.push(spec['specName']);
          });
          console.log(specList);
          specList.forEach(spec => {
            var now = this.specifyList[spec]['price'];
            if (!minPrice) { minPrice = now; }
            if (now < minPrice) { minPrice = now; }
            console.log(now, minPrice);
          });
          if (prod['minPrice'] != minPrice) {
            console.log(prod['minPrice'], minPrice);
            this.afDB.list(this.userId + '/menuList/' + this.className + '/' + itemName).set('minPrice', parseInt(minPrice)).then(e => {
              this.router.navigateByUrl('/tabs/(menu:menu)');
            });
          } else { }
        } else {
          this.checkAction();
        }
      });
    }
  }
  async checkAction() {
    const alert = await this.alertController.create({
      header: '至少一組規格 或 刪除此商品',
      buttons: [
        {
          text: '離開', role: 'cancel', cssClass: 'secondary', handler: () => {
            this.checkSpec('backButton');
          }
        }, {
          text: '繼續新增', handler: data => {
            this.presentToast('至少輸入一組規格');
            this.goToEditSpec('規格');

          }
        }
      ]
    });
    await alert.present();
  }

  checkSpec(type) {
    if (type == 'backButton') {
      this.router.navigateByUrl('/tabs/(menu:menu)');
    } else {
      var spec;
      var itemDBAddress = this.userId + '/menuList/' + this.className + '/' + this.itemName;
      var prod = this.afDB.database.ref(itemDBAddress);
      prod.once('value', function (snapshot) {
        var item = snapshot.val(); //console.log(item);
        if (item) { spec = item['specify']; } else { spec = false; }//console.log('spec', spec);
      }).then(e => {
        if (type == 'saveProduct') {
          if (spec && spec['規格']) {
            if (this.showImageSrc) { this.uploadImage(this.showImageSrc); }
            this.router.navigateByUrl('/tabs/(menu:menu)');
          } else {
            this.presentToast('至少輸入一組規格');
            this.goToEditSpec('規格');
          }
          //console.log(Boolean(spec && spec['規格']), 'spec', spec, 'spec["規格"]', spec['規格']);
        } else if (type == 'addOtherSpec') {
          if (spec && spec['規格']) {
            this.presentAddSpeCard(false);
          } else {
            this.presentToast('先輸入一組規格');
          }
          //console.log(Boolean(spec && spec['規格']), 'spec', spec, 'spec["規格"]', spec['規格']);
        } else {
          console.log(type);
          this.router.navigateByUrl('/tabs/(menu:menu)');
        }
      });
    }
  }
  //======================================================================================


  pickerImages() {
    var options = { maximumImagesCount: 1, quality: 50 };
    this.imagePicker.getPictures(options).then(
      results => {
        for (var i = 0; i < results.length; i++) {
          this.cropImage(results[i]);
        }
      },
      err => { console.log(err); });
  }
  cropImage(imgPath) {
    this.crop.crop(imgPath, { quality: 10 }).then(
      newPath => { this.showCroppedImage(newPath.split('?')[0]) },
      error => { console.log('Error cropping image' + error); });
  }
  //croppedImagepath;
  showCroppedImage(ImagePath) {
    var splitPath = ImagePath.split('/');
    var imageName = splitPath[splitPath.length - 1];
    var filePath = ImagePath.split(imageName)[0];
    //const randomId = Math.random().toString(36).substring(2, 8); console.log('randomId', randomId);
    this.file.readAsDataURL(filePath, imageName).then(
      base64 => {
        this.showImageSrc = base64;
        //this.uploadImage(base64);
      },
      error => { alert('Error in showing image' + error); });
  }
  uploadImage(imageURI) {
    var that = this;
    this.presentLoading();
    return new Promise<any>((resolve, reject) => {
      var itemDBAddress = this.userId + '/menuList/' + this.className + '/' + this.itemName;
      var storageRef = this.afStorage.ref(itemDBAddress);
      this.encodeImageUri(imageURI, function (image64) {
        var updateTack = storageRef.putString(image64, 'data_url');
        updateTack.then(
          snapshot => {
            /*that.progress = (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
              switch (snapshot.state) {
               case firebase.storage.TaskState.PAUSED: console.log('Upload is paused'); break;
               case firebase.storage.TaskState.RUNNING: console.log('Upload is running'); break;
             }*/
            snapshot.ref.getDownloadURL().then(url => {//alert('url: ' + url);
              that.getImageSrc();
              that.afDB.list(itemDBAddress).set('photo', url);
              resolve(url);
            });
          },
          err => { reject(err); })
      });
    });
  }

  getImageSrc() {
    var itemDBAddress = this.userId + '/menuList/' + this.className + '/' + this.itemName;
    this.afStorage.ref(itemDBAddress)
      .getDownloadURL().forEach(url => {
        console.log('url: ', url);
        this.showImageSrc = url;
      }).catch(err => {
        console.log(err);
        this.showImageSrc = false;
      });
  }

  async deleteImages() {
    const alert = await this.alertController.create({
      header: '確認刪除照片？',
      buttons: [
        {
          text: '取消', role: 'cancel', cssClass: 'secondary', handler: () => { /*console.log('Confirm Cancel'); */ }
        }, {
          text: '確定', handler: data => {
            var itemDBAddress = this.userId + '/menuList/' + this.className + '/' + this.itemName;
            this.afStorage.ref(itemDBAddress).delete();
            this.afDB.list(itemDBAddress + '/photo').remove();
            this.showImageSrc = false;
          }
        }
      ]
    });
    await alert.present();
  }

  //this.presentLoading();
  async presentLoading() {
    const loading = await this.loadingController.create({
      cssClass: 'my-custom-class',
      translucent: true,
      message: '上傳中.....',
      duration: 5000
    });
    await loading.present();
    const { role, data } = await loading.onDidDismiss();
  }

  encodeImageUri(imageUri, callback) {
    var c = document.createElement('canvas');
    var ctx = c.getContext("2d");
    var img = new Image();
    img.onload = function () {
      var aux: any = this;
      c.width = aux.width;
      c.height = aux.height;
      ctx.drawImage(img, 0, 0);
      var dataURL = c.toDataURL("image/jpeg");
      callback(dataURL);
    };
    img.src = imageUri;
  }

  //======================================================================================


  //====================================================================================
  //====================================================================================
  orderList;
  status = '新訂單';


  title = 'app';
  elementType = 'url';
  value = '桌號1';


  showStatus(status) {
    console.log(status);
    this.status = status;

    var item; var fee = 0;
    this.afDB.database.ref(this.userId + '/setting/fee').once('value', function (snapshot) {
      item = snapshot.val(); //console.log('fee', item);
      if (item) {
        Object.keys(item).forEach(feeName => {
          console.log(feeName, item[feeName]);
          if (item[feeName]) { fee += item[feeName]; }
        });
      } else { }
    }).then(e => {
      console.log(fee);
    });


    // this.ngOnInit();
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

  goBack() {
    this.navCtrl.goBack();
  }

  tap() {
    console.log('tap');

  }

  press() {
    console.log('press');

  }

  pan() {
    console.log('pan');

  }

  swipe() {
    console.log('swipe');

  }

  rotate() {
    console.log('rotate');

  }

  pinch() {
    console.log('pinch');

  }

  logout() {
    this.afAuth.auth.signOut();
  }
}
