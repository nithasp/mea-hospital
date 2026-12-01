import { Component, EventEmitter, Input, Output } from "@angular/core";
import { TRANSLOCO_SCOPE } from "@jsverse/transloco";
import { YEAR_FORMAT } from "@shared/constants/date-time";
import { QualificationFormModel } from "@shared/models/forms/qualification.form";
import { QualificationViewModel } from "@shared/models/view/qualification.view";

@Component({
	selector: "app-qualification-card",
	templateUrl: "./qualification-card.component.html",
	styleUrls: ["./qualification-card.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "shared" }]
})
export class QualificationCardComponent {
	@Input() viewData: QualificationViewModel[] = [];
	@Input() formData: QualificationFormModel[] = [];

	@Input() mode: "view" | "edit" = "view";
	@Input() editIndex: number;

	@Output() editClicked = new EventEmitter<{
		index: number | null;
		qualification: QualificationViewModel | QualificationFormModel | null;
	}>();
	@Output() deleteClicked = new EventEmitter<number>();

	protected readonly YEAR_FORMAT = YEAR_FORMAT;

	onDeleteClicked(index: number, qualification: QualificationViewModel | QualificationFormModel) {
		this.deleteClicked.emit(index);
	}

	onEditClicked(index: number, qualification: QualificationViewModel | QualificationFormModel) {
		this.editClicked.emit({ index, qualification });
	}
}
