import { Component, OnInit } from "@angular/core";
import { FormControl } from "@angular/forms";
import { PageEvent } from "@angular/material/paginator";
import { Sort } from "@angular/material/sort";
import { ActivatedRoute, Router } from "@angular/router";
import { TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { BreadcrumbV2Helper } from "@shared/components/wrapper/breadcrumb-v2/breadcrumb-v2.helper";
import { DAYJS_DATE_FORMAT_SLASH } from "@shared/constants/date-time";
import { DEFAULT_PAGE_SIZE, TABLE_LOAD_DELAY } from "@shared/constants/utility";
import { PayorBillingIpdListTypeEnum, PayorBillingOpdListTypeEnum } from "@shared/enums/listing-tab-type.enum";
import { formatLocalDateTime } from "@shared/functions";
import { IPayorInvoiceGeneratedFilter } from "@shared/models/interfaces/filters/IPayorBilling";
import { PayorInvoiceViewModel } from "@shared/models/view/payor-invoice.view";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { BillingDataWrapperService } from "@shared/services/local-services/wrapper/billing-data-wrapper.service";
import { ITableColumn } from "@ui/tables/generic-table/model/generic-table.model";
import { catchError, finalize, of, Subject, switchMap, tap } from "rxjs";

@Component({
	selector: "app-invoice-generated-list",
	templateUrl: "./invoice-generated-list.component.html",
	styleUrl: "./invoice-generated-list.component.scss"
})
export class InvoiceGeneratedListComponent extends BaseComponent implements OnInit {
	public triggerObs = false;
	public columns: ITableColumn<PayorInvoiceViewModel>[];
	public payorInvoiceGeneratedData: PayorInvoiceViewModel[];
	public selectedRows: PayorInvoiceViewModel[] = [];
	public totalItems: number = 0;
	public isLoading: boolean;
	public filterDateRangeFormControl = new FormControl<{ begin: string; end: string } | null>(null);
	public payorPlanFormControl = new FormControl<number[] | null>(null);
	public payorBillStatus: PayorBillingOpdListTypeEnum | PayorBillingIpdListTypeEnum;

	public pageConfig: IPayorInvoiceGeneratedFilter = {
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE
	};

	private _triggerApply$: Subject<void> = new Subject();
	private isOpd: boolean;

	constructor(
		private _breadcrumbV2: BreadcrumbV2Helper,
		private _translocoService: TranslocoService,
		private _utilityService: UtilityService,
		private _billingDataWrapperService: BillingDataWrapperService,
		private activatedRoute: ActivatedRoute,
		private router: Router
	) {
		super();
	}
	ngOnInit(): void {
		this.activatedRoute.queryParams.subscribe(params => {
			this.isOpd = params["currentTab"] === "opd";
			this.pageConfig.patient_type = this.isOpd ? "OPD" : "IPD";
			this.payorBillStatus = params["payorBillStatus"];
		});

		this.setBreadcrumbV2();
	}

	ngAfterViewInit() {
		setTimeout(() => {
			this.setTableConfig();
			this.invoiceGeneratedList();
		}, TABLE_LOAD_DELAY);
	}

	get pageNumber(): number {
		return (this.pageConfig.page_no as number) || 1;
	}

	get isFilterApplied(): boolean {
		return !!this.filterDateRangeFormControl.value;
	}

	public onPageReload() {
		this.triggerObs = !this.triggerObs;
	}

	public handleApply() {
		if (!this.isFilterApplied) return;

		const { begin, end } = this.filterDateRangeFormControl.value || {};

		if (begin && end) {
			this.pageConfig.invoice_from = formatLocalDateTime(begin, DAYJS_DATE_FORMAT_SLASH);
			this.pageConfig.invoice_to = formatLocalDateTime(end, DAYJS_DATE_FORMAT_SLASH);
		} else {
			delete this.pageConfig.invoice_from;
			delete this.pageConfig.invoice_to;
		}

		if (this.payorPlanFormControl.value) {
			this.pageConfig.payor_plan_ids = this.payorPlanFormControl.value;
		} else {
			delete this.pageConfig.payor_plan_ids;
		}

		this._triggerApply$.next();
	}

	private invoiceGeneratedList() {
		this._triggerApply$
			.pipe(
				this.pickUntil(),
				tap(() => {
					this.isLoading = true;
				}),
				switchMap(() =>
					this._billingDataWrapperService.getInvoiceGeneratedList(this.pageConfig).pipe(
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
					this.payorInvoiceGeneratedData = response.content ?? [];
					this.totalItems = response.total_elements ?? 0;
				}
			});
	}

	protected payorPlanListApi = (filter: any) => {
		const config = filter.search_text ? { searchText: filter.search_text } : {};
		return this._billingDataWrapperService.getInvoicePayorPlanList(config);
	};

	protected sortChanged(data: Sort): void {
		this.setSortFieldsV2(this.pageConfig, data);
		this._triggerApply$.next();
	}

	protected pageChanged(data: PageEvent): void {
		this.setFilterPageV2(this.pageConfig, data);
		this._triggerApply$.next();
	}

	private setTableConfig() {
		this.columns = [
			{
				columnLabel: this._translocoService.selectTranslate("date_time", {}, "billing"),
				valueFieldPath: ["invoice_date_time"],
				fieldId: "invoice_date_time",
				show: true
			},
			{
				columnLabel: this._translocoService.selectTranslate("invoice_no", {}, "billing"),
				valueFieldPath: ["invoice_number"],
				fieldId: "invoice_number",
				show: true
			},
			{
				columnLabel: this._translocoService.selectTranslate("patient_id", {}, "billing"),
				valueFieldPath: ["patient_id"],
				fieldId: "patient_id",
				show: true,
				sortable: true
			},
			{
				columnLabel: this._translocoService.selectTranslate(this.isOpd ? "vn" : "an", {}, "billing"),
				valueFieldPath: this.isOpd ? ["visit_id"] : ["admission_ref"],
				fieldId: this.isOpd ? "visit_id" : "admission_ref",
				show: true,
				sortable: true
			},
			{
				columnLabel: this._translocoService.selectTranslate("patient_name", {}, "billing"),
				valueFieldPath: ["patient_name"],
				fieldId: "patient_name",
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
				valueFieldPath: ["amount"],
				fieldId: "amount",
				show: true
			},
			{
				columnLabel: this._translocoService.selectTranslate("cashier_name_header", {}, "billing"),
				valueFieldPath: ["cashier_name"],
				fieldId: "cashier_name",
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

	protected navigateToBillingData({
		patientUlid,
		visitUlid,
		admissionId,
		payorType,
		payorPlanId,
		billId
	}: {
		patientUlid: string;
		visitUlid: string;
		admissionId: string;
		payorType: "Invoice" | "Register Debtor";
		payorPlanId: number;
		billId: number;
	}): void {
		const payorTypeMapping: Record<"Invoice" | "Register Debtor", string> = {
			Invoice: "invoice",
			"Register Debtor": "registerdebtor"
		};

		const mappedPayorType = payorTypeMapping[payorType] || null;

		const baseRoute = this.isOpd ? "opd-billing" : "ipd-billing";

		this.router.navigate([`/billing/${baseRoute}/${patientUlid}/billing-data/payment/${billId}/view`], {
			relativeTo: this.activatedRoute,
			queryParams: {
				visitUlid: visitUlid,
				admissionId: admissionId,
				payorType: mappedPayorType,
				payorPlanId: payorPlanId,
				isPayor: true,
				payorBillStatus: this.payorBillStatus
			}
		});
	}

	private setBreadcrumbV2(): void {
		this._breadcrumbV2.setBreadcrumbV2({
			headerTitle: this._translocoService.selectTranslate("invoice_generate", {}, "breadcrumb"),
			items: [
				{
					label: this._translocoService.selectTranslate("billing", {}, "breadcrumb"),
					url: "/billing"
				},
				{
					label: this._translocoService.selectTranslate("invoice_generate", {}, "breadcrumb"),
					url: "/billing/payor-billing/invoice-generate"
				}
			]
		});
	}
}
