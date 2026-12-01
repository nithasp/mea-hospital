import { Component, Input } from "@angular/core";
import { InsuranceManagementViewModel } from "@shared/models/view/insurance-management.view";
import { StatusEnum } from "@ui/shared-resources/enum/status.enum";

@Component({
	selector: "app-insurance-basic-view",
	templateUrl: "./insurance-basic-view.component.html",
	styleUrls: ["./insurance-basic-view.component.scss"]
})
export class InsuranceBasicViewComponent {
	@Input() viewModalData: InsuranceManagementViewModel;

	public statusEnum = StatusEnum;
}
