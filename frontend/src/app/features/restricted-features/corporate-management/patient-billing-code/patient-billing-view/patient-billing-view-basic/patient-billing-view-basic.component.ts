import { Component, Input } from "@angular/core";
import { TRANSLOCO_SCOPE } from "@jsverse/transloco";

@Component({
	selector: "app-patient-billing-view-basic",
	templateUrl: "./patient-billing-view-basic.component.html",
	styleUrls: ["./patient-billing-view-basic.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "corpPatientBillingCode" }]
})
export class PatientBillingViewBasicComponent {
	@Input() viewModalData: any;
}
