import { Component, EventEmitter, Input, Output } from "@angular/core";
import { VisitTypeEnum } from "@shared/enums/visit-types.enm";
import { VisitViewModel } from "@shared/models/view/visit.view";
import { IsEmptyPipe } from "@shared/pipes/is-empty.pipe";
import { DatePipe, NgClass, NgIf } from "@angular/common";
import { TranslocoDirective } from "@jsverse/transloco";
import { CardComponent } from "@ui/cards/card/card.component";
import { OpdVisitTypeEnum } from "@shared/enums/opd-visit-type.enum";

@Component({
	selector: "app-patient-review-visit-card",
	templateUrl: "./patient-review-visit-card.component.html",
	standalone: true,
	imports: [IsEmptyPipe, DatePipe, NgClass, TranslocoDirective, CardComponent, NgIf],
	styleUrls: ["./patient-review-visit-card.component.scss"]
})
export class PatientReviewVisitCardComponent {
	public VisitTypeEnum = VisitTypeEnum;

	protected readonly OpdVisitTypeEnum = OpdVisitTypeEnum;

	@Input() visitData: VisitViewModel;
	@Output() loadVisitTreatments = new EventEmitter<VisitViewModel>();
	@Input() isCurrentVisit: boolean = false;

	onLoadVisitTreatments(visitData: VisitViewModel) {
		this.loadVisitTreatments.emit(visitData);
	}
}
