import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Routes, RouterModule } from '@angular/router';

import { IonicModule } from '@ionic/angular';

import { TestCPage } from './test-c.page';

import { NgxQRCodeModule } from 'ngx-qrcode2';  //import this


const routes: Routes = [
  {
    path: '',
    component: TestCPage
  }
];

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,NgxQRCodeModule,
    RouterModule.forChild(routes)
  ],
  declarations: [TestCPage]
})
export class TestCPageModule {}
