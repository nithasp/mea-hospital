import { finalize } from "rxjs/operators";

import { Component, EventEmitter, Input, Output, ViewChild } from "@angular/core";
import { MatDialog } from "@angular/material/dialog";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { IdentificationFormComponent } from "@shared/components/feature/staff-management/identifications/identification-block/identification-form/identification-form.component";
import { IdentificationFormModalComponent } from "@shared/components/feature/staff-management/identifications/identification-block/identification-form-modal/identification-form-modal.component";
import { MODAL_WIDTH } from "@shared/constants/utility";
import { ConcurrencyRequest } from "@shared/models/computed-classes/concurrency";
import { IdentificationFormModel } from "@shared/models/forms/identification.form";
import { StaffIdentificationPayload } from "@shared/models/payload/staff.payload";
import { IdentificationViewModel } from "@shared/models/view/identification.view";
import { StaffIdentificationViewModel } from "@shared/models/view/staff.view";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { StaffWrapperService } from "@shared/services/local-services/wrapper/staff-wrapper.service";

@Component({
	selector: "app-identification-block",
	templateUrl: "./identification-block.component.html",
	styleUrls: ["./identification-block.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "shared" }]
})
export class IdentificationBlockComponent extends BaseComponent {
	@ViewChild(IdentificationFormComponent)
	identificationFormComponent: IdentificationFormComponent;

	@Input() isEditMode = false;
	@Input() organizationId: string;
	@Input() staffId: string | null;
	@Input() identificationData: IdentificationViewModel[];

	@Output() dataUpdated = new EventEmitter<StaffIdentificationViewModel>();
	@Output() entityUpdatedInfoLoaded = new EventEmitter<ConcurrencyRequest | null>();

	isDeleting: boolean = false;

	constructor(
		private matDialog: MatDialog,
		private staffWrapperService: StaffWrapperService,
		private translocoService: TranslocoService,
		private utilityService: UtilityService
	) {
		super();
	}

	openIdentificationModal(
		isNewData: boolean = true,
		data?: {
			index: number | null;
			identification: IdentificationViewModel | IdentificationFormModel;
		}
	) {
		this.matDialog
			.open(IdentificationFormModalComponent, {
				autoFocus: false,
				data: {
					isNewData,
					isEditMode: this.isEditMode,
					organizationId: this.organizationId,
					staffId: this.staffId,
					selectedIdentification: data?.identification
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
		identification: IdentificationViewModel | IdentificationFormModel;
	}) {
		let payload = new StaffIdentificationPayload();
		payload.deleteIdentification(data?.identification.idUlid as string);
		this.isDeleting = true;
		this.staffWrapperService
			.addStaffIdentificationDetails(this.organizationId, this.staffId as string, payload)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isDeleting = false))
			)
			.subscribe({
				next: response => {
					const message = this.translocoService.translate("Identification deleted successfully", {}, "shared");
					this.utilityService.showSnackBarCloseLabel(message);
					this.dataUpdated.emit(response);
				},
				error: err => this.utilityService.displayErrorSnackbar(err)
			});
	}
}
