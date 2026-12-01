import { finalize, Observable, tap } from "rxjs";

import { CommonModule } from "@angular/common";
import { ChangeDetectionStrategy, ChangeDetectorRef, Component, OnInit, ViewChild } from "@angular/core";
import { FormBuilder, FormGroup, ReactiveFormsModule } from "@angular/forms";
import { ActivatedRoute } from "@angular/router";
import { BaseComponent } from "@shared/components/base/base.component";
import { UpdateAtInfoV2Component } from "@shared/components/wrapper/update-at-info-v2/update-at-info-v2.component";
import { DEFAULT_PAGE_SIZE } from "@shared/constants/utility";
import { AnesthetistNotePreOperationForm } from "@shared/models/forms/anesthetist-note-pre-operation.form";
import { ICommonFiltersV2 } from "@shared/models/interfaces/base/IFiltersV2";
import { AnesthetistNotePreOperationPayload } from "@shared/models/payload/anesthetist-note-pre-operation.payload";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { SharedWrapperService } from "@shared/services/global-services/wrapper/shared-wrapper.service";
import { ORPatientListWrapperService } from "@shared/services/local-services/wrapper/or-patient-list-wrapper.service";
import { AccordionModule } from "@ui/accordion/accordion.module";
import { BlockInfoComponent } from "@ui/blocks/block-info/block-info.component";
import { ButtonComponent } from "@ui/button/button.component";
import { CascadeSelectComponent } from "@ui/controls/cascade-select/cascade-select.component";
import { InputCheckboxComponent } from "@ui/controls/input-checkbox/input-checkbox.component";
import { InputDateComponent } from "@ui/controls/input-date/input-date.component";
import { InputRadioComponent } from "@ui/controls/input-radio/input-radio.component";
import { IRadio } from "@ui/controls/input-radio/input-radio.interfaces";
import { InputTextComponent } from "@ui/controls/input-text/input-text.component";
import { InputTextareaComponent } from "@ui/controls/input-textarea/input-textarea.component";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";
import { InputTimeComponent } from "@ui/controls/input-time/input-time.component";
import { IconComponent } from "@ui/icon/icon.component";
import { TextBadgeComponent } from "@ui/text/text-badge/text-badge.component";
import { formatLocalDateTime } from "@shared/functions/date.functions";

import {
	APP_ROLE_STATUS,
	ARTIFICIAL_AIRWAY,
	ASA_PHYSICAL_STATUS,
	DENTAL,
	GENDER_DATA,
	GRADE_CHOICES,
	INFORMED_CONSENT,
	MOCK_SELECT_OPTIONS,
	MOUTH_OPENING,
	NO_CHOICE,
	NONE_CHOICE,
	PLAN_OF_POST_OPERATIVE_CARE,
	PSYCHOLOGICAL_STATUS,
	THYROMENTAL_DISTANCE,
	YES_NO_CHOICES
} from "../../shared/constants";
import {
	MapFamilyHistoryDataToInputTablePipe,
	MapSystemicEvaluationInputTablePipe,
	MapVitalSignDataToInputTablePipe
} from "../../shared/pipe";
import { FamilyHistoryInputTableComponent } from "../../shared/ui/family-history-input-table/family-history-input-table.component";
import { FAMILY_HISTORY_INPUT_TABLE_TOKEN } from "../../shared/ui/family-history-input-table/family-history-input-table.token";
import { FamilyHistoryInputTableForm } from "../../shared/ui/family-history-input-table/models/forms";
import { IInputTable } from "../../shared/ui/models/common";
import { IAnesthetistOperationForm } from "../../shared/ui/models/common/anesthetist-operation-form.interface";
import { ISystemicEvaluationInputTableForm, VitalSignInputTableForm } from "../../shared/ui/models/forms";
import { SystemicEvaluationInputTableComponent } from "../../shared/ui/systemic-evaluation-input-table/systemic-evaluation-input-table.component";
import { SYSTEMIC_EVALUATION_INPUT_TABLE_TOKEN } from "../../shared/ui/systemic-evaluation-input-table/systemic-evaluation-input-table.token";
import { VitalSignInputTableComponent } from "../../shared/ui/vital-sign-input-table/vital-sign-input-table.component";
import { VITAL_SIGN_INPUT_TABLE_TOKEN } from "../../shared/ui/vital-sign-input-table/vital-sign-input-table.token";

import { PRE_OPERATION_FORM_TOKEN } from "./pre-operation-form.token";
import { AnesthetistNotePreOpView } from "@shared/models/view/anesthetist-note-pre-operation.view";

@Component({
	selector: "app-pre-operation-form",
	templateUrl: "./pre-operation-form.component.html",
	styleUrls: ["./pre-operation-form.component.scss"],
	standalone: true,
	imports: [
		CommonModule,
		ReactiveFormsModule,
		FamilyHistoryInputTableComponent,
		BlockInfoComponent,
		ButtonComponent,
		IconComponent,
		InputRadioComponent,
		InputTextareaComponent,
		InputTextComponent,
		VitalSignInputTableComponent,
		AccordionModule,
		CascadeSelectComponent,
		InputCheckboxComponent,
		InputDateComponent,
		SystemicEvaluationInputTableComponent,
		InputTimeComponent,
		UpdateAtInfoV2Component,
		TextBadgeComponent,
		MapVitalSignDataToInputTablePipe,
		MapFamilyHistoryDataToInputTablePipe,
		MapSystemicEvaluationInputTablePipe
	],
	changeDetection: ChangeDetectionStrategy.OnPush,
	providers: [
		{
			provide: PRE_OPERATION_FORM_TOKEN,
			useExisting: PreOperationFormComponent
		}
	]
})
export class PreOperationFormComponent
	extends BaseComponent
	implements OnInit, IAnesthetistOperationForm<AnesthetistNotePreOpView>
{
	@ViewChild(VITAL_SIGN_INPUT_TABLE_TOKEN) private readonly _vitalSignInputTable: IInputTable<
		FormGroup<VitalSignInputTableForm>["value"]["vitals"]
	>;
	@ViewChild(FAMILY_HISTORY_INPUT_TABLE_TOKEN) private readonly _familyHistoryInputTable: IInputTable<
		FormGroup<FamilyHistoryInputTableForm>["value"]["diseaseList"]
	>;
	@ViewChild(SYSTEMIC_EVALUATION_INPUT_TABLE_TOKEN) private readonly _systemicEvaluationInputTable: IInputTable<
		FormGroup<ISystemicEvaluationInputTableForm>["value"]
	>;

	protected medicalCodeParentFilter: ICommonFiltersV2 = {
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE,
		is_active: 1
	};

	protected medicalCodeChlidFilter: ICommonFiltersV2 = {
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE,
		is_active: 1
	};

	protected readonly genderData: IRadio[] = GENDER_DATA;
	protected readonly appRoleStatus: Array<IRadio> = APP_ROLE_STATUS;
	protected readonly psychologicalStatus: Array<IRadio> = PSYCHOLOGICAL_STATUS;
	protected readonly options: Array<AutoCompleteOption<any>> = MOCK_SELECT_OPTIONS;
	protected readonly yesNo: IRadio[] = YES_NO_CHOICES;
	protected readonly no: IRadio[] = NO_CHOICE;
	protected readonly none: IRadio[] = NONE_CHOICE;
	protected readonly numberChoices: IRadio[] = GRADE_CHOICES;
	protected readonly thyromentalDistance: IRadio[] = THYROMENTAL_DISTANCE;
	protected readonly mouthOpening: IRadio[] = MOUTH_OPENING;
	protected readonly artificialAirway: IRadio[] = ARTIFICIAL_AIRWAY;
	protected readonly dental: IRadio[] = DENTAL;
	protected readonly informedConsent: IRadio[] = INFORMED_CONSENT;
	protected readonly asaPhysicalStatus: IRadio[] = ASA_PHYSICAL_STATUS;
	protected readonly planOfPostoperativeCare: IRadio[] = PLAN_OF_POST_OPERATIVE_CARE;

	protected preOperationForm: FormGroup<AnesthetistNotePreOperationForm> =
		this._fb.group<AnesthetistNotePreOperationForm>(new AnesthetistNotePreOperationForm());
	protected readonly medicalCodeParent = (filter: ICommonFiltersV2) => {
		return this._catalogWrapperService.getAuoCompleteMedicalCodeParentName(filter);
	};
	protected readonly medicalCodeChlid = (filter: ICommonFiltersV2) => {
		filter.search_in = "code_id,english_name,regional_name";

		return this._catalogWrapperService.getAuoCompleteMedicalCodeChildListName(filter);
	};

	private readonly _requestId: number;
	protected preUpdateAt: any;
	protected preUpdatedByName: any;

	constructor(
		private _orPatientListWrapperService: ORPatientListWrapperService,
		private _catalogWrapperService: SharedWrapperService,
		private _utilityService: UtilityService,
		private _fb: FormBuilder,
		private _cdr: ChangeDetectorRef,
		activateRoute: ActivatedRoute
	) {
		super();

		this._requestId = Number(activateRoute.snapshot.params["id"]);
	}

	save(): Observable<AnesthetistNotePreOpView> {
		switch (this.preOperationForm.value.id) {
			case undefined:
			case null: {
				return this._addAnesthetistNotePreOp();
			}
			default: {
				return this._updateAnesthetistNotePreOp();
			}
		}
	}

	ngOnInit() {
		this._initializeForm();
	}

	private _initializeForm(): void {
		this._orPatientListWrapperService
			.getDetailAnesthetistNotePreOp(this._requestId)
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: res => {
					this.preUpdateAt = res.updatedAt ? formatLocalDateTime(res.updatedAt, "DD-MM-YYYY, hh:mm a") : "";
					this.preUpdatedByName = res.updatedByName;
					this.preOperationForm = this._fb.group<AnesthetistNotePreOperationForm>(
						AnesthetistNotePreOperationForm.mapFromViewModel(res)
					);
					this._cdr.markForCheck();
				},
				error: err => this._utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
	}

	private _addAnesthetistNotePreOp(): Observable<AnesthetistNotePreOpView> {
		return this._orPatientListWrapperService
			.addAnesthetistNotePreOp(
				AnesthetistNotePreOperationPayload.mapFromFormModel(this._requestId, {
					...this.preOperationForm.value,
					vitalSignData: this._vitalSignInputTable.getFormValue(),
					familyHistoryPastDiseases: this._familyHistoryInputTable.getFormValue(),
					systemicEvaluation: AnesthetistNotePreOperationForm.mapFromSystemicInputTable(
						this._systemicEvaluationInputTable.getFormValue()
					)
				})
			)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => {}),
				tap({
					next: res => {
						this.preOperationForm.controls.id.setValue(res.id);
					},
					error: err => this._utilityService.displayErrorSnackbarWithMessage(err.error.data)
				})
			);
	}

	private _updateAnesthetistNotePreOp(): Observable<AnesthetistNotePreOpView> {
		return this._orPatientListWrapperService
			.updateAnesthetistNotePreOp(
				this.preOperationForm.value.id!,
				AnesthetistNotePreOperationPayload.mapFromFormModel(this._requestId, {
					...this.preOperationForm.value,
					vitalSignData: this._vitalSignInputTable.getFormValue(),
					familyHistoryPastDiseases: this._familyHistoryInputTable.getFormValue(),
					systemicEvaluation: AnesthetistNotePreOperationForm.mapFromSystemicInputTable(
						this._systemicEvaluationInputTable.getFormValue()
					)
				})
			)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => {}),
				tap({
					next: res => {},
					error: err => this._utilityService.displayErrorSnackbarWithMessage(err.error.data)
				})
			);
	}
}
