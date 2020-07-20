import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

const routes: Routes = [
  { path: '', loadChildren: './tabs/tabs.module#TabsPageModule' },
  { path: 'person', loadChildren: './person/person.module#PersonPageModule' },
  { path: 'report', loadChildren: './report/report.module#ReportPageModule' },
  { path: 'store', loadChildren: './store/store.module#StorePageModule' },
  { path: 'menu/:userId', loadChildren: './menu/menu.module#MenuPageModule' },
  { path: 'addNewClass', loadChildren: './add-new-class/add-new-class.module#AddNewClassPageModule' },
  { path: 'addNewClass/:className', loadChildren: './add-new-class/add-new-class.module#AddNewClassPageModule' },
  { path: 'addNewSpec/:className/:itemName', loadChildren: './add-new-spec/add-new-spec.module#AddNewSpecPageModule' },
  { path: 'addNewSpec/:className', loadChildren: './add-new-spec/add-new-spec.module#AddNewSpecPageModule' },
  { path: 'login', loadChildren: './login/login.module#LoginPageModule' },
  { path: 'addressList', loadChildren: './address-list/address-list.module#AddressListPageModule' },
  { path: 'addCustAddress', loadChildren: './add-cust-address/add-cust-address.module#AddCustAddressPageModule' },
  { path: 'addCustAddress/:key', loadChildren: './add-cust-address/add-cust-address.module#AddCustAddressPageModule' },
  { path: 'checkOut/:userId', loadChildren: './check-out/check-out.module#CheckOutPageModule' },
  { path: 'orderList', loadChildren: './order-list/order-list.module#OrderListPageModule' },
  { path: 'orderDetail/:date/:key', loadChildren: './order-detail/order-detail.module#OrderDetailPageModule' },
  { path: 'addNewExpense', loadChildren: './add-new-expense/add-new-expense.module#AddNewExpensePageModule' },
  { path: 'addNewExpense/:date', loadChildren: './add-new-expense/add-new-expense.module#AddNewExpensePageModule' },
  { path: 'addNewExpense/:date/:key', loadChildren: './add-new-expense/add-new-expense.module#AddNewExpensePageModule' },
  { path: 'addBank/:categoryType/:pageName', loadChildren: './add-bank/add-bank.module#AddBankPageModule' },
  { path: 'analysis', loadChildren: './analysis/analysis.module#AnalysisPageModule' },
  { path: 'storeDetail/:type', loadChildren: './store-detail/store-detail.module#StoreDetailPageModule' },
  { path: 'payDetail/:categoryType/:pay', loadChildren: './pay-detail/pay-detail.module#PayDetailPageModule' }

];
@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }
