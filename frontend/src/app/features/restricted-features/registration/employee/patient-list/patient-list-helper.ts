import { ChangeDetectorRef, Injectable } from "@angular/core";
import { TranslocoService } from "@jsverse/transloco";
import { DEFAULT_PAGE_SIZE } from "@shared/constants/utility";
import { FilterEnum } from "@shared/enums/filter.enum";
import { FiltersComboEnum } from "@shared/enums/filters-combo.enum";
import { getTranslatedText } from "@shared/functions";
import { IFilterConfig, IFilterGroupSelectSearchConfig } from "@shared/models/interfaces/computed/IFilter";
import {
	IFiltersComboAutoComplete,
	IFiltersComboConfig,
	IFiltersComboTabFiltersConfig,
	IFiltersComboTabListConfig
} from "@shared/models/interfaces/computed/IFiltersCombo";
import { RegistrationEmployeeViewModel } from "@shared/models/view/registration-employee.view";
import { RegistrationEmployeeWrapperService } from "@shared/services/local-services/wrapper/registration-employee-wrapper.service";
import { ITableColumn } from "@ui/tables/generic-table/model/generic-table.model";
import { EMPTY, finalize, forkJoin, map, Observable, of } from "rxjs";

@Injectable()
export class PatientListHelper {
	constructor(
		private _registrationEmployeeWrapperService: RegistrationEmployeeWrapperService,
		private _translocoService: TranslocoService
	) {}

	getTableColumnHeaders(): Array<ITableColumn<RegistrationEmployeeViewModel>> {
		const columns: Array<ITableColumn<RegistrationEmployeeViewModel>> = [
			{
				columnLabel: this._translocoService.selectTranslate("Name", {}, "registration"),
				valueFieldPath: ["full_name_en"],
				fieldId: "Name",
				formatter: (rowData: RegistrationEmployeeViewModel, colDef?: any) => {
					return getTranslatedText(this._translocoService, rowData.full_name_en, rowData.full_name_th);
				}
			},
			{
				columnLabel: this._translocoService.selectTranslate("employee_code", {}, "registration"),
				valueFieldPath: ["employee_id"],
				fieldId: "employee_code"
			},
			{
				columnLabel: this._translocoService.selectTranslate("birthdate", {}, "registration"),
				valueFieldPath: ["birthdate"],
				fieldId: "birthdate"
			},
			{
				columnLabel: this._translocoService.selectTranslate("national_id", {}, "registration"),
				valueFieldPath: ["national_id"],
				fieldId: "national_id"
			},
			{
				columnLabel: this._translocoService.selectTranslate("position", {}, "registration"),
				valueFieldPath: ["position_name_c"],
				fieldId: "position",
				formatter: (rowData: RegistrationEmployeeViewModel, colDef?: any) => {
					return getTranslatedText(
						this._translocoService,
						rowData.position_name_c,
						rowData.position_name_c
					);
				}
			},
			{
				columnLabel: this._translocoService.selectTranslate("position_abbreviation", {}, "registration"),
				valueFieldPath: ["position_abbr_c"],
				fieldId: "position_abbreviation",
				formatter: (rowData: RegistrationEmployeeViewModel, colDef?: any) => {
					return getTranslatedText(
						this._translocoService,
						rowData.position_abbr_c,
						rowData.position_abbr_c
					);
				}
			},
			{
				columnLabel: this._translocoService.selectTranslate("department_code", {}, "registration"),
				valueFieldPath: ["department_code"],
				fieldId: "department_code"
			},
			{
				columnLabel: this._translocoService.selectTranslate("department", {}, "registration"),
				valueFieldPath: ["department"],
				fieldId: "department",
				formatter: (rowData: RegistrationEmployeeViewModel, colDef?: any) => {
					return getTranslatedText(this._translocoService, rowData.department, rowData.department_th);
				}
			},
			{
				columnLabel: this._translocoService.selectTranslate("termination_reason", {}, "registration"),
				valueFieldPath: ["termination_reason"],
				fieldId: "termination_reason",
				formatter: (rowData: RegistrationEmployeeViewModel, colDef?: any) => {
					return getTranslatedText(this._translocoService, rowData.termination_reason, rowData.termination_reason);
				}
			},
			{
				columnLabel: this._translocoService.selectTranslate("action", {}, "registration"),
				valueFieldPath: null,
				fieldId: "action",
				width: "10%"
			}
		];

		return columns;
	}

	getPageFilterCompactConfig(): Array<IFilterConfig> {
		const configs: Array<IFilterConfig> = [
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
							id: "employee_id",
							displayValue$: this._translocoService.selectTranslate("employee_code", {}, "registration"),
							value: "employee_id"
						},
						{
							id: "first_name",
							displayValue$: this._translocoService.selectTranslate("first_name", {}, "registration"),
							value: "first_name"
						},
						{
							id: "last_name",
							displayValue$: this._translocoService.selectTranslate("last_name", {}, "registration"),
							value: "last_name"
						},
						{
							id: "national_id",
							displayValue$: this._translocoService.selectTranslate("national_id", {}, "registration"),
							value: "national_id"
						},
						// {
						// 	id: "reference_code",
						// 	displayValue$: this._translocoService.selectTranslate("reference_code", {}, "registration"),
						// 	value: "reference_code"
						// }
					],
					changeType: "change"
				} as IFilterGroupSelectSearchConfig,
				isGroupControl: true
			}
		];

		return configs;
	}

	getComboFilter(cdr: ChangeDetectorRef): Observable<IFiltersComboConfig[]> {
		return forkJoin([
			this._registrationEmployeeWrapperService.getAutoCompleteEmployeePosition(),
			this._registrationEmployeeWrapperService.getAutoCompleteOrganizationDivision()
		]).pipe(
			map(([resEmployeePosition, resOrganizationDivision]) => {
				const filterConfig = [
					{
						filterName$: this._translocoService.selectTranslate("employee_detail", {}, "registration"),
						showTabs: false,
						tabList: [
							{
								tabName$: of(""),
								headerText$: of(""),
								showHeaderText: false,
								showSelectionCount: false,
								tabFiltersConfig: [
									{
										filterType: FiltersComboEnum.AUTOCOMPLETE,
										filterConfig: {
											id: "employeePosition",
											labelName$: this._translocoService.selectTranslate("employee_position", {}, "registration"),
											isPaginatedData: false,
											isAsyncData: false,
											multiple: true,
											isSeacrchAble: true,
											options: (resEmployeePosition as any).content
										} as any as IFiltersComboAutoComplete<any>
									},
									{
										filterType: FiltersComboEnum.AUTOCOMPLETE,
										filterConfig: {
											id: "division",
											labelName$: this._translocoService.selectTranslate("division", {}, "registration"),
											isPaginatedData: false,
											isAsyncData: false,
											multiple: false,
											isSeacrchAble: true,
											options: (resOrganizationDivision as any).content
										} as any as IFiltersComboAutoComplete<any>
									},
									{
										filterType: FiltersComboEnum.AUTOCOMPLETE,
										filterConfig: {
											id: "section",
											labelName$: this._translocoService.selectTranslate("section", {}, "registration"),
											multiple: true,
											isDependent: true,
											dependentId: "division",
											isSearchable: true,
											isApiBased: true,
											isV2Apis: true,
											pageConfigV2: {
												page_no: 1,
												page_size: DEFAULT_PAGE_SIZE
											},
											apiCallV2$: pageConfig => {
												if (!pageConfig?.division) return EMPTY;

												return this._registrationEmployeeWrapperService
													.getAutoCompleteOrganizationDivisionSection(pageConfig?.division)
													.pipe(finalize(() => cdr.markForCheck()));
											}
										}
									}
								] as Array<IFiltersComboTabFiltersConfig>
							}
						] as Array<IFiltersComboTabListConfig>
					}
				];
				return filterConfig;
			})
		);
	}
}
