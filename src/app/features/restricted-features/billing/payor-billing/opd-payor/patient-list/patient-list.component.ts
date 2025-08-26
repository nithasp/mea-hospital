import { SelectionModel } from "@angular/cdk/collections";
import { AfterViewInit, Component, OnInit } from "@angular/core";
import { FormControl } from "@angular/forms";
import { MatDialog } from "@angular/material/dialog";
import { PageEvent } from "@angular/material/paginator";
import { Sort } from "@angular/material/sort";
import { ActivatedRoute, Router } from "@angular/router";
import { TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { BreadcrumbV2Helper } from "@shared/components/wrapper/breadcrumb-v2/breadcrumb-v2.helper";
import { DeleteDialogWrapperComponent } from "@shared/components/wrapper/delete-dialog-wrapper/delete-dialog-wrapper.component";
import { DAYJS_DATE_FORMAT_SLASH } from "@shared/constants/date-time";
import { DEFAULT_PAGE_SIZE, TABLE_LOAD_DELAY } from "@shared/constants/utility";
import { PayorBillingOpdListTypeEnum } from "@shared/enums/listing-tab-type.enum";
import { MasterDataEnum } from "@shared/enums/master-data.enum";
import { MsoTypeEnum } from "@shared/enums/mso-type.enum";
import { formatLocalDateTime, getTranslatedText } from "@shared/functions";
import { ICommonFilters } from "@shared/models/interfaces/base/IFilters";
import { IPayorBillingPatientFilter } from "@shared/models/interfaces/filters/IPayorBilling";
import { OPDBillingPatientViewModel } from "@shared/models/view/opd-billing.view";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { MasterDataService } from "@shared/services/global-services/http/master-data.service";
import { BillingDataWrapperService } from "@shared/services/local-services/wrapper/billing-data-wrapper.service";
import { HospitalWrapperService } from "@shared/services/local-services/wrapper/hospital-wrapper.service";
import { ITableColumn } from "@ui/tables/generic-table/model/generic-table.model";
import { catchError, EMPTY, finalize, of, Subject, switchMap, tap } from "rxjs";

@Component({
	selector: "app-patient-list",
	templateUrl: "./patient-list.component.html",
	styleUrl: "./patient-list.component.scss"
})
export class PatientListComponent extends BaseComponent implements OnInit, AfterViewInit {
	public triggerObs = false;
	public columns: ITableColumn<OPDBillingPatientViewModel>[];
	public payorBillingPatientData: OPDBillingPatientViewModel[];
	public selectedRows: SelectionModel<OPDBillingPatientViewModel> = new SelectionModel<OPDBillingPatientViewModel>(
		true,
		[]
	);
	public totalItems: number = 0;
	public isLoading: boolean;
	public filterDateRangeFormControl = new FormControl<{ begin: string; end: string } | null>(null);
	public hospitalFormControl = new FormControl<string[] | null>(null);
	public payorPlanFormControl = new FormControl<number[] | null>(null);
	public payorBillStatus: PayorBillingOpdListTypeEnum = PayorBillingOpdListTypeEnum.ONGOING;
	public transferBillType: "all" | "selected";
	public isFilterEmpty: boolean = true;
	public msoTypes: string[] = [];
	public isHospitalReset: boolean = false;

	public pageConfig: IPayorBillingPatientFilter = {
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE,
		is_payor: 1
	};

	private _triggerApply$: Subject<void> = new Subject();

	constructor(
		private _breadcrumbV2: BreadcrumbV2Helper,
		private _translocoService: TranslocoService,
		private _utilityService: UtilityService,
		private _billingDataWrapperService: BillingDataWrapperService,
		private _hospitalWrapperService: HospitalWrapperService,
		private _masterDataService: MasterDataService,
		private activatedRoute: ActivatedRoute,
		private translocoService: TranslocoService,
		private matDialog: MatDialog,
		private router: Router
	) {
		super();
	}

	ngOnInit(): void {
		this.setBreadcrumbV2();
		this.setRouteData();
		this.getMsoTypes();
	}

	ngAfterViewInit() {
		setTimeout(() => {
			this.setTableConfig();
			this.payorOpdBillingPatientList();
		}, TABLE_LOAD_DELAY);
	}

	get pageNumber(): number {
		return (this.pageConfig.page_no as number) || 1;
	}

	get isFilterApplied(): boolean {
		return !!this.filterDateRangeFormControl.value;
	}

	private getMsoTypes() {
		this._masterDataService
			.getMasterTypes(MasterDataEnum.MSO_TYPES)
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: response => {
					const validMsoTypes = [MsoTypeEnum.HOSPITAL, MsoTypeEnum.CLINIC];

					this.msoTypes = response.items
						.filter(item => validMsoTypes.includes(item.label as MsoTypeEnum))
						.map(item => String(item.idInt));
					this.isHospitalReset = true;
				}
			});
	}

	public handleApply() {
		if (!this.isFilterApplied) return;

		const { begin, end } = this.filterDateRangeFormControl.value || {};

		if (begin && end) {
			this.pageConfig.date_from = formatLocalDateTime(begin, DAYJS_DATE_FORMAT_SLASH);
			this.pageConfig.date_to = formatLocalDateTime(end, DAYJS_DATE_FORMAT_SLASH);
		} else {
			delete this.pageConfig.date_from;
			delete this.pageConfig.date_to;
		}

		if (this.hospitalFormControl.value) {
			this.pageConfig.hospital = this.hospitalFormControl.value;
		} else {
			delete this.pageConfig.hospital;
		}

		if (this.payorPlanFormControl.value) {
			this.pageConfig.plan_ids = this.payorPlanFormControl.value;
		} else {
			delete this.pageConfig.plan_ids;
		}

		this._triggerApply$.next();
	}

	private setRouteData() {
		this.payorBillStatus = this.activatedRoute.snapshot.data["listingType"];
		this.pageConfig.status = this.payorBillStatus;
	}

	private payorOpdBillingPatientList() {
		this._triggerApply$
			.pipe(
				this.pickUntil(),
				tap(() => {
					this.isLoading = true;
				}),
				switchMap(() =>
					this._billingDataWrapperService.getPayorPatientList(this.pageConfig).pipe(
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
					this.payorBillingPatientData = response.content ?? [];
					this.totalItems = response.total_elements ?? 0;
					this.isFilterEmpty = false;
				}
			});
	}

	public billTransfer(type: "all" | "selected") {
		const hasSelfPay =
			type === "all"
				? this.payorBillingPatientData.some(row => row.self_pay === true)
				: this.selectedRows.selected.some(row => row.self_pay === true);

		if (hasSelfPay) {
			this.matDialog
				.open(DeleteDialogWrapperComponent, {
					autoFocus: false,
					width: "400px",
					data: {
						description: this.translocoService.selectTranslate("all_bills", {}, "billing"),
						title: this.translocoService.selectTranslate("do_you_want_to_proceed", {}, "billing"),
						icon: "warning-rounded",
						iconStatus: "danger",
						confirmText: "confirm",
						confirmColorBtn: "primaryDark",
						cancelConfig: {
							cancelColorbtn: "neutral",
							cancelText: "dismiss"
						},
						confirmIcon: "check",
						deleteActionCallback: () => this.handleTransferBill(type)
					}
				})
				.afterClosed()
				.pipe(this.pickFirstOrUntil())
				.subscribe({
					next: (response: boolean) => {}
				});
		} else {
			this.handleTransferBill(type);
		}
	}

	private handleTransferBill(type: "all" | "selected") {
		this.transferBillType = type;

		if (this.transferBillType === "all") {
			this.isLoading = true;
			this._billingDataWrapperService
				.transferAllBill(this.pageConfig)
				.pipe(
					this.pickFirstOrUntil(),
					finalize(() => {
						this.isLoading = false;
					})
				)
				.subscribe({
					next: () => {
						this._translocoService
							.selectTranslate("transfer_bill_successful", { count: this.totalItems }, "billing")
							.subscribe(successMsg => {
								this._utilityService.showSnackBarCloseLabel(successMsg);
							});

						this.matDialog.closeAll();
						this._triggerApply$.next();
					},
					error: err => {
						this._utilityService.displayErrorSnackbarWithMessage(err?.error?.data);
					}
				});
		}

		if (this.transferBillType === "selected") {
			this.isLoading = true;

			const filters = { visit_uuid: this.selectedRows.selected.map(row => row.visitid_ulid) };

			this._billingDataWrapperService
				.transferBill(filters)
				.pipe(
					this.pickFirstOrUntil(),
					finalize(() => {
						this.isLoading = false;
					})
				)
				.subscribe({
					next: () => {
						this._translocoService
							.selectTranslate("transfer_bill_successful", { count: this.selectedRows.selected.length }, "billing")
							.subscribe(successMsg => {
								this._utilityService.showSnackBarCloseLabel(successMsg);
							});

						this.matDialog.closeAll();
						this._triggerApply$.next();
					},
					error: err => {
						this._utilityService.displayErrorSnackbarWithMessage(err?.error?.data);
					}
				});
		}
	}

	protected sortChanged(data: Sort): void {
		this.setSortFieldsV2(this.pageConfig, data);
		this._triggerApply$.next();
	}

	protected pageChanged(data: PageEvent): void {
		this.setFilterPageV2(this.pageConfig, data);
		this._triggerApply$.next();
	}

	public handleRowsSelected(data: OPDBillingPatientViewModel[]) {
		this.selectedRows.clear();
		this.selectedRows.select(...data);
	}

	public onPageReload() {
		this.triggerObs = !this.triggerObs;
	}

	protected payorPlanListApi = (filter: any) => {
		filter.search_in = "plan_code,plan_name";
		filter.is_payor = true;

		return this._billingDataWrapperService.getPayorPlanList(filter);
	};

	protected hospitalListApi = (filter: ICommonFilters) => {
		if (!this.msoTypes.length) return EMPTY;

		filter.q = filter.q || {};
		filter.q.filters = filter.q.filters || {};
		filter.q.filters.msoTypes = this.msoTypes;

		return this._hospitalWrapperService.getBothHospitalsAndClinicForAutoCompleteDropdown(filter);
	};

	private setTableConfig() {
		this.columns = [
			{
				columnLabel: this._translocoService.selectTranslate("patient_id", {}, "billing"),
				valueFieldPath: ["patient_id"],
				fieldId: "patient_id",
				show: true,
				sortable: true
			},
			{
				columnLabel: this._translocoService.selectTranslate("vn", {}, "billing"),
				valueFieldPath: ["visit_no"],
				fieldId: "visit_id",
				show: true,
				sortable: true
			},
			{
				columnLabel: this._translocoService.selectTranslate("patient_name", {}, "billing"),
				valueFieldPath: ["patient_name"],
				fieldId: "patient_name",
				show: true,
				formatter: (rowData: any) => {
					return getTranslatedText(this._translocoService, rowData.patient_name, rowData.patient_name_local);
				}
			},
			{
				columnLabel: this._translocoService.selectTranslate("visit_date_time", {}, "billing"),
				valueFieldPath: ["start_date"],
				fieldId: "start_date",
				show: true
			},
			{
				columnLabel: this._translocoService.selectTranslate("payer_type", {}, "billing"),
				valueFieldPath: null,
				fieldId: "payer_type",
				show: true
			},
			{
				columnLabel: this._translocoService.selectTranslate("payor_plan", {}, "billing"),
				valueFieldPath: null,
				fieldId: "payor_plan",
				show: true
			},
			{
				columnLabel: this._translocoService.selectTranslate("amount_baht", {}, "billing"),
				valueFieldPath: null,
				fieldId: "amount",
				show: true
			},
			{
				columnLabel: this._translocoService.selectTranslate("hospital_or_clinic", {}, "billing"),
				valueFieldPath: ["hospital_name"],
				fieldId: "hospital_name",
				show: true
			},
			{
				columnLabel: this._translocoService.selectTranslate("action", {}, "billing"),
				valueFieldPath: null,
				fieldId: "action",
				show: true
			}
		];
	}

	protected navigateToBillingData(patientUlid: string, visitUlid: string): void {
		this.router.navigate([`/billing/opd-billing/${patientUlid}/billing-data/payment`], {
			relativeTo: this.activatedRoute,
			queryParams: {
				visitUlid: visitUlid,
				isPayor: true,
				payorBillStatus: this.payorBillStatus
			}
		});
	}

	private setBreadcrumbV2(): void {
		this._breadcrumbV2.setBreadcrumbV2({
			headerTitle: this._translocoService.selectTranslate("payor_billing", {}, "breadcrumb"),
			items: [
				{
					label: this._translocoService.selectTranslate("billing", {}, "breadcrumb"),
					url: "/billing"
				},
				{
					label: this._translocoService.selectTranslate("payor_billing", {}, "breadcrumb"),
					url: "/billing/payor-billing"
				}
			]
		});
	}
}
