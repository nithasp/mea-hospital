import { finalize } from "rxjs";

import { AfterViewInit, ChangeDetectorRef, Component, EventEmitter, Input, Output, ViewChild } from "@angular/core";
import { MatDialog } from "@angular/material/dialog";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { RegistrationFormComponent } from "@shared/components/feature/staff-management/identifications/registration-block/registration-form/registration-form.component";
import { RegistrationFormModalComponent } from "@shared/components/feature/staff-management/identifications/registration-block/registration-form-modal/registration-form-modal.component";
import { MODAL_WIDTH } from "@shared/constants/utility";
import { StaffRegistrationFormModel } from "@shared/models/forms/staff.form";
import { StaffIdentificationPayload } from "@shared/models/payload/staff.payload";
import { StaffIdentificationViewModel, StaffRegistrationViewModel } from "@shared/models/view/staff.view";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { StaffWrapperService } from "@shared/services/local-services/wrapper/staff-wrapper.service";

@Component({
	selector: "app-registration-block",
	templateUrl: "./registration-block.component.html",
	styleUrls: ["./registration-block.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "shared" }]
})
export class RegistrationBlockComponent extends BaseComponent implements AfterViewInit {
	@ViewChild(RegistrationFormComponent)
	registrationFormComponent: RegistrationFormComponent;

	@Input() isEditMode = false;
	@Input() organizationId: string;
	@Input() staffId: string | null;
	@Input() savedRegistration: StaffRegistrationViewModel[] = [];

	@Output() dataUpdated = new EventEmitter<StaffIdentificationViewModel>();

	isDeleting = false;

	constructor(
		private matDialog: MatDialog,
		private cdRef: ChangeDetectorRef,
		private staffWrapperService: StaffWrapperService,
		private translocoService: TranslocoService,
		private utilityService: UtilityService
	) {
		super();
	}

	ngAfterViewInit() {
		this.setDefaultRegistrations();
	}

	openRegistrationModal(
		isPopupView: boolean = false,
		isEditMode: boolean = false,
		selectedRegistration?: {
			index: number | null;
			registration: StaffRegistrationViewModel | StaffRegistrationFormModel;
		}
	) {
		this.matDialog
			.open(RegistrationFormModalComponent, {
				autoFocus: false,
				data: {
					isEditMode: isEditMode,
					organizationId: this.organizationId,
					staffId: this.staffId,
					selectedRegistration: selectedRegistration?.registration,
					isPopupView: isPopupView
				},
				width: MODAL_WIDTH
			})
			.afterClosed()
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: (data: StaffIdentificationViewModel) => {
					if (data) {
						this.dataUpdated.emit(data);
					}
				}
			});
	}

	deleteIdentification(data?: {
		index: number | null;
		registration: StaffRegistrationViewModel | StaffRegistrationFormModel;
	}) {
		let payload = new StaffIdentificationPayload();
		payload.deleteRegistration(data?.registration.idUlid as string);
		this.isDeleting = true;
		this.staffWrapperService
			.addStaffIdentificationDetails(this.organizationId, this.staffId as string, payload)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isDeleting = false))
			)
			.subscribe({
				next: response => {
					const message = this.translocoService.translate("Registration detail deleted successfully", {}, "shared");
					this.utilityService.showSnackBarCloseLabel(message);
					this.dataUpdated.emit(response);
				},
				error: err => this.utilityService.displayErrorSnackbar(err)
			});
	}

	private setDefaultRegistrations() {
		if (!this.isEditMode && Array.isArray(this.savedRegistration) && this.registrationFormComponent) {
			this.registrationFormComponent.locallyAddedStaffRegistration.push(
				...this.savedRegistration.map(item => StaffRegistrationFormModel.mapFromViewModel(item))
			);
			this.cdRef.detectChanges();
		}
	}
}
