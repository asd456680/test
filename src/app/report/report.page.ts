import { Component, OnInit } from '@angular/core';
import { NavController } from '@ionic/angular';

import { PickerController } from '@ionic/angular';


@Component({
  selector: 'app-report',
  templateUrl: './report.page.html',
  styleUrls: ['./report.page.scss'],
})
export class ReportPage implements OnInit {

  city;
  dist;

  showCity;
  showDist;
  constructor(private navCtrl: NavController, public pickerCtrl: PickerController
  ) {

  }

  ngOnInit() {
    console.log('ngOnInit');
    this.city = "";
    this.dist = '';
    this.city = this.showCity;
    this.dist = this.showDist;

  }

  async chooseCity() {
    var city = '台北市', city2 = '新北市';
    const picker = await this.pickerCtrl.create({
      columns: [
        {
          name: 'city',
          options: [
            {
              text: city,
              value: city,
            },
            {
              text: city2,
              value: city2
            },
          ]
        }
      ],
      buttons: [{
        text: 'Done',
        handler: data => {
          this.updateShow('city', data['city'].value);
        }
      }]
    });
    await picker.present();
  }

  async chooseDist() {
    var dist = '文山區', dist2 = '八里區';
    const picker = await this.pickerCtrl.create({
      columns: [
        {
          name: 'dist',
          options: [
            {
              text: dist,
              value: dist,
            },
            {
              text: dist2,
              value: dist2
            },
          ]
        }
      ],
      buttons: [{
        text: 'Done',
        handler: data => {
          this.updateShow('dist', data['dist'].value);
        }
      }]
    });
    await picker.present();
  }



  updateShow(type, value) {
    this.showCity = value;
    this.city = value;
    this.showDist = value;
    this.dist = value;
    console.log(type);
    this.city = this.showCity;
    this.dist = this.showDist;
      this.ngOnInit();

  }

  doRefresh(event) {
    console.log('Begin async operation');
    setTimeout(() => {
      console.log('Async operation has ended');
      event.target.complete();
    }, 2000);
  }

}
