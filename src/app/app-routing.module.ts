import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

const routes: Routes = [
  { path: '', loadChildren: './tabs/tabs.module#TabsPageModule' },
  { path: 'person', loadChildren: './person/person.module#PersonPageModule' },
  { path: 'report', loadChildren: './report/report.module#ReportPageModule' },
  { path: 'account', loadChildren: './account/account.module#AccountPageModule' },
  { path: 'menu/:userId', loadChildren: './menu/menu.module#MenuPageModule' },
  { path: 'cart/:userId', loadChildren: './cart/cart.module#CartPageModule' },
  { path: 'addNewClass', loadChildren: './add-new-class/add-new-class.module#AddNewClassPageModule' },
  { path: 'addNewProduct/:className', loadChildren: './add-new-product/add-new-product.module#AddNewProductPageModule' },
  { path: 'addNewSpec/:className/:itemName/:page', loadChildren: './add-new-spec/add-new-spec.module#AddNewSpecPageModule' },
  { path: 'addNewSpec/:className/:itemName', loadChildren: './add-new-spec/add-new-spec.module#AddNewSpecPageModule' },
  { path: 'addNewSpec/:className', loadChildren: './add-new-spec/add-new-spec.module#AddNewSpecPageModule' },
  { path: 'login', loadChildren: './login/login.module#LoginPageModule' },
  { path: 'register', loadChildren: './register/register.module#RegisterPageModule' },
  { path: 'addressList', loadChildren: './address-list/address-list.module#AddressListPageModule' },
  { path: 'addCustAddress', loadChildren: './add-cust-address/add-cust-address.module#AddCustAddressPageModule' },
  { path: 'checkOut/:userId', loadChildren: './check-out/check-out.module#CheckOutPageModule' },
  { path: 'orderList', loadChildren: './order-list/order-list.module#OrderListPageModule' },
  { path: 'orderDetail/:date/:key', loadChildren: './order-detail/order-detail.module#OrderDetailPageModule' },
  { path: 'addNewExpense/:date', loadChildren: './add-new-expense/add-new-expense.module#AddNewExpensePageModule' },
  { path: 'addNewExpense/:date/:key/:type', loadChildren: './add-new-expense/add-new-expense.module#AddNewExpensePageModule' },
  { path: 'reportDetail/:className/:itemName/:page', loadChildren: './report-detail/report-detail.module#ReportDetailPageModule' },
  { path: 'reportDetail/:className/:itemName', loadChildren: './report-detail/report-detail.module#ReportDetailPageModule' },
  { path: 'reportDetail/:className', loadChildren: './report-detail/report-detail.module#ReportDetailPageModule' },

];
@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }
