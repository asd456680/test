import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

const routes: Routes = [
  { path: '', loadChildren: './tabs/tabs.module#TabsPageModule' },
  { path: 'person', loadChildren: './person/person.module#PersonPageModule' },
  { path: 'report', loadChildren: './report/report.module#ReportPageModule' },
  { path: 'account', loadChildren: './account/account.module#AccountPageModule' },
  { path: 'order', loadChildren: './order/order.module#OrderPageModule' }
];
@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule {}
