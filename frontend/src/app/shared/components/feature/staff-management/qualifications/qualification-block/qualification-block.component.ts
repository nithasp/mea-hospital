import { AfterViewInit, ChangeDetectorRef, Component, EventEmitter, Input, Output, ViewChild } from "@angular/core";
import { MatDialog } from "@angular/material/dialog";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { QualificationFormComponent } from "@shared/components/feature/staff-management/qualifications/qualification-block/qualification-form/qualification-form.component";
import { QualificationFormModalComponent } from "@shared/components/feature/staff-management/qualifications/qualification-block/qualification-form-modal/qualification-form-modal.component";
import { MODAL_WIDTH, MODAL_WIDTH_XS } from "@shared/constants/utility";
import { QualificationFormModel } from "@shared/models/forms/qualification.form";
import { StaffQualificationPayload } from "@shared/models/payload/staff.payload";
import { QualificationViewModel } from "@shared/models/view/qualification.view";
import { StaffQualificationViewModel } from "@shared/models/view/staff.view";
import { ConcurrencyService } from "@shared/services/global-services/base/concurrency.service";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { StaffWrapperService } from "@shared/services/local-services/wrapper/staff-wrapper.service";

@Component({
	selector: "app-qualification-block",
	templateUrl: "./qualification-block.component.html",
	styleUrls: ["./qualification-block.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "shared" }]
})
export class QualificationBlockComponent extends BaseComponent implements AfterViewInit {
	@ViewChild(QualificationFormComponent)
	qualificationFormComponent: QualificationFormComponent;

	@Input() isEditMode = false;
	@Input() organizationId: string;
	@Input() staffId: string | null;
	@Input() staffQualificationId?: string;
	@Input() savedQualifications: QualificationViewModel[] = [];

	@Output() dataUpdated = new EventEmitter<StaffQualificationViewModel>();

	isLoading = true;

	constructor(
		private matDialog: MatDialog,
		private staffWrapperService: StaffWrapperService,
		private concurrencyService: ConcurrencyService,
		private utilityService: UtilityService,
		private translocoService: TranslocoService,
		private cdRef: ChangeDetectorRef
	) {
		super();
	}

	ngAfterViewInit() {
		this.setDefaultQualifications();
	}

	editClickHandler(data: {
		index: number | null;
		qualification: QualificationViewModel | QualificationFormModel | null;
	}) {
		this.openQualificationModal(false, true, data.index, data.qualification as QualificationViewModel);
	}

	openQualificationModal(
		showAddMoreOption: boolean,
		isPopupView: boolean = false,
		index: number | null = null,
		qualification: QualificationViewModel | null = null
	) {
		this.matDialog
			.open(QualificationFormModalComponent, {
				autoFocus: false,
				data: {
					isEditMode: this.isEditMode,
					showAddMoreOption: showAddMoreOption,
					organizationId: this.organizationId,
					staffId: this.staffId,
					selectedQualification: qualification,
					isPopupView: isPopupView,
					staffQualificationId: this.staffQualificationId
				},
				width: isPopupView ? MODAL_WIDTH_XS : MODAL_WIDTH
			})
			.afterClosed()
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: (data: StaffQualificationViewModel) => {
					if (data) {
						this.dataUpdated.emit(data);
					}
				}
			});
	}

	deleteClickHandler(index: number) {
		const id = this.savedQualifications[index].idInt;
		const payload = new StaffQualificationPayload();
		payload.mapQualification([], [id]);
		this.staffWrapperService
			.addStaffQualificationDetails(this.organizationId, this.staffId as string, payload)
			.subscribe({
				next: response => {
					const message = this.translocoService.translate("Qualifications deleted successfully", {}, "shared");
					this.utilityService.showSnackBarCloseLabel(message);
					this.dataUpdated.emit(response);
				},
				error: err => this.utilityService.displayErrorSnackbar(err)
			});
	}

	private setDefaultQualifications() {
		if (!this.isEditMode && Array.isArray(this.savedQualifications) && this.qualificationFormComponent) {
			this.qualificationFormComponent.locallyAddedQualifications.push(
				...this.savedQualifications.map(item => QualificationFormModel.mapFromViewModel(item))
			);
			this.cdRef.detectChanges();
		}
	}
}
