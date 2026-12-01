import { Routes, RouterModule } from "@angular/router";
import { NgModule } from "@angular/core";
import { BillingInvoiceManagementListTypeEnum } from "@shared/enums/listing-tab-type.enum";
import { ListingTileEnum } from "@shared/enums/listing-tile.enum";

const routes: Routes = [
	{
		path: "",
		loadComponent: () => import("./invoice-layout/invoice-layout.component").then(c => c.InvoiceLayoutComponent),
		children: [
			{
				path: "",
				pathMatch: "full",
				redirectTo: "pending"
			},
			{
				path: "pending",
				loadComponent: () => import("./invoice-list/invoice-list.component").then(c => c.InvoiceListComponent),
				data: {
					listingType: BillingInvoiceManagementListTypeEnum.PENDING,
					listingTileEnum: ListingTileEnum.BILLING_INVOICE_MANAGEMENT_PENDING_LIST
				}
			},
			{
				path: "invoice-receipt",
				loadComponent: () => import("./invoice-list/invoice-list.component").then(c => c.InvoiceListComponent),
				data: {
					listingType: BillingInvoiceManagementListTypeEnum.INVOICE_RECEIPT,
					listingTileEnum: ListingTileEnum.BILLING_INVOICE_MANAGEMENT_INVOICE_RECEIPT_LIST
				}
			},
			{
				path: "bad-debt",
				loadComponent: () => import("./invoice-list/invoice-list.component").then(c => c.InvoiceListComponent),
				data: {
					listingType: BillingInvoiceManagementListTypeEnum.BAD_DEBT,
					listingTileEnum: ListingTileEnum.BILLING_INVOICE_MANAGEMENT_BAD_DEBT_LIST
				}
			},
			{
				path: "custom-invoice/create",
				loadComponent: () =>
					import("./custom-invoice-form/custom-invoice-form.component").then(c => c.CustomInvoiceFormComponent)
			}
		]
	}
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule]
})
export class InvoiceManagementRoutingModule {}
