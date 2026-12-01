import { Component, Input } from "@angular/core";
import { CorpPharmacyItemViewModel } from "@shared/models/view/corp-pharmacy-item.view";

@Component({
	selector: "app-pharmacy-view-prescription",
	templateUrl: "./pharmacy-view-prescription.component.html",
	styleUrls: ["./pharmacy-view-prescription.component.scss"]
})
export class PharmacyViewPrescriptionComponent {
	@Input() viewModalData: CorpPharmacyItemViewModel;
}
