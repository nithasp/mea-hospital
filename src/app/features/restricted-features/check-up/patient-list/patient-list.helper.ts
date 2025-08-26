import { Injectable } from "@angular/core";
import { TranslocoService } from "@jsverse/transloco";
import { EnumTypesApiEnum } from "@shared/enums/enum-types-api.enum";
import { FilterEnum } from "@shared/enums/filter.enum";
import { CheckUpPatientListTypeEnum } from "@shared/enums/listing-tab-type.enum";
import { getTranslatedText } from "@shared/functions";
import { ICommonFilters } from "@shared/models/interfaces/base/IFilters";
import { ICommonFiltersV2 } from "@shared/models/interfaces/base/IFiltersV2";
import {
	IFilterAutoCompleteConfig,
	IFilterConfig,
	IFilterGroupSelectSearchConfig,
	IMultipleCheckboxFilterconfig,
	IRangeInputFiltersConfig
} from "@shared/models/interfaces/computed/IFilter";
import { CheckUpPatientListViewModel } from "@shared/models/view/check-up-patient-list.view";
import { SharedWrapperService } from "@shared/services/global-services/wrapper/shared-wrapper.service";
import { CheckUpPatientListWrapperService } from "@shared/services/local-services/wrapper/check-up-patient-list-wrapper.service";
import { CorpMedicalPackageItemWrapperService } from "@shared/services/local-services/wrapper/corp-medical-package-catalog-wrapper.service";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";
import { ITableColumn } from "@ui/tables/generic-table/model/generic-table.model";
import { Observable, of } from "rxjs";

@Injectable()
export class PatientListHelper {
	constructor(
		private _translocoService: TranslocoService,
		private _sharedWrapperService: SharedWrapperService,
		private _checkUpPatientListWrapperService: CheckUpPatientListWrapperService,
		private _corpMedicalPackageItemWrapperService: CorpMedicalPackageItemWrapperService
	) {}

	public departmentListApi = (filters: ICommonFiltersV2) => {
		if (filters.search_text) {
			filters.search_in = "department_code,department_name";
		} else {
			delete filters.search_in;
		}

		return this._checkUpPatientListWrapperService.getDepartmentAutocompleteOptions(filters);
	};

	public medicalPackageListApi = (filters: ICommonFiltersV2) => {
		filters.is_active = 1;
		return this._corpMedicalPackageItemWrapperService.getMedicalPackageListAutoComplete(filters);
	};

	private getGenderEnumTypes(_pageConfig: ICommonFilters, _search: string) {
		return this._sharedWrapperService.getEnumType({
			enum_type: EnumTypesApiEnum.GENDER
		});
	}

	private getCheckInStatus = (
		_pageConfig: ICommonFilters,
		_search: string
	): Observable<Array<AutoCompleteOption<any>>> => {
		return of([
			{
				id: 1,
				displayValue$: this._translocoService.selectTranslate("checked_in", {}, "checkUpPatientList"),
				data: null,
				value: "Checked-in"
			},
			{
				id: 0,
				displayValue$: this._translocoService.selectTranslate("not_yet_checked_in", {}, "checkUpPatientList"),
				data: null,
				value: "Not yet checked-in"
			}
		]);
	};

	public getTableColumnHeaders(
		tabName: CheckUpPatientListTypeEnum = CheckUpPatientListTypeEnum.PREPARED_CHECKLIST
	): Array<ITableColumn<CheckUpPatientListViewModel>> {
		const allColumns: Array<ITableColumn<CheckUpPatientListViewModel>> = [
			{
				columnLabel: this._translocoService.selectTranslate("patient_id", {}, "checkUpPatientList"),
				valueFieldPath: ["patient_id"],
				fieldId: "patient_id",
				show: true,
				sortable: true
			},
			{
				columnLabel: this._translocoService.selectTranslate("vn", {}, "checkUpPatientList"),
				valueFieldPath: ["vn"],
				fieldId: "vn",
				show: true
			},
			{
				columnLabel: this._translocoService.selectTranslate("employee_id", {}, "checkUpPatientList"),
				valueFieldPath: ["employee_id"],
				fieldId: "employee_id",
				show: true
			},
			{
				columnLabel: this._translocoService.selectTranslate("pre_visit_id", {}, "checkUpPatientList"),
				valueFieldPath: ["pre_visit_id"],
				fieldId: "pre_visit_id",
				show: true
			},
			{
				columnLabel: this._translocoService.selectTranslate("citizen_id", {}, "checkUpPatientList"),
				valueFieldPath: ["citizen_id"],
				fieldId: "citizen_id",
				show: true,
				sortable: true
			},
			{
				columnLabel: this._translocoService.selectTranslate("patient_name", {}, "checkUpPatientList"),
				valueFieldPath: ["patient_name"],
				fieldId: "patient_name",
				show: true,
				formatter: (rowData: any) => {
					return getTranslatedText(this._translocoService, rowData.patient_name, rowData.patient_name_local);
				}
			},
			{
				columnLabel: this._translocoService.selectTranslate("dob", {}, "checkUpPatientList"),
				valueFieldPath: ["dob"],
				fieldId: "dob",
				show: true
			},
			{
				columnLabel: this._translocoService.selectTranslate("age", {}, "checkUpPatientList"),
				valueFieldPath: ["age"],
				fieldId: "age",
				show: true
			},
			{
				columnLabel: this._translocoService.selectTranslate("sex", {}, "checkUpPatientList"),
				valueFieldPath: ["sex"],
				fieldId: "sex",
				show: true
			},
			{
				columnLabel: this._translocoService.selectTranslate("department", {}, "checkUpPatientList"),
				valueFieldPath: ["department_name"],
				fieldId: "department",
				show: true,
				formatter: (rowData: any) => {
					return getTranslatedText(this._translocoService, rowData.department_name, rowData.department_name_local);
				}
			},
			{
				columnLabel: this._translocoService.selectTranslate("investigation", {}, "checkUpPatientList"),
				valueFieldPath: ["investigation"],
				fieldId: "investigation",
				show: true
			},
			{
				columnLabel: this._translocoService.selectTranslate("position", {}, "checkUpPatientList"),
				valueFieldPath: ["position_name"],
				fieldId: "position",
				show: true
			},
			{
				columnLabel: this._translocoService.selectTranslate("project_name", {}, "checkUpPatientList"),
				valueFieldPath: ["project_name"],
				fieldId: "project_name",
				show: true
			},
			{
				columnLabel: this._translocoService.selectTranslate("medication_package", {}, "checkUpPatientList"),
				valueFieldPath: ["medication_package"],
				fieldId: "medication_package",
				show: true,
				formatter: (rowData: any) => {
					return getTranslatedText(
						this._translocoService,
						rowData.medication_package,
						rowData.medication_package_local
					);
				}
			},
			{
				columnLabel: this._translocoService.selectTranslate("payment_type", {}, "checkUpPatientList"),
				valueFieldPath: ["payment_type"],
				fieldId: "payment_type",
				show: false,
				hide: true
			},
			{
				columnLabel: this._translocoService.selectTranslate("plan_name", {}, "checkUpPatientList"),
				valueFieldPath: ["plan_name"],
				fieldId: "plan_name",
				show: false,
				hide: true,
				formatter: (rowData: any) => {
					return getTranslatedText(this._translocoService, rowData.plan_name, rowData.plan_name_local);
				}
			},
			{
				columnLabel: this._translocoService.selectTranslate("c_level", {}, "checkUpPatientList"),
				valueFieldPath: ["c_level"],
				fieldId: "c_level",
				show: true
			},
			{
				columnLabel: this._translocoService.selectTranslate("action", {}, "checkUpPatientList"),
				valueFieldPath: null,
				fieldId: "action",
				show: true
			}
		];

		const columnsToRemoveMap: { [key in CheckUpPatientListTypeEnum]?: string[] } = {
			[CheckUpPatientListTypeEnum.PREPARED_CHECKLIST]: ["vn", "investigation"],
			[CheckUpPatientListTypeEnum.PENDING]: [
				"pre_visit_id",
				"project_name",
				"investigation",
				"medication_package",
				"c_level"
			],
			[CheckUpPatientListTypeEnum.IN_PROGRESS]: [
				"pre_visit_id",
				"citizen_id",
				"project_name",
				"medication_package",
				"payment_type",
				"c_level"
			],
			[CheckUpPatientListTypeEnum.WAITING_COMPLETE]: [
				"pre_visit_id",
				"citizen_id",
				"project_name",
				"medication_package",
				"payment_type",
				"c_level"
			],
			[CheckUpPatientListTypeEnum.COMPLETED]: [
				"pre_visit_id",
				"citizen_id",
				"investigation",
				"project_name",
				"payment_type",
				"c_level"
			]
		};

		const columnsToRemove = columnsToRemoveMap[tabName] || [];
		return allColumns.filter(column => !columnsToRemove.includes(column.fieldId));
	}

	public getPageFilterCompactConfig(
		tabName: CheckUpPatientListTypeEnum = CheckUpPatientListTypeEnum.PREPARED_CHECKLIST
	): Array<IFilterConfig> {
		const allConfig: Array<IFilterConfig> = [
			{
				name: FilterEnum.GROUP_SELECT_SEARCH1,
				type: "group_select_search",
				config: {
					inputType: "text",
					isMultiple: true,
					hasPlaceholder: true,
					showCheckbox: true,
					items: [
						{
							id: "patient_id",
							displayValue$: this._translocoService.selectTranslate("patient_id", {}, "checkUpPatientList"),
							value: "patient_id"
						},
						{
							id: "vn",
							displayValue$: this._translocoService.selectTranslate("vn", {}, "checkUpPatientList"),
							value: "vn"
						},
						{
							id: "employee_id",
							displayValue$: this._translocoService.selectTranslate("employee_id", {}, "checkUpPatientList"),
							value: "employee_id"
						},
						{
							id: "patient_name",
							displayValue$: this._translocoService.selectTranslate("patient_name", {}, "checkUpPatientList"),
							value: "patient_name"
						}
					],
					changeType: "change"
				} as IFilterGroupSelectSearchConfig,
				isGroupControl: true
			},
			{
				name: FilterEnum.AUTOCOMPLETE_INPUT1,
				type: "autocomplete",
				config: {
					dataObs2$: this.medicalPackageListApi.bind(this),
					isV2Api: true,
					placeholder$: this._translocoService.selectTranslate("medical_package", {}, "checkUpPatientList"),
					headerText$: this._translocoService.selectTranslate("medical_package", {}, "checkUpPatientList"),
					multiple: true,
					isAsyncData: true,
					searchable: true,
					isPaginatedData: true,
					showCheckbox: true,
					changeType: "submit"
				} as IFilterAutoCompleteConfig
			},
			{
				name: FilterEnum.AUTOCOMPLETE_INPUT2,
				type: "autocomplete",
				config: {
					dataObs2$: this.departmentListApi.bind(this),
					isV2Api: true,
					placeholder$: this._translocoService.selectTranslate("employee_department", {}, "checkUpPatientList"),
					headerText$: this._translocoService.selectTranslate("employee_department", {}, "checkUpPatientList"),
					multiple: true,
					isAsyncData: true,
					searchable: true,
					isPaginatedData: true,
					showCheckbox: true,
					changeType: "submit"
				} as IFilterAutoCompleteConfig
			},
			{
				name: FilterEnum.RANGE_INPUT1,
				type: "range_input",
				config: {
					id: "rangeInput1",
					title$: this._translocoService.selectTranslate("age", {}, "checkUpPatientList"),
					minInputBoxTitle$: this._translocoService.selectTranslate("year_old", {}, "checkUpPatientList"),
					maxInputBoxTitle$: this._translocoService.selectTranslate("year_old", {}, "checkUpPatientList")
				} as IRangeInputFiltersConfig
			},
			{
				name: FilterEnum.RANGE_INPUT2,
				type: "range_input",
				config: {
					id: "rangeInput2",
					title$: this._translocoService.selectTranslate("c_level", {}, "checkUpPatientList"),
					minInputBoxTitle$: this._translocoService.selectTranslate("level", {}, "checkUpPatientList"),
					maxInputBoxTitle$: this._translocoService.selectTranslate("level", {}, "checkUpPatientList")
				} as IRangeInputFiltersConfig
			},
			{
				name: FilterEnum.MULTIPLE_CHECKBOX1,
				type: "multiple_checkbox",
				config: {
					headerText$: this._translocoService.selectTranslate("sex", {}, "checkUpPatientList"),
					isAsyncData: true,
					isPaginatedData: false,
					changeType: "submit",
					multiple: true,
					dataObs$: this.getGenderEnumTypes.bind(this),
					searchable: false,
					items: []
				} as IMultipleCheckboxFilterconfig
			},
			{
				name: FilterEnum.MULTIPLE_CHECKBOX2,
				type: "multiple_checkbox",
				config: {
					headerText$: this._translocoService.selectTranslate("check_in_status", {}, "checkUpPatientList"),
					isAsyncData: true,
					isPaginatedData: false,
					changeType: "submit",
					multiple: true,
					dataObs$: this.getCheckInStatus.bind(this),
					searchable: false,
					items: []
				} as IMultipleCheckboxFilterconfig
			}
		];

		const configsToRemoveMap: { [key in CheckUpPatientListTypeEnum]?: string[] } = {
			[CheckUpPatientListTypeEnum.PREPARED_CHECKLIST]: [FilterEnum.AUTOCOMPLETE_INPUT2],
			[CheckUpPatientListTypeEnum.PENDING]: [FilterEnum.AUTOCOMPLETE_INPUT1, FilterEnum.AUTOCOMPLETE_INPUT2],
			[CheckUpPatientListTypeEnum.IN_PROGRESS]: [
				FilterEnum.AUTOCOMPLETE_INPUT1,
				FilterEnum.RANGE_INPUT2,
				FilterEnum.MULTIPLE_CHECKBOX2
			],
			[CheckUpPatientListTypeEnum.WAITING_COMPLETE]: [
				FilterEnum.AUTOCOMPLETE_INPUT1,
				FilterEnum.RANGE_INPUT2,
				FilterEnum.MULTIPLE_CHECKBOX2
			],
			[CheckUpPatientListTypeEnum.COMPLETED]: [
				FilterEnum.AUTOCOMPLETE_INPUT1,
				FilterEnum.RANGE_INPUT2,
				FilterEnum.MULTIPLE_CHECKBOX2
			]
		};

		const columnsToRemove = configsToRemoveMap[tabName] || [];
		return allConfig.filter(config => !columnsToRemove.includes(config.name));
	}
}
