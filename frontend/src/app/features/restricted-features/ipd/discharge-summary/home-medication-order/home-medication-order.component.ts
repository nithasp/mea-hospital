import { AfterViewInit, ChangeDetectionStrategy, ChangeDetectorRef, Component, OnInit } from "@angular/core";
import { HomeMedicationOrderHelper } from "./home-medication-order.helper";
import { DEFAULT_PAGE_SIZE, TABLE_LOAD_DELAY } from "@shared/constants/utility";
import { BaseComponent } from "@shared/components/base/base.component";
import { catchError, finalize, map, Observable, of, Subject, switchMap, tap } from "rxjs";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { IpdDischargeSummaryWrapperService } from "@shared/services/local-services/wrapper/ipd-discharge-summary-wrapper.service";
import { PageEvent } from "@angular/material/paginator";
import { IPlacedOrderSheetFilter } from "@shared/models/interfaces/filters/IPatientOrderFilter";
import { PatientOrderViewModel } from "@shared/models/view/patient-order.view";
import { IPDRequestStateService } from "@shared/services/local-services/state/ipd-request-state.service";
import { getDefaultErrorHandlerConfig } from "@shared/functions";
import { ErrorHandlerEnum } from "@shared/enums/error-handler.enum";
import { ITableColumn } from "@ui/tables/generic-table/model/generic-table.model";
import { TranslationLanguageEnum } from "@shared/enums/translation-language.enum";
import { TranslocoService } from "@jsverse/transloco";
import { ORRequestStatusEnum } from "@shared/enums/or-request.enum";
import { OR_STATUS_CLASS } from "@shared/constants/or-request-status";
import { SharedWrapperService } from "@shared/services/global-services/wrapper/shared-wrapper.service";
import { EnumTypesApiEnum } from "@shared/enums/enum-types-api.enum";
import { IPDWorkListOrderType } from "@shared/enums/ipd-worklist.enum";
import { OPDPharmacyStatusEnum } from "@shared/enums/phamracy-opd.enum";

@Component({
	selector: "app-home-medication-order",
	templateUrl: "./home-medication-order.component.html",
	styleUrls: ["./home-medication-order.component.scss"],
	providers: [HomeMedicationOrderHelper],
	changeDetection: ChangeDetectionStrategy.OnPush
})
export class HomeMedicationOrderComponent extends BaseComponent implements OnInit, AfterViewInit {
	protected homeMedicationList: Array<PatientOrderViewModel["medication"][0]>;
	protected columns: Array<ITableColumn<PatientOrderViewModel["medication"][0]>> = [];
	protected totalItems: number = 0;
	protected isLoading: boolean = true;
	protected activeLanguage$: Observable<TranslationLanguageEnum> = this._translocoService.langChanges$.pipe(
		this.pickUntil(),
		map(res => res as TranslationLanguageEnum)
	);

	protected readonly TranslationLanguageEnum = TranslationLanguageEnum;
	protected readonly errorHandlerConfig = getDefaultErrorHandlerConfig(
		ErrorHandlerEnum.IPD_DISCHARGE_SUMMARY_HOME_MEDICATION_LIST
	);
	protected readonly OPDPharmacyStatusEnum = OPDPharmacyStatusEnum;
	protected readonly orStatusClass = OR_STATUS_CLASS;

	private _triggerSearch$: Subject<void> = new Subject();

	private _pageConfig: Partial<IPlacedOrderSheetFilter> = {
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE,
		admission_number: this._ipdRequestStateService.currentIPDAdmission?.id
	};

	constructor(
		private _ipdRequestStateService: IPDRequestStateService,
		private _ipdDischargeSummaryWrapperService: IpdDischargeSummaryWrapperService,
		private _homeMedicationOrderHelper: HomeMedicationOrderHelper,
		private _utilityService: UtilityService,
		private _cdr: ChangeDetectorRef,
		private _translocoService: TranslocoService,
		private _sharedWrapperService: SharedWrapperService
	) {
		super();
	}

	ngOnInit() {}

	ngAfterViewInit(): void {
		setTimeout(() => {
			this._setTableConfig();
			this._subscribeAppointmentScheduledList();
			this._getEnumData();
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
		// this._triggerSearch$.next();
	}

	private _setTableConfig(): void {
		this.columns = this._homeMedicationOrderHelper.getTableColumnHeaders();
	}

	private _subscribeAppointmentScheduledList(): void {
		this._triggerSearch$
			.pipe(
				this.pickUntil(),
				tap(() => {
					this.isLoading = true;
				}),
				switchMap(() =>
					this._ipdDischargeSummaryWrapperService.getHomeMedicationList(this._pageConfig).pipe(
						this.pickFirstOrUntil(),
						catchError(err => {
							if (err.error?.data) {
								this._utilityService.displayErrorSnackbarWithMessage(err.error?.data);
							} else {
								console.log(err);
							}

							return of({
								content: [] as Array<PatientOrderViewModel["medication"][0]>,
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
					this.homeMedicationList = response.content ?? [];
					this.totalItems = response.total_elements ?? 0;
				}
			});
	}

	private _getEnumData(): void {
		this._sharedWrapperService
			.getEnumType({ enum_type: EnumTypesApiEnum.ORDER_TYPE })
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: res => {
					this._pageConfig.order_type =
						res.find(element => element.value === IPDWorkListOrderType.HOMEMED)?.id ?? undefined;

					this._triggerSearch$.next();
				}
			});
	}
}
