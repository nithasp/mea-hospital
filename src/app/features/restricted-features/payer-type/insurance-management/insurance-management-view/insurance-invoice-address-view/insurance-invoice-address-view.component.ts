import { Component, Input } from "@angular/core";
import { InsuranceManagementViewModel } from "@shared/models/view/insurance-management.view";

@Component({
	selector: "app-insurance-invoice-address-view",
	templateUrl: "./insurance-invoice-address-view.component.html",
	styleUrls: ["./insurance-invoice-address-view.component.scss"]
})
export class InsuranceInvoiceAddressViewComponent {
	@Input() viewModalData: InsuranceManagementViewModel;
}
