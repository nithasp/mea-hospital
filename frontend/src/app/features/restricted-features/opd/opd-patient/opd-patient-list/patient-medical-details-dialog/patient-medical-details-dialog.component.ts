import { Observable } from "rxjs";
import { finalize } from "rxjs/operators";

import { AfterViewInit, Component, Inject, TemplateRef, ViewChild } from "@angular/core";
import { MAT_DIALOG_DATA, MatDialogRef } from "@angular/material/dialog";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { TAB_LOAD_DELAY } from "@shared/constants/utility";
import { PatientDetailDrawerEnum } from "@shared/enums/patient-detail-drawer.enum";
import { PatientPregnancyViewModel } from "@shared/models/view/patient-pregnancy.view";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { PatientHealthStatusWrapperService } from "@shared/services/local-services/wrapper/patient-health-status-wrapper.service";
import { ITab } from "@ui/tabs/tab/tab.interfaces";

import { PatientAddictionFormComponent } from "./patient-addiction-form/patient-addiction-form.component";
import { PatientAllergyFormComponent } from "./patient-allergy-form/patient-allergy-form.component";
import { PatientFamilyHistoryFormComponent } from "./patient-family-history-form/patient-family-history-form.component";
import { PatientPastHistoryFormComponent } from "./patient-past-history-form/patient-past-history-form.component";
import { PatientPregnancyFormComponent } from "./patient-pregnancy-form/patient-pregnancy-form.component";
import { PatientSurgeryHistoryFormComponent } from "./patient-sergery-history-form/patient-surgery-history-form.component";
import { PatientVaccinationFormComponent } from "./patient-vaccination-form/patient-vaccination-form.component";
import { NoteAlertStateService } from "@shared/services/global-services/state/note-alert-state.service";

@Component({
	selector: "app-patient-medical-details-dialog",
	templateUrl: "./patient-medical-details-dialog.component.html",
	styleUrls: ["./patient-medical-details-dialog.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "opd" }]
})
export class PatientMedicalDetailsDialogComponent extends BaseComponent implements AfterViewInit {
	@ViewChild(PatientAddictionFormComponent) patientAddictionFormComponent: PatientAddictionFormComponent;
	@ViewChild(PatientAllergyFormComponent) patientAllergyFormComponent: PatientAllergyFormComponent;
	@ViewChild(PatientFamilyHistoryFormComponent) patientFamilyHistoryFormComponent: PatientFamilyHistoryFormComponent;
	@ViewChild(PatientPastHistoryFormComponent) patientPastHistoryFormComponent: PatientPastHistoryFormComponent;
	@ViewChild(PatientPregnancyFormComponent) patientPregnancyFormComponent: PatientPregnancyFormComponent;
	@ViewChild(PatientSurgeryHistoryFormComponent) patientSurgeryHistoryFormComponent: PatientSurgeryHistoryFormComponent;
	@ViewChild(PatientVaccinationFormComponent) patientVaccinationFormComponent: PatientVaccinationFormComponent;

	@ViewChild("allergy") allergyTemplateRef: TemplateRef<any>;
	@ViewChild("pregnancy") pregnancyTemplateRef: TemplateRef<any>;
	@ViewChild("pastHistory") pastHistoryTemplateRef: TemplateRef<any>;
	@ViewChild("familyHistory") familyHistoryTemplateRef: TemplateRef<any>;
	@ViewChild("surgeryHistory") surgeryHistoryTemplateRef: TemplateRef<any>;
	@ViewChild("vaccination") vaccinationTemplateRef: TemplateRef<any>;
	@ViewChild("addiction") addictionTemplateRef: TemplateRef<any>;

	@ViewChild("allergyLabelTemplate") allergyLabelTemplateRef: TemplateRef<any>;
	@ViewChild("pregnancyLabelTemplate") pregnancyLabelTemplateRef: TemplateRef<any>;
	@ViewChild("pastHistoryLabelTemplate") pastHistoryLabelTemplateRef: TemplateRef<any>;
	@ViewChild("familyHistoryLabelTemplate") familyHistoryLabelTemplateRef: TemplateRef<any>;
	@ViewChild("surgeryHistoryLabelTemplate") surgeryHistoryLabelTemplateRef: TemplateRef<any>;
	@ViewChild("vaccinationLabelTemplate") vaccinationLabelTemplateRef: TemplateRef<any>;
	@ViewChild("addictionLabelTemplate") addictionLabelTemplateRef: TemplateRef<any>;
	patientDetailsTabs: ITab[] = [];
	patientDetailDrawerEnum = PatientDetailDrawerEnum;
  
	tabIndex: number = 0;
	currentActiveTab: number;
	isLoading: boolean = false;
	formComponentObj: {
		[key: number]:
			| PatientAddictionFormComponent
			| PatientAllergyFormComponent
			| PatientPastHistoryFormComponent
			| PatientFamilyHistoryFormComponent
			| PatientPregnancyFormComponent
			| PatientSurgeryHistoryFormComponent
			| PatientVaccinationFormComponent;
	} = {};

	constructor(
		private translocoService: TranslocoService,
		private utilityService: UtilityService,
		private patientHealthStatusWrapperService: PatientHealthStatusWrapperService,
		public dialogRef: MatDialogRef<PatientMedicalDetailsDialogComponent>,
    private noteAlertStateService:NoteAlertStateService,
		@Inject(MAT_DIALOG_DATA) public data: { patientId: string; tabIndex: number , index?: number , data?: PatientPregnancyViewModel }
	) {
		super();
	}

	setMedicalDetailTabsConfig() {
		this.formComponentObj = {
			0: this.patientAllergyFormComponent,
			1: this.patientPregnancyFormComponent,
			2: this.patientPastHistoryFormComponent,
			3: this.patientFamilyHistoryFormComponent,
			4: this.patientSurgeryHistoryFormComponent,
			5: this.patientVaccinationFormComponent,
			6: this.patientAddictionFormComponent
		};
	}

	ngAfterViewInit() {
		this.setTabs();

		setTimeout(() => {
			this.setMedicalDetailTabsConfig();
		}, 300);
	}

	setTabs() {
		setTimeout(() => {
			this.patientDetailsTabs = [
				{
					id: 0,
					label$: this.translocoService.selectTranslate("Allergy", {}, "opd"),
					contentTemplate: this.allergyTemplateRef,
					labelTemplate: this.allergyLabelTemplateRef
				},
				{
					id: 1,
					label$: this.translocoService.selectTranslate("Pregnancy", {}, "opd"),
					contentTemplate: this.pregnancyTemplateRef,
					labelTemplate: this.pregnancyLabelTemplateRef
				},
				{
					id: 2,
					label$: this.translocoService.selectTranslate("Past History", {}, "opd"),
					contentTemplate: this.pastHistoryTemplateRef,
					labelTemplate: this.pastHistoryLabelTemplateRef
				},
				{
					id: 3,
					label$: this.translocoService.selectTranslate("Family History", {}, "opd"),
					contentTemplate: this.familyHistoryTemplateRef,
					labelTemplate: this.familyHistoryLabelTemplateRef
				},
				{
					id: 4,
					label$: this.translocoService.selectTranslate("Surgery History", {}, "opd"),
					contentTemplate: this.surgeryHistoryTemplateRef,
					labelTemplate: this.surgeryHistoryLabelTemplateRef
				},
				{
					id: 5,
					label$: this.translocoService.selectTranslate("Vaccination", {}, "opd"),
					contentTemplate: this.vaccinationTemplateRef,
					labelTemplate: this.vaccinationLabelTemplateRef
				},
				{
					id: 6,
					label$: this.translocoService.selectTranslate("Addiction", {}, "opd"),
					contentTemplate: this.addictionTemplateRef,
					labelTemplate: this.addictionLabelTemplateRef
				}
			];
			this.tabIndex = this.data.tabIndex;
		}, TAB_LOAD_DELAY);
	}

	setCurrentActiveTab(tabId: string | number) {
		this.currentActiveTab = tabId as number;
	}

	onSubmit() {
		this.isLoading = true;
		let observer: Observable<boolean | PatientPregnancyViewModel> =
			this.formComponentObj[this.currentActiveTab].onSubmitHandler();
		observer
			.pipe(
				finalize(() => {
					this.isLoading = false;
          this.noteAlertStateService.reloadPatientBanner$.next(true);
				})
			)
			.subscribe({
				next: (response: any) => {
					if (!response) {
						return;
					}
					this.closeDialog();
				},
				error: err => this.utilityService.displayErrorSnackbar(err)
			});
	}

	closeDialog() {
		this.dialogRef.close();
	}
}
