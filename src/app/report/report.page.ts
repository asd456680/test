import { Component, OnInit } from '@angular/core';

@Component({
  selector: 'app-report',
  templateUrl: './report.page.html',
  styleUrls: ['./report.page.scss'],
})
export class ReportPage implements OnInit {
  customPickerOptions;
  customYearValues;
  customDayShortNames;

  constructor() { }

  ngOnInit() {
    this.customYearValues = [2020, 2016, 2008, 2004, 2000, 1996];

    this.customDayShortNames = [
      's\u00f8n',
      'man',
      'tir',
      'ons',
      'tor',
      'fre',
      'l\u00f8r'
    ];
    var cash = '現金';
    var card = '信用卡';
    this.customPickerOptions = {
          options: [
            {
              text: cash,
              value: cash,
            },
            {
              text: card,
              value: card
            },
          ],
      buttons: [{
        text: 'Save',
        handler: data => console.log(data)
      }]
    }
  }
  /*
  async choosePayment() {
    var cash = '現金';
    var card = '信用卡';
    const picker = await this.pickerCtrl.create({
      columns: [
        {
          name: 'payment',
          options: [
            {
              text: cash,
              value: cash,
            },
            {
              text: card,
              value: card
            },
          ]
        },
      ], buttons: [{
        text: 'Done',
        handler: data => {
          this.showPayment = data['payment'].value;
          console.log(this.showPayment);
          this.payment = this.showPayment;
          console.log('choosePayment', this.payment);
        }
      }]
    });
    await picker.present();
  }
*/

}
