import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Routes, RouterModule } from '@angular/router';

import { IonicModule } from '@ionic/angular';

import { CheckOutStorePage } from './check-out-store.page';
import { BackToModule } from '../back-to/back-to.module';

const routes: Routes = [
  {
    path: '',
    component: CheckOutStorePage
  }
];

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    RouterModule.forChild(routes),
    BackToModule
  ],
  declarations: [CheckOutStorePage]
})
export class CheckOutStorePageModule {}
