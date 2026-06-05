import { environment } from '../../environments/environment';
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
        // this.getAccessToken();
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
  token
  getAccessToken() {
    // let body = {
    //   'client_secret': '20pwiYhniK3PY7ncpaUmfgSpT96Yechksn4And4E',
    //   'client_id': 'nHWmd5Pw5eaTdf3QFCd4-DcM_vaDwz_l',
    //   'grant_type': 'authorization_code',
    //   'redirect_uri': 'https://www.freeshops.co/ubersucc',
    //   'code': this.code1
    // }
    // this.fetchURL('post', `${environment.apiUrl}/getwebhook/integerStore/${this.code1}`, {})
    /* var response = {
       "stores": [
         {
           "name": "Quick order Test Store",
           "store_id": "213b02fe-0d7a-4677-855f-844c68d9dd69",
           "location": {
             "address": "No. 58, Sec. 2, Zhinan Rd., Wenshan Dist",
             "address_2": "",
             "city": "Taipei City",
             "country": "TW",
             "postal_code": "116011",
             "state": "Taiwan",
             "latitude": 24.987897395814404,
             "longitude": 121.56996283531856
           },
           "contact_emails": [],
           "raw_hero_url": "https://duyt4h9nfnj50.cloudfront.net/sku/07a57b3c6cf4a1643112a8fa13b82531",
           "price_bucket": "$$",
           "avg_prep_time": 15,
           "status": "active",
           "partner_store_id": "x01f5l4t",
           "timezone": "Asia/Taipei",
           "pos_data": {
             "integration_enabled": true
           },
           "merchant_store_id": "x01f5l4t",
           "web_url": "https://www.ubereats.com/store/quick-order-test-store/ITsC_g16RneFX4RMaNndaQ"
         },
         {
           "name": "咕雞鹽水雞",
           "store_id": "e5037c4c-7c0a-4a90-9d4f-5000207683ef",
           "location": {
             "address": "505台湾彰化縣鹿港鎮鹿東路6號",
             "address_2": "",
             "city": "",
             "country": "TW",
             "postal_code": "505",
             "state": "",
             "latitude": 24.056656,
             "longitude": 120.4379691
           },
           "contact_emails": [
             "anyker71@gmail.com"
           ],
           "raw_hero_url": "https://tb-static.uber.com/prod/image-proc/processed_images/af6c7c5bb5aec2cb08638e5772d941cd/9b3aae4cf90f897799a5ed357d60e09d.jpeg",
           "price_bucket": "$",
           "avg_prep_time": 15,
           "status": "active",
           "partner_store_id": "hi4n5qgb",
           "timezone": "Asia/Taipei",
           "pos_data": {
             "integration_enabled": true,
             "order_manager_client_id": "CmWXpZqHSSGeK5naaUhBD-AmYrwDe6Aw"
           },
           "merchant_store_id": "hi4n5qgb",
           "web_url": "https://www.ubereats.com/store/%E5%92%95%E9%9B%9E%E9%B9%BD%E6%B0%B4%E9%9B%9E/5QN8THwKSpCdT1AAIHaD7w"
         },
         {
           "name": "酪農初茶",
           "store_id": "8517a829-eafe-49a6-9e9d-5f5144bf6ce5",
           "location": {
             "address": "116台灣台北市文山區指南路二段58號",
             "address_2": "",
             "city": "Wenshan District",
             "country": "TW",
             "postal_code": "116",
             "state": "",
             "latitude": 24.9877925,
             "longitude": 121.5755376
           },
           "contact_emails": [
             "canadakuokimo@hotmail.com"
           ],
           "raw_hero_url": "https://tb-static.uber.com/prod/image-proc/processed_images/202f14f9ad3f0f21ac52aabf72230791/9b3aae4cf90f897799a5ed357d60e09d.jpeg",
           "price_bucket": "$",
           "avg_prep_time": 5,
           "status": "active",
           "partner_store_id": "store111",
           "timezone": "Asia/Taipei",
           "pos_data": {
             "integration_enabled": true,
             "order_manager_client_id": "CmWXpZqHSSGeK5naaUhBD-AmYrwDe6Aw"
           },
           "merchant_store_id": "store111",
           "web_url": "https://www.ubereats.com/store/%E9%85%AA%E8%BE%B2%E5%88%9D%E8%8C%B6/hReoKer-SaaenV9RRL9s5Q"
         }
       ]
     };*/
    this.fetchURL('post', `${environment.apiUrl}/getwebhook/integerStore/notready/${this.code1}`, {})
      .then(response => {
        console.log('Response:', response['stores']);
        this.response = response['stores'];
        this.token = response['token'];
        // response[0]['access_token']
        this.changeRef.detectChanges();
      })
      .catch(error => {
        console.error('Error:', error);
        this.presentToast('出現錯誤 請重新申請');
        this.error = JSON.stringify(error);
      });
  }

  clientURL
  checkURL() {
    if (this.bindStore) {
      const prefix = 'https://www.freeshops.co/cs/';
      if (this.clientURL.startsWith(prefix)) {
        // 提取 /cs/ 后面的部分
        this.storeId = this.clientURL.substring(prefix.length);
        this.submitUB();
        this.changeRef.detectChanges();
      } else {
        this.presentToast('網址不完整，請再次確認');
      }
    } else {
      this.presentToast('在上方選擇綁定之餐廳');
    }
  }
  bindStore;
  selectStore(store) {
    this.bindStore = store;
  }

  submitUB() {
    let body = {
      'acctoken': this.token
    }
    this.fetchURL('post', `${environment.apiUrl}/getwebhook/chooseStore/${this.storeId}/${this.bindStore['store_id']} `,
      body)
      .then(res => {
        console.log('submitUB:', res);
        // response[0]['access_token']
        this.changeRef.detectChanges();
      })
      .catch(error => {
        console.error('Error:', error);
        this.error = JSON.stringify(error);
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
