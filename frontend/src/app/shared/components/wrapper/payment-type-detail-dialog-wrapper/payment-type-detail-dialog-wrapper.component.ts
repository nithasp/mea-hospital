import { finalize } from "rxjs/operators";

import { CommonModule } from "@angular/common";
import { Component, Inject, OnInit } from "@angular/core";
import { MAT_DIALOG_DATA, MatDialogRef } from "@angular/material/dialog";
import { TRANSLOCO_SCOPE, TranslocoModule } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { PaymentTypeEnum } from "@shared/enums/payment-type.enum";
import {
	PatientMedBenefitCompanyContractViewModel,
	PatientMedBenefitInsuranceViewModel,
	PatientMedBenefitViewModel,
	PatientViewModel
} from "@shared/models/view/patient.view";
import { PatientWrapperService } from "@shared/services/local-services/wrapper/patient-wrapper.service";
import { ButtonComponent } from "@ui/button/button.component";
import { IChipSet } from "@ui/chips/chips.interfaces";
import { ModalComponent } from "@ui/dialogs/modal/modal.component";
import { IconComponent } from "@ui/icon/icon.component";
import { TextInfoComponent } from "@ui/text/text-info/text-info.component";

import { AttachmentViewComponent } from "../../../../ui/attachment-view/attachment-view.component";
import { CardComponent } from "../../../../ui/cards/card/card.component";
import { LoaderContentComponent } from "../../../../ui/loaders/loader-content/loader-content.component";
import { IsEmptyPipe } from "../../../pipes/is-empty.pipe";

@Component({
	selector: "app-payment-type-detail-dialog-wrapper",
	standalone: true,
	templateUrl: "./payment-type-detail-dialog-wrapper.component.html",
	styleUrls: ["./payment-type-detail-dialog-wrapper.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "shared" }],
	imports: [
		CommonModule,
		ModalComponent,
		TextInfoComponent,
		ButtonComponent,
		IconComponent,
		TranslocoModule,
		IsEmptyPipe,
		AttachmentViewComponent,
		LoaderContentComponent,
		CardComponent
	]
})
export class PaymentTypeDetailDialogWrapperComponent extends BaseComponent implements OnInit {
	paymentTypeEnum = PaymentTypeEnum;
	paymentTypeInsurance: PatientMedBenefitInsuranceViewModel;
	paymentTypeCompanyContract: PatientMedBenefitCompanyContractViewModel;
	paymentMethodDetail: PatientMedBenefitViewModel;
	patientDetail: PatientViewModel;
	isLoading: boolean = false;

	constructor(
		private matDialogRef: MatDialogRef<PaymentTypeDetailDialogWrapperComponent>,
		private patientWrapperService: PatientWrapperService,
		@Inject(MAT_DIALOG_DATA)
		public data: {
			patientId: string;
			selectedPaymentMethod: IChipSet;
		}
	) {
		super();
	}

	ngOnInit() {
		this.getPatientDetail();
	}

	setPaymentType() {
		const { selectedPaymentMethod } = this.data;

		this.paymentMethodDetail = this.patientDetail.patientPaymentMethods.find(method => {
			const viewModel = method.paymentTypeViewModel;

			switch (method.paymentTypeValue) {
				case PaymentTypeEnum.INSURANCE:
					return (viewModel as PatientMedBenefitInsuranceViewModel).planId === selectedPaymentMethod.id;
				case PaymentTypeEnum.CORPORATE_COMPANY_CONTRACT:
					return (viewModel as PatientMedBenefitCompanyContractViewModel).companyPlanId === selectedPaymentMethod.id;
				default:
					return false;
			}
		}) as PatientMedBenefitViewModel;

		if (this.paymentMethodDetail) {
			const viewModel = this.paymentMethodDetail.paymentTypeViewModel;

			switch (this.paymentMethodDetail.paymentTypeValue) {
				case PaymentTypeEnum.INSURANCE:
					this.paymentTypeInsurance = viewModel as PatientMedBenefitInsuranceViewModel;
					break;
				case PaymentTypeEnum.CORPORATE_COMPANY_CONTRACT:
					this.paymentTypeCompanyContract = viewModel as PatientMedBenefitCompanyContractViewModel;
					break;
			}
		}
	}

	getPatientDetail() {
		this.isLoading = true;
		this.unsubscribeSubscriptionList();
		this.subscriptionList = this.patientWrapperService
			.getPatient(this.data.patientId)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => {
					this.isLoading = false;
				})
			)
			.subscribe({
				next: response => {
					this.patientDetail = response;
					this.setPaymentType();
				}
			});
	}

	onClose() {
		this.matDialogRef.close();
	}
}
