import { Component, Inject, OnInit, ViewContainerRef } from "@angular/core";
import { FormArray, FormBuilder, FormGroup } from "@angular/forms";
import { MAT_DIALOG_DATA, MatDialog, MatDialogRef } from "@angular/material/dialog";
import { ActivatedRoute, Router } from "@angular/router";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import {
	LanguagePrintModelComponent,
	LanguagePrintModelComponentInput
} from "@shared/components/feature/language-print-model/language-print-model.component";
import { MODAL_WIDTH_SM } from "@shared/constants/utility";
import { BillingModeEnum } from "@shared/enums/billing-mode-enum";
import { EnumTypesApiEnum } from "@shared/enums/enum-types-api.enum";
import { LanguageValueEnum } from "@shared/enums/translation-language.enum";
import { getCurrentDateTime } from "@shared/functions/date.functions";
import { BillPaidForm, BillPaidFormModel, PaymentDetailsForm } from "@shared/models/forms/bill-paid.form";
import { BillPaidPayload } from "@shared/models/payload/bill-paid.payload";
import { AppUserViewModel } from "@shared/models/view/app-user.view";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { AuthenticationService } from "@shared/services/global-services/http/authentication.service";
import { SharedWrapperService } from "@shared/services/global-services/wrapper/shared-wrapper.service";
import { OPDRequestStateService } from "@shared/services/local-services/state/opd-request-state.service";
import { BillingDataWrapperService } from "@shared/services/local-services/wrapper/billing-data-wrapper.service";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";

@Component({
	selector: "app-bill-payment-modal",
	templateUrl: "./bill-payment-modal.component.html",
	styleUrls: ["./bill-payment-modal.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "billing" }]
})
export class BillPaymentModalComponent extends BaseComponent implements OnInit {
	public currentDate = getCurrentDateTime("DD-MM-YYYY HH:mm");
	public currentUser: AppUserViewModel;
	public billPaymentForm: FormGroup<BillPaidForm>;
	public changeValue: number = 0;
	public refundValue: number = 0;
	public totalAmount: number;
	public remainingAmount: number;
	public depositAmount: number;
	public cashId: number;
	public hasRefund: boolean = false;
	public options: Array<AutoCompleteOption<any>>;

	constructor(
		private matDialogRef: MatDialogRef<BillPaymentModalComponent>,
		private router: Router,
		private route: ActivatedRoute,
		@Inject(MAT_DIALOG_DATA)
		public data: {
			total: number;
			deposit_total: number;
			remaining_amount: number;
			institution_name: string;
			bill_id: number;
			bill_notes: string | null;
		},
		private fb: FormBuilder,
		private authenticationService: AuthenticationService,
		private sharedWrapperService: SharedWrapperService,
		private _bilingDataWrapperService: BillingDataWrapperService,
		private _matDialog: MatDialog,
		private _viewContainerRef: ViewContainerRef,
		private _translocoService: TranslocoService,
		private _opdRequestStateService: OPDRequestStateService,
		private _utilityService: UtilityService
	) {
		super();
	}

	ngOnInit(): void {
		this.formInitialization();
		this.getEnumData();
		this.currentUser = this.authenticationService.currentUser;
	}

	private formInitialization() {
		this.billPaymentForm = this.fb.group(new BillPaidForm());
		this.billPaymentForm.controls.id.setValue(+this.data.bill_id);
		this.totalAmount = this.data.total;
		this.remainingAmount = this.data.remaining_amount;
		this.depositAmount = this.data.deposit_total;
		if (this.data.remaining_amount < 0) {
			this.refundValue = Math.abs(this.remainingAmount);
			this.hasRefund = true;
		}
	}

	public getEnumData() {
		this.sharedWrapperService
			.getEnumType({ enum_type: EnumTypesApiEnum.PAYMENT_METHOD })
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: res => {
					this.cashId = res.filter(item => item.value === BillingModeEnum.CASH)[0]?.id;
					this.options = res.filter(item => item.value !== BillingModeEnum.CASH);
				}
			});
	}

	get paymentDetailsFormArray(): FormArray<FormGroup<PaymentDetailsForm>> {
		return this.billPaymentForm.controls.payment_details;
	}

	public handleAddPayment() {
		const newPaymentDetailsFG = this.fb.group(new PaymentDetailsForm());
		this.billPaymentForm.controls.payment_details.push(newPaymentDetailsFG);
	}

	public removePaymentDetails(index: number) {
		this.billPaymentForm.controls.payment_details.removeAt(index);
	}

	public handleBillPaid() {
		if (this.billPaymentForm.invalid) {
			this.billPaymentForm.markAllAsTouched();
			return;
		}

		const payload = BillPaidPayload.mapFromFormModel(
			this.billPaymentForm.getRawValue() as BillPaidFormModel,
			this.cashId,
			this._opdRequestStateService.currentStationName ?? "",
			this.data.bill_notes
		);
		this._bilingDataWrapperService
			.makeBillPayment(payload)
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: res => {
					const successMessage = this._translocoService.translate("bill_payment_successfully", {}, "billing");
					this._utilityService.showSnackBarCloseLabel(successMessage);
					this.matDialogRef.close(true);
				},
				error: err => {
					console.log(err);
				}
			});
	}

	public handleCashChange() {
		const otherPaymentAmount = this.billPaymentForm.controls.payment_details.controls.reduce((total, item) => {
			return total + (item.controls.payment_received.value ?? 0);
		}, 0);
		this.remainingAmount =
			this.data.remaining_amount - (this.billPaymentForm.controls.cash_payment.value ?? 0) - otherPaymentAmount;
		if (this.remainingAmount < 0) {
			this.changeValue = Math.abs(this.remainingAmount);
			this.remainingAmount = 0;
		} else {
			this.changeValue = 0;
		}
	}

	public onClose() {
		this.matDialogRef.close();
	}

	public setPaymentMode(data: AutoCompleteOption<any>, index: number) {
		this.paymentDetailsFormArray.at(index).patchValue({
			payment_mode_name: data.value as string,
			bank: null,
			bank_no: null,
			last_four_number: null,
			machine_no: null,
			payment_received: null,
			cheque_date: null,
			cheque_no: null
		});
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
              this.currentUser.idUlid,
							this.data.bill_id!,
							filters.languageName === LanguageValueEnum.THAI,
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
}
