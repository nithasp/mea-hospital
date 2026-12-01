import { Component, EventEmitter, Input, Output } from "@angular/core";
import { BaseComponent } from "@shared/components/base/base.component";
import { SeverityEnum } from "@shared/enums/severityEnum";
import { CreateVisitFormModel } from "@shared/models/forms/visit.form";

@Component({
	selector: "app-create-visit-card",
	templateUrl: "./create-visit-card.component.html",
	styleUrls: ["./create-visit-card.component.scss"]
})
export class CreateVisitCardComponent extends BaseComponent {
	@Input() formData: CreateVisitFormModel[] = [];
	@Input() editIndex: number;
	@Output() editClicked = new EventEmitter<{
		index: number | null;
		visitDetails: CreateVisitFormModel | null;
	}>();
	@Output() deleteClicked = new EventEmitter<{
		index: number | null;
		visitDetails: CreateVisitFormModel | null;
	}>();
	@Input() isSavedVisit: boolean = false;
	@Input() isViewVisit: boolean = false;
	@Input() isEditVisit: boolean = false;
	priorityEnum = SeverityEnum;

	onEditClicked(i: number, item: any | CreateVisitFormModel) {
		this.editClicked.emit({ index: i, visitDetails: item });
	}

	onDeleteClicked(i: number, item: any | CreateVisitFormModel) {
		this.deleteClicked.emit({ index: i, visitDetails: item });
	}
}
