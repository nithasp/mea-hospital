import {
	AfterViewInit,
	ChangeDetectionStrategy,
	ChangeDetectorRef,
	Component,
	OnInit,
	signal,
	TemplateRef,
	ViewChild,
	ViewContainerRef,
	WritableSignal
} from "@angular/core";
import { DAYJS_DATE_FORMAT, TIME_PAYLOAD_FORMAT } from "@shared/constants/date-time";
import { BillingPaymentHelper } from "./billing-payment.helper";
import { ITableCellTemplate, ITableColumn } from "@ui/tables/generic-table/model/generic-table.model";
import { BaseComponent } from "@shared/components/base/base.component";
import {
	DEBOUNCE_TIME,
	DEFAULT_DIALOG_WIDTH,
	MODAL_WIDTH,
	MODAL_WIDTH_SM,
	TABLE_LOAD_DELAY
} from "@shared/constants/utility";
import { MatDialog } from "@angular/material/dialog";
import { DepositDialogComponent } from "../../deposit-dialog/deposit-dialog.component";
import { OPDRequestStateService } from "@shared/services/local-services/state/opd-request-state.service";
import { ReconcileComponent } from "./reconcile/reconcile.component";
import { BillPaymentModalComponent } from "../../shared/bill-payment-modal/bill-payment-modal.component";
import { LanguageValueEnum, TranslationLanguageEnum } from "@shared/enums/translation-language.enum";
import {
	debounceTime,
	distinctUntilChanged,
	filter,
	finalize,
	forkJoin,
	map,
	Observable,
	of,
	skip,
	switchMap,
	tap
} from "rxjs";
import { TranslocoService } from "@jsverse/transloco";
import { ActivatedRoute, Router } from "@angular/router";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import {
	IBillingItemViewModel,
	IIncomeTypeResponseViewModel,
	IBillingPaymentViewModel,
	IPlanColumnViewModel
} from "@shared/models/view/billing-payment.view";
import { OutstandingDialogComponent } from "./outstanding-dialog/outstanding-dialog.component";
import { ReconcilePreparedBillDialogComponent } from "./reconcile-prepared-bill-dialog/reconcile-prepared-bill-dialog.component";
import { PaymentTypeEnum } from "@shared/enums/payment-type.enum";
import {
	LanguagePrintModelComponent,
	LanguagePrintModelComponentInput
} from "@shared/components/feature/language-print-model/language-print-model.component";
import { FormControl, Validators } from "@angular/forms";
import { BillingDataWrapperService } from "@shared/services/local-services/wrapper/billing-data-wrapper.service";
import { VisitViewModel } from "@shared/models/view/visit.view";
import { AppointmentWrapperService } from "@shared/services/local-services/wrapper/appointment-wrapper.service";
import { MAIN_MENU_ROUTES, SUB_MENU_ROUTES } from "@shared/constants/menu-routes";
import {
	BillingIpdListTypeEnum,
	BillingOpdListTypeEnum,
	PayorBillingIpdListTypeEnum,
	PayorBillingOpdListTypeEnum
} from "@shared/enums/listing-tab-type.enum";
import { StatusEnum } from "@ui/shared-resources/enum/status.enum";
import { VisitStatusEnum } from "@shared/enums/visit-status.enum";
import { OutstandingStatusEnum } from "@shared/enums/outstanding-status.enum";
import { getCurrentDateTime, getDefaultErrorHandlerConfig } from "@shared/functions";
import { ErrorHandlerEnum } from "@shared/enums/error-handler.enum";
import { BillPaidPayload } from "@shared/models/payload/bill-paid.payload";
import { SharedWrapperService } from "@shared/services/global-services/wrapper/shared-wrapper.service";
import { EnumTypesApiEnum } from "@shared/enums/enum-types-api.enum";
import { BillingModeEnum } from "@shared/enums/billing-mode-enum";
import { BillingModuleEnum } from "@shared/enums/billing-module.enum";
import { IPDRequestStateService } from "@shared/services/local-services/state/ipd-request-state.service";
import {
	ReprintReceiptDialogComponent,
	ReprintReceiptDialogComponentInput
} from "./reprint-receipt-dialog/reprint-receipt-dialog.component";
import {
	PrintReceiptDialogComponent,
	PrintReceiptDialogComponentInput
} from "./print-receipt-dialog/print-receipt-dialog.component";
import { TransactionHistoryDialogComponent } from "../transaction-history-dialog/transaction-history-dialog.component";
import { IBillingDataTransactionHistoryViewModel } from "@shared/models/view/billing-data-transaction-history.view";

@Component({
	selector: "app-billing-payment",
	templateUrl: "./billing-payment.component.html",
	styleUrls: ["./billing-payment.component.scss"],
	changeDetection: ChangeDetectionStrategy.OnPush
})
export class BillingPaymentComponent extends BaseComponent implements OnInit, AfterViewInit {
	@ViewChild("planAndReimbursableHeaderTemplate") private _planAndReimbursableHeaderTemplate: TemplateRef<any>;

	protected isLoading: boolean = true;
	protected isReconcilePreparedBillLoading: boolean = false;
	protected paymentAcceptedColumns: Array<ITableColumn<IIncomeTypeResponseViewModel>> = [];
	protected incomeTypeTableColumns: Array<ITableColumn<IBillingItemViewModel>> = [];
	protected currentOPDVisit$ = this._opdRequestStateService._currentOPDVisit$;
	protected activeLanguage$: Observable<TranslationLanguageEnum> = this._translocoService.langChanges$.pipe(
		this.pickUntil(),
		map(res => res as TranslationLanguageEnum)
	);
	protected billingPaymentData: IBillingPaymentViewModel;
	protected customTopHeaderRowColumns: Array<string> = [];
	protected customBottomRowPlanColumns: Array<string> = [];
	protected headerTemplate: ITableCellTemplate = {};
	protected cellTemplate: ITableCellTemplate = {};
	protected isBillPaid: boolean = false;
	protected totalBillPaid: boolean = false;
	protected reprintReasonControl: FormControl<string | null> = new FormControl(null, Validators.required);
	protected visitStatus: WritableSignal<BillingOpdListTypeEnum | BillingIpdListTypeEnum | null> = signal(null);
	protected outstandingVisitStatus: WritableSignal<BillingOpdListTypeEnum> = signal(BillingOpdListTypeEnum.COMPLETED);
	protected isView: boolean = false;
	protected isPayor: boolean = false;
	protected payorBillStatus: PayorBillingOpdListTypeEnum | PayorBillingIpdListTypeEnum;
	protected payorType: string;
	protected payorPlanId: number;
	protected billingNoteControl: FormControl<string | null> = new FormControl();
	protected isEditNote: WritableSignal<boolean> = signal(false);
	protected isSavingBillingNote: WritableSignal<boolean> = signal(false);
	protected noCost: boolean = false;
	protected itemPriceWithZeroBaht: boolean = false;
	protected outstandingVisitDetails: VisitViewModel | null;
	protected visitUUID: string;

	protected readonly errorHandlerConfig = getDefaultErrorHandlerConfig(ErrorHandlerEnum.BILLING_PAYMENT);
	protected readonly TIME_PAYLOAD_FORMAT = TIME_PAYLOAD_FORMAT;
	protected readonly TranslationLanguageEnum = TranslationLanguageEnum;
	protected readonly billingId: number | null;
	protected readonly PaymentTypeEnum = PaymentTypeEnum;
	protected readonly statusColor: Map<string, StatusEnum> = new Map(
		Object.entries({
			[BillingOpdListTypeEnum.ONGOING]: StatusEnum.info,
			[BillingOpdListTypeEnum.READY_FOR_BILLING]: StatusEnum.danger,
			[BillingOpdListTypeEnum.COMPLETED]: StatusEnum.success,
			[BillingIpdListTypeEnum.ADMISSION]: StatusEnum.info,
			[BillingIpdListTypeEnum.DISCHARGE]: StatusEnum.danger
		})
	);
	protected readonly BillingOpdListTypeEnum = BillingOpdListTypeEnum;
	protected readonly module: BillingModuleEnum = BillingModuleEnum.OPD_BILLING;
	protected readonly BillingModuleEnum = BillingModuleEnum;
	protected readonly admissionRef: string | null;
	protected readonly todayDate = getCurrentDateTime(DAYJS_DATE_FORMAT);
	protected readonly admissionDate = this._ipdRequestStateService.currentIPDAdmission?.start_date;
	protected readonly admissionData = this._ipdRequestStateService.currentIPDAdmission;
	protected readonly OutstandingStatusEnum = OutstandingStatusEnum;

	constructor(
		private _opdRequestStateService: OPDRequestStateService,
		private _billingPaymentHelper: BillingPaymentHelper,
		private _cdr: ChangeDetectorRef,
		private _matDialog: MatDialog,
		private _translocoService: TranslocoService,
		private _bilingDataWrapperService: BillingDataWrapperService,
		private _utilityService: UtilityService,
		private _activatedRoute: ActivatedRoute,
		private _appointmentWrapperService: AppointmentWrapperService,
		private _router: Router,
		private _sharedWrapperService: SharedWrapperService,
		private _ipdRequestStateService: IPDRequestStateService,
		private _viewContainerRef: ViewContainerRef
	) {
		super();

		this.module = this._activatedRoute.snapshot.data["module"];
		this.isView = _activatedRoute.snapshot.data["isView"];
		this.isPayor = Boolean(this._activatedRoute.snapshot.queryParams["isPayor"]);
		this.payorBillStatus = this._activatedRoute.snapshot.queryParams["payorBillStatus"];
		this.payorType = this._activatedRoute.snapshot.queryParams["payorType"];
		this.payorPlanId = Number(this._activatedRoute.snapshot.queryParams["payorPlanId"]);
		this.billingId = _activatedRoute.snapshot.params["billingPaymentId"];
		this.admissionRef = this._ipdRequestStateService.currentIPDAdmission?.an_ref ?? null;

		this.billingNoteControl.valueChanges
			.pipe(
				this.pickUntil(),
				skip(1),
				debounceTime(DEBOUNCE_TIME),
				distinctUntilChanged(),
				tap(() => {
					this.isSavingBillingNote.set(true);
				}),
				switchMap(res => this._bilingDataWrapperService.updateBillingnote(this.billingId!, res ?? "")),
				tap(() => {
					this.isSavingBillingNote.set(false);
				})
			)
			.subscribe({
				next: res => {
					this.isEditNote.set(false);
					const successMessage = this._translocoService.translate("billing_note_update_successfully", {}, "billing");
					this._utilityService.showSnackBarCloseLabel(successMessage);
				}
			});
	}

	get isPayorInvoice() {
		return !!(this.isPayor && this.payorType && this.payorPlanId);
	}

	get isShowFormManagementButton() {
		return (
			this.payorBillStatus === PayorBillingOpdListTypeEnum.READY_FOR_BILLING ||
			this.payorBillStatus === PayorBillingIpdListTypeEnum.DISCHARGE
		);
	}

	get headerRowColumns() {
		return ["title", ...this.customTopHeaderRowColumns];
	}

	get bottomRowColumns() {
		return [
			"footer-total",
			"footer-total-amount",
			"footer-total-discount",
			"footer-total-round",
			"footer-total-billable-amount",
			...this.customBottomRowPlanColumns
		];
	}

	ngOnInit() {
		if (this._opdRequestStateService.currentOPDVisit?.visitIdUlid) {
			this.visitUUID = this._opdRequestStateService.currentOPDVisit?.visitIdUlid;
		}
	}

	ngAfterViewInit(): void {
		setTimeout(() => {
			this._activatedRoute.queryParams.pipe(this.pickUntil()).subscribe(params => {
				this._getBillPayment();
			});
		}, TABLE_LOAD_DELAY);
	}

	protected onPageReload(): void {
		this._getBillPayment();
	}

	protected reprintReceipt(): void {
		const dialog = this._matDialog.open<ReprintReceiptDialogComponent, ReprintReceiptDialogComponentInput, void>(
			ReprintReceiptDialogComponent,
			{
				autoFocus: false,
				width: MODAL_WIDTH_SM,
				viewContainerRef: this._viewContainerRef,
				data: {
					billId: this.billingId!,
					title: this._translocoService.translate("receipt_print", {}, "billing"),
					fetchApi: (filters: { id: number; language: number; languageName: LanguageValueEnum }) => {
						return this._bilingDataWrapperService.printReceipt(
							this.billingId!,
							filters.languageName === LanguageValueEnum.THAI,
							"Copy"
						);
					},
					defaultLanguage: LanguageValueEnum.THAI,
					printButtonText$: this._translocoService.selectTranslate("re_print", {}, "billing"),
					filters: {
						id: 0
					}
				}
			}
		);

		dialog
			.afterClosed()
			.pipe(this.pickFirstOrUntil())
			.subscribe(() => {});
	}

	protected printVisitOrderSummary(): void {
		const dialog = this._matDialog.open<LanguagePrintModelComponent, LanguagePrintModelComponentInput, void>(
			LanguagePrintModelComponent,
			{
				autoFocus: false,
				width: MODAL_WIDTH_SM,
				data: {
					title: this._translocoService.translate("summary_order", {}, "billing"),
					fetchApi: (filters: { id: number; language: number; languageName: LanguageValueEnum }) => {
						return this._bilingDataWrapperService.printVisitOrderSummary(
							this._opdRequestStateService.currentOPDVisit?.visitId!,
							filters.languageName === LanguageValueEnum.THAI
						);
					},
					defaultLanguage: LanguageValueEnum.THAI,
					filters: {
						id: 0
					}
				}
			}
		);

		dialog
			.afterClosed()
			.pipe(this.pickFirstOrUntil())
			.subscribe(() => {});
	}

	protected printStatement(): void {
		const dialog = this._matDialog.open<LanguagePrintModelComponent, LanguagePrintModelComponentInput, void>(
			LanguagePrintModelComponent,
			{
				autoFocus: false,
				width: MODAL_WIDTH_SM,
				data: {
					title: this._translocoService.translate("statement", {}, "billing"),
					fetchApi: (filters: { id: number; language: number; languageName: LanguageValueEnum }) => {
						return this._bilingDataWrapperService.printStatement(
							this.billingId!,
							filters.languageName === LanguageValueEnum.THAI
						);
					},
					defaultLanguage: LanguageValueEnum.THAI,
					filters: {
						id: 0
					}
				}
			}
		);

		dialog
			.afterClosed()
			.pipe(this.pickFirstOrUntil())
			.subscribe(() => {});
	}

	protected printRefundSlip(): void {
		const dialog = this._matDialog.open<LanguagePrintModelComponent, LanguagePrintModelComponentInput, void>(
			LanguagePrintModelComponent,
			{
				autoFocus: false,
				width: MODAL_WIDTH_SM,
				viewContainerRef: this._viewContainerRef,
				data: {
					title: this._translocoService.translate("refund_slip", {}, "billing"),
					fetchApi: (filters: { id: number; language: number; languageName: LanguageValueEnum }) => {
						return this._bilingDataWrapperService.printRefundSlip(
							this._opdRequestStateService.currentOPDVisit?.patientIdUlid!,
							this.billingId!,
							filters.languageName === LanguageValueEnum.THAI
						);
					},
					defaultLanguage: LanguageValueEnum.THAI,
					printButtonText$: this._translocoService.selectTranslate("refund_slip", {}, "billing"),
					filters: {
						id: 0
					}
				}
			}
		);

		dialog
			.afterClosed()
			.pipe(this.pickFirstOrUntil())
			.subscribe(() => {});
	}

	protected backToPrepareBill(): void {
		if (this.billingId) {
			this._router.navigate(this.isView ? [`../../../prepare-bill`] : [`../../prepare-bill`], {
				relativeTo: this._activatedRoute,
				queryParamsHandling: "preserve"
			});
		} else {
			this._router.navigate([`../../../completed`], {
				relativeTo: this._activatedRoute
			});
		}
	}

	protected openReconcilePreparedBillDialogComponent(): void {
		const dialogRef = this._matDialog.open(ReconcilePreparedBillDialogComponent, {
			autoFocus: false,
			width: DEFAULT_DIALOG_WIDTH
		});

		dialogRef
			.afterClosed()
			.pipe(filter(Boolean), this.pickFirstOrUntil())
			.subscribe(() => {
				this._reconcilePrepareBill();
			});
	}

	protected openDepositModal() {
		const dialogRef = this._matDialog.open(DepositDialogComponent, {
			autoFocus: false,
			width: MODAL_WIDTH,
			data: {
				patient_id: this._opdRequestStateService.currentBillingPatient?.patientId,
				patient_uuid: this._opdRequestStateService.currentBillingPatient?.idUlid,
				visit_uuid: this._opdRequestStateService.currentOPDVisit?.visitIdUlid,
				institution_name: this._opdRequestStateService.currentOPDVisit?.institutionName,
				department_id: this._opdRequestStateService.currentOPDVisit?.deptIdUlid,
				visit_id: this._opdRequestStateService.currentOPDVisit?.visitId
			}
		});

		dialogRef
			.afterClosed()
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: res => {
					if (res) {
						this._getBillPayment();
					}
				}
			});
	}

	protected openReconcileBillPayment() {
		const dialogRef = this._matDialog.open(ReconcileComponent, {
			autoFocus: false,
			width: DEFAULT_DIALOG_WIDTH,
			data: {
				bill_payment_id: this.billingPaymentData.billPaymentId
			}
		});

		dialogRef
			.afterClosed()
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: res => {
					if (res) {
						this._getBillPayment();
					}
				}
			});
	}

	protected clickedBillPaid() {
		if (
			!this.billingPaymentData.billPatientActualRemainingTotal &&
			this.billingPaymentData.billPatientRemainingTotal - this.billingPaymentData.depositAmount === 0
		) {
			this._sharedWrapperService
				.getEnumType({ enum_type: EnumTypesApiEnum.PAYMENT_METHOD })
				.pipe(
					this.pickFirstOrUntil(),
					switchMap(res => {
						const cashId: number = res.find(element => element.value === BillingModeEnum.CASH)?.id;
						const payload = new BillPaidPayload();
						payload.bill_id = this.billingId!;
						payload.is_active = 1;
						payload.payment_notes = "";
						payload.total_paid_amount = 0;
						payload.payment_details = [
							{
								bill_payment_id: cashId,
								paid_amount: 0
							}
						];
						payload.bill_notes = "";
						payload.payment_area = this._opdRequestStateService.currentStationName ?? "";

						return this._bilingDataWrapperService.makeBillPayment(payload);
					}),
					switchMap(() => (this.billingPaymentData.isSelfPayPlanExist ? this._openPrintReceipt() : of(true)))
				)
				.subscribe({
					next: res => {
						this._getBillPayment();
					},
					error: err => {
						return this._utilityService.displayErrorSnackbarWithMessage(err.error.data);
					}
				});
		} else {
			this.openBillPaymentModal();
		}
	}

	protected openBillPaymentModal() {
		const dialogRef = this._matDialog.open(BillPaymentModalComponent, {
			autoFocus: false,
			width: MODAL_WIDTH,
			data: {
				total: this.billingPaymentData.billPatientPayTotal,
				deposit_total: this.billingPaymentData.totalDepositAmount,
				remaining_amount: this.billingPaymentData.billPatientActualRemainingTotal,
				institution_name: this._opdRequestStateService.currentOPDVisit?.institutionName,
				bill_id: this.billingId ?? this.billingPaymentData?.outstanding_status?.bill_id,
				bill_notes: this.billingNoteControl.value ?? ""
			}
		});

		dialogRef
			.afterClosed()
			.pipe(
				this.pickFirstOrUntil(),
				filter(Boolean),
				switchMap(() => (this.billingPaymentData.isSelfPayPlanExist ? this._openPrintReceipt() : of(true))),
				switchMap(res => {
					if (
						this.billingPaymentData?.outstanding_status?.status === OutstandingStatusEnum.OUTSTANDING &&
						this.billingPaymentData?.outstanding_status.current_visit_uuid !== this.visitUUID
					) {
						return this._bilingDataWrapperService.mergeOutstanding(
							Number(this.billingPaymentData.outstanding_status?.current_visit_id),
							Number(this.billingPaymentData.visitId ?? this._opdRequestStateService.currentOPDVisit?.visitId)
						);
					} else if (
						this.billingPaymentData?.outstanding_status?.status === OutstandingStatusEnum.OUTSTANDING &&
						this.billingPaymentData?.outstanding_status.current_visit_uuid === this.visitUUID
					) {
						return this._bilingDataWrapperService.mergeWithoutOutstanding(
							Number(this._opdRequestStateService.currentOPDVisit!.visitId)
						);
					}

					return of(true);
				})
			)
			.subscribe({
				next: res => {
					this._getBillPayment();
				},
				error: err => {
					return this._utilityService.displayErrorSnackbarWithMessage(err.error.data);
				}
			});
	}

	protected onEditBillNote(): void {
		this.isEditNote.set(!this.isEditNote());
	}

	protected openOutStanding() {
		const dialogRef = this._matDialog.open(OutstandingDialogComponent, {
			autoFocus: false,
			width: DEFAULT_DIALOG_WIDTH,
			data: {
				bill_id: this.billingId,
				remaining_amount: this.billingPaymentData.billPatientActualRemainingTotal,
				visit_id: this._opdRequestStateService.currentOPDVisit?.visitId
			}
		});

		dialogRef
			.afterClosed()
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: res => {
					if (res) {
						this._getBillPayment();
					}
				}
			});
	}

	protected navigateToPatientOrder(): void {
		const patientUlid = this._opdRequestStateService.currentOPDVisit?.patientIdUlid;
		const routeUrl = `/${MAIN_MENU_ROUTES.billing}/${SUB_MENU_ROUTES.opdBilling}/${patientUlid}/billing-data/patient-order`;
		const url = this._router.serializeUrl(
			this._router.createUrlTree([routeUrl], {
				queryParams: {
					visitUlid: this._opdRequestStateService.currentOPDVisit?.visitIdUlid
				}
			})
		);

		window.open(url, "_blank");
	}

	protected openTransactionHistoryDialog(): void {
		this._matDialog
			.open<TransactionHistoryDialogComponent, Number, IBillingDataTransactionHistoryViewModel | undefined>(
				TransactionHistoryDialogComponent,
				{
					autoFocus: false,
					width: MODAL_WIDTH,
					data: this._opdRequestStateService.currentOPDVisit?.visitId
				}
			)
			.afterClosed()
			.pipe(filter(Boolean))
			.subscribe(res => {
				const url = this._router.serializeUrl(
					this._router.createUrlTree([`./${res.billId}`], {
						relativeTo: this._activatedRoute,
						queryParams: {
							visitUlid: res.visitUlid
						}
					})
				);

				window.open(url, "_blank");
			});
	}

	private _getBillPayment(): void {
		this.isLoading = true;
		this.outstandingVisitDetails = null;

		this._cdr.markForCheck();

		let paymentObservable$: Observable<any> = of();

		const visitUlid = this._opdRequestStateService.currentOPDVisit!.visitIdUlid;
		const visitId = this._opdRequestStateService.currentOPDVisit!.visitId;

		if (this.isPayor) {
			if (!this.payorType && !this.payorPlanId) {
				const type = this.module === BillingModuleEnum.OPD_BILLING ? "OPD" : "IPD";
				const isAggregated =
					this.payorBillStatus === PayorBillingOpdListTypeEnum.READY_FOR_BILLING ||
					this.payorBillStatus === PayorBillingIpdListTypeEnum.DISCHARGE;

				paymentObservable$ = this._bilingDataWrapperService.getPayorBillingPayment(
					type,
					visitUlid,
					visitId,
					isAggregated
				);
			} else if (this.payorType && this.payorPlanId) {
				paymentObservable$ = this._bilingDataWrapperService.getPayorInvoiceBillingPayment(
					this.billingId!,
					this.payorType,
					this.payorPlanId,
					visitId
				);
			}
		} else {
			paymentObservable$ = this.billingId
				? this._bilingDataWrapperService.getBillingPayment(this.billingId, visitId)
				: this._bilingDataWrapperService.getBillingPaymentAllTransactions(Number(visitId));
		}

		paymentObservable$
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => {
					this.isLoading = false;
					this._cdr.markForCheck();
				})
			)
			.subscribe({
				next: res => {
					this._opdRequestStateService.setRecallOutstanding(!this._opdRequestStateService.getRecallOutstanding);

					if (res.outstanding_status) {
						this._getOutstandingVisitDetails(res.outstanding_status.current_visit_uuid);
					}

					this.billingPaymentData = res;
					this.isBillPaid = res.isAllItemPaid;

					this.billingNoteControl.setValue(this.billingPaymentData.billNotes, {
						emitEvent: false
					});

					if (
						this.billingPaymentData.incomeTypeResponses.length &&
						this.billingPaymentData.incomeTypeResponses
							.flatMap(element => element.items)
							.every(element => element.selfPay == true && element.billableAmount === 0)
					) {
						this.itemPriceWithZeroBaht = true;
					} else {
						this.itemPriceWithZeroBaht = false;
					}

					this._mapCustomRow(this.billingPaymentData.planColumnList);
					this._setTableConfig(this.billingPaymentData.planColumnList);
					this._setHeaderTemplate(this.billingPaymentData.planColumnList);
					this._setVisitStatus(this.billingPaymentData.isCompleted);
				},
				error: err => {
					return this._utilityService.displayErrorSnackbarWithMessage(err.error.data);
				}
			});
	}

	private _getOutstandingVisitDetails(visitUUID: string) {
		if (visitUUID)
			this._appointmentWrapperService
				.getVisitById(visitUUID)
				.pipe(this.pickFirstOrUntil())
				.subscribe({
					next: res => {
						this.outstandingVisitDetails = res;
						this._cdr.markForCheck();

						if (res.visitStatusValue === VisitStatusEnum.DOCTOR_COMPLETE) {
							this.outstandingVisitStatus.set(BillingOpdListTypeEnum.READY_FOR_BILLING);
						}
					}
				});
	}

	private _mapCustomRow(planColumns: Array<IPlanColumnViewModel>): void {
		this.customTopHeaderRowColumns = [];
		this.customBottomRowPlanColumns = [];

		for (const planColumn of planColumns) {
			this.customTopHeaderRowColumns.push(`header-${planColumn.planName}`);
			this.customBottomRowPlanColumns.push(`footer-${planColumn.planName}`);
		}
	}

	private _setHeaderTemplate(planColumns: Array<IPlanColumnViewModel>): void {
		for (const plan of planColumns) {
			this.headerTemplate[plan.planName] = this._planAndReimbursableHeaderTemplate;
		}
	}

	private _setTableConfig(planColumns: Array<IPlanColumnViewModel>): void {
		this.paymentAcceptedColumns = this._billingPaymentHelper.getTableColumnHeaders(
			planColumns,
			this.isView && !this.isPayor
		);
		this.incomeTypeTableColumns = this._billingPaymentHelper.getIncomeTypeTableColumnHeaders(
			this.isView && !this.isPayor
		);
	}

	private _reconcilePrepareBill(): void {
		this.isReconcilePreparedBillLoading = true;

		const payload = {
			bill_id: this.billingId!,
			reason: ""
		};
		this._bilingDataWrapperService
			.reconcilePreparedBill(payload)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => {
					this.isReconcilePreparedBillLoading = false;
					this._cdr.markForCheck();
				})
			)
			.subscribe({
				next: res => {
					const successMessage = this._translocoService.translate("reconcile_successfully", {}, "billing");
					this._utilityService.showSnackBarCloseLabel(successMessage);
					this.backToPrepareBill();
				},
				error: error => {
					this._utilityService.displayErrorSnackbar(error);
				}
			});
	}

	private _setVisitStatus(isBillCompleted: boolean): void {
		if (this.admissionRef) {
			switch (this._ipdRequestStateService.currentIPDAdmission?.admit_status.name) {
				case VisitStatusEnum.ADMITTED: {
					this.visitStatus.set(BillingIpdListTypeEnum.ADMISSION);
					break;
				}
				case VisitStatusEnum.DISCHARGE_INITIATED: {
					this.visitStatus.set(BillingIpdListTypeEnum.DISCHARGE);
					break;
				}
				case VisitStatusEnum.COMPLETED: {
					this.visitStatus.set(BillingIpdListTypeEnum.COMPLETED);
					break;
				}
			}
		} else {
			switch (this._opdRequestStateService.currentOPDVisit?.visitStatusValue) {
				case VisitStatusEnum.CHECKED_IN:
				case VisitStatusEnum.DOCTOR_CHECKED_IN:
				case VisitStatusEnum.FORWARD_TO_DOCTOR:
				case VisitStatusEnum.NURSE_CHECKED_IN:
				case VisitStatusEnum.WAITING_COMPLETE:
				case VisitStatusEnum.DOCTOR_COMPLETE: {
					this.visitStatus.set(BillingOpdListTypeEnum.ONGOING);
					break;
				}
				case VisitStatusEnum.COMPLETED: {
					if (isBillCompleted) {
						this.visitStatus.set(BillingOpdListTypeEnum.COMPLETED);
					} else {
						this.visitStatus.set(BillingOpdListTypeEnum.READY_FOR_BILLING);
					}
					break;
				}
			}
		}
	}

	private _openPrintReceipt(): Observable<void | undefined> {
		return this._matDialog
			.open<PrintReceiptDialogComponent, PrintReceiptDialogComponentInput, void>(PrintReceiptDialogComponent, {
				autoFocus: false,
				width: MODAL_WIDTH_SM,
				data: {
					title: this._translocoService.translate("receipt_print", {}, "billing"),
					printButtonText$: of(this._translocoService.translate<string>("print_original_and_copy", {}, "billing")),
					fetchApi: (filters: { id: number; language: number; languageName: LanguageValueEnum }) => {
						return forkJoin([
							this._bilingDataWrapperService.printReceipt(
								this.billingId!,
								filters.languageName === LanguageValueEnum.THAI,
								"Original"
							),
							this._bilingDataWrapperService.printReceipt(
								this.billingId!,
								filters.languageName === LanguageValueEnum.THAI,
								"Copy"
							)
						]);
					},
					defaultLanguage: LanguageValueEnum.THAI,
					filters: {
						id: 0
					}
				}
			})
			.afterClosed();
	}
}
