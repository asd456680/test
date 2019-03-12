import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

const routes: Routes = [
  { path: '', loadChildren: './tabs/tabs.module#TabsPageModule' },
  { path: 'person', loadChildren: './person/person.module#PersonPageModule' },
  { path: 'report', loadChildren: './report/report.module#ReportPageModule' },
  { path: 'account', loadChildren: './account/account.module#AccountPageModule' },
  { path: 'order', loadChildren: './order/order.module#OrderPageModule' },
  { path: 'cart/:userId', loadChildren: './cart/cart.module#CartPageModule' },
  { path: 'addNewClass', loadChildren: './add-new-class/add-new-class.module#AddNewClassPageModule' },
  { path: 'addNewProduct/:className', loadChildren: './add-new-product/add-new-product.module#AddNewProductPageModule' },
  { path: 'addNewSpec/:className/:itemName', loadChildren: './add-new-spec/add-new-spec.module#AddNewSpecPageModule' },
  { path: 'goToSpec/:className/:itemName/:itemSpeClass', loadChildren: './go-to-spec/go-to-spec.module#GoToSpecPageModule' },
  { path: 'login', loadChildren: './login/login.module#LoginPageModule' }
];
@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule {}
