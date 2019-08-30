import { Component, OnInit } from '@angular/core';
import { Observable } from 'rxjs/Observable';
import { NavController } from '@ionic/angular';

import { AngularFireAuth } from 'angularfire2/auth';
import { AngularFireDatabase } from '@angular/fire/database';

import { ToastController } from '@ionic/angular';
import { AlertController } from '@ionic/angular';

import { Router } from '@angular/router';
import { ActivatedRoute } from '@angular/router';

import { ActionSheetController } from '@ionic/angular';



@Component({
  selector: 'app-report',
  templateUrl: './report.page.html',
  styleUrls: ['./report.page.scss'],
})
export class ReportPage implements OnInit {


  a: number;
  b: number;
  c: number;

  constructor(public navCtrl: NavController,
    public toastController: ToastController, public alertController: AlertController,
    private afDB: AngularFireDatabase, public afAuth: AngularFireAuth,
    private route: ActivatedRoute, private router: Router,
    public actionSheetController: ActionSheetController
  ) { }

  ngOnInit() {

  }

  async  sum() {
    const A_B = await Promise.all([this.countA(), this.countB()]);
    const A = A_B[0];
    const B = A_B[1];
    if (!B) {
      return Promise.reject(new Error('something miss'));
    } console.log(A_B,A, B);

    const resolve3 = await this.total(A,B);
    console.log(resolve3);

    return this.con(A, B);
  }
  countA() {
    var a = 30;
    return a;
  }
  countB() {
    var b = 50;
    return b;
  }

  total(A,B) {
return A+B;
  }

  con(A, B) {
    console.log(A, B);
  }


}
