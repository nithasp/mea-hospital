import { Component, Input } from "@angular/core";
import { InsuranceManagementViewModel } from "@shared/models/view/insurance-management.view";

@Component({
	selector: "app-insurance-business-office-view",
	templateUrl: "./insurance-business-office-view.component.html",
	styleUrls: ["./insurance-business-office-view.component.scss"]
})
export class InsuranceBusinessOfficeViewComponent {
	@Input() viewModalData: InsuranceManagementViewModel;
}
