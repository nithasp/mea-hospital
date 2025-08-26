import { Observable } from "rxjs";

import { Component, EventEmitter, Input, Output, ViewChild } from "@angular/core";
import { MatDialog } from "@angular/material/dialog";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { ContactPersonFormComponent } from "@shared/components/feature/contact-person-block/contact-person-form/contact-person-form.component";
import { ContactPersonFormModalComponent } from "@shared/components/feature/contact-person-block/contact-person-form-modal/contact-person-form-modal.component";
import { MODAL_WIDTH } from "@shared/constants/utility";
import { ContactPersonEntityEnum } from "@shared/enums/contact-person-entity.enum";
import { ContactPersonFormModel } from "@shared/models/forms/contact-person.form";
import { ClinicViewModel } from "@shared/models/view/clinic.view";
import { CompanyViewModel } from "@shared/models/view/company.view";
import { ContactPersonViewModel } from "@shared/models/view/contact-person.view";
import { HospitalViewModel } from "@shared/models/view/hospital.view";

@Component({
	selector: "app-contact-person-block",
	templateUrl: "./contact-person-block.component.html",
	styleUrls: ["./contact-person-block.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "shared" }]
})
export class ContactPersonBlockComponent extends BaseComponent {
	@Input() isEditMode = false;
	@Input() id: string | null = null;
	@Input() isLoading = false;
	@Input()
	contactPersonEntity: ContactPersonEntityEnum;
	@Input() companyDetails: CompanyViewModel;
	@Input() savedContactPersons: ContactPersonViewModel[] = [];
	@Input() saveContactPersonFn: (
		contactPersonFormData: ContactPersonFormModel
	) => Observable<HospitalViewModel | ClinicViewModel | CompanyViewModel>;
	@Input() isDeleteLoading: boolean;
	@Output() dataUpdated = new EventEmitter<HospitalViewModel | ClinicViewModel | CompanyViewModel>();
	@Output() deleteContactPerson = new EventEmitter<string>();

	@ViewChild(ContactPersonFormComponent)
	contactPersonFormComponent: ContactPersonFormComponent;

	constructor(private matDialog: MatDialog, private translocoService: TranslocoService) {
		super();
	}

	openContactPersonModal(
		isEditMode: boolean,
		index: number | null = null,
		contactPerson: ContactPersonViewModel | null = null
	) {
		this.matDialog
			.open(ContactPersonFormModalComponent, {
				width: MODAL_WIDTH,
				autoFocus: false,
				data: {
					isEditMode,
					id: this.id,
					contactPersonEntity: this.contactPersonEntity,
					selectedContactPerson: contactPerson,
					saveContactPersonFn: this.saveContactPersonFn
				}
			})
			.afterClosed()
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: (data: CompanyViewModel | HospitalViewModel | ClinicViewModel) => {
					if (data) {
						this.dataUpdated.emit(data);
					}
				}
			});
	}

	onContactPersonDelete(contactDeleteId: string) {
		this.deleteContactPerson.emit(contactDeleteId);
	}
}
