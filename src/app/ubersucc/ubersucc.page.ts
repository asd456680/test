import { Component, OnInit } from '@angular/core';

import { ActivatedRoute } from '@angular/router';
import { HttpClient, HttpHeaders, HttpErrorResponse } from '@angular/common/http';
import { ChangeDetectorRef } from '@angular/core'
import { NativeStorage } from '@ionic-native/native-storage/ngx';
import { Platform } from '@ionic/angular';
import { Data, Router } from '@angular/router';
import { ToastController } from '@ionic/angular';

@Component({
  selector: 'app-ubersucc',
  templateUrl: './ubersucc.page.html',
  styleUrls: ['./ubersucc.page.scss'],
})
export class UbersuccPage implements OnInit {

  constructor(private platform: Platform,
    private router: Router, private route: ActivatedRoute, public toastController: ToastController,
    private httpClient: HttpClient, private changeRef: ChangeDetectorRef, private navStorage: NativeStorage) { }

  code
  code1

  storeId


  response
  error
  error1

  uber

  store
  item

  // goToUber(){
  //   this.router.navigateByUrl('https://login.uber.com/oauth/v2/authorize?client_id=CmWXpZqHSSGeK5naaUhBD-AmYrwDe6Aw&response_type=code&redirect_uri=https://www.freeshops.co/ubersucc');
  // }
  ngOnInit() {

    this.platform.ready().then(async () => {
      // this.store = this.route.snapshot.paramMap.get('store');
      // this.changeRef.detectChanges();
      // // alert(Boolean(this.store));
      // // if (this.store) {
      //   this.item = 'setItem';
      this.navStorage.keys().then(v => { this.uber = v; })
      // ('uber', {
      //   storeId: this.store,
      //   nowUser: this.store,
      //   lastPage: 'storeDetail',
      //   status: 'acceptUber',
      //   identity: 'store'//,shopName: this.shopName
      // });
      //   this.navStorage.getItem('uber').then(
      //     data => {
      //       console.log(data);
      //       this.store = data['storeId'];
      //       this.storeId = data['storeId'];
      //       this.changeRef.detectChanges();
      //     }, error => {
      //       this.error = JSON.stringify(error);
      //     }).catch(e => { this.error1 = JSON.stringify(e); })

      //   // setTimeout(() => {
      //   // }, 3000);
      //   this.changeRef.detectChanges();
      // } else {
      //   this.item = 'getItem';

      // this.navStorage.getItem('uber').then(
      //   data => {
      //     console.log(data);
      //     this.storeId = data['storeId'];
      this.route.queryParams.subscribe(params => {
        this.code1 = params['code'];
        this.changeRef.detectChanges();
        // this.getAccessToken();
      });
      // }, error => {
      //   this.error = JSON.stringify(error);
      // }).catch(e => { this.error1 = JSON.stringify(e); })
      this.changeRef.detectChanges();
      // }


    });
  }

  async presentToast(message) {
    const toast = await this.toastController.create({
      position: 'middle',  //default:"bottom" | "middle" | "top"
      message: message,
      duration: 2000,
      cssClass: 'toastBlack'
    });
    toast.present();
  }
  clientURL
  checkURL() {
    const prefix = 'https://www.freeshops.co/cs/';
    if (this.clientURL.startsWith(prefix)) {
      // 提取 /cs/ 后面的部分
      this.storeId = this.clientURL.substring(prefix.length);
      this.getAccessToken();
      this.changeRef.detectChanges();
    } else {
      this.presentToast('網址不完整，請再次確認');
    }
  }
  getAccessToken() {
    // let body = {
    //   'client_secret': '20pwiYhniK3PY7ncpaUmfgSpT96Yechksn4And4E',
    //   'client_id': 'nHWmd5Pw5eaTdf3QFCd4-DcM_vaDwz_l',
    //   'grant_type': 'authorization_code',
    //   'redirect_uri': 'https://www.freeshops.co/ubersucc',
    //   'code': this.code1
    // }
    // this.fetchURL('post', `https://www.freeshops.co:3001/getwebhook/integerStore/${this.code1}`, {})
    this.fetchURL('post', `https://www.freeshops.co:3001/getwebhook/integerStore/${this.storeId}/${this.code1}`, {})
      .then(response => {
        console.log('Response:', response);
        this.response = JSON.stringify(response);
        // response[0]['access_token']
        this.changeRef.detectChanges();
      })
      .catch(error => {
        console.error('Error:', error);
        this.error = JSON.stringify(error);
      });
  }


  //====================================fetchURL====================================================
  fetchURL(method: string, path: string, body: Object) {
    var option = { headers: new HttpHeaders({ 'Content-Type': 'application/json' }) };
    var proxy = '';
    if (method == 'get') {
      return new Promise<Object>((resolve, reject) => {
        this.httpClient.get(proxy + path)//.subscribe(res => { resolve(res); }, error => { console.log('httpClient_error', error); reject(error); });
          .subscribe(res => {
            resolve(res);
          }, error => { reject(error); });
      });
    } else if (method == 'post') {
      return new Promise<Object>((resolve, reject) => {
        this.httpClient.post(proxy + path, body, option)//.subscribe(res => { resolve(res); }, error => { console.log('httpClient_error', error); reject(error); });
          .subscribe(res => {
            resolve(res);
          }, error => { reject(error); });// console.log('httpClient_error', JSON.stringify(error)); });
      });
    } else if (method == 'patch') {
      return new Promise<Object>((resolve, reject) => {
        this.httpClient.patch(proxy + path, body, option)//.subscribe(res => { resolve(res); }, error => { console.log('httpClient_error', error); reject(error); });
          .subscribe(res => {
            resolve(res);
          }, error => { reject(error); });//console.log('httpClient_error', JSON.stringify(error)); });
      });
    } else if (method == 'delete') {
      return new Promise<Object>((resolve, reject) => {
        this.httpClient.delete(proxy + path, option)//.subscribe(res => { resolve(res); }, error => { console.log('httpClient_error', error); reject(error); });
          .subscribe(res => {
            resolve(res);//clearTimeout(waitConn);
          }, error => { reject(error); });//console.log('httpClient_error', JSON.stringify(error)); });
      });
    } else { alert('method不屬於其中'); }
  }


}
