import { CommonModule } from "@angular/common";
import { ChangeDetectionStrategy, ChangeDetectorRef, Component, ViewChild } from "@angular/core";
import { IntakeAndOutputInputTableComponent } from "../../shared/ui/intake-and-output-input-table/intake-and-output-input-table.component";
import { FormBuilder, FormGroup } from "@angular/forms";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { ORPatientListWrapperService } from "@shared/services/local-services/wrapper/or-patient-list-wrapper.service";
import { AnesthetistNoteIntraOperationPayload } from "@shared/models/payload/anesthetist-note-intra-operation.payload";
import { OperationDetailAnesthetistNoteIntraForm } from "@shared/models/forms/operation-anesthetist-note.form";
import { PRE_OPERATION_FORM_TOKEN } from "../../pre-operation/pre-operation-form/pre-operation-form.token";
import { Observable, finalize, switchMap, tap, timer } from "rxjs";
import { POST_OPERATION_FORM_TOKEN } from "../../post-operation/post-operation-form/post-operation-form.token";
import { IAnesthetistOperationForm, IInputTable, IIntakeAndOutputInputTable } from "../../shared/ui/models/common";
import { IMonitoringInputTableForm, VitalSignInputTableForm } from "../../shared/ui/models/forms";
import { VITAL_SIGN_INPUT_TABLE_TOKEN } from "../../shared/ui/vital-sign-input-table/vital-sign-input-table.token";
import { INTAKE_AND_OUTPUT_INPUT_TABLE_TOKEN } from "../../shared/ui/intake-and-output-input-table/intake-and-output-input-table.token";
import { DEFAULT_PAGE_SIZE } from "@shared/constants/utility";
import { ICommonFiltersV2 } from "@shared/models/interfaces/base/IFiltersV2";
import { SharedWrapperService } from "@shared/services/global-services/wrapper/shared-wrapper.service";
import { ActivatedRoute } from "@angular/router";
import { BaseComponent } from "@shared/components/base/base.component";
import { IRadio } from "@ui/controls/input-radio/input-radio.interfaces";
import {
	EFFECT_DATA,
	YES_NO_CHOICES,
	TYPE_OF_ANESTHESIA_INTRA_OPERATION,
	INTUBATION_TYPE_DATA,
	AIR_WAY_TYPE_DATA,
	AIR_WAY_DATA,
	TRACH_DATA
} from "../../shared/constants";
import { UpdateAtInfoV2Component } from "@shared/components/wrapper/update-at-info-v2/update-at-info-v2.component";
import { MapMonitoringDataToIntakeAndOutputInputTablePipe } from "../../shared/pipe/map-monitoring-data-to-intake-and-output-input-table.pipe";
import { MapVitalSignDataToInputTablePipe } from "../../shared/pipe";
import { VitalSignInputTableComponent } from "../../shared/ui/vital-sign-input-table/vital-sign-input-table.component";
import { InputTextComponent } from "@ui/controls/input-text/input-text.component";
import { TRANSLOCO_SCOPE, TranslocoModule } from "@jsverse/transloco";
import { InputRadioComponent } from "@ui/controls/input-radio/input-radio.component";
import { AccordionModule } from "@ui/accordion/accordion.module";
import { InputTimeComponent } from "@ui/controls/input-time/input-time.component";
import { InputCheckboxComponent } from "@ui/controls/input-checkbox/input-checkbox.component";
import { TextBadgeComponent } from "@ui/text/text-badge/text-badge.component";
import { CascadeSelectComponent } from "@ui/controls/cascade-select/cascade-select.component";
import { InputTextareaComponent } from "@ui/controls/input-textarea/input-textarea.component";
import { IconComponent } from "@ui/icon/icon.component";
import { ButtonComponent } from "@ui/button/button.component";
import { BlockInfoComponent } from "@ui/blocks/block-info/block-info.component";
import { INTRA_OPERATION_FORM_TOKEN } from "./intra-operation-form.token";
import { formatLocalDateTime } from "@shared/functions/date.functions";

@Component({
	selector: "app-intra-operation-form",
	templateUrl: "./intra-operation-form.component.html",
	styleUrls: ["./intra-operation-form.component.scss"],
	imports: [
		CommonModule,
		InputTextComponent,
		InputRadioComponent,
		InputTimeComponent,
		InputCheckboxComponent,
		InputTextareaComponent,
		TextBadgeComponent,
		CascadeSelectComponent,
		IconComponent,
		ButtonComponent,
		BlockInfoComponent,
		AccordionModule,
		IntakeAndOutputInputTableComponent,
		UpdateAtInfoV2Component,
		MapMonitoringDataToIntakeAndOutputInputTablePipe,
		MapVitalSignDataToInputTablePipe,
		VitalSignInputTableComponent,
		TranslocoModule
	],
	standalone: true,
	changeDetection: ChangeDetectionStrategy.OnPush,
	providers: [
		{ provide: TRANSLOCO_SCOPE, useValue: "operation" },
		{
			provide: INTRA_OPERATION_FORM_TOKEN,
			useExisting: IntraOperationFormComponent
		}
	]
})
export class IntraOperationFormComponent extends BaseComponent implements IAnesthetistOperationForm {
	@ViewChild(VITAL_SIGN_INPUT_TABLE_TOKEN) private _vitalSignInputTable: IInputTable<
		FormGroup<VitalSignInputTableForm>["value"]["vitals"]
	>;
	@ViewChild(INTAKE_AND_OUTPUT_INPUT_TABLE_TOKEN) private _intakeAndOutputInputTable: IIntakeAndOutputInputTable<
		FormGroup<IMonitoringInputTableForm>["value"]
	>;

	protected baseDetailIntraFormControl: FormGroup<OperationDetailAnesthetistNoteIntraForm>;
	protected isLoading = true;
	protected intraUpdateAt: any;
	protected intraUpdatedByName: any;

	protected readonly effectData: IRadio[] = EFFECT_DATA;
	protected readonly booleanData: IRadio[] = YES_NO_CHOICES;
	protected readonly anesthesiaTypeData: IRadio[] = TYPE_OF_ANESTHESIA_INTRA_OPERATION;
	protected readonly intubationTypeData: IRadio[] = INTUBATION_TYPE_DATA;
	protected readonly airwayTypeData: IRadio[] = AIR_WAY_TYPE_DATA;
	protected readonly airwayData: IRadio[] = AIR_WAY_DATA;
	protected readonly trachData: IRadio[] = TRACH_DATA;

	private intraId: number | null = null;

	private readonly _requestId: number;

	constructor(
		private fb: FormBuilder,
		private catalogWrapperService: SharedWrapperService,
		private orPatientListWrapperService: ORPatientListWrapperService,
		private utilityService: UtilityService,
		private cdr: ChangeDetectorRef,
		activateRoute: ActivatedRoute
	) {
		super();

		this._requestId = Number(activateRoute.snapshot.params["id"]);
		this._initializeForm();
	}

	save(): Observable<any> {
		if (!this.intraId) {
			return this.orPatientListWrapperService
				.addDetailAnesthetistNoteIntraOp(
					AnesthetistNoteIntraOperationPayload.mapFromFormModel(this._requestId, {
						...this.baseDetailIntraFormControl.value,
						vital_sign: this._vitalSignInputTable.getFormValue(),
						intake_monitoring: this._intakeAndOutputInputTable.getIntakeFormValue(),
						output_monitoring: this._intakeAndOutputInputTable.getOutputFormValue()
					})
				)
				.pipe(
					finalize(() => (this.isLoading = false)),
					tap({
						next: data => {
							this.intraId = data.id;
							this._initializeForm();
						},
						error: err => {
							this.utilityService.displayErrorSnackbarWithMessage(err.error.data);
						}
					})
				);
		} else {
			return this.orPatientListWrapperService
				.updateDetailAnesthetistNoteIntraOp(
					this.intraId,
					AnesthetistNoteIntraOperationPayload.mapFromFormModel(this._requestId, {
						...this.baseDetailIntraFormControl.value,
						vital_sign: this._vitalSignInputTable.getFormValue(),
						intake_monitoring: this._intakeAndOutputInputTable.getIntakeFormValue(),
						output_monitoring: this._intakeAndOutputInputTable.getOutputFormValue()
					})
				)
				.pipe(
					finalize(() => (this.isLoading = false)),
					tap({
						next: data => {
							this._initializeForm();
						},
						error: err => {
							this.utilityService.displayErrorSnackbarWithMessage(err.error.data);
						}
					})
				);
		}
	}

	protected intakeFilter: ICommonFiltersV2 | any = {
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE,
		is_active: 1
	};

	protected intakeFilterApi = (filter: ICommonFiltersV2 | any) => {
		return this.catalogWrapperService.getAuoCompleteMedicalCodeParentName(filter);
	};

	protected intakeOptionFilter: ICommonFiltersV2 | any = {
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE,
		is_active: 1
	};

	protected intakeOptionFilterApi = (filter: ICommonFiltersV2 | any) => {
		filter.search_in = "code_id,english_name,regional_name";

		return this.catalogWrapperService.getAuoCompleteMedicalCodeChildListName(filter);
	};

	protected addMonitoringTableTimeSlot(): void {
		this._intakeAndOutputInputTable.addTimeSlot();
	}

	protected selectionChangedEvent(value: any) {
		value.data.child.map((item: any) => {
			item.medical_code_parent_id = item.id;
		});
		this.baseDetailIntraFormControl.controls.surgeon_postop_complications.setValue(value.data.child);
	}

	private _initializeForm(): void {
		this.isLoading = true;

		this.orPatientListWrapperService
			.getDetailAnesthetistNoteIntraOp(this._requestId)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isLoading = false))
			)
			.subscribe({
				next: response => {
					if (response.id) this.intraId = response.id;

					this.intraUpdateAt = response.updated_at
						? formatLocalDateTime(response.updated_at, "DD-MM-YYYY, hh:mm a")
						: "";
					this.intraUpdatedByName = response.updated_by_name;
					this.baseDetailIntraFormControl = this.fb.group(
						OperationDetailAnesthetistNoteIntraForm.mapFromViewModel(response)
					);

					this.cdr.markForCheck();
				},
				error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
	}
}
