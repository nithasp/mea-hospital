import { formatDate, formatDateTime, getDifferenceBetweenTwoDateTime } from '@shared/functions';
import { EnumTypesApiEnum } from '@shared/enums/enum-types-api.enum';
import { CommonModule } from "@angular/common";
import { AfterViewInit, Component, Input, OnInit } from "@angular/core";
import { FormArray, FormBuilder, FormGroup, ReactiveFormsModule } from "@angular/forms";
import { TRANSLOCO_SCOPE, TranslocoModule, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { NotePopoverComponent } from "@shared/components/feature/note-popover/note-popover.component";
import { TABLE_LOAD_DELAY } from "@shared/constants/utility";
import { EmergencyAndAccidentCPRForm, EmergencyAndAccidentForm } from "@shared/models/forms/emergency-and-accident.form";
import { BlockInfoComponent } from "@ui/blocks/block-info/block-info.component";
import { ButtonComponent } from "@ui/button/button.component";
import { InputDateComponent } from "@ui/controls/input-date/input-date.component";
import { InputTextComponent } from "@ui/controls/input-text/input-text.component";
import { InputTimeComponent } from "@ui/controls/input-time/input-time.component";
import { SelectComponent } from "@ui/controls/select/select.component";
import { IconComponent } from "@ui/icon/icon.component";
import { GenericTableModule } from "@ui/tables/generic-table/generic-table.module";
import { ITableColumn } from "@ui/tables/generic-table/model/generic-table.model";
import { ICommonFilters } from '@shared/models/interfaces/base/IFilters';
import { CompanyWrapperService } from '@shared/services/local-services/wrapper/company-wrapper.service';
import { CompanyViewModel } from '@shared/models/view/company.view';
import { OrganizationStaffTypeEnum } from '@shared/enums/organization-staff-type.enum';
import { StaffWrapperService } from '@shared/services/local-services/wrapper/staff-wrapper.service';
import { MasterDataEnum } from '@shared/enums/master-data.enum';
import { MasterDataService } from '@shared/services/global-services/http/master-data.service';
import { IMasterData } from '@shared/models/interfaces/base/IMasterData';
import { IPageableData } from '@shared/models/interfaces/base/IBase';
import { MasterSelectV2Component } from '@shared/components/wrapper/master-select-v2/master-select-v2.component';
import { addDurationWIthFormat, concatDateTime, getCurrentLocalDateTime, getDifferenceBetweenTwoTimes } from '@shared/functions';
import { DATE_PAYLOAD_FORMAT, TIME_PAYLOAD_FORMAT } from '@shared/constants/date-time';
import { CprSelectClassFormatterPipe } from './cpr-select-class-formatter.pipe';
import { AutoCompleteOption } from '@ui/shared-resources/class/auto-complete.class';
import { EmergencyAndAccidentCPRViewModel, EmergencyAndAccidentViewModel } from '@shared/models/view/emergency-and-accident.view';
import { TextInfoComponent } from '@ui/text/text-info/text-info.component';
import { IsEmptyPipe } from '@shared/pipes/is-empty.pipe';
import { TranslateDataPipe } from "../../../../../../shared/pipes/translate-data.pipe";

@Component({
  selector: "app-emergency-cpr",
  standalone: true,
  templateUrl: "./emergency-cpr.component.html",
  styleUrl: "./emergency-cpr.component.scss",
  imports: [
    CommonModule,
    TranslocoModule,
    GenericTableModule,
    ReactiveFormsModule,
    BlockInfoComponent,
    InputTextComponent,
    InputDateComponent,
    InputTimeComponent,
    SelectComponent,
    NotePopoverComponent,
    ButtonComponent,
    IconComponent,
    MasterSelectV2Component,
    TextInfoComponent,
    IsEmptyPipe,
    CprSelectClassFormatterPipe,
    TranslateDataPipe
],
	providers: [
		{ provide: TRANSLOCO_SCOPE, useValue: "opd" },
	]
})
export class EmergencyCprComponent extends BaseComponent implements OnInit, AfterViewInit {
	@Input() emergencyAndAccidentForm: FormGroup<EmergencyAndAccidentForm>;
	@Input() emergencyAndAccidentViewModel: EmergencyAndAccidentViewModel;
	@Input() visitStartDate: string;
	@Input() visitStartTime: string;
	@Input() isViewOnly: boolean = false;

	public columns: ITableColumn<FormGroup<EmergencyAndAccidentForm>["value"]>[] = [];
	public viewColumns: ITableColumn<EmergencyAndAccidentCPRViewModel>[] = [];
	private companyDetails?: CompanyViewModel;
	public masterTypes: IPageableData<IMasterData>;
	public enumTypesApiEnum = EnumTypesApiEnum;
	public currentDate: string = getCurrentLocalDateTime(DATE_PAYLOAD_FORMAT);

	constructor(
		private _fb: FormBuilder,
		private _translocoService: TranslocoService,
		private _companyWrapperService: CompanyWrapperService,
		private _staffWrapperService: StaffWrapperService,
		private _masterDataService: MasterDataService,
	) {
		super();
	}

	ngOnInit(): void {
		this.getMasterTypes();
		this.getCompanyDetails();
	}

	ngAfterViewInit() {
		setTimeout(() => {
			this.setTableConfig();
		}, TABLE_LOAD_DELAY);
	}

	get rowsData(): FormArray<FormGroup<EmergencyAndAccidentCPRForm>> {
		return this.emergencyAndAccidentForm.controls.emergency_accident_cprs;
	}

	get formValues() {
		return this.rowsData.getRawValue();
	}

	get currentTime(): string {
		return getCurrentLocalDateTime(TIME_PAYLOAD_FORMAT);
	}

	private getMasterTypes() {
		this._masterDataService
			.getMasterTypes(MasterDataEnum.ORGANIZATION_STAFF_TYPE)
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: response => {
					this.masterTypes = response;
				}
			});
	}

	public getCompanyDetails() {
		this._companyWrapperService
			.getFirstCompanyDetails()
			.pipe(
				this.pickFirstOrUntil()
			)
			.subscribe({
				next: response => {
					this.companyDetails = response;
				},
				error: err => {}
			});
	}

	public getAllMedicalStaffs = (pageConfig: ICommonFilters, search: string) => {
		if (search.length) {
			pageConfig.q.searches = { ...pageConfig.q.searches, staffFullName: search };
		} else {
			pageConfig.q.searches = { ...pageConfig.q.searches, staffFullName: "" };
		}

		if (!pageConfig.q.filters) {
			pageConfig.q.filters = {};
		}

		pageConfig.q.filters.orgStaffType = this.masterTypes.items?.find(
			(item: any) => item.label === OrganizationStaffTypeEnum.MEDICAL
		)?.idInt as number;

    if(pageConfig.q?.selectedIdOnTop && typeof pageConfig.q?.selectedIdOnTop === "string") {
      pageConfig.q.selectedIdOnTop = [pageConfig.q.selectedIdOnTop];
    }


		return this._staffWrapperService.getOrganizationStaffsForAutocomplete(this.companyDetails?.idUlid as string, pageConfig)
    
	};

	public addRow(): void {
		this.rowsData.markAllAsTouched();

		const newFormRow = this._fb.group(new EmergencyAndAccidentCPRForm());

		this.rowsData.push(newFormRow);
	}

	public deleteRow(rowIndex: number): void {
		this.rowsData.removeAt(rowIndex);
	}

	private setTableConfig() {
		this.columns = [
			{
				columnLabel: this._translocoService.selectTranslate("start_date_time", {}, "opd"),
				valueFieldPath: null,
				fieldId: "start_date_time",
			},
			{
				columnLabel: this._translocoService.selectTranslate("end_date_time", {}, "opd"),
				valueFieldPath: null,
				fieldId: "end_date_time",
			},
			{
				columnLabel: this._translocoService.selectTranslate("duration", {}, "opd"),
				valueFieldPath: null,
				fieldId: "duration",
				class: "align-baseline",
				width: "12rem"
			},
			{
				columnLabel: this._translocoService.selectTranslate("perform_by", {}, "opd"),
				valueFieldPath: null,
				fieldId: "perform_by",
				width: "15rem"
			},
			{
				columnLabel: this._translocoService.selectTranslate("chest_compression", {}, "opd"),
				valueFieldPath: null,
				fieldId: "chest_compression",
			},
			{
				columnLabel: this._translocoService.selectTranslate("airway_management", {}, "opd"),
				valueFieldPath: null,
				fieldId: "airway_management",
			},
			{
				columnLabel: this._translocoService.selectTranslate("medication", {}, "opd"),
				valueFieldPath: null,
				fieldId: "medication",
			},
			{
				columnLabel: this._translocoService.selectTranslate("defibrillation", {}, "opd"),
				valueFieldPath: null,
				fieldId: "defibrillation",
			},
			{
				columnLabel: this._translocoService.selectTranslate("cpr_outcome", {}, "opd"),
				valueFieldPath: null,
				fieldId: "cpr_outcome",
				width: "15rem"
			},
			{
				columnLabel: this._translocoService.selectTranslate("cpr_score", {}, "opd"),
				valueFieldPath: null,
				fieldId: "cpr_score",
				width: "15rem"
			},
			{
				columnLabel: this._translocoService.selectTranslate("note", {}, "opd"),
				valueFieldPath: null,
				fieldId: "note",
			}
		];

		this.viewColumns = [
			{
				columnLabel: this._translocoService.selectTranslate("start_date_time", {}, "opd"),
				valueFieldPath: null,
				fieldId: "start_date_time",
			},
			{
				columnLabel: this._translocoService.selectTranslate("end_date_time", {}, "opd"),
				valueFieldPath: null,
				fieldId: "end_date_time",
			},
			{
				columnLabel: this._translocoService.selectTranslate("duration", {}, "opd"),
				valueFieldPath: ["duration"],
				fieldId: "duration",
				width: "12rem"
			},
			{
				columnLabel: this._translocoService.selectTranslate("perform_by", {}, "opd"),
				valueFieldPath: ["perform_by"],
				fieldId: "performed_by",
				width: "15rem"
			},
			{
				columnLabel: this._translocoService.selectTranslate("chest_compression", {}, "opd"),
				valueFieldPath: ["chest_compression"],
				fieldId: "chest_compression",
			},
			{
				columnLabel: this._translocoService.selectTranslate("airway_management", {}, "opd"),
				valueFieldPath: ["airway_management"],
				fieldId: "airway_management",
			},
			{
				columnLabel: this._translocoService.selectTranslate("medication", {}, "opd"),
				valueFieldPath: ["medication"],
				fieldId: "medication",
			},
			{
				columnLabel: this._translocoService.selectTranslate("defibrillation", {}, "opd"),
				valueFieldPath: ["defibrillation"],
				fieldId: "defibrillation",
			},
			{
				columnLabel: this._translocoService.selectTranslate("cpr_outcome", {}, "opd"),
				valueFieldPath: ["cpr_outcome", "name"],
				fieldId: "cpr_outcome",
				width: "15rem"
			},
			{
				columnLabel: this._translocoService.selectTranslate("cpr_score", {}, "opd"),
				valueFieldPath: ["cpr_score", "name"],
				fieldId: "cpr_score",
				width: "15rem"
			},
			{
				columnLabel: this._translocoService.selectTranslate("note", {}, "opd"),
				valueFieldPath: ["note"],
				fieldId: "note",
			}
		];
	}

	handleNumberValueChange(event: KeyboardEvent) {
		if (["e", "E", "+", "-"].includes(event.key)) {
			event.preventDefault();
			return;
		}
	}

	public calculateDuration(rowIndex: number) {
		const startDate = this.rowsData.at(rowIndex).controls.start_date.value;
		const startTime = this.rowsData.at(rowIndex).controls.start_time.value;
		const endDate = this.rowsData.at(rowIndex).controls.end_date.value;
		const endTime = this.rowsData.at(rowIndex).controls.end_time.value;
		if(!startDate || !endDate || !endTime || !startTime) return;

		const totalMinutes = getDifferenceBetweenTwoDateTime(concatDateTime(startDate, startTime), concatDateTime(endDate, endTime), "m");
		const hours = Math.floor(totalMinutes / 60);
		const minutes = totalMinutes % 60;

		this.rowsData.at(rowIndex).patchValue({
			duration_hours: hours+"",
			duration_minutes: minutes+""
		});
	}

	public calculateEndDateTime(rowIndex: number) {
		const startDate = this.rowsData.at(rowIndex).controls.start_date.value;
		if(!startDate) return;
		const startTime = this.rowsData.at(rowIndex).controls.start_time.value ?? "00:00";
		const durationHours = this.rowsData.at(rowIndex).controls.duration_hours.value;
		const durationMinutes = this.rowsData.at(rowIndex).controls.duration_minutes.value;

		const addedHours = addDurationWIthFormat(concatDateTime(startDate, startTime), Number(durationHours) ?? 0, "hour");
		const addedMinutes = addDurationWIthFormat(addedHours ?? "00:00", Number(durationMinutes) ?? 0, "minute");


		this.rowsData.at(rowIndex).patchValue({
			end_date: formatDateTime(addedMinutes, DATE_PAYLOAD_FORMAT),
			end_time: formatDateTime(addedMinutes, TIME_PAYLOAD_FORMAT)
		})
	}

	public setCPRScoreValue(event: AutoCompleteOption<string>, type: "cpr_outcome" | "cpr_score", index: number) {
		if(!event) return;
		if(type === "cpr_outcome") {
			this.rowsData.at(index).controls.cpr_outcome_value.setValue(event.value as string);
		} else {
			this.rowsData.at(index).controls.cpr_score_value.setValue(event.value as string);
		}
	}

	public convertDateFormat = (date: any): string => {
		if(typeof date === "object") {
			return formatDate(date, DATE_PAYLOAD_FORMAT);
		}

		return date;
	}

	public minEndTime(rowIndex: number): string {
		const curRowValues = this.rowsData.at(rowIndex).value;

		let minTime = "00:00";
		if(this.convertDateFormat(curRowValues.start_date) === this.convertDateFormat(curRowValues.end_date)) {
			minTime = curRowValues.start_time ?? "00:00";
		} else if(this.convertDateFormat(curRowValues.end_date) === this.visitStartDate) {
			minTime = this.visitStartTime;
		}

		return minTime;
	}

	public maxTime(date: string | null): string {
		return (this.convertDateFormat(date) === this.currentDate) ? this.currentTime : "23:59";
	}
}
