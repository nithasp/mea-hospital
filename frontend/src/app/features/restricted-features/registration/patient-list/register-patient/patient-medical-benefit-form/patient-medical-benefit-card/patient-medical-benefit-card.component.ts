import { CdkDragDrop, moveItemInArray } from "@angular/cdk/drag-drop";
import {
	ChangeDetectorRef,
	Component,
	EventEmitter,
	Input,
	OnChanges,
	OnInit,
	Output,
	SimpleChanges
} from "@angular/core";
import { FormArray, FormGroup } from "@angular/forms";
import { MatDialog } from "@angular/material/dialog";
import { MatRadioChange } from "@angular/material/radio";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { CURRENCY_SYMBOL, DIALOG_WIDTH } from "@shared/constants/utility";
import { MasterDataEnum } from "@shared/enums/master-data.enum";
import { PaymentModeEnum, PaymentTypeEnum } from "@shared/enums/payment-type.enum";
import { getRadioButtonInfoFromMasterData } from "@shared/functions/form.functions";
import {
	CardDetailFormModel,
	PatientMedBenefitCompanyContractFormModel,
	PatientMedBenefitFormModel,
	PatientMedBenefitGovermentForm,
	PatientMedBenefitGovermentFormModel,
	PatientMedBenefitInsuranceFormModel,
	SelfPayFormGroup,
	SelfPayPaymentModeForm,
	SelfPayPaymentModeFormModel
} from "@shared/models/forms/patient.form";
import {
	PatientMedBenefitCompanyContractViewModel,
	PatientMedBenefitInsuranceViewModel,
	PatientMedBenefitViewModel
} from "@shared/models/view/patient.view";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { MasterDataService } from "@shared/services/global-services/http/master-data.service";
import { IRadio } from "@ui/controls/input-radio/input-radio.interfaces";

import { EditCreditCardModalComponent } from "./edit-credit-card-modal/edit-credit-card-modal.component";

@Component({
	selector: "app-patient-medical-benefit-card",
	templateUrl: "./patient-medical-benefit-card.component.html",
	styleUrls: ["./patient-medical-benefit-card.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "registration" }]
})
export class PatientMedicalBenefitCardComponent extends BaseComponent implements OnChanges, OnInit {
	@Input() isEditAllowed = true;
	@Input() isCreateVisitTab = false; // this flag hide controls accordingly
	@Input() isDragAllowed = true;
	@Input() viewData: PatientMedBenefitViewModel[] = []; // any, prev-PatientMedBenefitViewModel
	@Input() formData: PatientMedBenefitFormModel[] = []; // any, prev-PatientMedBenefitFormModel
	@Input() mode: "view" | "edit" = "view";
	@Input() editIndex: number;
	@Input() isEditPatient: boolean;
	@Input() isMassAdd = false;
  @Input() isEditPlan : boolean = false;

	@Output() editClicked = new EventEmitter<{
		index: number | null;
		data: any | PatientMedBenefitFormModel;
	}>();
	@Output() deleteClicked = new EventEmitter<number>();
	@Output() selectionChange = new EventEmitter<{
		index: number | null;
		isChecked: boolean;
	}>();
	@Output() priorityChange = new EventEmitter<PatientMedBenefitFormModel[]>();

	displayedViewData: any[] = []; // any, prev-PatientMedBenefitViewModel
	displayedFormData: PatientMedBenefitFormModel[] |any = []; // any, prev-PatientMedBenefitFormModel

	paymentTypeEnum = PaymentTypeEnum;

	currencySymbol = CURRENCY_SYMBOL;

	paymentModeRadioData: IRadio[] = [];
	paymentModeEnum = PaymentModeEnum;

	isEditSelfPayModes = false;
	isOpenSelfPayPanel = false;
	selfPayModeEditIndex = -1;

	selfPayFormGroup = new FormGroup<SelfPayFormGroup>(new SelfPayFormGroup());

	paymentModeFormGroupArray: FormArray<FormGroup<SelfPayPaymentModeForm>> = new FormArray<
		FormGroup<SelfPayPaymentModeForm>
	>([]);

	constructor(
		private matDialog: MatDialog,
		private masterDataService: MasterDataService,
		private cdr: ChangeDetectorRef,
		private utilityService: UtilityService,
		private translocoService: TranslocoService
	) {
		super();
	}

	ngOnInit() {
		this.getPaymentModes();
		this.setDisplayedData();
	}

	ngOnChanges(changes: SimpleChanges) {
		if (changes["viewData"] || changes["formData"] || changes["editIndex"]) {
			this.setDisplayedData();
		}
	}

	insuranceFormModel = (data: PatientMedBenefitFormModel): PatientMedBenefitInsuranceFormModel => {
		return data.paymentTypeFormGroup as PatientMedBenefitInsuranceFormModel;
	};
	insuranceViewModel = (data: PatientMedBenefitViewModel): PatientMedBenefitInsuranceViewModel => {
		return data.paymentTypeViewModel as PatientMedBenefitInsuranceViewModel;
	};

	companyContractFormModel = (data: PatientMedBenefitFormModel): PatientMedBenefitCompanyContractFormModel => {
		return data.paymentTypeFormGroup as PatientMedBenefitCompanyContractFormModel;
	};
	companyContractViewModel = (data: PatientMedBenefitViewModel): PatientMedBenefitCompanyContractViewModel => {
		return data.paymentTypeViewModel as PatientMedBenefitCompanyContractViewModel;
	};

	govermentFormModel = (data: any): any => { //PatientMedBenefitGovermentFormModel
		return data.paymentTypeFormGroup as any;
	};
	govermentViewModel = (data: any): any => {
		return data.paymentTypeViewModel as any;
	};

	onDeleteClicked(index: number) {
		this.deleteClicked.emit(index);
	}

	onEditClicked(i: number, item: any | PatientMedBenefitFormModel) {
		this.editClicked.emit({ index: i, data: item });
	}

	onEditSelfPayMode() {
		this.isEditSelfPayModes = true;
		this.isOpenSelfPayPanel = true;
		this.selfPayModeEditIndex = 0;
		this.patchPaymentModesMasterData();
		this.cdr.detectChanges();
	}

	resetSelfPayModesForm() {
		this.selfPayModeEditIndex = -1;
		this.isEditSelfPayModes = false;
		this.cdr.detectChanges();
	}

	onExpansion(expanded: boolean, paymentTypeValue: string | null) {
		if (paymentTypeValue === PaymentTypeEnum.SELF_PAY) {
			this.isOpenSelfPayPanel = expanded;
		}
	}
	onPaymentTypeSelect(isChecked: boolean, i: number) {
		this.selectionChange.emit({ index: i, isChecked: isChecked });
	}

	dropPaymentType(event: CdkDragDrop<string[]>) {
		const mainPreviousIndex = this.displayedFormData[event.previousIndex].mainEditIndex;
		const mainCurrentIndex = this.displayedFormData[event.currentIndex].mainEditIndex;
		moveItemInArray(this.displayedFormData, event.previousIndex, event.currentIndex);
		moveItemInArray(this.formData, mainPreviousIndex, mainCurrentIndex);
		this.priorityChange.emit(this.formData);
		this.setDisplayedFormData();
	}

	private setDisplayedData() {
		this.displayedViewData = this.viewData
			.map((data, index) => ({ ...data, mainEditIndex: index }))
			.filter(data => !data.isHidden);
		this.setDisplayedFormData();
	}

	private getPaymentModes() {
		this.masterDataService
			.getMasterTypes(MasterDataEnum.PAYMENT_MODE)
			.pipe(this.pickFirstOrUntil())
			.subscribe(response => {
				if (response) {
					this.paymentModeRadioData = response.items.map(item => getRadioButtonInfoFromMasterData(item));
					// To map the self pay payments mode in mass add section
					const checkModes = this.displayedFormData.find((item:any) => item.paymentTypeValue === PaymentTypeEnum.SELF_PAY)
						?.selfPaymentModes?.length;
					!checkModes && this.setDisplayedFormData();
				}
			});
	}

	onSelfPayModeChange(selected: MatRadioChange, selectedValue: string | null) {
		this.selfPayFormGroup.controls.paymentModeFormGroupArray.controls.forEach(item => {
			item.controls.isDefault.setValue(item.controls.paymentModeValue.value === selectedValue);
		});
		this.selfPayFormGroup.controls.paymentModeFormGroupArray.updateValueAndValidity();
	}

	private setDisplayedFormData() {
		// set mainEditIndex to have the actual edit index in the parent component
		// if we don't set mainIndex, then parent component will receive edit index based on currently displayed listing (after excluding hidden items)
		this.displayedFormData = this.formData
			.map((data, index) => ({ ...data, mainEditIndex: index }))
			.filter(data => !data.isHidden);

		if ((!this.isEditPatient || this.isMassAdd) && this.paymentModeRadioData.length) {
			this.displayedFormData.forEach((item:any) => {
				if (item.paymentTypeValue === PaymentTypeEnum.SELF_PAY) {
					this.paymentModeRadioData.forEach(mode => {
						item.selfPaymentModes?.push({
							paymentModeId: mode.value,
							paymentModeValue: mode.label as string,
							isDefault: mode.label === this.paymentModeEnum.CASH
						} as SelfPayPaymentModeFormModel);
					});
				}
			});
		}
	}

	getSelectedSelfPayMode() {
		return this.displayedFormData && this.displayedFormData?.length
			? this.displayedFormData
					.find((item:any) => item.paymentTypeValue === PaymentTypeEnum.SELF_PAY)
					?.selfPaymentModes?.find((item:any) => item.isDefault)
			: null;
	}

	getCreditCardMaskedValue(value?: string | null) {
		return value ? "•••• •••• •••• " + value.substring(value.length - 4) : null;
	}

	onSelfPayModeSave() {
		const creditCard = this.selfPayFormGroup.controls.paymentModeFormGroupArray.controls.find(
			item => item.value.paymentModeValue === PaymentModeEnum.CREDIT_CARD
		)?.value;
		if (creditCard?.isDefault && !creditCard?.cardDetail?.cardNumber) {
			this.utilityService.displayErrorSnackbarWithMessage(
				this.translocoService.translate("Credit Card Details are required", {}, "registration")
			);
			return;
		}
		this.displayedFormData.forEach((item:any) => {
			if (item.paymentTypeValue === PaymentTypeEnum.SELF_PAY) {
				const updatedData = this.selfPayFormGroup.controls.paymentModeFormGroupArray
					.value as SelfPayPaymentModeFormModel[];
				item.selfPaymentModes = [...updatedData];
			}
		});
		this.resetSelfPayModesForm();
	}

	private patchPaymentModesMasterData() {
		if (this.paymentModeRadioData) {
			this.selfPayFormGroup.controls.paymentModeFormGroupArray.clear();
			this.paymentModeRadioData.forEach(item => {
				const formGroup = new FormGroup(new SelfPayPaymentModeForm());
				formGroup.patchValue({
					paymentModeId: item.value,
					paymentModeValue: item.label
				});
				this.selfPayFormGroup.controls.paymentModeFormGroupArray.push(formGroup);
			});
			this.selfPayFormGroup.controls.paymentModeFormGroupArray.updateValueAndValidity();
			this.setSelfPayPaymentModes();
		}
	}

	private setSelfPayPaymentModes() {
		const selfPayData = this.displayedFormData.find((item:any) => item.paymentTypeValue === PaymentTypeEnum.SELF_PAY);
		if (selfPayData) {
			selfPayData.selfPaymentModes?.forEach((item:any) => {
				this.selfPayFormGroup.controls.paymentModeFormGroupArray.controls.forEach(control => {
					if (control.controls.paymentModeValue.value === item.paymentModeValue) {
						control.patchValue({ ...item, cardDetail: item?.cardDetail || null });
					}
				});
			});
		}
	}
	openEditCreditCardDialog(cardData: any) {
		this.matDialog
			.open(EditCreditCardModalComponent, {
				autoFocus: false,
				width: DIALOG_WIDTH,
				data: {
					cardData
				}
			})
			.afterClosed()
			.pipe(this.pickFirstOrUntil())
			.subscribe((response: CardDetailFormModel) => {
				if (response) {
					this.selfPayFormGroup.controls.paymentModeFormGroupArray.controls.forEach(item => {
						if (item.controls.paymentModeValue.value === this.paymentModeEnum.CREDIT_CARD) {
							item.controls.cardDetail.patchValue(response);
						}
					});
					this.selfPayFormGroup.controls.paymentModeFormGroupArray.updateValueAndValidity();
				}
			});
	}
}
