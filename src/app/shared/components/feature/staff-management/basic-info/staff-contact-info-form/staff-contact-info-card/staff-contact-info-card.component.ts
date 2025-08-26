import { Component, EventEmitter, Input, Output } from "@angular/core";
import { TRANSLOCO_SCOPE } from "@jsverse/transloco";
import { ContactInformationTypeEnum } from "@shared/enums/contact-information-type.enum";
import { ContactTypeFormModel } from "@shared/models/forms/contact-type.form";
import { ContactTypeViewModel } from "@shared/models/view/contact-type.view";

@Component({
	selector: "app-staff-contact-info-card",
	templateUrl: "./staff-contact-info-card.component.html",
	styleUrls: ["./staff-contact-info-card.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "shared" }]
})
export class StaffContactInfoCardComponent {
	@Input() data: ContactTypeFormModel[] = [];
	@Input() contactInformationType: ContactInformationTypeEnum = ContactInformationTypeEnum.CONTACT;
	@Input() isEditMode: boolean = false;
	@Input() isEditing: boolean = false;
	@Input() editIndex: number;

	@Output() editClicked = new EventEmitter<{
		index: number;
		data: ContactTypeFormModel | ContactTypeViewModel;
	}>();
	@Output() deleteClicked = new EventEmitter<{
		index: number;
		data: ContactTypeFormModel | ContactTypeViewModel;
	}>();
	contactInformationTypeEnum = ContactInformationTypeEnum;

	onEditClicked(i: number, item: ContactTypeFormModel | ContactTypeViewModel) {
		this.editClicked.emit({ index: i, data: item });
	}

	onDeleteClick(i: number, item: ContactTypeFormModel | ContactTypeViewModel) {
		this.deleteClicked.emit({ index: i, data: item });
	}
}
