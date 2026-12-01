import {
	AfterViewInit,
	ChangeDetectionStrategy,
	ChangeDetectorRef,
	Component,
	OnInit,
	signal,
	ViewChild,
	WritableSignal
} from "@angular/core";
import { FormArray, FormControl, FormGroup } from "@angular/forms";
import { TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { MODAL_WIDTH, MODAL_WIDTH_SM, TABLE_LOAD_DELAY } from "@shared/constants/utility";
import { ErrorHandlerEnum } from "@shared/enums/error-handler.enum";
import {
	getCurrentDateTime,
	getDateDiff,
	getDefaultErrorHandlerConfig,
	getFullName,
	parseDate,
	subtractDuration
} from "@shared/functions";
import {
	BillingItemForm,
	IBillingItemForm,
	IOpdBillingPrepareBillForm,
	OpdBillingPrepareBillForm
} from "@shared/models/forms/opd-billing-prepare-bill.form";
import { PrepareBillHelper } from "./prepare-bill.helper";
import { EMPTY, filter, finalize, forkJoin, map, Observable, of, skip, switchMap, tap } from "rxjs";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { ActivatedRoute, Router } from "@angular/router";
import {
	ITableColumn,
	ITableRowClassFormatter,
	ITableRowSelectionFormatter
} from "@ui/tables/generic-table/model/generic-table.model";
import { SharedWrapperService } from "@shared/services/global-services/wrapper/shared-wrapper.service";
import { EnumTypesApiEnum } from "@shared/enums/enum-types-api.enum";
import {
	DATE_PAYLOAD_FORMAT,
	DAYJS_DATE_FORMAT,
	DAYJS_DATE_FORMAT_SLASH,
	TIME_PAYLOAD_FORMAT
} from "@shared/constants/date-time";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";
import { CoverTypeEnum } from "@shared/enums/cover-type.enum";
import { CorpManagementPayerPlanViewModel } from "@shared/models/view/corp-management-payer-plan.view";
import { PaymentByEnum } from "@shared/enums/payment-by.enum";
import { GenericFormTableComponent } from "@ui/tables/generic-table/generic-form-table/generic-form-table.component";
import { MatDialog } from "@angular/material/dialog";
import { PendingOrdersDialogComponent, PendingOrdersDialogInput } from "./pending-order-dialog";
import { MAIN_MENU_ROUTES, SUB_MENU_ROUTES } from "@shared/constants/menu-routes";
import { OPDRequestStateService } from "@shared/services/local-services/state/opd-request-state.service";
import { PrepareBillOrderItemStatusEnum } from "@shared/enums/prepare-bill-order-item-status.enum";
import { DepositDialogComponent } from "../../deposit-dialog/deposit-dialog.component";
import {
	PatientMedBenefitCompanyContractViewModel,
	PatientMedBenefitInsuranceViewModel,
	PatientMedBenefitViewModel
} from "@shared/models/view/patient.view";
import { AuthenticationService } from "@shared/services/global-services/http/authentication.service";
import { LanguageValueEnum, TranslationLanguageEnum } from "@shared/enums/translation-language.enum";
import { BillingStatusEnum } from "@shared/enums/billing-status.enum";
import { SelectionModel } from "@angular/cdk/collections";
import { PaymentTypeEnum } from "@shared/enums/payment-type.enum";
import { OpdBillingPlanItemLevelPayload } from "@shared/models/payload/opd-billing-plan-item-level.payload";
import { IDateRange } from "@shared/models/interfaces/base/IBase";
import { BillingModuleEnum } from "@shared/enums/billing-module.enum";
import { BillingDataWrapperService } from "@shared/services/local-services/wrapper/billing-data-wrapper.service";
import { IOutstandingStatus } from "@shared/models/interfaces/http/IOpdBillingPayment";
import { AppointmentWrapperService } from "../../../../../shared/services/local-services/wrapper/appointment-wrapper.service";
import { VisitViewModel } from "@shared/models/view/visit.view";
import { VisitStatusEnum } from "@shared/enums/visit-status.enum";
import { BillingIpdListTypeEnum, BillingOpdListTypeEnum } from "@shared/enums/listing-tab-type.enum";
import { StatusEnum } from "@ui/shared-resources/enum/status.enum";
import { IPDRequestStateService } from "@shared/services/local-services/state/ipd-request-state.service";
import { OutstandingStatusEnum } from "@shared/enums/outstanding-status.enum";
import {
	LanguagePrintModelComponent,
	LanguagePrintModelComponentInput
} from "@shared/components/feature/language-print-model/language-print-model.component";
import { BillingPrepareBillPayload } from "@shared/models/payload/billing-prepare-bill.payload";
import { TransactionHistoryDialogComponent } from "../transaction-history-dialog/transaction-history-dialog.component";
import { IBillingDataTransactionHistoryViewModel } from "@shared/models/view/billing-data-transaction-history.view";
import { ItemTypeEnum } from "@shared/enums/item-type.enum";

@Component({
	selector: "app-prepare-bill",
	templateUrl: "./prepare-bill.component.html",
	styleUrls: ["./prepare-bill.component.scss"],
	changeDetection: ChangeDetectionStrategy.OnPush
})
export class PrepareBillComponent extends BaseComponent implements OnInit, AfterViewInit {
	@ViewChild(GenericFormTableComponent) private _genericFormTableComponent: GenericFormTableComponent;

	protected opdBillingPrepareBillForm: FormGroup<IOpdBillingPrepareBillForm> = new FormGroup(
		new OpdBillingPrepareBillForm()
	);
	protected isLoading: boolean = true;
	protected isSaving: boolean = false;
	protected columns: Array<ITableColumn<FormGroup<IBillingItemForm>>> = [];
	protected coverTypeCompanyInvoiceAndRegistorDebtorOptions: AutoCompleteOption<any>[] = [];
	protected coverTypePatientReceiptOptions: AutoCompleteOption<any>[] = [];
	protected coverTypeSelfPayOptions: AutoCompleteOption<any>[] = [];
	protected planNameList =
		this._opdRequestStateService.currentBillingPatient?.patientPaymentMethods.map(element => {
			return element.paymentTypeViewModel
				? element.paymentMethodShortCode === PaymentTypeEnum.CORPORATE_COMPANY_CONTRACT_SHORT_CODE
					? AutoCompleteOption.mapData<PatientMedBenefitCompanyContractViewModel>(
							{ ...element.paymentTypeViewModel, meta: element } as any as PatientMedBenefitCompanyContractViewModel,
							["companyPlanId"],
							["companyPlanName"],
							["complanyPlanNameTh"]
					  )
					: AutoCompleteOption.mapData<PatientMedBenefitInsuranceViewModel>(
							{ ...element.paymentTypeViewModel, meta: element } as any as PatientMedBenefitInsuranceViewModel,
							["planId"],
							["planName"],
							["planNameTh"]
					  )
				: ({
						id: 0,
						value: element.paymentTypeValue,
						thaiValue: element.paymentTypeLocalValue
				  } as AutoCompleteOption<any>);
		}) ?? [];

	protected currentOPDVisit$ = this._opdRequestStateService._currentOPDVisit$;
	protected activeLanguage$: Observable<TranslationLanguageEnum> = this._translocoService.langChanges$.pipe(
		this.pickUntil(),
		map(res => res as TranslationLanguageEnum)
	);
	protected rowClassFormatter: ITableRowClassFormatter = {
		"!pointer-events-none": (rowData: FormGroup<IBillingItemForm>, index?: number) => {
			return (
				rowData.value.billingStatus?.name === BillingStatusEnum.BILL_PREPARED ||
				rowData.value.billingStatus?.name === BillingStatusEnum.BILL_PAID
			);
		}
	};
	protected rowSelectionFormatter: ITableRowSelectionFormatter = {
		hideCheckbox: (rowData: FormGroup<IBillingItemForm>) => {
			return (
				rowData.value.billingStatus?.name === BillingStatusEnum.BILL_PAID ||
				rowData.value.orderItemStatus === PrepareBillOrderItemStatusEnum.CANCELLED
			);
		},
		disabled: (rowData: FormGroup<IBillingItemForm>) => {
			return (
				rowData.value.billingStatus?.name === BillingStatusEnum.BILL_PREPARED ||
				rowData.value.billingStatus?.name === BillingStatusEnum.BILL_PAID ||
				rowData.value.orderItemStatus === PrepareBillOrderItemStatusEnum.CANCELLED
			);
		}
	};
	protected isAllItemPaid: boolean = false;
	protected defaultRowResourceSelection: SelectionModel<FormGroup<IBillingItemForm>> = new SelectionModel<
		FormGroup<IBillingItemForm>
	>(true, [], false, (o1, o2) => o1.value === o2.value);
	protected todayDate = getCurrentDateTime();
	protected dateRangeFilterControl: FormControl<IDateRange | null> = new FormControl();
	protected allItemToggleControl: FormControl<boolean | null> = new FormControl(false);
	protected visitStatus: WritableSignal<BillingOpdListTypeEnum | BillingIpdListTypeEnum | null> = signal(null);
	protected outstandingVisitStatus: WritableSignal<BillingOpdListTypeEnum> = signal(BillingOpdListTypeEnum.COMPLETED);
	protected isTransactionHistoryExist: WritableSignal<boolean> = signal(false);
	protected defaultCoverTypeId: number;

	protected readonly errorHandlerConfig = getDefaultErrorHandlerConfig(ErrorHandlerEnum.BILLING_PREPARE_BILL);
	protected readonly TIME_PAYLOAD_FORMAT = TIME_PAYLOAD_FORMAT;
	protected readonly CoverTypeEnum = CoverTypeEnum;
	protected readonly PaymentByEnum = PaymentByEnum;
	protected readonly PrepareBillOrderItemStatusEnum = PrepareBillOrderItemStatusEnum;
	protected readonly TranslationLanguageEnum = TranslationLanguageEnum;
	protected readonly BillingStatusEnum = BillingStatusEnum;
	protected readonly module: BillingModuleEnum = BillingModuleEnum.OPD_BILLING;
	protected readonly BillingModuleEnum = BillingModuleEnum;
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
	protected readonly OutstandingStatusEnum = OutstandingStatusEnum;
	protected readonly ItemTypeEnum = ItemTypeEnum;
	protected readonly admissionRef: string | null;
	protected readonly admissionData = this._ipdRequestStateService.currentIPDAdmission;
	protected readonly admissionStartDate = parseDate(
		this._ipdRequestStateService.currentIPDAdmission?.start_date as string,
		DAYJS_DATE_FORMAT,
		DATE_PAYLOAD_FORMAT
	);

	private readonly _visitUlid: string;
	private readonly _admissionId: number | null;

	public outStandingAmount: number;
	public outstandingStatusDetails: IOutstandingStatus;
	public outstandingVisitDetails: VisitViewModel;
	public isPayorBillingInitiated: boolean = false;

	constructor(
		private _cdr: ChangeDetectorRef,
		private _translocoService: TranslocoService,
		private _prepareBillHelper: PrepareBillHelper,
		private _bilingDataWrapperService: BillingDataWrapperService,
		private _utilityService: UtilityService,
		private _sharedWrapperService: SharedWrapperService,
		private _opdRequestStateService: OPDRequestStateService,
		private _matDialog: MatDialog,
		private _router: Router,
		private _authenticationService: AuthenticationService,
		private _activatedRoute: ActivatedRoute,
		private _appointmentWrapperService: AppointmentWrapperService,
		private _ipdRequestStateService: IPDRequestStateService
	) {
		super();
		this.module = this._activatedRoute.snapshot.data["module"];
		this._visitUlid = this._opdRequestStateService.currentOPDVisit?.visitIdUlid!;
		this._admissionId = this._activatedRoute.snapshot.queryParams["admissionId"] ?? null;
		this.admissionRef = this._ipdRequestStateService.currentIPDAdmission?.an_ref ?? null;

		this._getInitialData();
		this._subscribeDateFilterChanges();
		this._subscribeAllItemToggleChanges();
	}

	get rowsData(): FormArray<FormGroup<IBillingItemForm>> {
		return this.opdBillingPrepareBillForm.controls.items;
	}

	ngOnInit() {}

	ngAfterViewInit(): void {
		setTimeout(() => {
			this._setTableConfig();
		}, TABLE_LOAD_DELAY);
	}

	protected onPayerPlanChanges(index: number, data?: AutoCompleteOption<CorpManagementPayerPlanViewModel>): void {
		const metaData = (data?.data as any)?.meta as PatientMedBenefitViewModel;

		this._getItemNewPrice(index, metaData?.paymentTypeValue);
	}

	protected onCoverTypeChanges(index: number, data?: AutoCompleteOption<any>): void {
		const itemForm: FormGroup<IBillingItemForm> = this.opdBillingPrepareBillForm.controls.items!.at(index)!;

		itemForm.controls.coverTypeName.setValue((data?.value ?? null) as any);

		// if (data?.value === CoverTypeEnum.NON_REIMBURSABLE && itemForm.value.planId) {
		// 	itemForm.controls.planId.setValue(0);
		// 	this._getItemNewPrice(index);
		// }
	}

	protected onPageReload(): void {
		this._getInitialData();
	}

	protected prepareBill(): void {
		const selectedBillId = this._genericFormTableComponent.rowSelection.selected.every(element => element.value.billId)
			? this._genericFormTableComponent.rowSelection.selected.find(
					element => element.value.billingStatus?.name === BillingStatusEnum.BILL_PREPARED
			  )?.value.billId!
			: null;
		if (selectedBillId) {
			this._router.navigate([`../payment/${selectedBillId}`], {
				relativeTo: this._activatedRoute,
				queryParamsHandling: "preserve"
			});

			return;
		}

		const isItemInPendingStatus: boolean = this._genericFormTableComponent.rowSelection.selected.some(
			element =>
				element.value.orderItemStatus === PrepareBillOrderItemStatusEnum.PENDING &&
				element.value.billingStatus?.name === BillingStatusEnum.PENDING
		);
		const selectedPendingItems = this._genericFormTableComponent.rowSelection.selected
			.filter(
				element =>
					element.value.orderItemStatus === PrepareBillOrderItemStatusEnum.PENDING &&
					element.value.billingStatus?.name === BillingStatusEnum.PENDING
			)
			.map(element => element.value);

		const selectedValidItems = this._genericFormTableComponent.rowSelection.selected
			.filter(
				element =>
					element.value.billingStatus?.name !== BillingStatusEnum.BILL_PAID &&
					element.value.orderItemStatus !== PrepareBillOrderItemStatusEnum.CANCELLED
			)
			.map(element => element.value.id);
		const orderedSelectedValidItems = this.opdBillingPrepareBillForm.value.items?.filter(element =>
			selectedValidItems.some(item => item === element.id!)
		);

		(isItemInPendingStatus ? this._openPendingOrdersDialog(selectedPendingItems) : of(true))
			.pipe(
				tap(() => {
					this.isSaving = true;
					this._cdr.markForCheck();
				}),
				switchMap(() => {
					const patientId = Number(this._opdRequestStateService.currentOPDVisit?.patientId!);
					const visitId = this._opdRequestStateService.currentOPDVisit?.visitId!;
					const stationUlid = this._opdRequestStateService.currentOPDVisit?.nurseStationId!;

					const cashierName = getFullName(
						this._authenticationService.currentUser.personTitle?.label,
						this._authenticationService.currentUser.firstName,
						this._authenticationService.currentUser.middleName,
						this._authenticationService.currentUser.lastName
					);
					const paymentArea = this._opdRequestStateService.currentStationName ?? "";

					const payload: BillingPrepareBillPayload = BillingPrepareBillPayload.mapFromFormModel(
						{
							...this.opdBillingPrepareBillForm.value,
							items: orderedSelectedValidItems
						},
						patientId,
						visitId,
						stationUlid,
						cashierName,
						paymentArea,
						this.module === BillingModuleEnum.OPD_BILLING ? null : this.dateRangeFilterControl.value?.begin,
						this.module === BillingModuleEnum.OPD_BILLING ? null : this.dateRangeFilterControl.value?.end
					);

					return this._bilingDataWrapperService.prepareBill(payload);
				}),
				finalize(() => {
					this.isSaving = false;
					this._cdr.markForCheck();
				})
			)
			.subscribe({
				next: res => {
					this._opdRequestStateService.setCurrentTransactionBill(res);
					this._router.navigate([`../payment/${res.bill_id}`], {
						relativeTo: this._activatedRoute,
						queryParamsHandling: "preserve"
					});
				},
				error: err => {
					return this._utilityService.displayErrorSnackbarWithMessage(err.error.data);
				}
			});
	}

	protected navigateToPatientOrder(): void {
		const patientUlid = this._opdRequestStateService.currentOPDVisit?.patientIdUlid;
		const routeUrl =
			this.module === BillingModuleEnum.OPD_BILLING
				? `/${MAIN_MENU_ROUTES.billing}/${SUB_MENU_ROUTES.opdBilling}/${patientUlid}/billing-data/patient-order`
				: `/${MAIN_MENU_ROUTES.billing}/${SUB_MENU_ROUTES.ipdBilling}/${patientUlid}/billing-data/order-sheet`;
		const url = this._router.serializeUrl(
			this._router.createUrlTree([routeUrl], {
				queryParams: {
					visitUlid: this._visitUlid,
					admissionId: this._admissionId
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
					this._router.createUrlTree([`../payment/${res.billId}`], {
						relativeTo: this._activatedRoute,
						queryParams: {
							visitUlid: res.visitUlid
						}
					})
				);

				window.open(url, "_blank");
			});
	}

	private _getInitialData(): void {
		this.isLoading = true;
		this.isTransactionHistoryExist.set(false);
		this._cdr.markForCheck();

		forkJoin([
			this._bilingDataWrapperService.getPrepareBill(
				this._admissionId ? this._admissionId.toString() : this._visitUlid,
				{
					dateFrom: this.dateRangeFilterControl.value?.begin
						? parseDate(this.dateRangeFilterControl.value.begin, DATE_PAYLOAD_FORMAT, DAYJS_DATE_FORMAT_SLASH)
						: undefined,
					dateTo: this.dateRangeFilterControl.value?.end
						? parseDate(this.dateRangeFilterControl.value?.end, DATE_PAYLOAD_FORMAT, DAYJS_DATE_FORMAT_SLASH)
						: undefined
				}
			),
			this._sharedWrapperService.getEnumType({
				enum_type: EnumTypesApiEnum.COVER_TYPE
			}),
			this._bilingDataWrapperService.getTransactionHistory(
				this._opdRequestStateService.currentOPDVisit?.visitId.toString()!,
				{}
			)
		])
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => {
					this.isLoading = false;
					this._cdr.markForCheck();
				})
			)
			.subscribe({
				next: ([resPrepareBill, resCoverTypeEnum, transactionHistory]) => {
					if (transactionHistory.length) {
						this.isTransactionHistoryExist.set(true);
					}

					if (resPrepareBill.outstanding_status) {
						this.outstandingStatusDetails = resPrepareBill.outstanding_status;
						this.getOutstandingVisitDetails(this.outstandingStatusDetails.current_visit_uuid);
					}

					if (resPrepareBill.billing_initiated) {
						this.isPayorBillingInitiated = resPrepareBill.billing_initiated;
					}

					this.defaultRowResourceSelection.clear();
					this.opdBillingPrepareBillForm = new FormGroup(
						OpdBillingPrepareBillForm.mapFromViewModel(
							resPrepareBill,
							this._opdRequestStateService.currentOPDVisit?.visitId!
						)
					);

					this.defaultCoverTypeId = resCoverTypeEnum.find(
						element => element.value === CoverTypeEnum.NON_REIMBURSABLE
					)?.id!;
					this.coverTypeCompanyInvoiceAndRegistorDebtorOptions = resCoverTypeEnum.filter(
						element => element.value !== CoverTypeEnum.SELF_PAY_REIMBURSABLE
					);
					this.coverTypePatientReceiptOptions = resCoverTypeEnum.filter(
						element => element.value !== CoverTypeEnum.REIMBURSABLE
					);
					this.coverTypeSelfPayOptions = resCoverTypeEnum.filter(
						element => element.value === CoverTypeEnum.NON_REIMBURSABLE
					);
					this.isAllItemPaid = this.opdBillingPrepareBillForm.value.items!.every(
						element => element.billingStatus?.name === BillingStatusEnum.BILL_PAID
					);

					if (!this.allItemToggleControl.value) {
						this.opdBillingPrepareBillForm.controls.items.controls =
							this.opdBillingPrepareBillForm.controls.items.controls.filter(
								element =>
									element.value.billingStatus?.name !== BillingStatusEnum.BILL_PAID &&
									element.value.orderItemStatus !== PrepareBillOrderItemStatusEnum.CANCELLED
							);
						this.opdBillingPrepareBillForm.controls.items.updateValueAndValidity();
					}

					this.defaultRowResourceSelection.select(...this.opdBillingPrepareBillForm.controls.items.controls);
					this._setVisitStatus(this.opdBillingPrepareBillForm.value.isCompleted ?? false);
				},
				error: err => {
					return this._utilityService.displayErrorSnackbarWithMessage(err.error.data);
				}
			});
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

	private _setTableConfig(): void {
		this.columns = this._prepareBillHelper.getTableColumnHeaders();
		this._cdr.markForCheck();
	}

	// private _getEnumData(): void {
	// 	this._sharedWrapperService
	// 		.getEnumType({ enum_type: EnumTypesApiEnum.REIMBURSEMENT_MODEL })
	// 		.pipe(this.pickFirstOrUntil())
	// 		.subscribe({
	// 			next: response => {
	// 				const data = response.filter(item => item.value === ReimbursementModelEnum.ITEM_LEVEL);
	// 			},
	// 			error: err => this._utilityService.displayErrorSnackbarWithMessage(err.error.data)
	// 		});
	// }

	private _openPendingOrdersDialog(
		pendingOrders: FormGroup<IOpdBillingPrepareBillForm>["value"]["items"]
	): Observable<true> {
		return this._matDialog
			.open<PendingOrdersDialogComponent, PendingOrdersDialogInput, boolean>(PendingOrdersDialogComponent, {
				autoFocus: false,
				width: MODAL_WIDTH,
				data: {
					pendingOrders: pendingOrders!
				}
			})
			.afterClosed()
			.pipe(filter(Boolean));
	}

	public openDepositModal() {
		this._matDialog.open(DepositDialogComponent, {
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
	}

	private _getItemNewPrice(index: number, paymentBy?: string | null): void {
		this.isLoading = true;
		this._cdr.markForCheck();

		const itemForm: FormGroup<IBillingItemForm> = this.opdBillingPrepareBillForm.controls.items!.at(index)!;
		itemForm.updateValueAndValidity();
		const payload: OpdBillingPlanItemLevelPayload = OpdBillingPlanItemLevelPayload.mapFromFormModel(
			itemForm.value,
			this.opdBillingPrepareBillForm.value.totalPrice!
		);

		this._bilingDataWrapperService
			.getItemLevelPrice(payload)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => {
					this.isLoading = false;
					this._cdr.markForCheck();
				})
			)
			.subscribe({
				next: res => {
					if (itemForm.value.excessIndex) {
						this._genericFormTableComponent.rowSelection.deselect(
							this.opdBillingPrepareBillForm.controls.items.at(itemForm.value.excessIndex)
						);
						this.opdBillingPrepareBillForm.controls.items.removeAt(itemForm.value.excessIndex);
					}

					const coverTypeId = itemForm.value.planId
						? res.itemLevelBill.isReimbursable
							? (res.itemLevelBill.coverType?.name ?? paymentBy) !== PaymentByEnum.PATIENT_RECEIPT
								? this.coverTypeCompanyInvoiceAndRegistorDebtorOptions.at(0)?.id
								: this.coverTypePatientReceiptOptions.at(0)?.id
							: this.defaultCoverTypeId
						: this.defaultCoverTypeId;

					itemForm.patchValue({
						paymentBy: res.itemLevelBill.coverType?.name ?? paymentBy ?? null,
						coverTypeId: coverTypeId,
						coverTypeName: [
							...this.coverTypeCompanyInvoiceAndRegistorDebtorOptions,
							...this.coverTypePatientReceiptOptions,
							...this.coverTypeSelfPayOptions
						].find(element => element.id === coverTypeId)?.value as string,
						price: res.itemLevelBill.pricePerUnit,
						total: res.itemLevelBill.totalPrice,
						discount: res.itemLevelBill.discountPrice,
						round: res.itemLevelBill.roundPrice,
						amount: res.itemLevelBill.chargeableAmount,
						excessIndex: res.itemLevelBillExcess ? index + 1 : null
					});

					if (res.itemLevelBillExcess) {
						const itemExcessForm: FormGroup<IBillingItemForm> = new FormGroup<IBillingItemForm>(
							BillingItemForm.mapFromViewModel(
								itemForm.value.metaData!,
								`${itemForm.value.id}-${res.itemLevelBillExcess.itemName}`
							)
						);

						itemExcessForm.patchValue({
							name: res.itemLevelBillExcess.itemName,
							paymentBy: res.itemLevelBill.coverType?.name ?? paymentBy ?? null,
							planId: itemForm.value.planId,
							coverTypeId: this.defaultCoverTypeId,
							coverTypeName: this.coverTypeSelfPayOptions.at(0)?.value as string,
							price: res.itemLevelBillExcess.pricePerUnit,
							total: res.itemLevelBillExcess.totalPrice,
							discount: res.itemLevelBillExcess.discountPrice,
							round: res.itemLevelBillExcess.roundPrice,
							amount: res.itemLevelBillExcess.chargeableAmount,
							isExcessItem: true
						});

						const newItemFormControls = [
							...this.opdBillingPrepareBillForm.controls.items.controls.slice(0, index + 1),
							itemExcessForm,
							...this.opdBillingPrepareBillForm.controls.items.controls.slice(index + 1)
						];

						this.opdBillingPrepareBillForm.controls.items.controls = newItemFormControls;

						this._genericFormTableComponent.rowSelection.select(itemExcessForm);
					}

					this.opdBillingPrepareBillForm.controls.items.updateValueAndValidity();

					this.opdBillingPrepareBillForm.patchValue({
						totalPrice: this.opdBillingPrepareBillForm.value.items
							?.map(element => element.amount ?? 0)
							.reduce((a, b) => a + b)
					});
				},
				error: err => {
					if (itemForm.value.excessIndex) {
						this._genericFormTableComponent.rowSelection.deselect(
							this.opdBillingPrepareBillForm.controls.items.at(itemForm.value.excessIndex)
						);
						this.opdBillingPrepareBillForm.controls.items.removeAt(itemForm.value.excessIndex);
					}

					itemForm.patchValue({
						...new FormGroup<IBillingItemForm>(
							BillingItemForm.mapFromViewModel(itemForm.value.metaData!, itemForm.value.id!)
						).value,
						paymentBy: paymentBy ?? null,
						planId: 0
					});

					itemForm.updateValueAndValidity();

					this._utilityService.displayErrorSnackbarWithMessage(err.error.data);
					return EMPTY;
				}
			});
	}

	private getOutstandingVisitDetails(visitUUID: string) {
		if (visitUUID)
			this._appointmentWrapperService
				.getVisitById(visitUUID)
				.pipe(
					this.pickFirstOrUntil(),
					finalize(() => {
						this._cdr.markForCheck();
					})
				)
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

	private _subscribeDateFilterChanges(): void {
		const admissionStartDate = parseDate(
			this._ipdRequestStateService.currentIPDAdmission?.start_date as string,
			DAYJS_DATE_FORMAT,
			DATE_PAYLOAD_FORMAT
		);
		const beginFilterDate =
			getDateDiff(admissionStartDate, DATE_PAYLOAD_FORMAT).days > 7
				? subtractDuration(this.todayDate, 7, "day").format(DATE_PAYLOAD_FORMAT)
				: admissionStartDate;

		this.dateRangeFilterControl.setValue({
			begin: beginFilterDate,
			end: this.todayDate
		});

		this.dateRangeFilterControl.valueChanges.pipe(skip(1), this.pickUntil()).subscribe(res => {
			if (res?.begin && res.end) this._getInitialData();
		});
	}

	private _subscribeAllItemToggleChanges(): void {
		this.allItemToggleControl.valueChanges.pipe(skip(1), this.pickUntil()).subscribe(res => {
			this._getInitialData();
		});
	}
}
