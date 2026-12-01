import { Component, Input } from "@angular/core";

@Component({
	selector: "app-radiology-view-modality",
	templateUrl: "./radiology-view-modality.component.html",
	styleUrls: ["./radiology-view-modality.component.scss"]
})
export class RadiologyViewModalityComponent {
	@Input() viewModalData: any;
}
