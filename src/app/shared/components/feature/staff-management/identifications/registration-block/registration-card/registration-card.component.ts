import { Component, EventEmitter, Input, Output } from "@angular/core";
import { TRANSLOCO_SCOPE } from "@jsverse/transloco";
import { StaffRegistrationFormModel } from "@shared/models/forms/staff.form";
import { StaffRegistrationViewModel } from "@shared/models/view/staff.view";

@Component({
	selector: "app-registration-card",
	templateUrl: "./registration-card.component.html",
	styleUrls: ["./registration-card.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "shared" }]
})
export class RegistrationCardComponent {
	@Input() viewData: StaffRegistrationViewModel[] = [];
	@Input() formData: StaffRegistrationFormModel[] = [];
	@Input() editIndex: number;

	@Input() mode: "view" | "edit" = "view";

	@Output() editClicked = new EventEmitter<{
		index: number | null;
		registration: StaffRegistrationViewModel | StaffRegistrationFormModel;
	}>();
	@Output() deleteClicked = new EventEmitter<{
		index: number | null;
		registration: StaffRegistrationViewModel | StaffRegistrationFormModel;
	}>();

	onDeleteClicked(i: number, registration: StaffRegistrationViewModel | StaffRegistrationFormModel) {
		this.deleteClicked.emit({ index: i, registration });
	}

	onEditClicked(i: number, registration: StaffRegistrationViewModel | StaffRegistrationFormModel) {
		this.editClicked.emit({ index: i, registration: registration });
	}
}
