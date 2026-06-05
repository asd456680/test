import { environment } from '../../environments/environment';
import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { Observable } from 'rxjs/Observable';
import { NavController } from '@ionic/angular';
import { NativeStorage } from '@ionic-native/native-storage/ngx';

import { Router } from '@angular/router';
import { ActivatedRoute } from '@angular/router';

import { ActionSheetController } from '@ionic/angular';
import { PickerController } from '@ionic/angular';

import { ToastController } from '@ionic/angular';
import { AlertController } from '@ionic/angular';
import { LoadingController } from '@ionic/angular';

import { HTTP } from '@ionic-native/http/ngx';
import { HttpClient, HttpHeaders, HttpErrorResponse } from '@angular/common/http';
import { Platform } from '@ionic/angular';

import * as moment from 'moment';

import { ImagePicker } from '@ionic-native/image-picker/ngx';
import { Crop } from '@ionic-native/crop/ngx';
import { File } from '@ionic-native/file/ngx';

@Component({
  selector: 'app-add-bank',
  templateUrl: './add-bank.page.html',
  styleUrls: ['./add-bank.page.scss'],
})
export class AddBankPage implements OnInit {

  constructor(public navCtrl: NavController, private navStorage: NativeStorage,
    private route: ActivatedRoute, private router: Router,
    public actionSheetController: ActionSheetController,
    public toastController: ToastController, public alertController: AlertController, public loading: LoadingController,
    private http: HTTP, private httpClient: HttpClient,
    private changeRef: ChangeDetectorRef, public platform: Platform
    , private imagePicker: ImagePicker, private crop: Crop, private file: File

  ) { }

  objectValues = Object.values;
  objectKeys = Object.keys;

  orderByTime(prop: object) {
    var spec: any[] = Object.values(prop).sort(function (one, two) {//return one['createTime'] - two['createTime'];
      return parseInt(moment(one['createTime']).format('YYYYMMDDHHmmss')) - parseInt(moment(two['createTime']).format('YYYYMMDDHHmmss'));
    });
    return spec;
  }
  url = environment.apiUrl;

  storeId;
  userId;
  status;
  identity;

  showAccount = '收銀台';

  accounType;
  accountList;

  pageName;
  categoryType;
  cardTitle = '新增帳戶';
  cardButtonName = '確定新增';

  accountId;

  ngOnInit() {
    this.platform.ready().then(() => {
      this.navStorage.getItem('shopInfo').then(
        data => {
          // console.log(data);
          this.storeId = data['nowUser'];
          this.status = data['status'];
          this.identity = data['identity']
          //============================================
          this.pageName = this.route.snapshot.paramMap.get('pageName');
          if (this.pageName == 'checkOut') {
          } else { }
          this.getAccount();
          this.categoryType = this.route.snapshot.paramMap.get('categoryType');
          //============================================
        }, error => {
          // console.log(error);
       /*   this.storeId = 'x01f5l4t';//x01f5l4t';
          this.userId = 'x01f5l4t';
          this.identity = 'store';
          this.getAccount();
          this.pageName = this.route.snapshot.paramMap.get('pageName');
          this.categoryType = this.route.snapshot.paramMap.get('categoryType');

          //           */this.router.navigateByUrl('/login'); console.log('goToLogin');
        });
    });

    /* 
    this.accounType = this.afDB.list(this.storeId + '/setting/accounType', ref => ref.orderByChild('createTime')).valueChanges();
    this.accountList = this.afDB.list(this.storeId + '/setting/accountList', ref => ref.orderByChild('createTime')).valueChanges();
    this.key = this.route.snapshot.paramMap.get('key');
     if (this.key) {
       this.pageType = 'editPage';
     } else {
       this.pageType = 'addPage';
     }
*/
    console.log('ngOnInit');
  }

  getAccount() {
    this.accounType = {};
    this.fetchURL('get', this.url + '/accounType/' + this.storeId, {})
      .then(res => {
        for (const key in res) {
          var accounType = res[key];
          this.accounType[accounType['showName']] = accounType;
        }
        // console.log('accounType', this.accounType);
      }).catch(e => { console.log('httpClient_error', e); });
    this.accountList = {};

    this.fetchURL('get', this.url + '/accountList/' + this.storeId, {})
      .then(res => {
        for (const key in res) {
          var account = res[key];
          if (account['bankQR']) {
            account['bankQR'] = 'data:image/jpeg;base64,' + account['bankQR'];
          } else {
            account['bankQR'] = null;
          }
          // console.log(account['bankQR'], Boolean(account['bankQR']));
          // if(account['account']=='linePayMoney'){account['account']='iPassMoney';}
          this.accountList[account['account']] = account;
        }
        // console.log('accountList', this.accountList);
      }).catch(e => { console.log('httpClient_error', e); });
  }

  getTransfer(oldAccount) {
    var data = this.accountList[oldAccount['account']];
    // console.log(data);
    this.account = data['account'];
    this.categoryType = data['categoryType'];
    this.bankCode = data['bankCode'];
    this.accountNo = data['accountNo'];
    this.bankQR = data['bankQR'];
    this.bankURL = data['bankURL'];
    this.remark = data['remark'];
    this.accountId = data['accountId'];
  }


  buttonName;
  showHideTransfer() {
    // console.log(this.oldAccount);
    if (this.oldAccount) { } else {
      this.oldAccount = this.accountList[this.account];
    }
    var showInCheckOut, buttonIcon;
    if (this.oldAccount['showInCheckOut']) {
      showInCheckOut = 0; this.buttonName = '隱藏'; buttonIcon = 'ios-eye-off';
    } else {
      showInCheckOut = 1; this.buttonName = '開啟'; buttonIcon = 'ios-eye'
    }
    var path = this.url + '/accountList/' + this.storeId + '/' + this.oldAccount['account'];
    var body: Object = {
      'showInCheckOut': showInCheckOut
    };

    this.fetchURL('patch', path, body)
      .then(res => {
        this.accountList[this.oldAccount['account']]['showInCheckOut'] = showInCheckOut;
        // console.log(this.accountList);
        if (this.transferCard) {
          this.presentTransfer();
        }
        this.changeRef.detectChanges();
      }).catch(e => { console.log('httpClient_error', e); });
  }


  async deleteAccount(account) {
    if (account) {
      const alert = await this.alertController.create({
        header: '確定刪除 ' + account + ' 嗎？',
        buttons: [
          {
            text: '取消', role: 'cancel', cssClass: 'secondary', handler: () => { console.log('Confirm Cancel'); }
          }, {
            text: '確定', handler: data => {
              this.delete_DBAccount(account).then(v => {
                this.presentToast('已刪除此帳戶');
                this.presentTransfer();
                this.changeRef.detectChanges();
              });
            }
          }
        ]
      });
      await alert.present();
    } else {
      const alert = await this.alertController.create({
        header: '確定刪除 ' + this.account + ' 嗎？',
        buttons: [
          {
            text: '取消', role: 'cancel', cssClass: 'secondary', handler: () => { console.log('Confirm Cancel'); }
          }, {
            text: '確定', handler: data => {
              this.delete_DBAccount(this.account).then(v => {
                this.presentToast('已刪除此帳戶');
                this.presentTransfer();
                this.changeRef.detectChanges();
              });

            }
          }
        ]
      });
      await alert.present();
    }
  }

  delete_DBAccount(account) {
    return new Promise<void>((resolve, rejects) => {
      var path = this.url + '/accountList/' + this.storeId + '/' + account;
      this.fetchURL('delete', path, {})
        .then(res => {
          delete this.accountList[account];
          resolve();
        }).catch(e => { console.log('httpClient_error', e); });
    });
  }

  async editAccounType(old) {
    const alert = await this.alertController.create({
      header: '編輯群組名稱',
      inputs: [{ name: 'showName', value: old['showName'], type: 'text' }],
      buttons: [
        {
          text: '取消', role: 'cancel', cssClass: 'secondary', handler: () => { console.log('Confirm Cancel'); }
        }, {
          text: '確定', handler: data => {
            if (data.showName == old['showName'] || data.showName == '') {
            } else {
              var path = this.url + '/accounType/' + this.storeId + '/' + old['accounType'];
              var body: Object = {
                showName: data.showName
              };

              this.fetchURL('patch', path, body)
                .then(res => {
                  this.accounType[old['accounType']]['showName'] = data.showName;
                }).catch(e => { console.log('httpClient_error', e); });
            }
          }
        }
      ]
    });
    await alert.present();
  }

  //======================================================================================

  trim(str) {
    var trimContent: string = str.trim();
    console.log('trimB-' + str + '-');
    console.log('trimA-' + trimContent + '-');
    return trimContent;
  }
  checkaccount(account) {
    return new Promise<void>((resolve, reject) => {
      if (account == '') {
        reject();
        this.presentToast('輸入商品名稱');
      } else {
        account = this.trim(account);
        this.account = this.trim(this.account);
        var required = Object.values(this.accountList).some(acc => { return acc['account'] == account; });
        // console.log('checkaccount', required);
        if (required) {
          this.presentToast('已存在此名稱');
          this.account = '';
          reject();
        } else { //正常流程的「新增商品」
          resolve();
        }
      }
    });
  }
  pickerImages() {
    // this.presentLoading(3000, '讀取中...')
    // this.presentToast('未啟用');
    if (this.account) {
      var options = { maximumImagesCount: 1, quality: 10 };
      this.imagePicker.getPictures(options).then(
        results => {
          for (var i = 0; i < results.length; i++) {
            this.files = results[i];
            this.cropImage(results[i]);
          }
        },
        err => {
          console.log(err);
        });
    } else {
      this.presentToast('請先輸入收款名稱');
    } /**/
  }

  cropImage(imgPath) {
    this.crop.crop(imgPath, {
      quality: 5, targetHeight: 400,
      targetWidth: 400,
    }).then(
      newPath => {
        if (this.accountId) {
          this.showCroppedImage(newPath.split('?')[0])
        } else {
          this.checkaccount(this.account).then(v => {
            var path = this.url + '/accountList';
            var body: Object = {
              storeId: this.storeId,
              accounType: this.oldAccount['accounType'],
              account: this.account,
              categoryType: this.categoryType,
              showInCheckOut: 0,
              bankCode: this.bankCode,
              accountNo: this.accountNo,
              // bankQR: this.bankQR,
              bankURL: this.bankURL,
              remark: this.remark
            };
            this.fetchURL('post', path, body)
              .then(data => {
                // console.log(data['insertId']);
                this.accountId = data['insertId'];//.toString();
                if (this.accountList[this.account]) { } else { this.accountList[this.account] = {}; }
                // this.accountList[this.account]['account'] = this.account;
                // this.accountList[this.account]['accounId'] = this.accountId;
                // this.accountList[this.account]['accounType'] = this.accounType;
                this.accountList[this.account] = {
                  storeId: this.storeId,
                  account: this.account,
                  accounType: this.oldAccount['accounType'],
                  categoryType: this.categoryType,
                  showInCheckOut: this.oldAccount['showInCheckOut'],
                  bankCode: this.bankCode,
                  accountNo: this.accountNo,
                  bankURL: this.bankURL,
                  remark: this.remark,
                  accountId: this.accountId
                  , bankQR: this.bankQR
                };
                // console.log(this.accountList);
                this.showCroppedImage(newPath.split('?')[0])
              }).catch(e => { this.presentToast('重複的帳戶名稱'); console.log(e) });
          });
        }
      },
      error => { console.log('Error cropping image' + error); });
  }

  files
  showCroppedImage(ImagePath) {
    var splitPath = ImagePath.split('/');
    var imageName = splitPath[splitPath.length - 1];
    var filePath = ImagePath.split(imageName)[0];
    //const randomId = Math.random().toString(36).substring(2, 8); console.log('randomId', randomId);
    // console.log('showCroppedImage', filePath);
    this.loading.create({ message: '壓縮中...' }).then((response) => {
      response.present();
      this.file.readAsDataURL(filePath, imageName).then(
        base64 => {
          // var aa = 'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/4gIoSUNDX1BST0ZJTEUAAQEAAAIYAAAAAAQwAABtbnRyUkdCIFhZWiAAAAAAAAAAAAAAAABhY3NwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQAA9tYAAQAAAADTLQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAlkZXNjAAAA8AAAAHRyWFlaAAABZAAAABRnWFlaAAABeAAAABRiWFlaAAABjAAAABRyVFJDAAABoAAAAChnVFJDAAABoAAAAChiVFJDAAABoAAAACh3dHB0AAAByAAAABRjcHJ0AAAB3AAAADxtbHVjAAAAAAAAAAEAAAAMZW5VUwAAAFgAAAAcAHMAUgBHAEIAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAFhZWiAAAAAAAABvogAAOPUAAAOQWFlaIAAAAAAAAGKZAAC3hQAAGNpYWVogAAAAAAAAJKAAAA+EAAC2z3BhcmEAAAAAAAQAAAACZmYAAPKnAAANWQAAE9AAAApbAAAAAAAAAABYWVogAAAAAAAA9tYAAQAAAADTLW1sdWMAAAAAAAAAAQAAAAxlblVTAAAAIAAAABwARwBvAG8AZwBsAGUAIABJAG4AYwAuACAAMgAwADEANv/bAEMAAwICAgICAwICAgMDAwMEBgQEBAQECAYGBQYJCAoKCQgJCQoMDwwKCw4LCQkNEQ0ODxAQERAKDBITEhATDxAQEP/bAEMBAwMDBAMECAQECBALCQsQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEP/AABEIAAoAyAMBIgACEQEDEQH/xAAVAAEBAAAAAAAAAAAAAAAAAAAACf/EABQQAQAAAAAAAAAAAAAAAAAAAAD/xAAUAQEAAAAAAAAAAAAAAAAAAAAA/8QAFBEBAAAAAAAAAAAAAAAAAAAAAP/aAAwDAQACEQMRAD8AlUAAAAAAAAAAAAAAAAAAAAAAAAAD/9k=';
          //console.log('base64', base64);
          this.oldAccount['bankQR'] = base64;
          // console.log('readAsDataURL', JSON.stringify(this.oldAccount));
          if (this.account) {
            if (this.accountList[this.account]) { } else {
              this.accountList[this.account] = {};
              this.accountList[this.account] = this.oldAccount;
            }
            this.accountList[this.account]['bankQR'] = base64;
            // }else{
            //   this.editTransfer
          }
          this.compressImage(base64).then(blob => {//console.log(arrayBuffer);//console.log('uploadImage_then');
            const formData = new FormData();// 新增 formData//console.log('ready new FormData');
            formData.append('bankQR', blob);//, imageName);//{ uri: file, name: imageName, type: 'image/jpeg' });//console.log('ready formData');
            //  console.log(this.url + '/upload/qrcode/' + this.storeId + '/' + this.accountId);
            this.httpClient.post(this.url + '/upload/qrcode/' + this.storeId + '/' + this.accountId, formData)//, option)
              .subscribe(res => {
                console.log('post done');
                this.loading.dismiss().then(() => { this.presentToast(res['message']);/*this.presentToast('壓縮成功');console.log(res);*/ }).catch(e => { this.presentToast('網路不穩請重新嘗試') })
              }, error => {
                this.loading.dismiss().then(res => { this.presentToast('上傳失敗，檔案過大');/*this.presentToast('壓縮成功');console.log(res);*/ }).catch(e => { this.presentToast('網路不穩請重新嘗試') })
                //reject(error);// MulterError: File too large
                //。請傳3MB以內大小。')
                console.log('err', JSON.stringify(error));
              });
          }).catch(e => {
            console.log('encodeImageUri', e);
            this.loading.dismiss().then(res => { this.presentToast('壓縮失敗，檔案過大')/*console.log(res);*/ }).catch(e => { this.presentToast('網路不穩請重新嘗試') })
          });
          this.changeRef.detectChanges();
        },
        error => { alert('Error in showing image' + error); });
    });

  }

  compressImage(base64) {
    // console.log('Before_', base64);
    return new Promise<any>((resolve, reject) => {
      this.encodeImageUri(base64).then(image64 => {
        // console.log('After_', image64);
        //var base64 = 'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/4gIoSUNDX1BST0ZJTEUAAQEAAAIYAAAAAAQwAABtbnRyUkdCIFhZWiAAAAAAAAAAAAAAAABhY3NwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQAA9tYAAQAAAADTLQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAlkZXNjAAAA8AAAAHRyWFlaAAABZAAAABRnWFlaAAABeAAAABRiWFlaAAABjAAAABRyVFJDAAABoAAAAChnVFJDAAABoAAAAChiVFJDAAABoAAAACh3dHB0AAAByAAAABRjcHJ0AAAB3AAAADxtbHVjAAAAAAAAAAEAAAAMZW5VUwAAAFgAAAAcAHMAUgBHAEIAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAFhZWiAAAAAAAABvogAAOPUAAAOQWFlaIAAAAAAAAGKZAAC3hQAAGNpYWVogAAAAAAAAJKAAAA+EAAC2z3BhcmEAAAAAAAQAAAACZmYAAPKnAAANWQAAE9AAAApbAAAAAAAAAABYWVogAAAAAAAA9tYAAQAAAADTLW1sdWMAAAAAAAAAAQAAAAxlblVTAAAAIAAAABwARwBvAG8AZwBsAGUAIABJAG4AYwAuACAAMgAwADEANv/bAEMAAwICAgICAwICAgMDAwMEBgQEBAQECAYGBQYJCAoKCQgJCQoMDwwKCw4LCQkNEQ0ODxAQERAKDBITEhATDxAQEP/bAEMBAwMDBAMECAQECBALCQsQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEP/AABEIAAoAyAMBIgACEQEDEQH/xAAVAAEBAAAAAAAAAAAAAAAAAAAACf/EABQQAQAAAAAAAAAAAAAAAAAAAAD/xAAUAQEAAAAAAAAAAAAAAAAAAAAA/8QAFBEBAAAAAAAAAAAAAAAAAAAAAP/aAAwDAQACEQMRAD8AlUAAAAAAAAAAAAAAAAAAAAAAAAAD/9k=';
        const contentType = image64.split(',')[0].split(':')[1].split(';')[0];//'image/png';
        const b64Data = image64.split(',')[1];//'iVBORw0KGgoAAAANSUhEUgAAAAUAAAAFCAYAAACNbyblAAAAHElEQVQI12P4//8/w38GIAXDIBKE0DHxgljNBAAO9TXL0Y4OHwAAAABJRU5ErkJggg==';  
        const b64toBlob = (b64Data, contentType = 'image/jpeg', sliceSize = 512) => {
          const byteCharacters = atob(b64Data);
          const byteArrays = [];
          for (let offset = 0; offset < byteCharacters.length; offset += sliceSize) {
            const slice = byteCharacters.slice(offset, offset + sliceSize);
            const byteNumbers = new Array(slice.length);
            for (let i = 0; i < slice.length; i++) {
              byteNumbers[i] = slice.charCodeAt(i);
              // console.log('byteNumbers', byteNumbers)
            }
            const byteArray = new Uint8Array(byteNumbers);
            //console.log('byteArray', byteArray)
            byteArrays.push(byteArray);
          }
          //console.log('byteArrays', byteArrays)
          const blob = new Blob(byteArrays, { type: contentType });
          // console.log('blob_arrayBuffer', blob.toString())
          // return blob;
          return blob;
        }
        //const arr = b64toBlob(base64)
        // console.log('b64toBlob', arr);
        // this.files = arr + '/n' + new Blob(arr, { type: 'image/png' });
        resolve(b64toBlob(b64Data));
      }).catch(e => {
        reject(e);
      })
    });
  }


  encodeImageUri(imageUri) {
    return new Promise<string>((resolve, reject) => {
      console.log('encodeImageUri');
      var c = document.createElement('canvas');
      var ctx = c.getContext("2d");
      var image = new Image();
      image.onload = function () {
        let aux: any = this;
        let maxWidth = 400, maxHeight = 400; // 目标尺寸
        let originWidth = aux.width;
        let originHeight = aux.height;
        let targetWidth = originWidth, targetHeight = originHeight;
        console.log(targetWidth, targetHeight);
        // 图片尺寸超过400x400的限制
        if (originWidth > maxWidth || originHeight > maxHeight) {
          if (originWidth / originHeight > maxWidth / maxHeight) {// 更宽，按照宽度限定尺寸
            targetWidth = maxWidth;
            targetHeight = Math.round(maxWidth * (originHeight / originWidth));
          } else {
            targetHeight = maxHeight;
            targetWidth = Math.round(maxHeight * (originWidth / originHeight));
          }
        }
        c.width = targetWidth//aux.width; Math.round(maxWidth * (originHeight / originWidth));
        c.height = targetHeight//aux.height; Math.round(maxHeight * (originWidth / originHeight));
        console.log(c.width, c.height);
        ctx.clearRect(0, 0, targetWidth, targetHeight);
        ctx.drawImage(image, 0, 0, targetWidth, targetHeight);
        var dataURL = c.toDataURL("image/jpeg");
        resolve(dataURL);
      }
      image.onerror = function (e) {
        reject(e);
      }
      image.src = imageUri;
    });
  }


  async deleteImages() {
    const alert = await this.alertController.create({
      header: '確認刪除照片？',
      buttons: [
        {
          text: '取消', role: 'cancel', cssClass: 'secondary', handler: () => {
            // console.log(this.accountList,this.oldAccount['account'])
            /*console.log('Confirm Cancel'); */
          }
        }, {
          text: '確定', handler: data => {
            this.fetchURL('patch', this.url + '/accountList/id/' + this.storeId + '/' + this.accountId, { bankQR: null })
              .then(res => {
                this.oldAccount['bankQR'] = false;
                this.accountList[this.oldAccount['account']]['bankQR'] = null;
                this.changeRef.detectChanges();
              }).catch(e => { console.log(e); this.presentToast('網路不穩，請重新再試') });
          }
        }
      ]
    });
    await alert.present();
  }
  account
  bankCode: string;
  accountNo
  bankURL
  remark
  bankQR
  oldAccount;

  selectTransfer() {
    // console.log(this.account, JSON.stringify(this.oldAccount), this.bankCode);
    // console.log(this.cardButtonName, this.cardButtonName == '完成編輯');
    if (this.account) {
      if (this.account == 'linePay' || this.account == 'linePayMoney') {
        this.editTransfer();
      } else if (this.oldAccount['accounType'] == '現金') {
        console.log(Boolean(this.accountId), this.accountId)
        if (this.cardButtonName == '完成編輯') {
          this.editTransfer();
        } else {
          this.addTransfer();
        }
      } else {
        if (this.bankCode.length <= 4) {
          // console.log('accountId', this.accountId)
          // console.log('account', this.account);
          if (this.cardButtonName == '完成編輯') {
            this.editTransfer();
          } else {
            this.addTransfer();
          }
        } else {
          this.presentToast('請填寫正確銀行代碼');
        }
      }
    } else {
      this.presentToast('填入帳戶名稱，或右上角「Ｘ」取消')
    }
  }
  editTransfer() {
    console.log('editTransfer', this.account, this.oldAccount['account']);
    console.log('accountId', this.accountId, 'oldAccount', this.oldAccount['accountId']);
    if (this.account) {
      if (this.account == this.oldAccount['account']) {
        var body: Object = {
          account: this.account,
          bankCode: this.bankCode,
          accountNo: this.accountNo,
          bankURL: this.bankURL,
          remark: this.remark,
          // bankQR: this.bankQR
        };
        console.log(this.oldAccount, this.accountList);
        this.fetchURL('patch', this.url + '/accountList/id/' + this.storeId + '/' + this.accountId, body)
          .then(res => {
            this.accountList[this.account] = {
              account: this.account,
              accounType: this.oldAccount['accounType'],
              categoryType: this.categoryType,
              showInCheckOut: this.oldAccount['showInCheckOut'],
              bankCode: this.bankCode,
              accountNo: this.accountNo,
              bankURL: this.bankURL,
              remark: this.remark,
              bankQR: this.accountList[this.oldAccount['account']]['bankQR'],
              accountId: this.accountId
            }; //console.log(this.accountList);
            if (this.account == this.oldAccount['account']) { } else {
              delete this.accountList[this.oldAccount['account']];
            } this.presentTransfer();//console.log(this.accountList);
          }).catch(e => { console.log('httpClient_error', e); });
      } else {
        var hasAccountName = Object.values(this.accountList).some(acc => { return acc['account'] == this.account; });
        //console.log('editTransfer', 'hasAccountName', hasAccountName);
        if (hasAccountName) {
          if (this.accountId) {
            this.presentTransfer();
          } else { this.presentToast('重複的帳戶名稱'); }
        } else {
          var body: Object = {
            account: this.account,
            bankCode: this.bankCode,
            accountNo: this.accountNo,
            bankURL: this.bankURL,
            remark: this.remark,
            // bankQR: this.bankQR
          };
          //console.log(this.oldAccount, this.accountList);
          this.fetchURL('patch', this.url + '/accountList/id/' + this.storeId + '/' + this.accountId, body)
            .then(res => {
              this.accountList[this.account] = {
                account: this.account,
                accounType: this.oldAccount['accounType'],
                categoryType: this.categoryType,
                showInCheckOut: this.oldAccount['showInCheckOut'],
                bankCode: this.bankCode,
                accountNo: this.accountNo,
                bankURL: this.bankURL,
                remark: this.remark,
                bankQR: this.accountList[this.oldAccount['account']]['bankQR'],
                accountId: this.accountId
              }; //console.log(this.accountList);
              if (this.account == this.oldAccount['account']) { } else {
                delete this.accountList[this.oldAccount['account']];
              } console.log(this.accountList);
              this.presentTransfer();
            }).catch(e => { console.log('httpClient_error', e); });
        }
      }
    } else {
      this.presentToast('未輸入名稱');
    }
  }
  addTransfer() {
    console.log('addTransfer', this.accountId);
    if (this.accountId) {
      this.editTransfer();
    } else {
      if (this.account) {
        var hasAccountName = Object.values(this.accountList).some(acc => { return acc['account'] == this.account; });
        // console.log('addTransfer', 'hasAccountName', hasAccountName);
        if (hasAccountName) {
          console.log(this.accountList[this.account]['bankQR'])
          // if (this.accountList[this.account]['bankQR']) {
          //   this.presentTransfer();
          // } else {
          this.presentToast('重複的帳戶名稱');
          // }
        } else {
          var path = this.url + '/accountList';
          var body: Object = {
            storeId: this.storeId,
            accounType: this.oldAccount['accounType'],
            account: this.account,
            categoryType: this.categoryType,
            showInCheckOut: 0,
            bankCode: this.bankCode,
            accountNo: this.accountNo,
            bankQR: this.bankQR,
            bankURL: this.bankURL,
            remark: this.remark
          }; console.log(body);
          this.fetchURL('post', path, body)
            .then(res => {
              console.log(res);
              var createTime = moment().format('YYYY-MM-DDTHH:mm:ss');
              this.accountList[this.account] = {
                storeId: this.storeId,
                accounType: this.oldAccount['accounType'],
                account: this.account,
                categoryType: this.categoryType,
                showInCheckOut: 0,
                bankCode: this.bankCode,
                accountNo: this.accountNo,
                // bankQR: this.bankQR,
                bankURL: this.bankURL,
                remark: this.remark,
                createTime: createTime,
                accountId: res['insertId']
              };
              this.accountId = res['insertId'];
              this.presentTransfer();
            }).catch(e => { console.log('httpClient_error', e); });

        }
      } else {
        this.presentToast('未輸入名稱');
      }
    }
  }
  transferCard = false;
  presentTransfer() {
    //console.log(this.oldAccount);
    if (this.transferCard) {
      this.transferCard = false;
      this.account = '';
      this.bankCode = '';
      this.accountNo = '';
      this.bankURL = '';
      this.remark = '';
      this.bankQR = '';
      this.oldAccount = '';
      this.accountId = '';
      this.showKeyboard = false;
    } else {
      this.transferCard = true;
    }
  }


  addAccount(accounType) {
    // console.log(accounType, this.cardButtonName);
    this.oldAccount = {}
    this.oldAccount['accounType'] = accounType;
    if (this.transferCard) {
      this.presentTransfer();
    } else {
      this.cardTitle = '新增帳戶';
      this.cardButtonName = '確定新增';
      // console.log('cardButtonName', this.cardButtonName);
      this.presentTransfer();
    }
  }

  editAccount(oldAccount) {
    //  console.log(JSON.stringify(oldAccount), this.cardButtonName);
    this.oldAccount = oldAccount;
    this.accountId = oldAccount['accountId'];
    console.log('editAccount', oldAccount['accountId'], oldAccount['account'])
    this.getTransfer(oldAccount);
    if (this.transferCard) {
      this.presentTransfer();
    } else {
      if (oldAccount['showInCheckOut']) {
        this.buttonName = '隱藏';
      } else {
        this.buttonName = '顯示';
      }
      this.cardTitle = '編輯帳戶';
      this.cardButtonName = '完成編輯';
      // console.log('cardButtonName', this.cardButtonName);

      this.presentTransfer();
    }
  }
  showKeyboard = false;
  focusAccount() {
    this.showKeyboard = true;
  }
  blurAccount() {
    this.showKeyboard = false;
  }
  goToAddNewExpense() {
    this.router.navigateByUrl('/addNewExpense');
  }

  goBack() {
    if (this.transferCard) {
      this.presentTransfer();
    } else {
      this.navCtrl.back();
    }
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

  dateFormat(orderDate) {
    //20190812
    var year = orderDate.substring(0, 4);
    var mon = orderDate.substring(4, 6);
    var day = orderDate.substring(6);
    //  console.log(year, mon, date);
    var date = {};
    date['year'] = year;
    date['mon'] = mon;
    date['day'] = day;
    //  console.log(format['year'], format['mon'], format['date']);
    return date;
  }

  /*
    async addAccounType() {
      const alert = await this.alertController.create({
        header: '新增交易方式',
        inputs: [{ name: 'account', type: 'text', placeholder: '銀行、預付、現金' }],
        buttons: [
          {
            text: '取消', role: 'cancel', cssClass: 'secondary', handler: () => { console.log('Confirm Cancel'); }
          }, {
            text: '確定', handler: data => {
              var createTime = moment().format('YYYYMMDDHHmmss');
              var DBReport_AccounType = this.storeId + '/setting/accounType/' + data.account;
              this.afDB.list(DBReport_AccounType).set("createTime", parseInt(createTime));
              this.afDB.list(DBReport_AccounType).set("accounType", data.account);
              this.afDB.list(DBReport_AccounType).set("category", this.categoryType);
              console.log(data.account);
            }
          }
        ]
      });
      await alert.present();
    }
  */

  selectBank() {
    /* this.afDB.list(this.storeId + '/report/selectBank').set('selectBank', this.showAccount)
       .then(e => {
         this.goBack();
       });*/
  }

  async selectAccount(account) {
    console.log(account);
    var showInCheckOut, buttonName, buttonIcon;
    if (account['showInCheckOut']) {
      showInCheckOut = 0; buttonName = '隱藏'; buttonIcon = 'ios-eye-off';
    } else {
      showInCheckOut = 1; buttonName = '顯示'; buttonIcon = 'ios-eye'
    }
    this.accountList[account['account']]['showInCheckOut'] = showInCheckOut;
    /* const actionSheet = await this.actionSheetController.create({
       header: '顯示/隱藏收款方式',
       buttons: [
         {
         }, { text: '取消', role: 'cancel', handler: () => { console.log('Cancel clicked', account); } }
       ]
     });
     await actionSheet.present();*/
  }
  async presentLoading(sec, msg) {
    const loading = await this.loading.create({
      cssClass: 'my-custom-class',
      translucent: true,
      message: msg,
      duration: sec
    });
    await loading.present();
    const { role, data } = await loading.onDidDismiss();
  }


  //====================================fetchURL====================================================
  fetchURL(method: string, path: string, body: Object) {
    var option = { headers: new HttpHeaders({ 'Content-Type': 'application/json' }) };
    var proxy = '';//'https://cors-anywhere.herokuapp.com/';
    if (method == 'get') {
      return new Promise<Object>((resolve, reject) => {
        this.httpClient.get(proxy + path)//.subscribe(res => { resolve(res); }, error => { console.log('httpClient_error', error); reject(error); });
          .subscribe(res => { resolve(res); }, error => { reject(error); console.log('httpClient_error', JSON.stringify(error)); });
      });
    } else if (method == 'post') {
      return new Promise<Object>((resolve, reject) => {
        this.httpClient.post(proxy + path, body, option)//.subscribe(res => { resolve(res); }, error => { console.log('httpClient_error', error); reject(error); });
          .subscribe(res => { resolve(res); }, error => { reject(error); console.log('httpClient_error', JSON.stringify(error)); });
      });
    } else if (method == 'patch') {
      return new Promise<Object>((resolve, reject) => {
        this.httpClient.patch(proxy + path, body, option)//.subscribe(res => { resolve(res); }, error => { console.log('httpClient_error', error); reject(error); });
          .subscribe(res => { resolve(res); }, error => { reject(error); console.log('httpClient_error', JSON.stringify(error)); });
      });
    } else if (method == 'delete') {
      return new Promise<Object>((resolve, reject) => {
        this.httpClient.delete(proxy + path, option)//.subscribe(res => { resolve(res); }, error => { console.log('httpClient_error', error); reject(error); });
          .subscribe(res => { resolve(res); }, error => { reject(error); console.log('httpClient_error', JSON.stringify(error)); });
      });
    } else { alert('method不屬於其中'); }
  }
  //========================================================================================

}
