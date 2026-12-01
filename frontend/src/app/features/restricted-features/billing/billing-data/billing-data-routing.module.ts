import { NgModule } from "@angular/core";
import { RouterModule, Routes } from "@angular/router";
import { BillingDataComponent } from "./billing-data.component";

const routes: Routes = [
	{
		path: "",
		component: BillingDataComponent,
		children: [
			{
				path: "prepare-bill",
				loadChildren: () => import("./prepare-bill/prepare-bill.module").then(m => m.PrepareBillModule),
				data: {
					preload: true
				}
			},
			{
				path: "payment/:billingPaymentId",
				loadChildren: () => import("./billing-payment/billing-payment.module").then(m => m.BillingPaymentModule),
				data: {
					preload: true
				}
			},
			{
				path: "payment/:billingPaymentId/view",
				loadChildren: () => import("./billing-payment/billing-payment.module").then(m => m.BillingPaymentModule),
				data: {
					preload: true,
					isView: true
				}
			},
			{
				path: "payment",
				loadChildren: () => import("./billing-payment/billing-payment.module").then(m => m.BillingPaymentModule),
				data: {
					preload: true,
					isView: true
				}
			},
			{
				path: "patient-order",
				loadChildren: () => import("./patient-order/patient-order.module").then(m => m.PatientOrderModule)
			},
			{
				path: "order-sheet",
				loadChildren: () => import("./order-sheet/order-sheet.module").then(m => m.OrderSheetModule)
			},
			{
				path: "**",
				redirectTo: "prepare-bill"
			}
		]
	}
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule]
})
export class BillingDataRoutingModule {}
