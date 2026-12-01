import { AfterViewInit, Component, OnInit } from "@angular/core";
import { FormControl } from "@angular/forms";
import { PageEvent } from "@angular/material/paginator";
import { Sort } from "@angular/material/sort";
import { TranslocoService } from "@jsverse/transloco";
import { SelectionModel } from "@angular/cdk/collections";
import { BaseComponent } from "@shared/components/base/base.component";
import { BreadcrumbV2Helper } from "@shared/components/wrapper/breadcrumb-v2/breadcrumb-v2.helper";
import { DATE_PAYLOAD_FORMAT, DAYJS_DATE_FORMAT } from "@shared/constants/date-time";
import { DEFAULT_PAGE_SIZE, TABLE_LOAD_DELAY } from "@shared/constants/utility";
import {
	formatLocalDateTime,
	getCurrentInstitution,
	getCurrentLocalDateTime,
	removeEmptyOrNullFromObject
} from "@shared/functions";
import { IFilterConfig, IFilterData } from "@shared/models/interfaces/computed/IFilter";
import {
	CheckUpPatientListViewModel,
	CheckUpPatientListV2ViewModel
} from "@shared/models/view/check-up-patient-list.view";
import { ITableColumn, ITableRowSelectionFormatter } from "@ui/tables/generic-table/model/generic-table.model";
import { catchError, finalize, of, startWith, Subject, switchMap, tap } from "rxjs";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";
import { CheckUpPatientListTypeEnum } from "@shared/enums/listing-tab-type.enum";
import { ActivatedRoute, Router } from "@angular/router";
import {
	ICheckUpCheckInFilter,
	ICheckUpPatientListFilter
} from "@shared/models/interfaces/filters/ICheckUpPatientListFilter";
import { CheckUpPatientListWrapperService } from "@shared/services/local-services/wrapper/check-up-patient-list-wrapper.service";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { ICommonFiltersV2 } from "@shared/models/interfaces/base/IFiltersV2";
import { checkupProjectSetupViewModel } from "@shared/models/view/checkup-project-setup.view";
import { PatientListHelper } from "./patient-list.helper";
import { OpdWrapperService } from "@shared/services/local-services/wrapper/opd-wrapper.service";
import { OpdStaffType } from "@shared/enums/opd-staff.type";
import { SapDepartmentViewModel } from "@shared/models/view/sap-employee-view";

@Component({
	selector: "app-patient-list",
	templateUrl: "./patient-list.component.html",
	styleUrl: "./patient-list.component.scss"
})
export class PatientListComponent extends BaseComponent implements OnInit, AfterViewInit {
	public triggerObs = false;
	public columns: ITableColumn<CheckUpPatientListViewModel>[];
	public data: CheckUpPatientListViewModel[];
	public isLoading: boolean;
	public totalItems: number = 0;
	public selectedRows: SelectionModel<CheckUpPatientListViewModel> = new SelectionModel<CheckUpPatientListViewModel>(
		true,
		[]
	);
	public filterDateControl = new FormControl<string | null>(null);
	public projectFormControl = new FormControl<number[] | null>(null);
	public departmentFormControl = new FormControl<string[] | null>(null);
	public filterConfig: Array<IFilterConfig> = [];
	public sessionFilterData: IFilterData;
	public status: CheckUpPatientListTypeEnum = CheckUpPatientListTypeEnum.PREPARED_CHECKLIST;
	public rowSelectionFormatter: ITableRowSelectionFormatter = {};

	public pageConfig: ICheckUpPatientListFilter = {
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE
	};
	public isMultipleCheckInLoading: boolean;

	private _triggerApply$: Subject<void> = new Subject();

	constructor(
		private _router: Router,
		private _breadcrumbV2: BreadcrumbV2Helper,
		private _translocoService: TranslocoService,
		private _activatedRoute: ActivatedRoute,
		private _utilityService: UtilityService,
		private _checkUpPatientListWrapperService: CheckUpPatientListWrapperService,
		private _patientListHelper: PatientListHelper,
		private _opdWrapperService: OpdWrapperService
	) {
		super();

		this.filterDateControl.valueChanges.pipe(this.pickUntil()).subscribe((date: any) => {
			delete this.pageConfig.date;
			if (!date) {
				this._triggerApply$.next();
			}

			if (date) {
				this.pageConfig.date = {
					type: "exact",
					date: formatLocalDateTime(date, DAYJS_DATE_FORMAT)
				};
				this._triggerApply$.next();
			}
		});
	}

	ngOnInit(): void {
		this.setTodayDate();
		this.setBreadcrumbV2();
		this.setRouteData();
		this.setFilterConfig();
	}

	ngAfterViewInit(): void {
		setTimeout(() => {
			this.setTableConfig();
			this.getCheckUpPatientList();
		}, TABLE_LOAD_DELAY);
	}

	get pageNumber(): number {
		return (this.pageConfig.page_no as number) || 1;
	}

	get isPreparedCheckList(): boolean {
		return this.status === CheckUpPatientListTypeEnum.PREPARED_CHECKLIST;
	}

	get isPreparedOrPending(): boolean {
		return (
			this.status === CheckUpPatientListTypeEnum.PREPARED_CHECKLIST ||
			this.status === CheckUpPatientListTypeEnum.PENDING
		);
	}

	private setRouteData() {
		this.status = this._activatedRoute.snapshot.data["listingType"];
		this.pageConfig.status = this.status;
	}

	public onPageReload() {
		this.triggerObs = !this.triggerObs;
	}

	private getCheckUpPatientList() {
		let apiCall = this._checkUpPatientListWrapperService.getPatientList(this.pageConfig);

		if (this.status !== CheckUpPatientListTypeEnum.PREPARED_CHECKLIST) {
			apiCall = this._checkUpPatientListWrapperService.getPatientListV2(this.pageConfig);
		}

		this._triggerApply$
			.pipe(
				this.pickUntil(),
				startWith(true),
				tap(() => {
					this.isLoading = true;
				}),
				switchMap(() =>
					apiCall.pipe(
						this.pickFirstOrUntil(),
						catchError(err => {
							if (err.error?.data) {
								this._utilityService.displayErrorSnackbarWithMessage(err.error?.data);
							} else {
								console.log(err);
							}

							return of({
								content: [],
								total_elements: 0
							});
						}),
						finalize(() => {
							this.isLoading = false;
						})
					)
				)
			)
			.subscribe({
				next: response => {
					this.selectedRows.clear();
					this.data = response.content ?? [];
					this.totalItems = response.total_elements ?? 0;

					if (this.status === CheckUpPatientListTypeEnum.PREPARED_CHECKLIST) {
						this.setRowSelectionFormatter();
						this.selectedRows.clear();
					}
				}
			});
	}

	private setRowSelectionFormatter() {
		this.rowSelectionFormatter = {
			disabled: (rowData: CheckUpPatientListViewModel) => {
				return !rowData.check_in_status;
			}
		};
	}

	private formatFilterParams(filterData: IFilterData) {
		this.pageConfig.search_in = filterData.groupSelectSearch1?.searchText
			? filterData.groupSelectSearch1?.selectedItemIds?.toString()
			: "";
		this.pageConfig.search_text = filterData.groupSelectSearch1?.searchText?.toString();

		if (Array.isArray(filterData.multipleCheckbox1) && filterData.multipleCheckbox1.length > 0) {
			this.pageConfig.sex = filterData.multipleCheckbox1 as number[];
		} else {
			delete this.pageConfig.sex;
		}

		if (Array.isArray(filterData.multipleCheckbox2) && filterData.multipleCheckbox2.length > 0) {
			this.pageConfig.check_in_status = filterData.multipleCheckbox2 as number[];
		} else {
			delete this.pageConfig.check_in_status;
		}

		if (Array.isArray(filterData.autocompleteInput1) && filterData.autocompleteInput1.length > 0) {
			this.pageConfig.medical_package_ids = filterData.autocompleteInput1 as number[];
		} else {
			delete this.pageConfig.medical_package_ids;
		}

		if (Array.isArray(filterData.autocompleteInput2) && filterData.autocompleteInput2.length > 0) {
			this.pageConfig.department_codes = filterData.autocompleteInput2 as string[];
		} else {
			delete this.pageConfig.department_codes;
		}

		if (filterData.rangeInput1?.MIN_VALUE != null && filterData.rangeInput1?.MAX_VALUE != null) {
			this.pageConfig.age = {
				value_from: String(filterData.rangeInput1.MIN_VALUE),
				value_to: String(filterData.rangeInput1.MAX_VALUE)
			};
		} else {
			delete this.pageConfig.age;
		}

		if (filterData.rangeInput2?.MIN_VALUE != null && filterData.rangeInput2?.MAX_VALUE != null) {
			this.pageConfig.c_level = {
				value_from: String(filterData.rangeInput2.MIN_VALUE),
				value_to: String(filterData.rangeInput2.MAX_VALUE)
			};
		} else {
			delete this.pageConfig.c_level;
		}

		return removeEmptyOrNullFromObject(this.pageConfig);
	}

	protected handleFilters(filterData: IFilterData) {
		this.handlePageOnFiltersChangeV2(this.pageConfig);
		this.formatFilterParams(filterData);
		this._triggerApply$.next();
	}

	protected sortChanged(data: Sort): void {
		this.setSortFieldsV2(this.pageConfig, data);
		this._triggerApply$.next();
	}

	protected pageChanged(data: PageEvent): void {
		this.setFilterPageV2(this.pageConfig, data);
		this._triggerApply$.next();
	}

	public handleRowsSelected(data: CheckUpPatientListViewModel[]) {
		this.selectedRows.clear();
		this.selectedRows.select(...data);
	}

	private setTodayDate() {
		this.filterDateControl.setValue(getCurrentLocalDateTime(DATE_PAYLOAD_FORMAT));
	}

	protected projectListApi = (filters: ICommonFiltersV2) => {
		if (filters.search_text) {
			filters.search_in = "projectName";
		} else {
			delete filters.search_in;
		}

		return this._checkUpPatientListWrapperService.getProjectListAutoComplete(filters);
	};

	protected projectSelectionChanges(selectedData: Array<AutoCompleteOption<checkupProjectSetupViewModel>>) {
		const selectedIds = selectedData.map(item => item.id);
		if (selectedIds.length > 0) {
			this.pageConfig.project_ids = selectedIds;
			this._triggerApply$.next();
		} else {
			delete this.pageConfig.project_ids;
		}
	}

	protected departmentListApi = (filters: ICommonFiltersV2) => {
		return this._patientListHelper.departmentListApi(filters);
	};

	protected departmentSelectionChanges(selectedData: Array<AutoCompleteOption<SapDepartmentViewModel>>) {
		const selectedIds = selectedData.map(item => item.id);
		if (selectedIds.length > 0) {
			this.pageConfig.department_codes = selectedIds;
			this._triggerApply$.next();
		} else {
			delete this.pageConfig.department_codes;
		}
	}

	public navigateToPatientData(data: CheckUpPatientListViewModel | CheckUpPatientListV2ViewModel) {
		const patientIdUlid = data.patient_uuid;
		const visitIdUlid = data.visit_uuid;

		if (!patientIdUlid && !visitIdUlid) {
			return;
		}

		this._router.navigate([`/check-up/patient-list/${patientIdUlid}`], {
			queryParams: { visitId: visitIdUlid }
		});
	}

	public patientCheckIn(data: CheckUpPatientListViewModel[] | CheckUpPatientListV2ViewModel[]) {
		if (data.length === 0) {
			return;
		}

		if (data.length > 1) {
			this.isMultipleCheckInLoading = true;
		} else {
			data[0].isPatientCheckIn = true;
		}

		const singleCheckInMsg = this._translocoService.translate(
			"single_check_in_msg",
			{ patient_name: data[0].patient_name },
			"checkUpPatientList"
		);
		const multipleCheckInMsg = this._translocoService.translate("multiple_check_in_msg", {}, "checkUpPatientList");

		if (this.status === CheckUpPatientListTypeEnum.PREPARED_CHECKLIST) {
			const checkInIds = data.map(item => item.pre_visit_id);

			const filters: ICheckUpCheckInFilter = {
				mso_id_ulid: getCurrentInstitution(),
				pre_visit_no_list: checkInIds
			};

			this._checkUpPatientListWrapperService
				.checkInPatients(filters)
				.pipe(
					this.pickFirstOrUntil(),
					finalize(() => {
						if (data.length > 1) {
							this.isMultipleCheckInLoading = false;
						} else {
							data[0].isPatientCheckIn = false;
						}
					})
				)
				.subscribe({
					next: () => {
						this._utilityService.showSnackBarCloseLabel(data.length > 1 ? multipleCheckInMsg : singleCheckInMsg);
						this._triggerApply$.next();
					},
					error: err => {
						return this._utilityService.displayErrorSnackbarWithMessage(err.error.data);
					}
				});
		}

		if (this.status === CheckUpPatientListTypeEnum.PENDING) {
			const visitId = (data[0] as CheckUpPatientListV2ViewModel).visit_uuid;

			this._opdWrapperService
				.patientCheckInn(visitId, OpdStaffType.NURSE)
				.pipe(
					this.pickFirstOrUntil(),
					finalize(() => {
						data[0].isPatientCheckIn = false;
					})
				)
				.subscribe({
					next: () => {
						this._utilityService.showSnackBarCloseLabel(singleCheckInMsg);
						this._triggerApply$.next();
					},
					error: err => this._utilityService.displayErrorSnackbar(err)
				});
		}
	}

	private setFilterConfig() {
		this.filterConfig = this._patientListHelper.getPageFilterCompactConfig(this.status);
	}

	private setTableConfig() {
		this.columns = this._patientListHelper.getTableColumnHeaders(this.status);
	}

	private setBreadcrumbV2(): void {
		this._breadcrumbV2.setBreadcrumbV2({
			headerTitle: this._translocoService.selectTranslate("patient_list", {}, "breadcrumb"),
			items: [
				{
					label: this._translocoService.selectTranslate("check_up", {}, "breadcrumb"),
					url: "/check-up"
				},
				{
					label: this._translocoService.selectTranslate("patient_list", {}, "breadcrumb"),
					url: "/check-up/patient-list"
				}
			]
		});
	}
}
