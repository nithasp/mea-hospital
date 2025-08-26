import { EMPTY, forkJoin, Observable } from "rxjs";
import { finalize } from "rxjs/operators";
import { MedicalRecordsDialogComponent } from "src/app/features/restricted-features/opd/opd-patient-info/vitals-and-nurse-note/medical-records-dialog/medical-records-dialog.component";
import { NurseNoteComponent } from "src/app/features/restricted-features/opd/opd-patient-info/vitals-and-nurse-note/nurse-note/nurse-note.component";
import { VitalsComponent } from "src/app/features/restricted-features/opd/opd-patient-info/vitals-and-nurse-note/vitals/vitals.component";

import { Component, OnInit, ViewChild } from "@angular/core";
import { MatDialog } from "@angular/material/dialog";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { MODAL_WIDTH } from "@shared/constants/utility";
import { OpdVisitStatusEnum } from "@shared/enums/appointment-status.enum";
import { OpdStaffType } from "@shared/enums/opd-staff.type";
import { getCurrentDateTime } from "@shared/functions/date.functions";
import { CommonNoteView } from "@shared/models/view/nurse-note.view";
import { VisitViewModel } from "@shared/models/view/visit.view";
import { VitalsBaseView } from "@shared/models/view/vitals.view";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { CompanyWrapperService } from "@shared/services/local-services/wrapper/company-wrapper.service";
import { OpdWrapperService } from "@shared/services/local-services/wrapper/opd-wrapper.service";
import { OPDRequestStateService } from "@shared/services/local-services/state/opd-request-state.service";

@Component({
	selector: "app-vitals-and-nurse-note",
	templateUrl: "./vitals-and-nurse-note.component.html",
	styleUrls: ["./vitals-and-nurse-note.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "opd" }]
})
export class VitalsAndNurseNoteComponent extends BaseComponent implements OnInit {
	lastUpdatedAt = getCurrentDateTime();
	visitDetail: VisitViewModel;
	organizationId: string;
	isSubmitting = false;
	opdStaffTypeEnum = OpdStaffType;
	currentStaffType: string = OpdStaffType.NURSE;
	isLoading = true;
	opdVisitStatusEnum = OpdVisitStatusEnum;
	isCompleteVisitLoading: boolean;

	@ViewChild("nurseNoteComponentRef") nurseNoteComponentRef: NurseNoteComponent;
	@ViewChild("vitalsComponentRef") vitalsComponentRef: VitalsComponent;

	constructor(
		private matDialog: MatDialog,
		private translocoService: TranslocoService,
		private opdWrapperService: OpdWrapperService,
		private utilityService: UtilityService,
		private companyWrapperService: CompanyWrapperService,
		private OPDRequestStateService: OPDRequestStateService
	) {
		super();
	}

	ngOnInit() {
		this.getCurrentCompany();
		this.visitDetail = this.opdWrapperService.getCurrentVisit();
		this.currentStaffType = this.OPDRequestStateService.getCurrentOpdStaffType();
	}

	getCurrentCompany() {
		this.companyWrapperService
			.getFirstCompanyDetails()
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: response => {
					this.organizationId = response.idUlid;
				}
			});
	}

	onVisitComplete() {
		this.isCompleteVisitLoading = true;
		let obs$: Observable<any> = EMPTY;
		const isDoctorCompleteAgain =
			this.visitDetail.visitStatusValue === OpdVisitStatusEnum.COMPLETED &&
			this.currentStaffType === OpdStaffType.DOCTOR;
		if (isDoctorCompleteAgain) {
			obs$ = this.opdWrapperService.patientCheckInn(this.visitDetail.visitIdUlid, this.currentStaffType);
		} else {
			obs$ = this.opdWrapperService.completeVisit(this.visitDetail.visitIdUlid, this.currentStaffType, true);
		}
		obs$
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isCompleteVisitLoading = false))
			)
			.subscribe({
				next: response => {
					this.visitDetail.visitStatusValue = response?.visitStatus?.label;
					this.visitDetail.visitStatusId = response?.visitStatus?.idInt;
					/*this.matDialog.open(CompletedPatientDialogComponent, {
					 autoFocus: false,
					 width: DIALOG_WIDTH
					 });*/
					this.utilityService.showSnackBarCloseLabel(
						!isDoctorCompleteAgain
							? this.translocoService.translate("Visit completed successfully", {}, "opd")
							: this.translocoService.translate("Visit status changed to In Progress", {}, "opd")
					);
				},
				error: error => {
					this.utilityService.displayErrorSnackbar(error);
				}
			});
	}

	onSaveAll() {
		const nurseNote$: Observable<CommonNoteView[]> = this.nurseNoteComponentRef?.saveNurseNote();
		const vitals$: Observable<VitalsBaseView[]> = this.vitalsComponentRef?.saveVitals();
		const apis = [nurseNote$, vitals$];

		this.isSubmitting = true;
		forkJoin(apis)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isSubmitting = false))
			)
			.subscribe({
				next: response => {
					this.lastUpdatedAt = getCurrentDateTime();
					this.utilityService.showSnackBarCloseLabel(
						this.translocoService.translate("Vitals saved successfully", {}, "opd")
					);
				},
				error: error => {
					this.utilityService.displayErrorSnackbar(error);
				}
			});
	}
}
