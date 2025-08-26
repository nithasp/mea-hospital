import { Component, EventEmitter, Input, Output } from "@angular/core";
import { BaseComponent } from "@shared/components/base/base.component";
import { IdentificationFormModel } from "@shared/models/forms/identification.form";
import { IdentificationViewModel } from "@shared/models/view/identification.view";

@Component({
	selector: "app-identification-card",
	templateUrl: "./identification-card.component.html",
	styleUrls: ["./identification-card.component.scss"]
})
export class IdentificationCardComponent extends BaseComponent {
	@Input() viewData: IdentificationViewModel[] = [];
	@Input() formData: IdentificationFormModel[] = [];
	@Input() editIndex: number;

	@Input() mode: "view" | "edit" = "view";

	@Output() editClicked = new EventEmitter<{
		index: number | null;
		identification: IdentificationViewModel | IdentificationFormModel;
	}>();
	@Output() deleteClicked = new EventEmitter<{
		index: number | null;
		identification: IdentificationViewModel | IdentificationFormModel;
	}>();

	constructor() {
		super();
	}

	editClickHandler(index: number, identification: IdentificationFormModel | IdentificationViewModel) {
		this.editClicked.emit({ index, identification });
	}

	deleteClickHandler(index: number, identification: IdentificationFormModel | IdentificationViewModel) {
		this.deleteClicked.emit({ index, identification });
	}
}
