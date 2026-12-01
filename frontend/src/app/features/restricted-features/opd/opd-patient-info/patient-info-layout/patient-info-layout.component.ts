import { CommonModule } from "@angular/common";
import { Component, EventEmitter, Input, OnInit, Output, TemplateRef, ViewChild } from "@angular/core";
import { MatDialog } from "@angular/material/dialog";
import { MatMenuModule, MatMenuTrigger } from "@angular/material/menu";
import { ActivatedRoute, Router } from "@angular/router";
import { TRANSLOCO_SCOPE, TranslocoModule, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { MedicalRecordsComponent } from "@shared/components/feature/medical-records/medical-records.component";
import { MODAL_WIDTH } from "@shared/constants/utility";
import { OpdVisitStatusEnum } from "@shared/enums/appointment-status.enum";
import { EnumTypesApiEnum } from "@shared/enums/enum-types-api.enum";
import { OpdStaffType } from "@shared/enums/opd-staff.type";
import { OpdVisitTypeEnum } from "@shared/enums/opd-visit-type.enum";
import { StaffTypeEnum } from "@shared/enums/staff-type.enum";
import { getCurrentDateTime } from "@shared/functions/date.functions";
import { ICommonFiltersV2 } from "@shared/models/interfaces/base/IFiltersV2";
import { AppUserViewModel } from "@shared/models/view/app-user.view";
import { VisitViewModel } from "@shared/models/view/visit.view";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { AuthenticationService } from "@shared/services/global-services/http/authentication.service";
import { SharedWrapperService } from "@shared/services/global-services/wrapper/shared-wrapper.service";
import { IPDRequestStateService } from "@shared/services/local-services/state/ipd-request-state.service";
import { OPDRequestStateService } from "@shared/services/local-services/state/opd-request-state.service";
import { CompanyWrapperService } from "@shared/services/local-services/wrapper/company-wrapper.service";
import { OpdWrapperService } from "@shared/services/local-services/wrapper/opd-wrapper.service";
import { ButtonComponent } from "@ui/button/button.component";
import { IconComponent } from "@ui/icon/icon.component";
import { PopoverModule } from "@ui/popover/popover.module";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";

@Component({
	standalone: true,
	selector: "app-patient-info-layout",
	templateUrl: "./patient-info-layout.component.html",
	styleUrls: ["./patient-info-layout.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "opd" }],
	imports: [CommonModule, TranslocoModule, ButtonComponent, IconComponent, PopoverModule, MatMenuModule]
})
export class PatientInfoLayoutComponent extends BaseComponent implements OnInit {
	@ViewChild(MatMenuTrigger) menuTrigger!: MatMenuTrigger;
	@Input() showAppointment = false;
	@Input() addMultipleCard = false;
	@Input() showMedicalRecords = true;
	@Input() showMedProfile = false;
	@Input() showCompleteVisit = false;
	@Input() showTelemed = false;
	@Input() showOffService = false;
	@Input() showDischarge = false;
	@Input() showSaveAll = true;
	@Input() addCardTemplate: TemplateRef<any>;
	@Input() dischargeTypeTemplate: TemplateRef<any>;
	@Input() lastUpdatedAt = getCurrentDateTime();
	@Input() isLoading = false;
	@Input() isCompleteVisitLoading = false;
	@Input() completeButtonText: string;
	@Input() showAdmissionOrder = false;
	@Input() admitButtonText: string;

	@Input() showVisitCompleteButtonOptions: boolean = false;

	@Output() completeVisit: EventEmitter<boolean> = new EventEmitter<boolean>();
	@Output() undoVisit: EventEmitter<boolean> = new EventEmitter<boolean>();
	@Output() saveAll: EventEmitter<boolean> = new EventEmitter<boolean>();
	@Output() bill: EventEmitter<string> = new EventEmitter<string>();
	@Output() back: EventEmitter<void> = new EventEmitter<void>();

	public patientId: string;
	public visitId: string;
	public organizationId: string;
	public currentUser: AppUserViewModel;
	public visitDetail: VisitViewModel;
	public opdVisitStatusEnum = OpdVisitStatusEnum;

	public visitCompleteReasonOptions: any = [];
	public selectedReason: string;
	public currentStaffType: string;
	public opdStaffTypeEnum = OpdStaffType;
	public staffTypeEnum = StaffTypeEnum;
	public currentRoute: string;

	isViewOnly: boolean = true;
	consultationStatus: AutoCompleteOption<any>[];
	offServiceId: any;
	parentVisitId: string;
	consultVisit: VisitViewModel | null;

  protected readonly OpdVisitTypeEnum = OpdVisitTypeEnum;

	constructor(
		private matDialog: MatDialog,
		private activatedRoute: ActivatedRoute,
		private companyWrapperService: CompanyWrapperService,
		private authenticationService: AuthenticationService,
		private opdRequestStateService: OPDRequestStateService,
		private ipdRequestStateService: IPDRequestStateService,
		private opdWrapperService: OpdWrapperService,
		private sharedWrapperService: SharedWrapperService,
		private translocoService: TranslocoService,
		private utilityService: UtilityService,
		private router: Router
	) {
		super();
	}

	ngOnInit() {
		this.patientId = this.activatedRoute.snapshot.params["patientId"];
		this.getEnumData();
		this.visitId = this.activatedRoute.snapshot.queryParams["visitId"];
		this.parentVisitId = this.activatedRoute.snapshot.queryParams["parentVisitId"];
		this.currentRoute = this.router.routerState.snapshot.url;
		this.showMedicalRecords = this.activatedRoute.snapshot.data["isShowMedicalRecord"];
		if (this.parentVisitId && this.currentRoute.includes("doctor-opd")) {
			this.showOffService = true;
		}
		this.isViewOnly = this.activatedRoute.snapshot.data["isViewOnly"];
		if (this.currentRoute.includes("ipd-nurse") || this.currentRoute.includes("ipd-doctor")) {
			this.showSaveAll = false;
			this.showMedicalRecords = false;

			return;
		}

		this.opdRequestStateService._currentOPDVisit$.pipe(this.pickUntil()).subscribe(res => {
			this.visitDetail = res as VisitViewModel;

			if (res?.isBillPaid) this.isViewOnly = true;

			this.selectedReason = this.visitDetail.completeReasonValue;
		});
		this.opdRequestStateService.saveAll$.pipe(this.pickUntil()).subscribe(res => {
			this.isLoading = res;
		});
		if (this.showOffService) {
			this.opdRequestStateService._currentConsultVisit$.pipe(this.pickUntil()).subscribe(res => {
				this.consultVisit = res;
			});
		}
		this.getCompanyDetails();
		this.getCurrentUser();
		// this.currentStaffType = this.opdRequestStateService.getCurrentOpdStaffType();

		this.opdRequestStateService._visitCompleteReasonList$
			.pipe(this.pickUntil())
			.subscribe(res => (this.visitCompleteReasonOptions = res));

		this.authenticationService.currentUser$.pipe(this.pickUntil()).subscribe(res => {
			this.currentStaffType = res.medType.label;
		});

		this.opdRequestStateService._updatedVisit$.pipe(this.pickUntil()).subscribe(res => {
			this.isCompleteVisitLoading = false;
			if (res) {
				this.visitDetail = {
					...this.visitDetail,
					completeReasonId: res?.completeReasonId,
					completeReasonValue: res?.completeReasonValue,
					visitStatusId: res.visitStatusId,
					visitStatusValue: res.visitStatusValue
				};

				this.selectedReason = this.visitDetail.completeReasonValue;
			}
		});
		// this.getSaveAllConfig();
	}

	public get showCompletevisitButton(): boolean {
		return this.currentStaffType === this.staffTypeEnum.NURSE;
	}

	public get isDoctor(): boolean {
		return this.currentStaffType === this.staffTypeEnum.DOCTOR;
	}

	public get isNurse(): boolean {
		return this.currentStaffType === this.staffTypeEnum.NURSE;
	}

	public get isTelemedDisabled(): boolean {
		return (
			this.visitDetail.visitStatusValue === this.opdVisitStatusEnum.COMPLETED ||
			this.visitDetail.visitStatusValue === this.opdVisitStatusEnum.CANCELLED
		);
	}

	public getButtonText() {
		return (this.visitDetail.visitStatusValue === this.opdVisitStatusEnum.DOCTOR_COMPLETE && this.isDoctor) ||
			this.visitDetail.visitStatusValue === this.opdVisitStatusEnum.COMPLETED
			? "Completed"
			: "Complete";
	}

	private getCompanyDetails() {
		this.companyWrapperService
			.getFirstCompanyDetails()
			.pipe(this.pickUntil())
			.subscribe({
				next: data => {
					if (!data?.idUlid) {
						return;
					}
					this.organizationId = data?.idUlid;
				}
			});
	}

	public getCurrentUser() {
		this.authenticationService.currentUser$.pipe(this.pickUntil()).subscribe({
			next: userData => {
				this.currentUser = userData;
			}
		});
	}

	public getSaveAllConfig() {
		this.ipdRequestStateService._ipdConfig$.pipe(this.pickUntil()).subscribe(config => {
			if (config.isSaveAllTriggered) {
				this.onSaveAll();
			}
		});
	}

	onSaveAll() {
		this.saveAll.emit();
	}

	medicalRecordDialog() {
		this.matDialog.open(MedicalRecordsComponent, {
			autoFocus: false,
			width: MODAL_WIDTH,
			data: {
				patientId: this.patientId,
				visitId: this.visitId,
				organizationId: this.organizationId,
				currentUser: this.currentUser,
				isViewOnly: this.isViewOnly
			}
		});
	}

	onVisitComplete() {
		this.completeVisit.emit();
		this.isCompleteVisitLoading = true;
		this.opdRequestStateService.visitCompleteListener$.next(true);
	}

	onNurseCompleteVisit(selectedReason: string) {
		this.isCompleteVisitLoading = true;
		this.opdRequestStateService.nurseVisitCompleteListener$.next({ callback: true, reason: selectedReason });
	}

	onUndoVisit() {
		this.undoVisit.emit();
		this.isCompleteVisitLoading = true;
		this.opdRequestStateService.visitCompleteUndo$.next({ callback: true, reason: this.selectedReason });
	}

	public onStartTelemed() {
		const telemedUrl = this.visitDetail.telemedMeetingUrl;

		if (!telemedUrl) return;

		window.open(telemedUrl, "_blank");
	}

	closeMenu() {
		this.menuTrigger.closeMenu();
	}

	billed(type: string) {
		this.bill.emit(type);
	}

	onBack(): void {
		this.back.emit();
	}

	onOffService() {
		this.opdWrapperService.UpdateToOffService(this.visitId, this.offServiceId).subscribe({
			next: () => {
				const successMsg = this.translocoService.translate("off_service_visit", {}, "opd");
				this.utilityService.showSnackBarCloseLabel(successMsg);
			},
			error: err => {}
		});
	}

	private getEnumData(): void {
		const consultationStatusList: ICommonFiltersV2 = { enum_type: EnumTypesApiEnum.CONSULTATION_STATUS };
		this.sharedWrapperService
			.getEnumType(consultationStatusList)
			.pipe(this.pickFirstOrUntil())
			.subscribe(response => {
				this.consultationStatus = response;
				this.offServiceId = (this.consultationStatus.find(status => status.value === "Off-Service") || {}).id || null;
			});
	}
}
