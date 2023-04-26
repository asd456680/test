import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { BackToComponent } from './back-to.component';
import { IonicModule } from '@ionic/angular'; 

@NgModule({
  declarations: [BackToComponent],
  imports: [
    CommonModule,
    IonicModule
  ],
  exports:[BackToComponent]
})
export class BackToModule { }
