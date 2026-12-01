import { ChangeDetectorRef, Component, OnInit, TemplateRef, ViewChild } from "@angular/core";
import { FormBuilder, FormGroup } from "@angular/forms";
import { Router } from "@angular/router";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { TABLE_LOAD_DELAY, TEXT_AREA_MAX_CHARS } from "@shared/constants/utility";
import { OpdVisitStatusEnum } from "@shared/enums/appointment-status.enum";
import { EnumTypesApiEnum } from "@shared/enums/enum-types-api.enum";
import { OpdCheckupListEnum } from "@shared/enums/opd-checkup.enum";
import { OpdStaffType } from "@shared/enums/opd-staff.type";
import { OpdVisitTypeEnum } from "@shared/enums/opd-visit-type.enum";
import { VisitTypeEnum } from "@shared/enums/visit-types.enm";
import { EyeVisionForm, OpdCheckupEyeFormModel } from "@shared/models/forms/opd-checkup-eye.form";
import {
	OpdCheckupChestXRayForm,
	OpdCheckupEKGForm,
	OpdCheckupForm,
	OpdCheckupFormModel
} from "@shared/models/forms/opd-checkup.form";
import { OpdCheckupPayload } from "@shared/models/payload/opd-checkup.payload";
import { OpdCheckupViewModel } from "@shared/models/view/opd-checkup.view";
import { VisitViewModel } from "@shared/models/view/visit.view";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { AuthenticationService } from "@shared/services/global-services/http/authentication.service";
import { SharedWrapperService } from "@shared/services/global-services/wrapper/shared-wrapper.service";
import { OPDRequestStateService } from "@shared/services/local-services/state/opd-request-state.service";
import { OpdWrapperService } from "@shared/services/local-services/wrapper/opd-wrapper.service";
import { IRadio } from "@ui/controls/input-radio/input-radio.interfaces";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";
import { ITab } from "@ui/tabs/tab/tab.interfaces";
import { finalize, forkJoin } from "rxjs";

@Component({
	selector: "app-opd-checkup",
	templateUrl: "./opd-checkup.component.html",
	styleUrl: "./opd-checkup.component.scss",
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "opd" }]
})
export class OpdCheckupComponent extends BaseComponent implements OnInit {
	@ViewChild("eyeTemplate") eyeTemplate: TemplateRef<any>;
	@ViewChild("earTemplate") earTemplate: TemplateRef<any>;
	@ViewChild("oralTemplate") oralTemplate: TemplateRef<any>;
	@ViewChild("lungsTemplate") lungsTemplate: TemplateRef<any>;
	@ViewChild("ekgTemplate") ekgTemplate: TemplateRef<any>;
	@ViewChild("chestXRayTemplate") chestXRayTemplate: TemplateRef<any>;

	public visitDetail: VisitViewModel;
	public organizationId: string;
	public opdStaffTypeEnum = OpdStaffType;
	public currentStaffType: string = OpdStaffType.NURSE;
	public isLoading = false;
	public isSubmitting = false;
	public opdVisitStatusEnum = OpdVisitStatusEnum;
	public opdVisitTypeEnum = OpdVisitTypeEnum;
	public visitTypeEnum = VisitTypeEnum;
	public isDoctor: boolean = false;
	public checkupTabs: ITab[] = [];
	public selectedTabIndex = 0;
	public checkupListEnum = OpdCheckupListEnum;
	public checkupListOptions: Array<AutoCompleteOption<any>>;
	public checkUpForm: FormGroup<OpdCheckupForm>;
	public checkUpDetail: OpdCheckupViewModel = new OpdCheckupViewModel();

	public ekgSummaryOptions: Array<AutoCompleteOption<any>> = [];
	public ekgSummaryRadioData: IRadio[] = [];
	public chestXRaySummaryOptions: Array<AutoCompleteOption<any>> = [];
	public chestXRaySummaryRadioData: IRadio[] = [];
	public messageMaxChar = TEXT_AREA_MAX_CHARS;

	constructor(
		private translocoService: TranslocoService,
		private opdWrapperService: OpdWrapperService,
		private utilityService: UtilityService,
		public fb: FormBuilder,
		private router: Router,
		private authenticationService: AuthenticationService,
		private opdRequestStateService: OPDRequestStateService,
		private sharedWrapperService: SharedWrapperService
	) {
		super();
	}

	ngOnInit() {
		this.opdRequestStateService._currentOPDVisit$.pipe(this.pickUntil()).subscribe(res => {
			if (res) {
				this.visitDetail = res;

				this.currentStaffType = this.opdRequestStateService.getCurrentOpdStaffType();

				this.initCheckUpForm();
				this.currentStaffType = this.opdRequestStateService.getCurrentOpdStaffType();
				this.getCheckUpDetails();
			}
		});

		if (this.router.url.includes("doctor-opd")) {
			this.isDoctor = true;
		}

		this.getOPDCheckupEnum();
	}

	ngAfterViewInit(): void {
		setTimeout(() => {
			this.checkupTabs = [
				{
					id: this.checkupListEnum.EYE,
					label$: this.translocoService.selectTranslate("eye", {}, "opd"),
					contentTemplate: this.eyeTemplate
				},
				{
					id: this.checkupListEnum.EAR,
					label$: this.translocoService.selectTranslate("ear", {}, "opd"),
					contentTemplate: this.earTemplate
				},
				{
					id: this.checkupListEnum.ORAL,
					label$: this.translocoService.selectTranslate("oral", {}, "opd"),
					contentTemplate: this.oralTemplate
				},
				{
					id: this.checkupListEnum.LUNGS,
					label$: this.translocoService.selectTranslate("lungs", {}, "opd"),
					contentTemplate: this.lungsTemplate
				},
				{
					id: this.checkupListEnum.EKG,
					label$: this.translocoService.selectTranslate("ekg", {}, "opd"),
					contentTemplate: this.ekgTemplate
				},
				{
					id: this.checkupListEnum.CHEST_X_RAY,
					label$: this.translocoService.selectTranslate("chest_x_ray", {}, "opd"),
					contentTemplate: this.chestXRayTemplate
				}
			];
		}, TABLE_LOAD_DELAY);
	}

	private getOPDCheckupEnum() {
		forkJoin([
			this.sharedWrapperService.getEnumType({ enum_type: EnumTypesApiEnum.OPD_CHECKUP_LIST }),
			this.sharedWrapperService.getEnumType({ enum_type: EnumTypesApiEnum.OPD_CHECKUP_EKG_SUMMARY }),
			this.sharedWrapperService.getEnumType({ enum_type: EnumTypesApiEnum.OPD_CHECKUP_CHEST_SUMMARY })
		]).subscribe({
			next: ([checkupListOptions, ekgSummaryOptions, chestXRaySummaryOptions]) => {
				this.checkupListOptions = checkupListOptions;
				this.ekgSummaryOptions = ekgSummaryOptions;
				this.chestXRaySummaryOptions = chestXRaySummaryOptions;

				this.ekgSummaryOptions.forEach(_x => {
					this.ekgSummaryRadioData.push({
						value: _x.id,
						label: _x.value.toString(),
						thaiLabel: _x.thaiValue?.toString() ?? ""
					});
				});

				this.chestXRaySummaryOptions.forEach(_x => {
					this.chestXRaySummaryRadioData.push({
						value: _x.id,
						label: _x.value.toString(),
						thaiLabel: _x.thaiValue?.toString() ?? ""
					});
				});
			}
		});
	}

	private initCheckUpForm(): void {
		this.checkUpForm = this.fb.group<OpdCheckupForm>(new OpdCheckupForm());
		this.checkUpForm.controls.patient_uuid.setValue(this.visitDetail.patientIdUlid);
		this.checkUpForm.controls.visit_uuid.setValue(this.visitDetail.visitIdUlid);
	}

	public get isTelemedVisit(): boolean {
		return this.visitDetail.visitTypeValue === this.opdVisitTypeEnum.TELEMED;
	}

	public get isOpdConsultVisit(): boolean {
		return (
			this.visitDetail.visitTypeValue === this.opdVisitTypeEnum.CONSULT &&
			this.visitDetail.visitOriginValue === this.visitTypeEnum.OPD
		);
	}

	public get ekgFormGroup(): FormGroup<OpdCheckupEKGForm> {
		return this.checkUpForm.controls.ekg_examination as FormGroup;
	}

	public get chestXRayFormGroup(): FormGroup<OpdCheckupChestXRayForm> {
		return this.checkUpForm.controls.chest_xray_examination as FormGroup;
	}

	public tabChanged(event: number | string) {
		this.selectedTabIndex = +event;
	}

	public getCheckUpDetails(): void {
		const payload = {
			patient_uuid: this.visitDetail.patientIdUlid,
			visit_uuid: this.visitDetail.visitIdUlid,
			check_up_type: "all"
		};
		this.isLoading = true;

		this.opdWrapperService
			.getCheckUpExamineDetails(payload)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isLoading = false))
			)
			.subscribe({
				next: response => {
					this.checkUpDetail = response;

					this.initCheckUpForm();
					const mappedData = OpdCheckupFormModel.mapFromViewModel(response);

					this.checkUpForm.patchValue(mappedData);
				},
				error: err => this.utilityService.displayErrorSnackbarWithMessage(err?.error?.data ?? err.error)
			});
	}

	public onSaveAll() {
		this.checkUpForm.markAllAsTouched();
		if (this.checkUpForm.invalid) {
			return;
		}
		const payload = OpdCheckupPayload.mapFromFormModel(this.checkUpForm.getRawValue() as OpdCheckupFormModel);
		this.isSubmitting = true;
		this.opdWrapperService
			.saveCheckUpExamineDetails(payload)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isSubmitting = false))
			)
			.subscribe({
				next: response => {
					const message = this.translocoService.translate("checkup_examination_saved_successfully", {}, "opd");
					this.utilityService.showSnackBarCloseLabel(message);
					this.getCheckUpDetails();
				},
				error: err => { 
          const formValues = this.checkUpForm.value;
          this.initCheckUpForm();
          setTimeout(() => {
            this.checkUpForm.patchValue(formValues);
          }, 250);
          this.utilityService.displayErrorSnackbarWithMessage(err?.error?.data ?? err.error); 
        }
			});
	}
}
