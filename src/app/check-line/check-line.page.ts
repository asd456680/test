import { environment } from '../../environments/environment';
import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { HttpClient, HttpHeaders, HttpErrorResponse } from '@angular/common/http';
import { Router } from '@angular/router';

@Component({
  selector: 'app-check-line',
  templateUrl: './check-line.page.html',
  styleUrls: ['./check-line.page.scss'],
})
export class CheckLinePage implements OnInit {

  constructor(
    private httpClient: HttpClient, private router: Router, private route: ActivatedRoute
  ) { }

  ngOnInit() {
    this.sendconfirm();
  }
  url = environment.apiUrl;
  storeId;
  returnCode;
  cartTotal;
  params;
  sendconfirm() {
    this.route.queryParams.subscribe(params => {
      console.log(params);
      this.params = JSON.stringify(params);
      this.cartTotal = this.route.snapshot.paramMap.get('cartTotal');

      let transactionId = params.transactionId;
      let orderKey = params.orderId;
      let cartTotal = parseInt(this.route.snapshot.paramMap.get('cartTotal'));
      let storeId = this.route.snapshot.paramMap.get('storeId');

      this.fetchURL('post', `${this.url}/linepay/confirm/${transactionId}`,
        { "amount": cartTotal, "currency": "TWD" })
        .then(res => {
          // console.log(res);
          // res = Boolean(res['returnCode'] == '0000');
          if (res['returnCode'] == '0000') {
            this.returnCode = res['returnMessage'];
            var body: Object = {
              'payStatus': 1,
              'transactionId':transactionId
            }
            this.fetchURL('patch', this.url + '/orderList/' + storeId + '/' + orderKey, body)
              .then(res => {
                console.log('已付款');
                this.router.navigateByUrl('/orderDetails/' + orderKey);
              })
          } else if (res['returnCode'] == '1172') {
            this.returnCode = res['returnMessage'];
            this.router.navigateByUrl('/orderDetails/' + orderKey);
          } else {
            this.returnCode = res['returnCode'];

            // this.router.navigateByUrl('/orderDetails/' + orderKey);
          }
        }).then(res => {
        });
    });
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

}
