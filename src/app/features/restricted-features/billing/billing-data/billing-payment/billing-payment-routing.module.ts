import { NgModule } from "@angular/core";
import { RouterModule, Routes } from "@angular/router";
import { BillingPaymentComponent } from "./billing-payment.component";

const routes: Routes = [{ path: "", component: BillingPaymentComponent }];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule]
})
export class BillingPaymentRoutingModule {}
