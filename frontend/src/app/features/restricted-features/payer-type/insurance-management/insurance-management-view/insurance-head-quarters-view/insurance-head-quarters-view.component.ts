import { Component, Input } from "@angular/core";
import { InsuranceManagementViewModel } from "@shared/models/view/insurance-management.view";

@Component({
	selector: "app-insurance-head-quarters-view",
	templateUrl: "./insurance-head-quarters-view.component.html",
	styleUrls: ["./insurance-head-quarters-view.component.scss"]
})
export class InsuranceHeadQuartersViewComponent {
	@Input() viewModalData: InsuranceManagementViewModel;
}
