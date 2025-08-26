import { NgModule } from "@angular/core";
import { CommonModule } from "@angular/common";
import { InvoiceManagementRoutingModule } from "./invoice-management-routing.module";
import { TRANSLOCO_SCOPE } from "@jsverse/transloco";
import { BillingInvoiceManagementWrapperService } from "@shared/services/local-services/wrapper/billing-invoice-management-wrapper.service";
import { BillingInvoiceManagementHttpService } from "@shared/services/local-services/http/billing-invoice-management-http.service";
import { PayerTypeWrapperService } from "@shared/services/local-services/wrapper/payer-type-wrapper.service";
import { PayerTypeHttpService } from "@shared/services/local-services/http/payer-type-http.service";

@NgModule({
	imports: [CommonModule, InvoiceManagementRoutingModule],
	declarations: [],
	providers: [
		{ provide: TRANSLOCO_SCOPE, useValue: "billing" },
		BillingInvoiceManagementWrapperService,
		BillingInvoiceManagementHttpService,
		PayerTypeWrapperService,
		PayerTypeHttpService
	]
})
export class InvoiceManagementModule {}
