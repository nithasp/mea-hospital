import { finalize } from "rxjs/operators";

import { Component, EventEmitter, Input, OnInit, Output, TemplateRef, ViewChild } from "@angular/core";
import { FormBuilder, FormGroup } from "@angular/forms";
import { Router } from "@angular/router";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { OpdVisitStatusEnum } from "@shared/enums/appointment-status.enum";
import { OpdStaffType } from "@shared/enums/opd-staff.type";
import { getCurrentDateTime } from "@shared/functions/date.functions";
import {
	DiagnosisFormModel,
	ExaminationNoteForm,
	ExaminationNoteFormModel
} from "@shared/models/forms/examination-note.form";
import { ExaminationNotePayload } from "@shared/models/payload/examination-note.payload";
import { AppUserViewModel } from "@shared/models/view/app-user.view";
import { ExaminationNoteViewModel } from "@shared/models/view/examination-note.view";
import { VisitViewModel } from "@shared/models/view/visit.view";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { AuthenticationService } from "@shared/services/global-services/http/authentication.service";
import { OPDRequestStateService } from "@shared/services/local-services/state/opd-request-state.service";
import { CompanyWrapperService } from "@shared/services/local-services/wrapper/company-wrapper.service";
import { OpdWrapperService } from "@shared/services/local-services/wrapper/opd-wrapper.service";
import { ITab } from "@ui/tabs/tab/tab.interfaces";
import { ITableColumn } from "@ui/tables/generic-table/model/generic-table.model";
import { VitalSignsComponent } from "./vital-signs/vital-signs.component";
import { OpdVisitTypeEnum } from "@shared/enums/opd-visit-type.enum";
import { VisitTypeEnum } from "@shared/enums/visit-types.enm";

@Component({
	selector: "app-examination-note",
	templateUrl: "./examination-note.component.html",
	styleUrls: ["./examination-note.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "opd" }]
})
export class ExaminationNoteComponent extends BaseComponent implements OnInit {
	@ViewChild("doctorTabTemplate") doctorTabTemplate: TemplateRef<any>;
	@ViewChild("progressTabTemplate") progressTabTemplate: TemplateRef<any>;

	public lastUpdatedAt = getCurrentDateTime();
	public visitDetail: VisitViewModel;
	public organizationId: string;
	public isSubmitting = false;
	public opdStaffTypeEnum = OpdStaffType;
	public currentStaffType: string = OpdStaffType.NURSE;
	public isLoading = true;
	public opdVisitStatusEnum = OpdVisitStatusEnum;
	public examinationNoteForm: FormGroup<ExaminationNoteForm>;
	public examinationNoteDetail: ExaminationNoteViewModel = {} as ExaminationNoteViewModel;
  columns: ITableColumn<any>[];

	public selectedTabIndex = 0;
	public isShowDoctor: boolean = true;
	public tabs: ITab[] = [];
	currentUser: AppUserViewModel;
	isDoctor: boolean = false;
  @ViewChild(VitalSignsComponent) vitalSignsComponent: VitalSignsComponent;
  @Output() preferenceArrayChange = new EventEmitter<string[]>();
  public preferenceArray: string[] = [];

	constructor(
		private translocoService: TranslocoService,
		private opdWrapperService: OpdWrapperService,
		private utilityService: UtilityService,
		private companyWrapperService: CompanyWrapperService,
		public fb: FormBuilder,
		private router: Router,
		private authenticationService: AuthenticationService,
		private opdRequestStateService: OPDRequestStateService
	) {
		super();
	}

	ngOnInit() {
		this.opdRequestStateService._currentOPDVisit$.pipe(this.pickUntil()).subscribe(res => {
			if (res) {
				this.visitDetail = res;
				if (this.visitDetail.visitTypeValue == OpdVisitTypeEnum.NURSE_VISIT) {
					this.isShowDoctor = false;
				}

				this.getCurrentCompany();
				this.initExaminationNote();
				this.currentStaffType = this.opdRequestStateService.getCurrentOpdStaffType();
				this.examinationNoteForm = this.fb.group<ExaminationNoteForm>(new ExaminationNoteForm());
			}
		});

		if (this.router.url.includes("doctor-opd")) {
			//TODO: For validating its doctor or nurse login
			this.isDoctor = true;
		}
	}

	ngAfterViewInit(): void {
		this.tabs.push(
			{
				label$: this.translocoService.selectTranslate("doctor_note", {}, "opd"),
				contentTemplate: this.doctorTabTemplate
			},
			{
				label$: this.translocoService.selectTranslate("progress_note", {}, "opd"),
				contentTemplate: this.progressTabTemplate
			}
		);
	}

  public get isTelemedVisit(): boolean {
    return this.visitDetail.visitTypeValue === OpdVisitTypeEnum.TELEMED;
  }

	public get isOpdConsultVisit(): boolean {
		return (
			this.visitDetail.visitTypeValue === OpdVisitTypeEnum.CONSULT &&
			this.visitDetail.visitOriginValue === VisitTypeEnum.OPD
		);
	}

	public getCurrentCompany() {
		this.companyWrapperService
			.getFirstCompanyDetails()
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: response => {
					this.organizationId = response.idUlid;
				}
			});
	}

	public getCurrentUser() {
		this.authenticationService.currentUser$.pipe().subscribe({
			next: userData => {
				this.currentUser = userData;
			}
		});
	}

	public getExaminationNote(): void {
		this.isLoading = true;
		this.opdWrapperService
			.getExaminationNote(this.visitDetail.visitIdUlid)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isLoading = false))
			)
			.subscribe({
				next: response => {
					this.examinationNoteDetail = response;
          const columnPreference = this.examinationNoteDetail.vital_sign_column_preferences;
          this.preferenceArray = columnPreference?.split(',') ?? [];
          this.preferenceArrayChange.emit(this.preferenceArray);
					const diagnoses = response.diagnosis.map(diag => DiagnosisFormModel.mapFromViewModel(diag));
					this.examinationNoteForm.setControl("diagnosis", this.fb.array(diagnoses.map(item => this.fb.group(item))));
				},
				error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
	}

	public initExaminationNote(): void {
		this.isSubmitting = true;
		this.opdWrapperService
			// @ts-ignore
			.saveExaminationNote(this.visitDetail.visitIdUlid, { examination_note: {} })
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isSubmitting = false))
			)
			.subscribe({
				next: response => {
					this.getExaminationNote();
				},
				error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
	}

  onColumnChange(columns: ITableColumn<any>[]) {
    this.columns = columns;
    const shownColumns = columns.filter(column => column.show);
    const vitalPreference = shownColumns.map(column => column.fieldId).join(',');
    this.examinationNoteForm.patchValue({ vital_sign_column_preferences: vitalPreference });
  }

	public saveExaminationNote(): void {
		this.examinationNoteForm.markAllAsTouched();
		if (this.examinationNoteForm.invalid) {
			return;
		}
		this.isSubmitting = true;

		let mappedPayload = ExaminationNotePayload.mapFromFormModel(
			this.examinationNoteForm.value as ExaminationNoteFormModel
		);
		// mappedPayload = removeEmptyOrNullFromObject(mappedPayload);
		const payload = { examination_note: mappedPayload };

		this.opdWrapperService
			.saveExaminationNote(this.visitDetail.visitIdUlid, payload)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isSubmitting = false))
			)
			.subscribe({
				next: response => {
					const message = this.translocoService.translate("examination_note_save_success", {}, "opd");
					this.utilityService.showSnackBarCloseLabel(message);
					this.examinationNoteForm.reset();
					this.examinationNoteForm = this.fb.group<ExaminationNoteForm>(new ExaminationNoteForm());
					this.getExaminationNote();
				},
				error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
	}

	public onSaveAll() {
		this.examinationNoteForm.markAllAsTouched();
		if (this.examinationNoteForm.invalid) {
			this.utilityService.scrollToError();
			return;
		}

		this.saveExaminationNote();
	}

	public tabChanged(event: number | string) {
		this.selectedTabIndex = +event;
	}
}
