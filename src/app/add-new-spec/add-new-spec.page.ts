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


@Component({
  selector: 'app-add-new-spec',
  templateUrl: './add-new-spec.page.html',
  styleUrls: ['./add-new-spec.page.scss'],
})
export class AddNewSpecPage implements OnInit {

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
        this.descript = '';
      }
    });
  }

  getProdDetail() {
    var itemDBAddress = this.userId + '/menuList/' + this.className + '/' + this.itemName;
    var prod, prodList;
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



  //======================================================================================
  async addSpec(itemSpeClass) {
    console.log(this.itemName);
    if (this.itemName) {
      const alert = await this.alertController.create({
        header: '新增細項',
        inputs: [
          { name: 'specName', type: 'text', placeholder: '大杯' },
          { name: 'price', type: 'tel', placeholder: '價格' },
        ],
        buttons: [
          {
            text: '取消', role: 'cancel', cssClass: 'secondary', handler: () => { /*console.log('Confirm Cancel'); */ }
          }, {
            text: '確定', handler: data => {
              var itemDBAddress = this.userId + '/specifyList'; //this.validaSpecName(data, false);
              if (!data.price) { if (itemSpeClass == '規格') { data.price = 1 } else { data.price = 0; } }
              var createTime = moment().format('YYYYMMDDHHmmss');
              /*var newSpec = {
                              specName: data.specName,
                              price: parseInt(data.price),
                              createTime: parseInt(createTime)
                            };*/
              var newSpec = {};
              if (itemSpeClass == '規格') {
                newSpec = {
                  specName: data.specName,
                  price: parseInt(data.price),
                  createTime: parseInt(createTime),
                  speClass: '規格'
                };
                this.afDB.list(this.userId + '/menuList/' + this.className + '/' + this.itemName + '/specify/規格').set(data.specName, newSpec);
              } else {
                newSpec = {
                  specName: data.specName,
                  price: parseInt(data.price),
                  createTime: parseInt(createTime)
                };
                this.specifyList[data.specName] = newSpec;
                this.afDB.list(itemDBAddress).set(data.specName, newSpec);
              }
              //console.log('newProd', this.newProd); console.log('newSpecify', this.newSpecify);
            }
          }
        ]
      });
      await alert.present();
    } else {
      this.presentToast('輸入品名');
    }

  }

  specAddress(speClass, specName) {
    if (speClass == '規格') {
      var spec_Address = this.userId + '/menuList/' + this.className + '/' + this.itemName + '/specify/規格/' + specName;
    } else {
      var spec_Address = this.userId + '/specifyList/' + specName;
    }
    return spec_Address;
  }

  async editSpec(oldSpec) {
    console.log(oldSpec);
    var specName = oldSpec['specName'];
    var spec_Address = this.specAddress(oldSpec['speClass'], specName);
    if (oldSpec['speClass'] == '規格') {
      var spec = oldSpec;
    } else {
      var spec = this.specifyList[specName];
    }
    const alert = await this.alertController.create({
      header: specName,
      inputs: [
        { name: 'price', type: 'tel', placeholder: '價格', value: spec['price'] },
      ],
      buttons: [
        {
          text: '確定', cssClass: 'secondary', handler: data => {
            spec['price'] = parseInt(data.price);
            var newSpec = {
              specName: oldSpec['specName'],
              price: spec['price'],
              createTime: oldSpec['createTime'],
              speClass: oldSpec['speClass']
            };
            if (oldSpec['speClass'] == '規格') {
              this.afDB.list(spec_Address).set('price', spec['price']);
            } else {
              this.afDB.list(spec_Address).set('price', spec['price']);
            }
          }
        }, {
          text: '刪除', handler: data => {
            console.log(oldSpec);
            this.deleteSpec(oldSpec);
          }
        }, {
          text: '售完/開賣', handler: data => {
            var spec_Address = this.specAddress(oldSpec['speClass'], specName);
            if (spec['stopSelling']) {
              this.afDB.list(spec_Address + '/stopSelling').remove();
            } else {
              this.afDB.list(spec_Address).set('stopSelling', true);
            }
          }
        }, { text: '取消', role: 'cancel', handler: () => { console.log('Cancel', oldSpec); } }
      ]
    });
    await alert.present();
  }

  deleteSpec(oldSpec) {
    console.log(oldSpec);
    if (oldSpec['speClass'] == '規格') {
      
    } else {
      this.afDB.list(this.userId + '/specifyList/' + oldSpec['specName']).remove();
      delete this.specifyList[oldSpec['specName']];
    }
    if (this.bag[oldSpec['specName']]) { delete this.bag[oldSpec['specName']]; }
    var menuList;
    this.afDB.database.ref(this.userId + '/menuList').once('value', function (snapshot) {
      menuList = snapshot.val(); console.log('menuList', menuList);
    }).then(e => {
      Object.values(menuList).forEach(classList => {
        Object.values(classList).forEach(prod => {
          Object.values(prod['specify']).forEach(spec => {
            console.log('oldSpec', oldSpec);
            var menu_spec = spec[oldSpec['specName']];
            if (menu_spec) {
              var DBAddress = this.userId + '/menuList/' + prod['className'] + '/' + prod['name'] + '/specify/' + menu_spec['speClass'] + '/' + menu_spec['specName'];
              this.afDB.list(DBAddress).remove().then(e => {
              });
            }
          });
        });
      });
    });
  }

  //=================================================================
  goToEditSpec(oldSpeClass) {
    var createTime = moment().format('YYYYMMDDHHmmss');

    this.afDB.list(this.userId + '/menuList/' + this.className).update(this.itemName, {
      'name': this.itemName,
      'createTime': createTime,
      'className': this.className,
      'descript': this.descript
    });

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
      console.log(this.speClassList, this.speClass);
      if (this.speClassList) { } else { this.speClassList = {}; }
      this.speClassList[this.speClass] = {
        className: this.speClass,
        createTime: parseInt(createTime),
        specType: this.specType
      };
      this.presentAddSpeCard();
    });
  }
  validaSpeClass() {
    if (this.speClass) {
      if (this.required) { this.specType = '必選'; } else { this.specType = '選填'; }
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
      this.presentToast('輸入分類名稱');
    }
    return itemDBAddress;
  }

  async deleteSpeClass(speClassName) {
    const alert = await this.alertController.create({
      header: '確定刪除「' + speClassName + '」？',
      buttons: [
        { text: '取消', role: 'cancel', handler: () => { console.log('Cancel'); } },
        {
          text: '確定', cssClass: 'secondary', handler: data => {
            var itemDBAddress = this.userId + '/menuList/' + this.className + '/' + this.itemName;
            this.afDB.list(itemDBAddress + '/speClass/' + speClassName).remove();
            this.afDB.list(itemDBAddress + '/specify/' + speClassName).remove().then(v => {
              itemDBAddress = '';
              this.presentToast('已刪除');
            });
          }
        }
      ]
    });
    await alert.present();
  }

  //=================================================================
  presentAddSpeCard() {
    if (this.addSpeCard) {
      this.addSpeCard = false;
      console.log('關閉SpeCard');
    } else {
      this.addSpeCard = true;
      console.log('打開SpeCard');
    }
  }

  //======================================================================================

  //======================================================================================
  //======================================================================================

  checkItemName(itemName) {
    if (itemName == '') {
      this.presentToast('輸入商品名稱');
    } else {
      var required = this.prodNameList.some(name => { return name == itemName; });
      console.log('checkItemName', required);
      if (required) {
        this.presentToast('已存在此名稱');
        this.itemName = '';
      } else { //正常流程的「新增商品」
        var createTime = moment().format('YYYYMMDDHHmmss');

        this.afDB.list(this.userId + '/menuList/' + this.className).update(this.itemName, {
          'name': this.itemName,
          'createTime': createTime,
          'className': this.className,
          'descript': this.descript
        });
        this.getProdDetail();
      }
    }
  }
  checkMinPrice(itemName) {
    var specList = [];
    if (this.itemName) {
      var spec; var prod; var that = this;
      this.afDB.database.ref(this.userId + '/menuList/' + this.className + '/' + itemName).once('value', function (snapshot) {
        prod = snapshot.val();// console.log(item);
        if (prod && prod['specify']) {
          if (prod['specify']['規格']) { spec = prod['specify']['規格']; } else { spec = false; }
        } else {
          that.router.navigateByUrl('/tabs/(menu:menu)');
          // that.checkAction();
        }
      }).then(e => {
        var minPrice;
        if (spec) {
          Object.values(spec).forEach(spec => {
            var now = spec['price'];
            if (!minPrice) { minPrice = now; }
            if (now < minPrice) { minPrice = now; }
            console.log(now, minPrice);
          });
          if (prod['minPrice'] != minPrice) {
            console.log(prod['minPrice'], minPrice);
            this.afDB.list(this.userId + '/menuList/' + this.className + '/' + itemName).set('minPrice', parseInt(minPrice)).then(e => {
            });
          } else { }
          if (this.className && this.itemName) {
            this.afDB.list(this.userId + '/menuList/' + this.className + '/' + this.itemName).set('descript', this.descript);
          }
          this.router.navigateByUrl('/tabs/(menu:menu)');
        } else {
          this.router.navigateByUrl('/tabs/(menu:menu)');
          //this.checkAction();
        }
      });
    } else {
      this.checkSpec('backButton');
    }
  }

  checkSpec(type) {
    console.log('descript', this.descript, Boolean(this.descript), Boolean(''));
    if (this.className && this.itemName) {
      this.afDB.list(this.userId + '/menuList/' + this.className + '/' + this.itemName).set('descript', this.descript);
    }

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
            this.addSpec('規格');
          }
        } else if (type == 'addOtherSpec') {
          if (spec && spec['規格']) {
            this.presentAddSpeCard();
          } else {
            this.presentToast('需先輸入一組規格');
          }
        } else {
          console.log(type);
          this.router.navigateByUrl('/tabs/(menu:menu)');
        }
      });
    }
  }


  //======================================================================================


  pickerImages() {
    if (this.itemName) {
      var options = { maximumImagesCount: 1, quality: 50 };
      this.imagePicker.getPictures(options).then(
        results => {
          for (var i = 0; i < results.length; i++) {
            this.cropImage(results[i]);
          }
        },
        err => { console.log(err); });
    } else {
      this.presentToast('輸入品名');
    }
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
        this.uploadImage(base64);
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
        this.afDB.list(itemDBAddress).set('photo', url);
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


  doRefresh(event) {
    this.ngOnInit();
    setTimeout(() => {
      event.target.complete();
    }, 2000);
  }


}
