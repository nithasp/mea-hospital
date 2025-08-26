import { AfterViewInit, ChangeDetectionStrategy, ChangeDetectorRef, Component, OnInit } from "@angular/core";
import { ErrorHandlerEnum } from "@shared/enums/error-handler.enum";
import { getDefaultErrorHandlerConfig, removeEmptyOrNullFromObject } from "@shared/functions";
import { IFilterConfig, IFilterData } from "@shared/models/interfaces/computed/IFilter";
import { ReturnMedicationHelper } from "./return-medication.helper";
import { catchError, filter, finalize, of, startWith, Subject, switchMap, tap } from "rxjs";
import { BaseComponent } from "@shared/components/base/base.component";
import { DEFAULT_DIALOG_WIDTH, DEFAULT_PAGE_SIZE, MODAL_WIDTH_SM, TABLE_LOAD_DELAY } from "@shared/constants/utility";
import { TranslocoService } from "@jsverse/transloco";
import { IpdPatientWorkListReturnMedicationWrapperService } from "@shared/services/local-services/wrapper/ipd-worklist-return-medication-wrapper.service";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { PageEvent } from "@angular/material/paginator";
import { MatDialog } from "@angular/material/dialog";
import {
	LanguagePrintModelComponent,
	LanguagePrintModelComponentInput
} from "@shared/components/feature/language-print-model/language-print-model.component";
import { ITableColumn } from "@ui/tables/generic-table/model/generic-table.model";
import {
	IIpdWorkListReturnMedicationView,
	IpdWorkListReturnMedicationViewModel
} from "@shared/models/view/ipd-work-list-return-medication.view";
import { StatusEnum } from "@ui/shared-resources/enum/status.enum";
import { ReturnMedicationStatusEnum } from "@shared/enums/return-medication-status.enum";
import { ReturnMedicineDialogComponent, ReturnMedicineDialogInput } from "./return-medicinces-dialog";
import { IIpdWorkListReturnedMedicationView } from "@shared/models/view/ipd-work-list-returned-medication.view";
import { AuthenticationService } from "@shared/services/global-services/http/authentication.service";
import { IReturnMedicationFilters } from "@shared/models/interfaces/filters/IReturnedMedicationFilters";
import { IPDRequestStateService } from "@shared/services/local-services/state/ipd-request-state.service";

@Component({
	selector: "app-return-medication",
	templateUrl: "./return-medication.component.html",
	styleUrls: ["./return-medication.component.scss"],
	changeDetection: ChangeDetectionStrategy.OnPush
})
export class ReturnMedicationComponent extends BaseComponent implements OnInit, AfterViewInit {
	protected returnMedicationList: Array<any> = [];
	protected columns: Array<ITableColumn<IIpdWorkListReturnMedicationView>> = [];
	protected subReturnMedicationColumns: Array<ITableColumn<IIpdWorkListReturnedMedicationView>> = [];
	protected filterConfigSearch: Array<IFilterConfig> = [];
	protected isLoading: boolean = true;
	protected totalItems: number = 0;

	protected readonly errorHandlerConfig = getDefaultErrorHandlerConfig(
		ErrorHandlerEnum.IPD_PATIENT_WORK_LIST_RETURN_MEDICATION
	);
	protected readonly statusColor: Map<string, StatusEnum> = new Map(
		Object.entries({
			[ReturnMedicationStatusEnum.PENDING]: StatusEnum.danger,
			[ReturnMedicationStatusEnum.RETURNED]: StatusEnum.success,
			[ReturnMedicationStatusEnum.REJECT]: StatusEnum.error,
			[ReturnMedicationStatusEnum.CANCELLED]: StatusEnum.red
		})
	);
	protected readonly ReturnMedicationStatusEnum = ReturnMedicationStatusEnum;

	private _pageConfig: IReturnMedicationFilters = {
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE,
		admission_id: this._ipdRequestStateService.currentIPDAdmission?.id,
		visit_uuid: this._ipdRequestStateService.currentIPDAdmission?.ipd_visit_uuid
	};
	private _triggerSearch$: Subject<void> = new Subject();
  public isViewOnly: boolean = false;

	constructor(
		private _matDialog: MatDialog,
		private _returnMedicationHelper: ReturnMedicationHelper,
		private _ipdWorkListReturnMedicationWrapperService: IpdPatientWorkListReturnMedicationWrapperService,
		private _cdr: ChangeDetectorRef,
		private _translocoService: TranslocoService,
		private _utilityService: UtilityService,
		private _authenticationService: AuthenticationService,
		private _ipdRequestStateService: IPDRequestStateService
	) {
		super();
	}

	ngOnInit(): void {
    this._ipdRequestStateService._currentIPDAdmission$.pipe(this.pickUntil()).subscribe(res => {
			if (res?.is_discharged) this.isViewOnly = true;
		});
		this._setFilterConfigSearch();
	}

	ngAfterViewInit(): void {
		setTimeout(() => {
			this._setTableConfig();
			this._subscribeMedicationDispensedList();
		}, TABLE_LOAD_DELAY);
	}

	get pageNumber(): number {
		return (this._pageConfig.page_no as number) || 1;
	}

	protected onPageReload(): void {
		this._triggerSearch$.next();
	}

	protected pageChanged(data: PageEvent): void {
		this.setFilterPageV2(this._pageConfig, data);
		this._triggerSearch$.next();
	}

	protected returnedTablePageChanged(data: PageEvent, rowData: IIpdWorkListReturnMedicationView): void {
		// const pageConfig = deepClone(rowData.triggerSearch$.value);
		// this.setFilterPageV2(pageConfig, data);
		// rowData.triggerSearch$.next(pageConfig);
	}

	protected handleFiltersSearch(filterData: IFilterData): void {
		this.handlePageOnFiltersChangeV2(this._pageConfig);
		this._formatFilterParams(filterData);
		this._triggerSearch$.next();
	}

	protected pageFilterReset(event: any): void {
		this._pageConfig = {
			page_no: 1,
			page_size: DEFAULT_PAGE_SIZE,
			admission_id: this._ipdRequestStateService.currentIPDAdmission?.id,
			visit_uuid: this._ipdRequestStateService.currentIPDAdmission?.ipd_visit_uuid
		};
	}

	protected onReturnMedicine(
		orderedMedicineData: IIpdWorkListReturnMedicationView,
		returnedMedicineData: IIpdWorkListReturnedMedicationView | undefined = undefined
	): void {
		this._matDialog
			.open<ReturnMedicineDialogComponent, ReturnMedicineDialogInput, void>(ReturnMedicineDialogComponent, {
				autoFocus: false,
				width: DEFAULT_DIALOG_WIDTH,
				data: {
					id: returnedMedicineData?.returnedMedicinesId!,
					orderNo: orderedMedicineData.orderNo! as any,
					type: orderedMedicineData.orderType!,
					medicationName: orderedMedicineData.medicationName!,
					dispensedQuantity:
						returnedMedicineData?.dispensed ?? (orderedMedicineData.dispensed ?? 0) - orderedMedicineData.returned,
					notCompletedCount: orderedMedicineData.notCompletedCount,
					unit: orderedMedicineData.medicationUnit!,
					batchNo: returnedMedicineData?.batchNo ?? orderedMedicineData.batchNo!,
					outlet: returnedMedicineData?.outlet ?? orderedMedicineData.outlet!,
					orderItemId: orderedMedicineData.orderItemId! as any,
					returnBy: `${this._authenticationService.currentUser.firstName} ${this._authenticationService.currentUser.lastName}`,
					drugId: orderedMedicineData.itemId!,
					returned: returnedMedicineData?.returned,
					returnNotes: returnedMedicineData?.returnNotes
				}
			})
			.afterClosed()
			.pipe(filter(Boolean))
			.subscribe(() => {
				this._triggerSearch$.next();
			});
	}

	protected cancelReturnMedicine(
		orderedMedicineData: IIpdWorkListReturnMedicationView,
		returnedMedicineData: IIpdWorkListReturnedMedicationView | undefined = undefined
	): void {
		// this._matDialog
		// 	.open<CancelOrderComponent, any, string>(CancelOrderComponent, {
		// 		autoFocus: false,
		// 		width: DIALOG_WIDTH
		// 	})
		// 	.afterClosed()
		of(true)
			.pipe(
				filter(Boolean),
				switchMap(res => {
					return this._ipdWorkListReturnMedicationWrapperService.cancelReturnMedicine(
						"",
						returnedMedicineData?.returnedMedicinesId!
					);
				}),
				this.pickFirstOrUntil()
			)
			.subscribe({
				next: res => {
					const message = this._translocoService.translate("return_medicine_cancel_successfully", {}, "ipd");
					this._utilityService.showSnackBarCloseLabel(message);
					this._triggerSearch$.next();
				},
				error: err => {
					this._utilityService.displayErrorSnackbarWithMessage(err.error.data);
				}
			});
	}

	protected openPrintReturnMedication(): void {
		this._matDialog
			.open<LanguagePrintModelComponent, LanguagePrintModelComponentInput, void>(LanguagePrintModelComponent, {
				autoFocus: false,
				width: MODAL_WIDTH_SM,
				data: {
					fetchApi: (filters: { id: number; language: number; languageName: string }) => {
						return this._ipdWorkListReturnMedicationWrapperService.printReturnMedication(71);
					},
					filters: {
						id: 0
					}
				}
			})
			.afterClosed()
      .pipe(this.pickFirstOrUntil())
			.subscribe(() => {});
	}

	protected onExpansionChange(data: {
		column: ITableColumn<IIpdWorkListReturnMedicationView>;
		data: IpdWorkListReturnMedicationViewModel;
		expanded: boolean;
		index: number;
	}): void {
		data.data.isViewed = true;
	}

	private _setFilterConfigSearch(): void {
		this.filterConfigSearch = this._returnMedicationHelper.getFilterConfigSearch();
	}

	private _formatFilterParams(filterData: IFilterData): void {
		this._pageConfig.search_in = filterData.groupSelectSearch1?.searchText
			? filterData.groupSelectSearch1?.selectedItemIds?.toString()
			: "";
		this._pageConfig.search_text = filterData.groupSelectSearch1?.searchText?.toString();

		return removeEmptyOrNullFromObject(this._pageConfig);
	}

	private _setTableConfig(): void {
		this.columns = this._returnMedicationHelper.getTableColumnHeaders();
		this.subReturnMedicationColumns = this._returnMedicationHelper.getSubReturnMedicationTableColumnHeaders();
	}

	private _subscribeMedicationDispensedList(): void {
		this._triggerSearch$
			.pipe(
				startWith(true),
				this.pickUntil(),
				tap(() => {
					this.isLoading = true;
				}),
				switchMap(() =>
					this._ipdWorkListReturnMedicationWrapperService.getReturnMedicationList(this._pageConfig).pipe(
						this.pickFirstOrUntil(),
						catchError(err => {
							if (err.error?.data) {
								this._utilityService.displayErrorSnackbarWithMessage(err.error?.data);
							}

							return of({
								content: [] as Array<any>,
								total_elements: 0
							});
						}),
						finalize(() => {
							this.isLoading = false;
							this._cdr.markForCheck();
						})
					)
				)
			)
			.subscribe({
				next: response => {
					this.returnMedicationList = response.content ?? [];
					this.totalItems = response.total_elements ?? 0;
				},
				error: err => {
					return this._utilityService.displayErrorSnackbarWithMessage(err.error.data);
				}
			});
	}
}
