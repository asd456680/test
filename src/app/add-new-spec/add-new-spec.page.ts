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
  className: string;
  itemName: string;
  descript: string = '';
  showImageSrc;


  specName = [];
  price: number;
  itemSpec;
  quan = 1;

  itemList = [];
  existedProd = {};
  newProd = {};
  newSpeClass;
  newSpecify;

  bag = [];
  page = 'addProd';
  editField = '';

  itemSpeClassList: Observable<any[]>;
  itemSpecNameList: Observable<any[]>;


  syncCard;
  addSpeCard;
  speClass;

  specType = '選填';
  required = false;
  optional = true;


  ionViewWillEnter() {
    this.afAuth.authState.subscribe((data) => {
      if (!data) { this.router.navigateByUrl('/login'); console.log('goToLogin'); }
      var addressNumber = data['email'].indexOf('@');
      this.userId = data['email'].substring(0, addressNumber);
      this.storeId = this.userId;
      this.className = this.route.snapshot.paramMap.get('className');
      this.itemName = this.route.snapshot.paramMap.get('itemName');
      // addProd:  /className  edit:  /className/itemName
      if (this.itemName) {
        this.page = 'edit';
        this.getItemDetail();
        this.getImageSrc();
      } else {
        this.page = 'addProd';
        this.itemName = '';
        this.descript = '';
      }
      this.getItemList();
      console.log(this.itemName);
    });
    console.log('ionViewWillEnter');
  }
  ionViewDidEnter() { console.log('ionViewDidEnter'); }


  ngOnInit() {
    console.log('ngOnInit');

    /* const randomId = Math.random().toString(36).substring(2, 8);
       console.log('randomId', randomId);*/
  }
  //======================================================================================


  getItemList() {
    var that = this;
    var menuList = this.afDB.database.ref(this.userId + '/menuList/' + this.className);
    var itemList = [];
    menuList.once('value', function (snapshot) {
      var item = snapshot.val(); //console.log(item);
      if (item) {
        Object.values(item).forEach(item => {
          itemList.push(item['name']);
          that.existedProd[item['name']] = item;
        });
      } else {/*新類別 沒舊產品的時候*/ }
    }).then(e => {
      this.itemList = itemList;
      this.itemList.forEach(prod => {
        this.checkList[prod] = false; //console.log(this.checkList);
      });
      console.log('itemList', this.itemList);
    });
  }

  getItemDetail() {
    console.log('getItemDetail');
    var item;
    var itemDBAddress = this.userId + '/menuList/' + this.className + '/' + this.itemName;
    var prod = this.afDB.database.ref(itemDBAddress);
    prod.once('value', function (snapshot) {
      item = snapshot.val(); //console.log(item);
    }).then(e => {
      if (item) {
        //this.newProd = item; console.log(this.newProd);if (item['minPrice']) { this.price = item['minPrice']; }
        if (item['specify']) { this.newSpecify = item['specify']; } else { this.newSpecify = false; }
        if (item['speClass']) { this.newSpeClass = item['speClass']; } else { this.newSpeClass = false; }
        this.descript = item['descript'];
      } else {
        this.newSpecify = false;
        this.newSpeClass = false;
      }
      /*
      console.log('newProd', this.newProd, Boolean(this.newProd));
      console.log('newSpecify', this.newSpecify, Boolean(this.newSpecify));
      console.log('newSpeClass', this.newSpeClass, Boolean(this.newSpeClass));*/
    });
    this.itemSpeClassList = this.afDB.list(itemDBAddress + '/speClass', ref => ref.orderByChild('createTime')).valueChanges();
    this.itemSpecNameList = this.afDB.list(itemDBAddress + '/specify', ref => ref.orderByChild('createTime')).valueChanges();
  }

  //=================================================================
  async addSpec(itemSpeClass) {
    this.getItemDetail();//console.log('page', this.page);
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
            var itemDBAddress = this.validaSpecName(data, false); //console.log(v);
            if (!data.price) { if (itemSpeClass == '規格') { data.price = 1 } else { data.price = 0; } }
            var createTime = moment().format('YYYYMMDDHHmmss');
            if (this.page == 'addProd') {
              var prod = {
                name: this.itemName,
                descript: this.descript,
                createTime: parseInt(createTime),
                className: this.className
              };
              this.afDB.list(itemDBAddress).update(this.itemName, prod);
            } else { }
            var newSpec = {
              speClass: itemSpeClass,
              specName: data.specName,
              price: parseInt(data.price),
              createTime: parseInt(createTime)
            };
            this.afDB.list(itemDBAddress + '/' + this.itemName + '/specify/' + itemSpeClass).update(data.specName, newSpec);
            //console.log('newProd', this.newProd); console.log('newSpecify', this.newSpecify);
          }
        }
      ]
    });
    await alert.present();
  }

  async editSpec(oldSpec) {
    this.getItemDetail();
    const alert = await this.alertController.create({
      header: '編輯細項',
      inputs: [
        { name: 'specName', type: 'text', placeholder: '大杯、中杯、小杯', value: oldSpec['specName'] },
        { name: 'price', type: 'tel', placeholder: '價格', value: oldSpec['price'] },
      ],
      buttons: [
        {
          text: '確定', cssClass: 'secondary', handler: data => {
            var itemDBAddress = this.validaSpecName(data, oldSpec);
            if (!data.price) { if (oldSpec['speClass'] == '規格') { data.price = 1; } else { data.price = 0; } }
            var newSpec = {
              speClass: oldSpec['speClass'],
              specName: data.specName,
              price: parseInt(data.price),
              createTime: oldSpec['createTime']
            };
            this.afDB.list(itemDBAddress).update(data.specName, newSpec);
          }
        }, {
          text: '刪除', handler: data => {
            if (Object.values(this.newSpecify['規格']).length == 1) {
              this.presentToast('至少輸入一組規格');
            } else {
              var oldSpecAddress = this.userId + '/menuList/' + this.className + '/' + this.itemName + '/specify/' + oldSpec['speClass'] + '/' + oldSpec['specName'];
              this.afDB.list(oldSpecAddress).remove().then(e => { oldSpecAddress = ''; console.log(e, 'remove', oldSpecAddress); });
            }//console.log(Object.values(this.newSpecify['規格']).length);
          }
        }, {
          text: '售完/開賣', handler: data => {
            var that = this;
            this.afDB.database.ref(this.userId + '/menuList').once('value', function (snapshot) {
              var item = snapshot.val(); console.log('menuList', item);
              Object.values(item).forEach(classList => {
                Object.values(classList).forEach(prod => {
                  Object.values(prod['specify']).forEach(spec => {
                    if (spec[data.specName]) {
                      var DBAddress = that.userId + '/menuList/' + prod['className'] + '/' + prod['name'] + '/specify/' + oldSpec['speClass'] + '/' + oldSpec['specName'];
                      if (oldSpec['stopSelling']) {
                        that.afDB.list(DBAddress + '/stopSelling').remove();
                      } else {
                        that.afDB.list(DBAddress).set('stopSelling', true);
                      }
                    }
                  });
                });
              });
            }).then(e => { });
          }
        }, { text: '取消', role: 'cancel', handler: () => { console.log('Cancel', oldSpec); } }
      ]
    });
    await alert.present();
  }

  validaSpecName(data, oldSpec) {
    if (data.specName) {
      var specList = [];
      if (this.newSpecify) { } else { this.newSpecify = {} }
      Object.values(this.newSpecify).forEach(element => { Object.values(element).forEach(element => { specList.push(element['specName']); }); });
      var validaSpecName = specList.some(item => { return item == data.specName; });
      if (data.specName == oldSpec['specName']) {
        var itemDBAddress = this.userId + '/menuList/' + this.className + '/' + this.itemName + '/specify/' + oldSpec['speClass'];
      } else {
        if (validaSpecName) {
          this.presentToast('重複的規格名稱');
          var itemDBAddress = '';
        } else {
          if (oldSpec) {
            var itemDBAddress = this.userId + '/menuList/' + this.className + '/' + this.itemName + '/specify/' + oldSpec['speClass'];
            this.afDB.list(itemDBAddress + '/' + oldSpec['specName']).remove()
              .then(e => { oldSpec = false; console.log(e, 'remove', oldSpec); });
          } else { var itemDBAddress = this.userId + '/menuList/' + this.className; }
        }
      }
    } else {
      this.presentToast('輸入規格名稱');
      var itemDBAddress = '';
    }
    return itemDBAddress;
  }
  //=================================================================

  speCardTitle;
  speCardButton;
  oldSpeClass;

  presentAddSpeCard(oldSpeClass) {
    console.log(oldSpeClass);
    if (oldSpeClass) {
      this.speCardTitle = '編輯分類';
      this.speCardButton = '編輯完成';
      this.oldSpeClass = oldSpeClass;
      this.speClass = oldSpeClass['className'];
      if (oldSpeClass['specType'] == '必選') {
        this.required = true; this.optional = false;
      } else {
        this.optional = true; this.required = false;
      }
    } else {
      this.speCardTitle = '新增分類';
      this.speCardButton = '確定新增';
      this.speClass = '';
    }
    if (this.addSpeCard) {
      this.addSpeCard = false;
      console.log('關閉card', this.addSpeCard);
    } else {
      this.addSpeCard = true;
      console.log('打開card', this.addSpeCard);
    }
  }

  selectSpecType(specType) {
    console.log(specType, this.required, this.optional);
    if (specType == 'required') {
      if (this.required) { this.optional = false; this.specType = '必選'; }
    } else {
      if (this.optional) { this.required = false; this.specType = '選填'; }
    }
  }

  addSpeClass() {
    this.getItemDetail();
    var itemDBAddress = this.validaSpeClass(false);
    //console.log(itemDBAddress);
    var createTime = moment().format('YYYYMMDDHHmmss');
    this.afDB.list(itemDBAddress).update(this.speClass, {
      className: this.speClass,
      createTime: parseInt(createTime),
      specType: this.specType
    }).then(e => {
      this.presentAddSpeCard(false);
    });
  }
  validaSpeClass(oldSpeClass) {
    if (this.speClass) {
      var classList = [];
      //console.log(this.newSpeClass);
      if (this.newSpeClass) { } else { this.newSpeClass = {}; }
      Object.values(this.newSpeClass).forEach(item => { classList.push(item['className']); });
      var validaSpeClass = classList.some(item => { return item == this.speClass; });
      if (this.speClass == oldSpeClass['className']) {
        var itemDBAddress = this.userId + '/menuList/' + this.className + '/' + this.itemName;
      } else {
        if (validaSpeClass && (this.specType == oldSpeClass['specType'])) {
          var itemDBAddress = ''; console.log(Boolean(itemDBAddress));
          this.presentToast('重複的分類名稱');
        } else {
          if (oldSpeClass) {//editSpec
            var itemDBAddress = this.userId + '/menuList/' + this.className + '/' + this.itemName;
          } else {//addSpec
            var itemDBAddress = this.userId + '/menuList/' + this.className + '/' + this.itemName + '/speClass';
          }
        }
      }
    } else {
      this.presentToast('輸入分類名稱');
      var itemDBAddress = '';
    }
    return itemDBAddress;
  }
  editSpeClass() {
    this.getItemDetail();
    var oldSpeClass = this.oldSpeClass; console.log(this.oldSpeClass);
    var oldClassName = this.oldSpeClass['className'];
    var itemDBAddress = this.validaSpeClass(oldSpeClass); console.log(itemDBAddress);
    if (oldClassName == this.speClass) { } else {
      this.afDB.list(itemDBAddress + '/speClass/' + oldClassName).remove();
    }
    this.afDB.list(itemDBAddress + '/speClass').set(
      this.speClass, {
        className: this.speClass,
        specType: this.specType,
        createTime: oldSpeClass['createTime']
      });
    if (this.newSpecify[oldClassName]) {
      var oldSpec = {};
      Object.values(this.newSpecify[oldClassName]).forEach(item => {
        item['speClass'] = this.speClass;
        oldSpec[item['specName']] = item;
      });
      if (oldClassName == this.speClass) { } else {
        this.afDB.list(itemDBAddress + '/specify').update(this.speClass, oldSpec).then(e => {
          this.afDB.list(itemDBAddress + '/specify/' + oldClassName)
            .remove()
            .then(e => { oldSpeClass = false; itemDBAddress = ''; });
        });
      }
    } else { console.log('newSpecify[oldClassName]', this.newSpecify[oldClassName], oldClassName); }
    this.presentAddSpeCard(false);
  }

  deleteSpeClass() {
    var oldSpeClass = this.oldSpeClass;
    var oldClassName = this.oldSpeClass['className'];

    var itemDBAddress = this.userId + '/menuList/' + this.className + '/' + this.itemName;
    this.afDB.list(itemDBAddress + '/speClass/' + oldClassName).remove();
    this.afDB.list(itemDBAddress + '/specify/' + oldClassName).remove().then(v => {
      itemDBAddress = '';
      oldSpeClass = false;
    });
  }


  //=================================================================
  checkList = {};

  specList;
  presentSyncCard(speClass) {
    console.log('speClass', speClass);
    if (this.itemName) {
      if (this.syncCard) {
        this.syncCard = false;
        console.log('關閉card');
      } else {
        this.syncCard = true;
        console.log('打開card');
        var that = this;
        var itemDBAddress = this.userId + '/specList';
        this.afDB.database.ref(itemDBAddress).once('value', function (snapshot) {
          that.specList = snapshot.val();
        }).then(e => {

        });

        this.itemList.forEach(prod => {
          this.checkList[prod] = false;
        });
      }
    } else {
      this.presentToast('先輸入商品名稱');
    }
  }

  changeProd(prod) {
    if (!this.checkList[prod]) { } else {
      this.itemList.forEach(prodName => {
        if (prod == prodName) { this.syncSelectProd = prodName; } else {
          if (this.checkList[prodName]) {
            this.checkList[prodName] = false;
          }
        }
      });
    }
  }
  syncSelectProd;
  syncSpec() {
    var itemData;
    var itemDBAddress = this.userId + '/menuList/' + this.className;
    this.afDB.database.ref(itemDBAddress + '/' + this.syncSelectProd).once('value', function (snapshot) {
      itemData = snapshot.val();
    }).then(e => {
      if (itemData) {
        var createTime = moment().format('YYYYMMDDHHmmss');
        var prod = {};
        if (itemData['speClass']) {
          prod = {
            'name': this.itemName,
            'descript': this.descript,
            'createTime': parseInt(createTime),
            'specify': itemData['specify'],
            'speClass': itemData['speClass'],
            'minPrice': itemData['minPrice']
          };
        } else {
          prod = {
            'name': this.itemName,
            'descript': this.descript,
            'createTime': parseInt(createTime),
            'specify': itemData['specify'],
            'minPrice': itemData['minPrice']
          };
        }
        this.afDB.list(itemDBAddress).update(this.itemName, prod);
      } else { }
      console.log(prod);
      this.syncCard = false;
    });
  }
  //===============================check==================================

  clickAddSpecButton(itemSpeClass) {
    console.log('has itemName?', Boolean(this.itemName));
    if (this.itemName) {
      this.addSpec(itemSpeClass);
    } else {
      this.checkItemName(this.itemName);
      console.log('clickAddSpecButton');
    }
  }

  checkItemName(itemName) {
    if (itemName == '') {
      this.presentToast('輸入商品名稱');
    } else {
      var required = this.itemList.some(function (name, index, bagClass) { return name == itemName; });
      console.log('checkItemName', required);
      if (required) {
        this.presentToast('已存在此名稱');
        this.itemName = '';
      } else { //正常流程的「新增商品」
        this.getItemDetail();
      }
    }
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
            this.addSpec('規格');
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

  checkMinPrice(itemName) {
    if (this.itemName) {
      var spec; var item;
      var prod = this.afDB.database.ref(this.userId + '/menuList/' + this.className + '/' + itemName);
      prod.once('value', function (snapshot) {
        item = snapshot.val();// console.log(item);
        if (item) { spec = item['specify']['規格']; } else { spec = false; }
      }).then(e => {
        var minPrice;
        if (spec) {
          Object.values(spec).forEach(spec => { //console.log('checkMinPrice', spec); 
            var now = spec['price'];
            if (!minPrice) { minPrice = now; }
            if (now < minPrice) { minPrice = now; }
            console.log(now, minPrice);
          });
          if (item['minPrice'] != minPrice) { //console.log(item['minPrice'], minPrice);
            this.afDB.list(this.userId + '/menuList/' + this.className + '/' + itemName).set('minPrice', parseInt(minPrice));
          } else { }
        }
      });
    }
  }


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

  async presentToast(message) {
    const toast = await this.toastController.create({
      position: 'middle',
      message: message,
      duration: 1500,
      cssClass: 'toastBlack'
    });
    toast.present();
  }

  editDesc() {
    this.page = 'edit';
    this.editField = 'desc';
  }
  addQuan() {
    var quan = this.quan;
    quan += 1;
    this.quan = quan;
  }
  rmQuan() {
    var quan = this.quan;
    if (quan == 1) {
      this.presentToast('只剩一個了');
    } else {
      quan -= 1;
    }
    this.quan = quan;
  }
  ionViewWillLeave() {
    console.log('ionViewWillLeave');
    this.checkMinPrice(this.itemName);
  }
  ionViewDidLeave() { console.log('ionViewDidLeave'); }
  ngOnDestroy() { console.log('ngOnDestroy'); }


  doRefresh(event) {
    this.ngOnInit();
    setTimeout(() => {
      event.target.complete();
    }, 2000);
  }


}
