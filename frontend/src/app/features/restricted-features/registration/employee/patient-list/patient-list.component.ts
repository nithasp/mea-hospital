import { CommonModule } from "@angular/common";
import {
	AfterViewInit,
	ChangeDetectionStrategy,
	ChangeDetectorRef,
	Component,
	OnInit,
	signal,
	WritableSignal
} from "@angular/core";
import { TranslocoModule, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { ErrorHandlerComponent } from "@shared/components/wrapper/error-handler/error-handler.component";
import { PageFiltersCompactComponent } from "@shared/components/wrapper/page-filters-compact/page-filters-compact.component";
import { ErrorHandlerEnum } from "@shared/enums/error-handler.enum";
import {
	getDefaultErrorHandlerConfig,
	hasFilterDataInSessionStorage,
	removeEmptyOrNullFromObject
} from "@shared/functions";
import { IFilterConfig, IFilterData } from "@shared/models/interfaces/computed/IFilter";
import { ButtonComponent } from "@ui/button/button.component";
import { IconComponent } from "@ui/icon/icon.component";
import { GenericTableModule } from "@ui/tables/generic-table/generic-table.module";
import { finalize, Observable, startWith, Subject, switchMap, tap, timer } from "rxjs";
import { PatientListHelper } from "./patient-list-helper";
import { DEFAULT_PAGE_SIZE, TABLE_LOAD_DELAY } from "@shared/constants/utility";
import { BreadcrumbV2Helper } from "@shared/components/wrapper/breadcrumb-v2/breadcrumb-v2.helper";
import { MAIN_MENU_ROUTES, SUB_MENU_ROUTES } from "@shared/constants/menu-routes";
import { ListingTileEnum } from "@shared/enums/listing-tile.enum";
import { CardComponent } from "@ui/cards/card/card.component";
import { ITableColumn } from "@ui/tables/generic-table/model/generic-table.model";
import { Sort } from "@angular/material/sort";
import { PageEvent } from "@angular/material/paginator";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { RegistrationEmployeeWrapperService } from "@shared/services/local-services/wrapper/registration-employee-wrapper.service";
import { FiltersComboComponent } from "@shared/components/wrapper/filters-combo/filters-combo.component";
import { IFiltersComboConfig } from "@shared/models/interfaces/computed/IFiltersCombo";
import { RegistrationEmployeeViewModel } from "@shared/models/view/registration-employee.view";
import { ActivatedRoute, Router } from "@angular/router";

@Component({
	selector: "app-patient-list",
	templateUrl: "./patient-list.component.html",
	styleUrls: ["./patient-list.component.scss"],
	standalone: true,
	imports: [
		CommonModule,
		TranslocoModule,
		GenericTableModule,
		ErrorHandlerComponent,
		PageFiltersCompactComponent,
		CardComponent,
		ButtonComponent,
		IconComponent,
		FiltersComboComponent
	],
	providers: [PatientListHelper],
	changeDetection: ChangeDetectionStrategy.OnPush
})
export class PatientListComponent extends BaseComponent implements OnInit, AfterViewInit {
	protected filterConfig: WritableSignal<Array<IFilterConfig>> = signal([]);
	protected isLoading: WritableSignal<boolean> = signal(true);
	protected columns: WritableSignal<Array<ITableColumn<RegistrationEmployeeViewModel>>> = signal([]);
	protected isFilterEmpty: WritableSignal<boolean> = signal(false);
	protected sessionFilterData: WritableSignal<IFilterData | null> = signal(null);
	protected totalItems: WritableSignal<number> = signal(0);
	protected patientList: WritableSignal<RegistrationEmployeeViewModel[]> = signal([]);
	protected filtersComboList$: Observable<IFiltersComboConfig[]> = timer(0).pipe(
		switchMap(() => this._patientListHelper.getComboFilter(this._cdr))
	);

	protected readonly errorHandlerConfig = getDefaultErrorHandlerConfig(ErrorHandlerEnum.REGISTRATION_EMPLOYEE_LIST);
	protected readonly ListingTileEnum = ListingTileEnum;

	private _triggerSearch$: Subject<void> = new Subject();
	private _pageConfig: any = {
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE,
		search_in: "employee_id,first_name,last_name,reference_code"
	};

	constructor(
		private _translocoService: TranslocoService,
		private _utilityService: UtilityService,
		private _patientListHelper: PatientListHelper,
		private _registrationEmployeeWrapperService: RegistrationEmployeeWrapperService,
		private _breadcrumpV2: BreadcrumbV2Helper,
		private _cdr: ChangeDetectorRef,
		private _router: Router,
		private _activatedRoute: ActivatedRoute
	) {
		super();
	}

	ngOnInit() {
		this.setDefaultPageV2(this._pageConfig);
		this._setFilterConfig();
		this._setBreadcrumbV2();
		this._checkForPreviousFilters();
	}

	ngAfterViewInit() {
		setTimeout(() => {
			this._setTableConfig();
			this._subscribePatientList();
		}, TABLE_LOAD_DELAY);
	}

	get pageNumber(): number {
		return (this._pageConfig.page_no as number) || 1;
	}

	protected pageChanged(data: PageEvent): void {
		this.setFilterPageV2(this._pageConfig, data);
		this._triggerSearch$.next();
	}

	protected sortChanged(data: Sort): void {
		this.setSortFieldsV2(this._pageConfig, data);
		this._triggerSearch$.next();
	}

	protected onPageReload(): void {
		this._triggerSearch$.next();
	}

	protected handleFilters(filterData: IFilterData): void {
		this.handlePageOnFiltersChangeV2(this._pageConfig);
		this._formatFilterParams(filterData);
		this._triggerSearch$.next();
	}

	protected handleComboFilters(filtersData: {
		division: number | null;
		employeePosition: string[] | null;
		section: string[] | null;
	}): void {
		this._pageConfig.division_code = filtersData.division ?? undefined;
		this._pageConfig.section_code = (filtersData.section ?? []).length ? filtersData.section?.join() : undefined;
		this._pageConfig.position_code = (filtersData.employeePosition ?? []).length
			? filtersData.employeePosition?.join()
			: undefined;
		this._pageConfig.page_no = 1;

		removeEmptyOrNullFromObject(this._pageConfig);

		this._triggerSearch$.next();
	}

	protected handleIsFilterEmpty(data: boolean): void {
		this.isFilterEmpty.set(data);
	}

	protected navigateToPatientDetail(employeeId: string): void {
		this._router.navigate([`../${employeeId}`], {
			relativeTo: this._activatedRoute
		});
	}

	private _setTableConfig() {
		this.columns.set(this._patientListHelper.getTableColumnHeaders());
	}

	private _subscribePatientList(): void {
		this._triggerSearch$
			.pipe(
				startWith(true),
				tap(() => {
					this.isLoading.set(true);
				}),
				switchMap(() =>
					this._registrationEmployeeWrapperService.getPatientList(this._pageConfig).pipe(
						this.pickFirstOrUntil(),
						finalize(() => {
							this.isLoading.set(false);
						})
					)
				),
				this.pickUntil()
			)
			.subscribe({
				next: response => {
					this.patientList.set(response.content ?? []);
					this.totalItems.set(response.total_elements ?? 0);
				},
				error: err => {
					this._utilityService.displayErrorSnackbarWithMessage(err.error?.data);
				}
			});
	}

	private _setFilterConfig(): void {
		this.filterConfig.set(this._patientListHelper.getPageFilterCompactConfig());
	}

	private _formatFilterParams(filterData: IFilterData): void {
		this._pageConfig.search_in = filterData.groupSelectSearch1?.searchText
			? filterData.groupSelectSearch1?.selectedItemIds?.toString()
			: "";
		this._pageConfig.search_text = filterData.groupSelectSearch1?.searchText?.toString();

		removeEmptyOrNullFromObject(this._pageConfig);
	}

	private _setBreadcrumbV2(): void {
		this._breadcrumpV2.setBreadcrumbV2({
			headerTitle: this._translocoService.selectTranslate("registration", {}, "registration"),
			items: [
				{
					label: this._translocoService.selectTranslate("registration", {}, "registration"),
					url: `/${MAIN_MENU_ROUTES.registration}`
				},
				{
					label: this._translocoService.selectTranslate("employee_list", {}, "registration"),
					url: `/${MAIN_MENU_ROUTES.registration}/${SUB_MENU_ROUTES.invoiceManagement}`
				}
			]
		});
	}

	private _checkForPreviousFilters(): void {
		const filterData = hasFilterDataInSessionStorage(ListingTileEnum.EMPLOYEE_LIST);
		if (filterData && filterData.data) {
			this.sessionFilterData.set(filterData.data);
			this.isFilterEmpty.set(filterData.isFilterEmpty);
		}
	}
}
